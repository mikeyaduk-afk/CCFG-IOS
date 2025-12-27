import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { DeckConfig, GameMode, GameState, DEFAULT_DECK_CONFIG } from '@/types/game';
import { 
  GameRoom, 
  GamePlayer, 
  MultiplayerState, 
  generateRoomCode, 
  generatePlayerId 
} from '@/types/multiplayer';
import { Json } from '@/integrations/supabase/types';

// Type helpers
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

  // Derived state
  const currentPlayer = players.find(p => p.player_id === playerId);
  const isHost = currentPlayer?.is_host ?? false;
  const isDeputy = currentPlayer?.is_deputy ?? false;
  const myTeam = currentPlayer?.team ?? null;
  
  // Check if it's my turn
  const isMyTurn = room?.current_player_id === playerId;

  // Subscribe to room updates
  useEffect(() => {
    if (!room?.id) return;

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
          if (payload.eventType === 'UPDATE') {
            const newRoom = payload.new as any;
            setRoom({
              ...newRoom,
              deck_config: fromJsonDeckConfig(newRoom.deck_config),
              game_state: fromJsonGameState(newRoom.game_state),
            });
          } else if (payload.eventType === 'DELETE') {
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
          // Refetch all players when any change occurs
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
      supabase.removeChannel(roomChannel);
    };
  }, [room?.id]);

  // Create a new room
  const createRoom = useCallback(async (name: string): Promise<string | null> => {
    setIsLoading(true);
    setError(null);
    setPlayerName(name);

    try {
      const roomCode = generateRoomCode();
      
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
          player_name: name,
          is_host: true,
        });

      if (playerError) throw playerError;

      setRoom({
        ...roomData,
        game_mode: roomData.game_mode as GameMode,
        status: roomData.status as GameRoom['status'],
        deck_config: fromJsonDeckConfig(roomData.deck_config),
        game_state: fromJsonGameState(roomData.game_state),
      });

      // Fetch players
      const { data: playersData } = await supabase
        .from('game_players')
        .select('*')
        .eq('room_id', roomData.id);
      
      if (playersData) {
        setPlayers(playersData as GamePlayer[]);
      }

      return roomCode;
    } catch (err: any) {
      setError(err.message || 'Failed to create room');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [playerId]);

  // Join an existing room
  const joinRoom = useCallback(async (code: string, name: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    setPlayerName(name);

    try {
      // Find room by code
      const { data: roomData, error: roomError } = await supabase
        .from('game_rooms')
        .select('*')
        .eq('room_code', code.toUpperCase())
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
        // Add player to room
        const { error: playerError } = await supabase
          .from('game_players')
          .insert({
            room_id: roomData.id,
            player_id: playerId,
            player_name: name,
            is_host: false,
          });

        if (playerError) throw playerError;
      }

      setRoom({
        ...roomData,
        game_mode: roomData.game_mode as GameMode,
        status: roomData.status as GameRoom['status'],
        deck_config: fromJsonDeckConfig(roomData.deck_config),
        game_state: fromJsonGameState(roomData.game_state),
      });

      // Fetch all players
      const { data: playersData } = await supabase
        .from('game_players')
        .select('*')
        .eq('room_id', roomData.id)
        .order('joined_at', { ascending: true });

      if (playersData) {
        setPlayers(playersData as GamePlayer[]);
      }

      return true;
    } catch (err: any) {
      setError(err.message || 'Failed to join room');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [playerId]);

  // Leave room
  const leaveRoom = useCallback(async () => {
    if (!room?.id) return;

    try {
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
      console.error('Error leaving room:', err);
    }
  }, [room?.id, playerId, isHost]);

  // Update game mode and config (host only)
  const updateGameConfig = useCallback(async (mode: GameMode, config: DeckConfig) => {
    if (!room?.id || !isHost) return;

    try {
      await supabase
        .from('game_rooms')
        .update({
          game_mode: mode,
          deck_config: toJsonDeckConfig(config),
        })
        .eq('id', room.id);
    } catch (err) {
      console.error('Error updating config:', err);
    }
  }, [room?.id, isHost]);

  // Move to team selection
  const startTeamSelection = useCallback(async () => {
    if (!room?.id || !isHost) return;

    try {
      await supabase
        .from('game_rooms')
        .update({ status: 'team_select' })
        .eq('id', room.id);
    } catch (err) {
      console.error('Error starting team selection:', err);
    }
  }, [room?.id, isHost]);

  // Select team
  const selectTeam = useCallback(async (team: 1 | 2 | 'random') => {
    if (!room?.id || !currentPlayer) return;

    const actualTeam = team === 'random' 
      ? (Math.random() < 0.5 ? 1 : 2) 
      : team;

    try {
      await supabase
        .from('game_players')
        .update({ team: actualTeam })
        .eq('id', currentPlayer.id);
    } catch (err) {
      console.error('Error selecting team:', err);
    }
  }, [room?.id, currentPlayer]);

  // Assign teams automatically (host only)
  const autoAssignTeams = useCallback(async () => {
    if (!room?.id || !isHost) return;

    const unassignedPlayers = players.filter(p => p.team === null);
    const team1Count = players.filter(p => p.team === 1).length;
    const team2Count = players.filter(p => p.team === 2).length;
    
    // Shuffle unassigned players
    const shuffled = [...unassignedPlayers].sort(() => Math.random() - 0.5);
    
    for (const player of shuffled) {
      const targetTeam = team1Count <= team2Count ? 1 : 2;
      await supabase
        .from('game_players')
        .update({ team: targetTeam })
        .eq('id', player.id);
      
      if (targetTeam === 1) team1Count;
      else team2Count;
    }
  }, [room?.id, isHost, players]);

  // Start the game (host only)
  const startGame = useCallback(async (initialGameState: GameState) => {
    if (!room?.id || !isHost) return;

    // Assign deputy if odd number of players
    const playingPlayers = players.filter(p => !p.is_deputy);
    if (playingPlayers.length % 2 !== 0) {
      // Pick a random player to be deputy
      const deputyIndex = Math.floor(Math.random() * playingPlayers.length);
      await supabase
        .from('game_players')
        .update({ is_deputy: true, team: null })
        .eq('id', playingPlayers[deputyIndex].id);
    }

    // Get team 1 players and set first one as current
    const { data: updatedPlayers } = await supabase
      .from('game_players')
      .select('*')
      .eq('room_id', room.id)
      .eq('team', 1)
      .order('joined_at', { ascending: true });

    const firstPlayer = updatedPlayers?.[0];

    try {
      await supabase
        .from('game_rooms')
        .update({
          status: 'playing',
          game_state: toJsonGameState(initialGameState),
          current_player_id: firstPlayer?.player_id || null,
          started_at: new Date().toISOString(),
        })
        .eq('id', room.id);
    } catch (err) {
      console.error('Error starting game:', err);
    }
  }, [room?.id, isHost, players]);

  // Update game state
  const updateGameState = useCallback(async (newState: GameState) => {
    if (!room?.id) return;

    try {
      await supabase
        .from('game_rooms')
        .update({
          game_state: toJsonGameState(newState),
        })
        .eq('id', room.id);
    } catch (err) {
      console.error('Error updating game state:', err);
    }
  }, [room?.id]);

  // Pass turn to next player
  const passTurn = useCallback(async () => {
    if (!room?.id) return;

    const currentTeam = room.game_state?.currentPlayer;
    const teamPlayers = players.filter(p => p.team === currentTeam && !p.is_deputy);
    
    if (teamPlayers.length === 0) return;

    const currentIndex = teamPlayers.findIndex(p => p.player_id === room.current_player_id);
    const nextIndex = (currentIndex + 1) % teamPlayers.length;
    const nextPlayer = teamPlayers[nextIndex];

    try {
      await supabase
        .from('game_rooms')
        .update({
          current_player_id: nextPlayer.player_id,
        })
        .eq('id', room.id);
    } catch (err) {
      console.error('Error passing turn:', err);
    }
  }, [room, players]);

  // Deputy declares winner for action card
  const declareActionWinner = useCallback(async (winningTeam: 1 | 2) => {
    if (!room?.id || !isDeputy) return;

    // This will be handled by the game logic
    // Just need to update the game state with the winner
  }, [room?.id, isDeputy]);

  const state: MultiplayerState = {
    room,
    players,
    currentPlayerId: playerId,
    isHost,
    isDeputy,
    myTeam,
    isMyTurn,
  };

  return {
    ...state,
    playerName,
    isLoading,
    error,
    createRoom,
    joinRoom,
    leaveRoom,
    updateGameConfig,
    startTeamSelection,
    selectTeam,
    autoAssignTeams,
    startGame,
    updateGameState,
    passTurn,
    declareActionWinner,
    clearError: () => setError(null),
  };
}
