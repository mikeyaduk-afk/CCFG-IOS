export type CardType = 
  | 'pathway' 
  | 'sheriff' 
  | 'draw' 
  | 'drink' 
  | 'stickem' 
  | 'lasso' 
  | 'ride';

export type ActionCardType = Exclude<CardType, 'pathway' | 'sheriff'>;

export interface Card {
  id: string;
  type: CardType;
  isFlipped: boolean;
  position: { row: number; col: number };
}

export interface DeckConfig {
  pathway: number;
  sheriff: number;
  draw: number;
  drink: number;
  stickem: number;
  lasso: number;
  ride: number;
}

export type SoundMode = 'game' | 'audioDescription' | 'mute';

export interface AudioSettings {
  soundMode: SoundMode;
  pathwayAudio: boolean;
}

export interface GameState {
  cards: Card[];
  currentPlayer: 1 | 2;
  validMoves: string[];
  selectedCard: string | null;
  revealedActionCard: Card | null;
  gameOver: boolean;
  winner: 1 | 2 | null;
  lastFlippedCardId: string | null;
  showingVictoryPath: boolean;
  showingLossPath: boolean;
  victoryPathCards: string[];
  lossPathCards: string[];
  isResetting: boolean;
}

export const DEFAULT_DECK_CONFIG: DeckConfig = {
  pathway: 32,
  sheriff: 5,
  draw: 3,
  drink: 3,
  stickem: 3,
  lasso: 3,
  ride: 3,
};

export const DRINKING_DECK_CONFIG: DeckConfig = {
  pathway: 30,
  sheriff: 5, // Reduced from 6
  draw: 3,
  drink: 6, // Reduced from 8
  stickem: 3,
  lasso: 3,
  ride: 3,
};

export const LAW_DECK_CONFIG: DeckConfig = {
  pathway: 30,
  sheriff: 7,
  draw: 3,
  drink: 3,
  stickem: 3,
  lasso: 3,
  ride: 3,
};

export const LUCK_DECK_CONFIG: DeckConfig = {
  pathway: 30,
  sheriff: 4,
  draw: 8,
  drink: 0,
  stickem: 0,
  lasso: 0,
  ride: 0,
};

export type GameMode = 'classic' | 'drinking' | 'law' | 'luck' | 'custom';

export interface SeriesState {
  enabled: boolean;
  scores: { posse1: number; posse2: number };
  currentGame: number; // 1, 2, or 3
  lastCountedGame: number; // Track which game's result was last counted
  isComplete: boolean;
  seriesWinner: 1 | 2 | null;
}

export const INITIAL_SERIES_STATE: SeriesState = {
  enabled: false,
  scores: { posse1: 0, posse2: 0 },
  currentGame: 1,
  lastCountedGame: 0,
  isComplete: false,
  seriesWinner: null,
};

export const ACTION_CARDS: ActionCardType[] = ['draw', 'drink', 'stickem', 'lasso', 'ride'];

export const CARD_DESCRIPTIONS: Record<CardType, { title: string; action: string }> = {
  pathway: { title: 'Trail', action: 'Keep moving!' },
  sheriff: { title: 'Sheriff', action: 'Your turn ends!' },
  draw: { title: 'DRAW!', action: 'Make finger guns!' },
  drink: { title: 'DRINK!', action: 'Take a drink!' },
  stickem: { title: "STICK 'EM UP!", action: 'Hands in the air!' },
  lasso: { title: 'LASSO!', action: 'Swing that rope!' },
  ride: { title: "RIDE 'EM COWBOY!", action: 'Giddy up!' },
};

// Diamond layout: 1-2-3-4-3-2-1 cards per row
export const BOARD_LAYOUT = [1, 2, 3, 4, 3, 2, 1];
export const TOTAL_CARDS = BOARD_LAYOUT.reduce((a, b) => a + b, 0); // 16 cards

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  soundMode: 'game',
  pathwayAudio: true,
};
