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

      // Add host as player
      const { error: playerError } = await supabase
        .from('game_players')
        .insert({
          room_id: roomData.id,
          player_id: playerId,
          player_name: name.trim(),
          is_host: true,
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
        const { error: playerError } = await supabase
          .from('game_players')
          .insert({
            room_id: roomData.id,
            player_id: playerId,
            player_name: name.trim(),
            is_host: false,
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

  // Leave room
  const leaveRoom = useCallback(async () => {
    if (!room?.id) return;

    try {
      console.log('[Multiplayer] Leaving room');
      
      await supabase
        .from('game_players')
        .delete()
        .eq('room_id', room.id)
        .eq('player_id', playerId);

      // If host leaves, delete the room
      if (isHost) {
        await supabase
          .from('game_rooms')
          .delete()
          .eq('id', room.id);
      }

      setRoom(null);
      setPlayers([]);
    } catch (err) {
      console.error('[Multiplayer] Error leaving room:', err);
    }
  }, [room?.id, playerId, isHost]);

  // Update game mode and config (host only)
  const updateGameConfig = useCallback(async (mode: GameMode, config: DeckConfig) => {
    if (!room?.id || !isHost) return;

    try {
      console.log('[Multiplayer] Updating game config');
      await supabase
        .from('game_rooms')
        .update({
          game_mode: mode,
          deck_config: toJsonDeckConfig(config),
        })
        .eq('id', room.id);
    } catch (err) {
      console.error('[Multiplayer] Error updating config:', err);
    }
  }, [room?.id, isHost]);

  // Move to team selection (host only)
  const startTeamSelection = useCallback(async () => {
    if (!room?.id || !isHost) return;

    try {
      console.log('[Multiplayer] Starting team selection');
      await supabase
        .from('game_rooms')
        .update({ status: 'team_select' })
        .eq('id', room.id);
    } catch (err) {
      console.error('[Multiplayer] Error starting team selection:', err);
    }
  }, [room?.id, isHost]);

  // Select team
  const selectTeam = useCallback(async (team: 1 | 2 | 'random') => {
    if (!room?.id || !currentPlayer) return;

    const actualTeam = team === 'random' 
      ? (Math.random() < 0.5 ? 1 : 2) 
      : team;

    try {
      console.log('[Multiplayer] Selecting team:', actualTeam);
      await supabase
        .from('game_players')
        .update({ team: actualTeam })
        .eq('id', currentPlayer.id);
    } catch (err) {
      console.error('[Multiplayer] Error selecting team:', err);
    }
  }, [room?.id, currentPlayer]);

  // Start the game (host only)
  const startGame = useCallback(async () => {
    if (!room?.id || !isHost) return;

    try {
      console.log('[Multiplayer] Starting game');
      
      // Get all players who have selected a team
      const teamPlayers = players.filter(p => p.team !== null);
      
      // If odd number of players, assign one as deputy
      if (teamPlayers.length % 2 !== 0) {
        // Pick the last joined player as deputy
        const deputyPlayer = teamPlayers[teamPlayers.length - 1];
        await supabase
          .from('game_players')
          .update({ is_deputy: true, team: null })
          .eq('id', deputyPlayer.id);
        console.log('[Multiplayer] Assigned deputy:', deputyPlayer.player_name);
      }

      // Create initial game state
      const initialState = createInitialGameState(room.deck_config, 1);

      // Get first team 1 player
      const team1Players = players.filter(p => p.team === 1);
      const firstPlayer = team1Players[0];

      await supabase
        .from('game_rooms')
        .update({
          status: 'playing',
          game_state: toJsonGameState(initialState),
          current_player_id: firstPlayer?.player_id || null,
          started_at: new Date().toISOString(),
        })
        .eq('id', room.id);
        
      console.log('[Multiplayer] Game started successfully');
    } catch (err) {
      console.error('[Multiplayer] Error starting game:', err);
    }
  }, [room?.id, room?.deck_config, isHost, players]);

  // Flip a card (current turn player only)
  const flipCard = useCallback(async (cardId: string) => {
    if (!room?.id || !gameState || !isMyTurn || pendingUpdateRef.current) return;

    try {
      pendingUpdateRef.current = true;
      console.log('[Multiplayer] Flipping card:', cardId);
      
      const newState = processCardFlip(gameState, cardId);
      
      if (newState !== gameState) {
        await supabase
          .from('game_rooms')
          .update({
            game_state: toJsonGameState(newState),
          })
          .eq('id', room.id);
      }
    } catch (err) {
      console.error('[Multiplayer] Error flipping card:', err);
    } finally {
      pendingUpdateRef.current = false;
    }
  }, [room?.id, gameState, isMyTurn]);

  // Deputy declares winner for action card (deputy only)
  const declareActionWinner = useCallback(async (winningTeam: 1 | 2) => {
    if (!room?.id || !gameState || !isDeputy || pendingUpdateRef.current) return;

    try {
      pendingUpdateRef.current = true;
      console.log('[Multiplayer] Deputy declaring winner:', winningTeam);
      
      const newState = processActionClaim(gameState, winningTeam, room.deck_config);
      
      await supabase
        .from('game_rooms')
        .update({
          game_state: toJsonGameState(newState),
        })
        .eq('id', room.id);
    } catch (err) {
      console.error('[Multiplayer] Error declaring winner:', err);
    } finally {
      pendingUpdateRef.current = false;
    }
  }, [room?.id, room?.deck_config, gameState, isDeputy]);

  // Handle board reset after loss path animation
  const handleBoardReset = useCallback(async () => {
    if (!room?.id || !gameState || !isHost || pendingUpdateRef.current) return;

    try {
      pendingUpdateRef.current = true;
      console.log('[Multiplayer] Resetting board after loss');
      
      // Switch to other team
      const nextTeam = gameState.currentPlayer === 1 ? 2 : 1;
      const newState = resetBoardAfterLoss(gameState, nextTeam, room.deck_config);
      
      // Get first player of next team
      const nextTeamPlayers = players.filter(p => p.team === nextTeam);
      const nextPlayer = nextTeamPlayers[0];

      await supabase
        .from('game_rooms')
        .update({
          game_state: toJsonGameState(newState),
          current_player_id: nextPlayer?.player_id || null,
        })
        .eq('id', room.id);
    } catch (err) {
      console.error('[Multiplayer] Error resetting board:', err);
    } finally {
      pendingUpdateRef.current = false;
    }
  }, [room?.id, room?.deck_config, gameState, isHost, players]);

  // Handle victory finalization
  const handleVictoryFinalize = useCallback(async () => {
    if (!room?.id || !gameState || !isHost || pendingUpdateRef.current) return;

    try {
      pendingUpdateRef.current = true;
      console.log('[Multiplayer] Finalizing victory');
      
      await supabase
        .from('game_rooms')
        .update({
          game_state: toJsonGameState({
            ...gameState,
            gameOver: true,
            showingVictoryPath: false,
          }),
          status: 'finished',
          ended_at: new Date().toISOString(),
        })
        .eq('id', room.id);
    } catch (err) {
      console.error('[Multiplayer] Error finalizing victory:', err);
    } finally {
      pendingUpdateRef.current = false;
    }
  }, [room?.id, gameState, isHost]);

  // Play again (host only)
  const playAgain = useCallback(async () => {
    if (!room?.id || !gameState || !isHost) return;

    try {
      console.log('[Multiplayer] Playing again');
      
      // Loser goes first on rematch
      const loserTeam = gameState.winner === 1 ? 2 : 1;
      const initialState = createInitialGameState(room.deck_config, loserTeam);
      
      // Get first player of starting team
      const startingTeamPlayers = players.filter(p => p.team === loserTeam);
      const firstPlayer = startingTeamPlayers[0];

      await supabase
        .from('game_rooms')
        .update({
          status: 'playing',
          game_state: toJsonGameState(initialState),
          current_player_id: firstPlayer?.player_id || null,
          ended_at: null,
        })
        .eq('id', room.id);
    } catch (err) {
      console.error('[Multiplayer] Error playing again:', err);
    }
  }, [room?.id, room?.deck_config, gameState, isHost, players]);

  // Pass turn to next player on the same team
  const passTurn = useCallback(async () => {
    if (!room?.id || !gameState) return;

    try {
      console.log('[Multiplayer] Passing turn');
      
      const currentTeam = gameState.currentPlayer;
      const teamPlayers = players.filter(p => p.team === currentTeam && !p.is_deputy);
      
      if (teamPlayers.length === 0) return;

      const currentIndex = teamPlayers.findIndex(p => p.player_id === room.current_player_id);
      const nextIndex = (currentIndex + 1) % teamPlayers.length;
      const nextPlayer = teamPlayers[nextIndex];

      await supabase
        .from('game_rooms')
        .update({
          current_player_id: nextPlayer.player_id,
        })
        .eq('id', room.id);
    } catch (err) {
      console.error('[Multiplayer] Error passing turn:', err);
    }
  }, [room, gameState, players]);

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
    
    // Game flow actions
    startTeamSelection,
    selectTeam,
    startGame,
    
    // In-game actions
    flipCard,
    declareActionWinner,
    handleBoardReset,
    handleVictoryFinalize,
    passTurn,
    playAgain,
    
    // Utilities
    clearError: () => setError(null),
  };
}
