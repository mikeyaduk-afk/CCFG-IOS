import { DeckConfig, GameMode, GameState } from './game';

export interface GameRoom {
  id: string;
  room_code: string;
  host_id: string;
  game_mode: GameMode;
  deck_config: DeckConfig;
  status: 'waiting' | 'team_select' | 'playing' | 'finished';
  current_player_id: string | null;
  game_state: GameState | null;
  created_at: string;
  started_at: string | null;
  ended_at: string | null;
}

export interface GamePlayer {
  id: string;
  room_id: string;
  player_id: string;
  player_name: string;
  team: 1 | 2 | null;
  is_deputy: boolean;
  is_host: boolean;
  joined_at: string;
}

export interface MultiplayerState {
  room: GameRoom | null;
  players: GamePlayer[];
  currentPlayerId: string;
  isHost: boolean;
  isDeputy: boolean;
  myTeam: 1 | 2 | null;
  isMyTurn: boolean;
}

export type MultiplayerPhase = 
  | 'menu'           // Main multiplayer menu
  | 'host_config'    // Host configuring game
  | 'joining'        // Entering room code
  | 'lobby'          // Waiting for players
  | 'team_select'    // Choosing teams
  | 'playing'        // Game in progress
  | 'action_claim';  // Deputy judging action card winner

export const generateRoomCode = (): string => {
  return Math.floor(1000 + Math.random() * 9000).toString();
};

export const generatePlayerId = (): string => {
  const stored = localStorage.getItem('player_id');
  if (stored) return stored;
  const newId = `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  localStorage.setItem('player_id', newId);
  return newId;
};
