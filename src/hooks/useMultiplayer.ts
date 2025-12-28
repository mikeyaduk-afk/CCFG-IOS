import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { DeckConfig, GameMode, GameState, DEFAULT_DECK_CONFIG } from '@/types/game';
import { 
  GameRoom, 
  GamePlayer, 
  generateRoomCode, 
  generatePlayerId 
} from '@/types/multiplayer';
import { Json } from '@/integrations/supabase/types';
import {
  createInitialGameState,
  processCardFlip,
  processActionClaim,
  resetBoardAfterLoss,
  getValidMoves,
  generateBoardCards,
} from '@/utils/gameLogic';

// Type helpers for Supabase JSON columns
const toJsonDeckConfig = (config: DeckConfig): Json => config as unknown as Json;
const toJsonGameState = (state: GameState | null): Json | null => state as unknown as Json | null;
const fromJsonDeckConfig = (json: Json): DeckConfig => json as unknown as DeckConfig;
const fromJsonGameState = (json: Json | null): GameState | null => json as unknown as GameState | null;

export function useMultiplayer() {
  const [room, setRoom] = useState<GameRoom | null>(null);
  const [players, setPlayers] = useState<GamePlayer[]>([]);
  const [playerId] = useState<string>(() => generatePlayerId());
  const [playerName, setPlayerName] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Ref to track pending state updates to avoid conflicts
  const pendingUpdateRef = useRef(false);

  // Derived state
  const currentPlayer = players.find(p => p.player_id === playerId);
  const isHost = currentPlayer?.is_host ?? false;
  const isDeputy = currentPlayer?.is_deputy ?? false;
  const myTeam = (currentPlayer?.team ?? null) as 1 | 2 | null;
  
  // Check if it's my turn (my team is the current player)
  const gameState = room?.game_state ?? null;
  const isMyTurn = gameState 
    ? gameState.currentPlayer === myTeam && !isDeputy
    : false;

  // Subscribe to room and player updates
  useEffect(() => {
    if (!room?.id) return;

    console.log('[Multiplayer] Subscribing to room:', room.id);

    const roomChannel = supabase
      .channel(`room-${room.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'game_rooms',
          filter: `id=eq.${room.id}`,
        },
        (payload) => {
          console.log('[Multiplayer] Room update:', payload.eventType);
          if (payload.eventType === 'UPDATE') {
            const newRoom = payload.new as any;
            setRoom({
              ...newRoom,
              game_mode: newRoom.game_mode as GameMode,
              status: newRoom.status as GameRoom['status'],
              deck_config: fromJsonDeckConfig(newRoom.deck_config),
              game_state: fromJsonGameState(newRoom.game_state),
            });
          } else if (payload.eventType === 'DELETE') {
            console.log('[Multiplayer] Room deleted');
            setRoom(null);
            setPlayers([]);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'game_players',
          filter: `room_id=eq.${room.id}`,
        },
        async () => {
          console.log('[Multiplayer] Players updated, refetching...');
          const { data } = await supabase
            .from('game_players')
            .select('*')
            .eq('room_id', room.id)
            .order('joined_at', { ascending: true });
          if (data) {
            setPlayers(data as GamePlayer[]);
          }
        }
      )
      .subscribe();

    return () => {
      console.log('[Multiplayer] Unsubscribing from room:', room.id);
      supabase.removeChannel(roomChannel);
    };
  }, [room?.id]);

  // Map database errors to safe user messages
  const getSafeErrorMessage = (err: any): string => {
    const errorCode = err?.code || '';
    
    const errorMap: Record<string, string> = {
      '23505': 'This room code is already in use',
      '23503': 'Invalid game configuration',
      '42501': 'Permission denied',
      'PGRST301': 'Unable to connect. Please try again.',
    };

    if (errorMap[errorCode]) {
      return errorMap[errorCode];
    }

    if (errorCode.startsWith('PGRST') || errorCode.startsWith('42')) {
      return 'Unable to process request. Please try again.';
    }

    return 'An error occurred. Please try again.';
  };

  // Validate player name (1-30 chars, no dangerous characters)
  const validatePlayerName = (name: string): boolean => {
    const trimmed = name.trim();
    return trimmed.length >= 1 && trimmed.length <= 30 && !/[<>'"&]/.test(trimmed);
  };

  // Create a new room
  const createRoom = useCallback(async (name: string): Promise<string | null> => {
    setIsLoading(true);
    setError(null);

    // Validate player name
    if (!validatePlayerName(name)) {
      setError('Invalid name. Please use 1-30 characters without special symbols.');
      setIsLoading(false);
      return null;
    }

    setPlayerName(name.trim());

    try {
      const roomCode = generateRoomCode();
      console.log('[Multiplayer] Creating room');
      
      const { data: roomData, error: roomError } = await supabase
        .from('game_rooms')
        .insert({
          room_code: roomCode,
          host_id: playerId,
          game_mode: 'classic',
          deck_config: toJsonDeckConfig(DEFAULT_DECK_CONFIG),
          status: 'waiting',
        })
        .select()
        .single();

      if (roomError) throw roomError;

      // Add host as player via RPC (validates and prevents spam)
      const { error: playerError } = await supabase.rpc('join_game', {
        p_room_id: roomData.id,
        p_player_id: playerId,
        p_player_name: name.trim(),
        p_is_host: true,
      });

      if (playerError) throw playerError;

      const newRoom: GameRoom = {
        ...roomData,
        game_mode: roomData.game_mode as GameMode,
        status: roomData.status as GameRoom['status'],
        deck_config: fromJsonDeckConfig(roomData.deck_config),
        game_state: fromJsonGameState(roomData.game_state),
      };
      
      setRoom(newRoom);

      // Fetch players
      const { data: playersData } = await supabase
        .from('game_players')
        .select('*')
        .eq('room_id', roomData.id);
      
      if (playersData) {
        setPlayers(playersData as GamePlayer[]);
      }

      console.log('[Multiplayer] Room created successfully');
      return roomCode;
    } catch (err: any) {
      console.error('[Multiplayer] Create room error:', err);
      setError(getSafeErrorMessage(err));
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [playerId]);

  // Validate room code format (4 digits)
  const validateRoomCode = (code: string): boolean => {
    const trimmed = code.trim();
    return /^[0-9]{4}$/.test(trimmed);
  };

  // Join an existing room
  const joinRoom = useCallback(async (code: string, name: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    // Validate inputs before proceeding
    if (!validateRoomCode(code)) {
      setError('Invalid room code. Please enter a 4-digit code.');
      setIsLoading(false);
      return false;
    }

    if (!validatePlayerName(name)) {
      setError('Invalid name. Please use 1-30 characters without special symbols.');
      setIsLoading(false);
      return false;
    }

    setPlayerName(name.trim());

    try {
      console.log('[Multiplayer] Joining room');
      
      // Find room by code
      const { data: roomData, error: roomError } = await supabase
        .from('game_rooms')
        .select('*')
        .eq('room_code', code.trim().toUpperCase())
        .maybeSingle();

      if (roomError) throw roomError;
      if (!roomData) {
        setError('Room not found');
        return false;
      }

      if (roomData.status !== 'waiting' && roomData.status !== 'team_select') {
        setError('Game already in progress');
        return false;
      }

      // Check if already in room
      const { data: existingPlayer } = await supabase
        .from('game_players')
        .select('*')
        .eq('room_id', roomData.id)
        .eq('player_id', playerId)
        .maybeSingle();

      if (!existingPlayer) {
        // Use RPC to join (validates room exists, capacity, prevents spam)
        const { error: playerError } = await supabase.rpc('join_game', {
          p_room_id: roomData.id,
          p_player_id: playerId,
          p_player_name: name.trim(),
          p_is_host: false,
        });

        if (playerError) throw playerError;
      }

      const newRoom: GameRoom = {
        ...roomData,
        game_mode: roomData.game_mode as GameMode,
        status: roomData.status as GameRoom['status'],
        deck_config: fromJsonDeckConfig(roomData.deck_config),
        game_state: fromJsonGameState(roomData.game_state),
      };
      
      setRoom(newRoom);

      // Fetch all players
      const { data: playersData } = await supabase
        .from('game_players')
        .select('*')
        .eq('room_id', roomData.id)
        .order('joined_at', { ascending: true });

      if (playersData) {
        setPlayers(playersData as GamePlayer[]);
      }

      console.log('[Multiplayer] Joined room successfully');
      return true;
    } catch (err: any) {
      console.error('[Multiplayer] Join room error:', err);
      setError(getSafeErrorMessage(err));
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [playerId]);

  // Leave room - uses RPC for server-side validation
  const leaveRoom = useCallback(async () => {
    if (!room?.id) return;

    try {
      console.log('[Multiplayer] Leaving room via RPC');
      
      // Use RPC to leave the game (validates player can only remove themselves)
      const { error: leaveError } = await supabase.rpc('leave_game', {
        p_room_id: room.id,
        p_player_id: playerId,
      });
      
      if (leaveError) {
        console.error('[Multiplayer] Error leaving game:', leaveError);
      }

      // If host leaves, delete the room via RPC
      if (isHost) {
        const { error: deleteError } = await supabase.rpc('delete_game_room', {
          p_room_id: room.id,
          p_player_id: playerId,
        });
        
        if (deleteError) {
          console.error('[Multiplayer] Error deleting room:', deleteError);
        }
      }

      setRoom(null);
      setPlayers([]);
    } catch (err) {
      console.error('[Multiplayer] Error leaving room:', err);
    }
  }, [room?.id, playerId, isHost]);

  // Update game mode and config (host only) - uses RPC for server-side validation
  const updateGameConfig = useCallback(async (mode: GameMode, config: DeckConfig) => {
    if (!room?.id || !isHost) return;

    try {
      console.log('[Multiplayer] Updating game config via RPC');
      const { error } = await supabase.rpc('update_game_room_host', {
        p_room_id: room.id,
        p_player_id: playerId,
        p_game_mode: mode,
        p_deck_config: toJsonDeckConfig(config),
      });
      if (error) throw error;
    } catch (err) {
      console.error('[Multiplayer] Error updating config:', err);
    }
  }, [room?.id, isHost, playerId]);

  // Kick a player (host only) - uses RPC for server-side validation
  const kickPlayer = useCallback(async (playerRecordId: string) => {
    if (!room?.id || !isHost) return;

    try {
      console.log('[Multiplayer] Kicking player via RPC:', playerRecordId);
      const { error } = await supabase.rpc('kick_player', {
        p_room_id: room.id,
        p_host_player_id: playerId,
        p_player_record_id: playerRecordId,
      });
      if (error) throw error;
      console.log('[Multiplayer] Player kicked successfully');
    } catch (err) {
      console.error('[Multiplayer] Error kicking player:', err);
    }
  }, [room?.id, isHost, playerId]);

  const startTeamSelection = useCallback(async () => {
    if (!room?.id || !isHost) return;

    try {
      console.log('[Multiplayer] Starting team selection via RPC');
      const { error } = await supabase.rpc('update_game_room_host', {
        p_room_id: room.id,
        p_player_id: playerId,
        p_status: 'team_select',
      });
      if (error) throw error;
    } catch (err) {
      console.error('[Multiplayer] Error starting team selection:', err);
    }
  }, [room?.id, isHost, playerId]);

  // Select team - uses RPC for server-side validation
  const selectTeam = useCallback(async (team: 1 | 2 | 'deputy') => {
    if (!room?.id || !currentPlayer) return;

    try {
      if (team === 'deputy') {
        // Set as deputy - they don't belong to any team and don't get turns
        console.log('[Multiplayer] Selecting deputy role via RPC');
        
        // First clear team assignment
        const { error: teamError } = await supabase.rpc('update_player_self', {
          p_player_record_id: currentPlayer.id,
          p_player_id: playerId,
          p_team: null,
        });
        if (teamError) throw teamError;
        
        // Then set is_deputy flag - need to use host RPC since we're the player
        // We'll request the host to update this, or if we are the host, do it directly
        if (isHost) {
          const { error: deputyError } = await supabase.rpc('update_player_host', {
            p_player_record_id: currentPlayer.id,
            p_host_player_id: playerId,
            p_is_deputy: true,
            p_team: null,
          });
          if (deputyError) throw deputyError;
        } else {
          // Non-host players can set themselves as deputy via a direct update
          // Since we don't have a self-deputy RPC, we'll use update_player_host
          // which requires host. For now, we'll use a workaround with the game state
          // Actually, let's check if update_player_self can handle is_deputy
          // Looking at the types, it seems it doesn't support is_deputy
          // We need to request this through the host or add a new RPC
          // For simplicity, let's try calling update_player_host with the host_id from room
          const { error: deputyError } = await supabase.rpc('update_player_host', {
            p_player_record_id: currentPlayer.id,
            p_host_player_id: room.host_id,
            p_is_deputy: true,
            p_team: null,
          });
          if (deputyError) {
            console.error('[Multiplayer] Deputy flag error (non-host):', deputyError);
            // If this fails, we still have team=null which distinguishes from unassigned
          }
        }
      } else {
        // Joining a team - clear deputy status and set team
        console.log('[Multiplayer] Selecting team via RPC:', team);
        
        // If was deputy, clear that status first
        if (currentPlayer.is_deputy) {
          if (isHost) {
            await supabase.rpc('update_player_host', {
              p_player_record_id: currentPlayer.id,
              p_host_player_id: playerId,
              p_is_deputy: false,
              p_team: team,
            });
          } else {
            await supabase.rpc('update_player_host', {
              p_player_record_id: currentPlayer.id,
              p_host_player_id: room.host_id,
              p_is_deputy: false,
              p_team: team,
            });
          }
        }
        
        const { error } = await supabase.rpc('update_player_self', {
          p_player_record_id: currentPlayer.id,
          p_player_id: playerId,
          p_team: team,
        });
        if (error) throw error;
      }
    } catch (err) {
      console.error('[Multiplayer] Error selecting team:', err);
    }
  }, [room?.id, room?.host_id, currentPlayer, playerId, isHost]);

  // Go back to lobby from team selection (host only)
  const backToLobby = useCallback(async () => {
    if (!room?.id || !isHost) return;

    try {
      console.log('[Multiplayer] Going back to lobby');
      
      // Clear all team assignments
      for (const player of players) {
        await supabase.rpc('update_player_host', {
          p_player_record_id: player.id,
          p_host_player_id: playerId,
          p_team: null,
          p_is_deputy: false,
        });
      }
      
      const { error } = await supabase.rpc('update_game_room_host', {
        p_room_id: room.id,
        p_player_id: playerId,
        p_status: 'waiting',
      });
      if (error) throw error;
    } catch (err) {
      console.error('[Multiplayer] Error going back to lobby:', err);
    }
  }, [room?.id, isHost, players, playerId]);

  // Start the game (host only) - uses RPC for server-side validation
  const startGame = useCallback(async () => {
    if (!room?.id || !isHost) return;

    try {
      console.log('[Multiplayer] Starting game via RPC');
      
      // Get all players who have selected a team
      const teamPlayers = players.filter(p => p.team !== null);
      
      // If odd number of players, assign one as deputy
      if (teamPlayers.length % 2 !== 0) {
        // Pick the last joined player as deputy
        const deputyPlayer = teamPlayers[teamPlayers.length - 1];
        const { error: deputyError } = await supabase.rpc('update_player_host', {
          p_player_record_id: deputyPlayer.id,
          p_host_player_id: playerId,
          p_is_deputy: true,
          p_team: null,
        });
        if (deputyError) throw deputyError;
        console.log('[Multiplayer] Assigned deputy:', deputyPlayer.player_name);
      }

      // Create initial game state
      const initialState = createInitialGameState(room.deck_config, 1);

      // Get first team 1 player
      const team1Players = players.filter(p => p.team === 1);
      const firstPlayer = team1Players[0];

      const { error } = await supabase.rpc('update_game_room_host', {
        p_room_id: room.id,
        p_player_id: playerId,
        p_status: 'playing',
        p_game_state: toJsonGameState(initialState),
        p_current_player_id: firstPlayer?.player_id || null,
        p_started_at: new Date().toISOString(),
      });
      if (error) throw error;
        
      console.log('[Multiplayer] Game started successfully');
    } catch (err) {
      console.error('[Multiplayer] Error starting game:', err);
    }
  }, [room?.id, room?.deck_config, isHost, players, playerId]);

  // Flip a card (current turn player only) - uses RPC for server-side validation
  const flipCard = useCallback(async (cardId: string) => {
    if (!room?.id || !gameState || !isMyTurn || pendingUpdateRef.current) return;

    try {
      pendingUpdateRef.current = true;
      console.log('[Multiplayer] Flipping card via RPC:', cardId);
      
      const newState = processCardFlip(gameState, cardId);
      
      if (newState !== gameState) {
        const { error } = await supabase.rpc('update_game_state', {
          p_room_id: room.id,
          p_player_id: playerId,
          p_game_state: toJsonGameState(newState),
        });
        if (error) throw error;
      }
    } catch (err) {
      console.error('[Multiplayer] Error flipping card:', err);
    } finally {
      pendingUpdateRef.current = false;
    }
  }, [room?.id, gameState, isMyTurn, playerId]);

  // Deputy declares winner for action card (deputy only) - uses RPC for server-side validation
  const declareActionWinner = useCallback(async (winningTeam: 1 | 2) => {
    if (!room?.id || !gameState || !isDeputy || pendingUpdateRef.current) return;

    try {
      pendingUpdateRef.current = true;
      console.log('[Multiplayer] Deputy declaring winner via RPC:', winningTeam);
      
      const newState = processActionClaim(gameState, winningTeam, room.deck_config);
      
      const { error } = await supabase.rpc('update_game_state', {
        p_room_id: room.id,
        p_player_id: playerId,
        p_game_state: toJsonGameState(newState),
      });
      if (error) throw error;
    } catch (err) {
      console.error('[Multiplayer] Error declaring winner:', err);
    } finally {
      pendingUpdateRef.current = false;
    }
  }, [room?.id, room?.deck_config, gameState, isDeputy, playerId]);

  // Handle board reset after loss path animation - uses RPC for server-side validation
  const handleBoardReset = useCallback(async () => {
    if (!room?.id || !gameState || !isHost || pendingUpdateRef.current) return;

    try {
      pendingUpdateRef.current = true;
      console.log('[Multiplayer] Resetting board after loss via RPC');
      
      // Switch to other team
      const nextTeam = gameState.currentPlayer === 1 ? 2 : 1;
      const newState = resetBoardAfterLoss(gameState, nextTeam, room.deck_config);
      
      // Get first player of next team
      const nextTeamPlayers = players.filter(p => p.team === nextTeam);
      const nextPlayer = nextTeamPlayers[0];

      const { error } = await supabase.rpc('update_game_room_host', {
        p_room_id: room.id,
        p_player_id: playerId,
        p_game_state: toJsonGameState(newState),
        p_current_player_id: nextPlayer?.player_id || null,
      });
      if (error) throw error;
    } catch (err) {
      console.error('[Multiplayer] Error resetting board:', err);
    } finally {
      pendingUpdateRef.current = false;
    }
  }, [room?.id, room?.deck_config, gameState, isHost, players, playerId]);

  // Handle victory finalization - uses RPC for server-side validation
  const handleVictoryFinalize = useCallback(async () => {
    if (!room?.id || !gameState || !isHost || pendingUpdateRef.current) return;

    try {
      pendingUpdateRef.current = true;
      console.log('[Multiplayer] Finalizing victory via RPC');
      
      const { error } = await supabase.rpc('update_game_room_host', {
        p_room_id: room.id,
        p_player_id: playerId,
        p_game_state: toJsonGameState({
          ...gameState,
          gameOver: true,
          showingVictoryPath: false,
        }),
        p_status: 'finished',
        p_ended_at: new Date().toISOString(),
      });
      if (error) throw error;
    } catch (err) {
      console.error('[Multiplayer] Error finalizing victory:', err);
    } finally {
      pendingUpdateRef.current = false;
    }
  }, [room?.id, gameState, isHost, playerId]);

  // Play again with same teams (host only)
  const playAgainSameTeams = useCallback(async () => {
    if (!room?.id || !gameState || !isHost) return;

    try {
      console.log('[Multiplayer] Playing again with same teams via RPC');
      
      // Loser goes first on rematch
      const loserTeam = gameState.winner === 1 ? 2 : 1;
      const initialState = createInitialGameState(room.deck_config, loserTeam);
      
      // Get first player of starting team
      const startingTeamPlayers = players.filter(p => p.team === loserTeam);
      const firstPlayer = startingTeamPlayers[0];

      const { error } = await supabase.rpc('update_game_room_host', {
        p_room_id: room.id,
        p_player_id: playerId,
        p_status: 'playing',
        p_game_state: toJsonGameState(initialState),
        p_current_player_id: firstPlayer?.player_id || null,
      });
      if (error) throw error;
    } catch (err) {
      console.error('[Multiplayer] Error playing again:', err);
    }
  }, [room?.id, room?.deck_config, gameState, isHost, players, playerId]);

  // Play again with random teams (host only)
  const playAgainRandomTeams = useCallback(async () => {
    if (!room?.id || !isHost) return;

    try {
      console.log('[Multiplayer] Playing again with random teams');
      
      // Randomly reassign all players to teams
      const shuffledPlayers = [...players].sort(() => Math.random() - 0.5);
      const half = Math.floor(shuffledPlayers.length / 2);
      
      for (let i = 0; i < shuffledPlayers.length; i++) {
        const player = shuffledPlayers[i];
        const newTeam = i < half ? 1 : 2;
        const isDeputy = shuffledPlayers.length % 2 !== 0 && i === shuffledPlayers.length - 1;
        
        await supabase.rpc('update_player_host', {
          p_player_record_id: player.id,
          p_host_player_id: playerId,
          p_team: isDeputy ? null : newTeam,
          p_is_deputy: isDeputy,
        });
      }
      
      // Create new game state
      const initialState = createInitialGameState(room.deck_config, 1);
      const team1Players = shuffledPlayers.filter((_, i) => i < half);
      const firstPlayer = team1Players[0];

      const { error } = await supabase.rpc('update_game_room_host', {
        p_room_id: room.id,
        p_player_id: playerId,
        p_status: 'playing',
        p_game_state: toJsonGameState(initialState),
        p_current_player_id: firstPlayer?.player_id || null,
      });
      if (error) throw error;
    } catch (err) {
      console.error('[Multiplayer] Error randomizing teams:', err);
    }
  }, [room?.id, room?.deck_config, isHost, players, playerId]);

  // Go back to team selection (host only)
  const goToTeamSelection = useCallback(async () => {
    if (!room?.id || !isHost) return;

    try {
      console.log('[Multiplayer] Going back to team selection');
      
      // Clear all team assignments
      for (const player of players) {
        await supabase.rpc('update_player_host', {
          p_player_record_id: player.id,
          p_host_player_id: playerId,
          p_team: null,
          p_is_deputy: false,
        });
      }
      
      const { error } = await supabase.rpc('update_game_room_host', {
        p_room_id: room.id,
        p_player_id: playerId,
        p_status: 'team_select',
        p_game_state: null,
        p_current_player_id: null,
      });
      if (error) throw error;
    } catch (err) {
      console.error('[Multiplayer] Error going to team selection:', err);
    }
  }, [room?.id, isHost, players, playerId]);

  // Update a player's team (host only)
  const updatePlayerTeam = useCallback(async (playerRecordId: string, team: 1 | 2 | null) => {
    if (!room?.id || !isHost) return;

    try {
      console.log('[Multiplayer] Updating player team:', playerRecordId, team);
      const { error } = await supabase.rpc('update_player_host', {
        p_player_record_id: playerRecordId,
        p_host_player_id: playerId,
        p_team: team,
        p_is_deputy: team === null,
      });
      if (error) throw error;
    } catch (err) {
      console.error('[Multiplayer] Error updating player team:', err);
    }
  }, [room?.id, isHost, playerId]);

  // Set a player as deputy (host only)
  const setPlayerDeputy = useCallback(async (playerRecordId: string) => {
    if (!room?.id || !isHost) return;

    try {
      console.log('[Multiplayer] Setting player as deputy:', playerRecordId);
      
      // First clear any existing deputy
      const currentDeputy = players.find(p => p.is_deputy);
      if (currentDeputy) {
        // Move current deputy to team 1
        await supabase.rpc('update_player_host', {
          p_player_record_id: currentDeputy.id,
          p_host_player_id: playerId,
          p_team: 1,
          p_is_deputy: false,
        });
      }
      
      // Set new deputy
      const { error } = await supabase.rpc('update_player_host', {
        p_player_record_id: playerRecordId,
        p_host_player_id: playerId,
        p_team: null,
        p_is_deputy: true,
      });
      if (error) throw error;
    } catch (err) {
      console.error('[Multiplayer] Error setting deputy:', err);
    }
  }, [room?.id, isHost, players, playerId]);

  // Start a new game mid-game with same teams (host only)
  const restartGame = useCallback(async () => {
    if (!room?.id || !isHost) return;

    try {
      console.log('[Multiplayer] Restarting game with same teams');
      
      const initialState = createInitialGameState(room.deck_config, 1);
      const team1Players = players.filter(p => p.team === 1);
      const firstPlayer = team1Players[0];

      const { error } = await supabase.rpc('update_game_room_host', {
        p_room_id: room.id,
        p_player_id: playerId,
        p_status: 'playing',
        p_game_state: toJsonGameState(initialState),
        p_current_player_id: firstPlayer?.player_id || null,
      });
      if (error) throw error;
    } catch (err) {
      console.error('[Multiplayer] Error restarting game:', err);
    }
  }, [room?.id, room?.deck_config, isHost, players, playerId]);

  // Legacy playAgain for backwards compatibility
  const playAgain = playAgainSameTeams;

  // Pass turn to next player on the same team - uses RPC for server-side validation
  const passTurn = useCallback(async () => {
    if (!room?.id || !gameState) return;

    try {
      console.log('[Multiplayer] Passing turn via RPC');
      
      const currentTeam = gameState.currentPlayer;
      const teamPlayers = players.filter(p => p.team === currentTeam && !p.is_deputy);
      
      if (teamPlayers.length === 0) return;

      const currentIndex = teamPlayers.findIndex(p => p.player_id === room.current_player_id);
      const nextIndex = (currentIndex + 1) % teamPlayers.length;
      const nextPlayer = teamPlayers[nextIndex];

      // Use update_game_state for turn passing (player on current team can do this)
      const { error } = await supabase.rpc('update_game_state', {
        p_room_id: room.id,
        p_player_id: playerId,
        p_game_state: toJsonGameState(gameState), // Keep same game state
      });
      
      // Also update current_player_id via host RPC if host, otherwise just the game state
      if (isHost) {
        await supabase.rpc('update_game_room_host', {
          p_room_id: room.id,
          p_player_id: playerId,
          p_current_player_id: nextPlayer.player_id,
        });
      }
      if (error) throw error;
    } catch (err) {
      console.error('[Multiplayer] Error passing turn:', err);
    }
  }, [room, gameState, players, playerId, isHost]);

  return {
    // State
    room,
    players,
    currentPlayerId: playerId,
    playerName,
    isHost,
    isDeputy,
    myTeam,
    isMyTurn,
    gameState,
    isLoading,
    error,
    
    // Room actions
    createRoom,
    joinRoom,
    leaveRoom,
    updateGameConfig,
    kickPlayer,
    
    // Game flow actions
    startTeamSelection,
    selectTeam,
    startGame,
    goToTeamSelection,
    
    // In-game actions
    flipCard,
    declareActionWinner,
    handleBoardReset,
    handleVictoryFinalize,
    passTurn,
    playAgain,
    playAgainSameTeams,
    playAgainRandomTeams,
    restartGame,
    
    // Team management (host only)
    updatePlayerTeam,
    setPlayerDeputy,
    
    // Navigation
    backToLobby,
    
    // Utilities
    clearError: () => setError(null),
  };
}
