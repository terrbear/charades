export interface GameState {
  currentCategory: string | null;
  categoryName: string | null; 
  currentWord: string | null;
  currentEmojis: string[];
  selectedEmojis: string[];
  usedWords: string[];
  score: number;
  timeRemaining: number;
  isGameActive: boolean;
  roundStartTime: number | null;
  showWordReveal?: {
    word: string;
    gifUrl: string;
    gifTitle: string;
  } | null;
}

export interface WebSocketMessage {
  type: 'GAME_STATE' | 'EMOJI_SELECTED' | 'EMOJI_DELETED' | 'CORRECT_ANSWER' | 'SKIP_WORD' | 'START_GAME' | 'END_GAME' | 'JOIN_ROOM' | 'WORD_ANSWERED' | 'HIDE_WORD_REVEAL';
  payload?: any;
  roomId?: string;
  deviceType?: 'controller' | 'display';
}

export interface RoomState {
  id: string;
  gameState: GameState;
  controller: boolean;
  display: boolean;
  lastActivity: number;
}
