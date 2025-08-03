import { WebSocketServer } from 'ws';
import { v4 as uuidv4 } from 'uuid';
import { gameCategories, GameCategory, GameWord, getCategoryById, getRandomWord } from './src/lib/game-data';

const PORT = 8080;
const rooms = new Map();

interface Room {
  id: string;
  gameState: GameState;
  clients: Set<any>;
  lastActivity: number;
  gameTimer: NodeJS.Timeout | null;
}

interface GameState {
  currentCategory: string | null;
  currentWord: string | null;
  currentEmojis: string[];
  selectedEmojis: string[];
  usedWords: string[];
  score: number;
  timeRemaining: number;
  isGameActive: boolean;
  roundStartTime: number | null;
}

// Create WebSocket server
const wss = new WebSocketServer({ port: PORT });

console.log(`🚀 WebSocket server running on port ${PORT}`);

wss.on('connection', (ws) => {
  console.log('New WebSocket connection');
  
  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data.toString());
      handleMessage(ws, message);
    } catch (error) {
      console.error('Error parsing message:', error);
    }
  });

  ws.on('close', () => {
    console.log('WebSocket connection closed');
    
    // Remove client from room when disconnected
    if ((ws as any).roomId) {
      const room = rooms.get((ws as any).roomId);
      if (room) {
        room.clients.delete(ws);
        
        // If no clients left in room, clear timer and remove room
        if (room.clients.size === 0) {
          if (room.gameTimer) {
            clearInterval(room.gameTimer);
          }
          rooms.delete((ws as any).roomId);
        }
      }
    }
  });
});

function handleMessage(ws: any, message: any) {
  const { type, payload, roomId, deviceType } = message;

  switch (type) {
    case 'JOIN_ROOM':
      handleJoinRoom(ws, roomId, deviceType);
      break;
    case 'START_GAME':
      handleStartGame(roomId, payload.categoryId);
      break;
    case 'EMOJI_SELECTED':
      handleEmojiSelected(roomId, payload.emoji);
      break;
    case 'EMOJI_DELETED':
      handleEmojiDeleted(roomId);
      break;
    case 'CORRECT_ANSWER':
      handleCorrectAnswer(roomId);
      break;
    case 'SKIP_WORD':
      handleSkipWord(roomId, payload.categoryId);
      break;
  }
}

function handleJoinRoom(ws: any, roomId: string, deviceType: string) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      id: roomId,
      gameState: createInitialGameState(),
      clients: new Set(),
      lastActivity: Date.now(),
      gameTimer: null
    });
  }

  const room = rooms.get(roomId)!;
  room.clients.add(ws);
  (ws as any).roomId = roomId;
  (ws as any).deviceType = deviceType;

  broadcastToRoom(roomId, {
    type: 'GAME_STATE',
    payload: room.gameState
  });
}

function handleStartGame(roomId: string, categoryId: string) {
  const room = rooms.get(roomId);
  if (!room) return;

  const category = getCategoryById(categoryId);
  if (!category) return;

  // Clear any existing timer
  if (room.gameTimer) {
    clearInterval(room.gameTimer);
    room.gameTimer = null;
  }

  // Reset the game state for a fresh start
  room.gameState.usedWords = [];
  room.gameState.score = 0;

  // Get a random word from the category that hasn't been used
  const wordData = getRandomWord(category, room.gameState.usedWords);
  
  if (!wordData) {
    // All words used - end game early
    room.gameState.isGameActive = false;
    broadcastToRoom(roomId, {
      type: 'END_GAME',
      payload: { 
        finalScore: room.gameState.score,
        reason: 'All words completed!'
      }
    });
    return;
  }

  // Get emojis for this word (shuffled)
  const emojis = getRandomEmojis(wordData, 25);

  room.gameState = {
    ...room.gameState,
    currentCategory: categoryId,
    currentWord: wordData.word,
    currentEmojis: emojis,
    selectedEmojis: [],
    usedWords: [...room.gameState.usedWords, wordData.word],
    timeRemaining: 60,
    isGameActive: true,
    roundStartTime: Date.now()
  };

  broadcastToRoom(roomId, {
    type: 'GAME_STATE',
    payload: room.gameState
  });

  startGameTimer(roomId);
}

function handleEmojiSelected(roomId: string, emoji: string) {
  const room = rooms.get(roomId);
  if (!room || !room.gameState.isGameActive) return;

  room.gameState.selectedEmojis.push(emoji);
  broadcastToRoom(roomId, {
    type: 'GAME_STATE',
    payload: room.gameState
  });
}

function handleEmojiDeleted(roomId: string) {
  const room = rooms.get(roomId);
  if (!room || !room.gameState.isGameActive) return;

  if (room.gameState.selectedEmojis.length > 0) {
    room.gameState.selectedEmojis.pop();
    broadcastToRoom(roomId, {
      type: 'GAME_STATE',
      payload: room.gameState
    });
  }
}

function handleCorrectAnswer(roomId: string) {
  const room = rooms.get(roomId);
  if (!room || !room.gameState.isGameActive) return;

  room.gameState.score += 1;

  // Get new word from same category
  const category = getCategoryById(room.gameState.currentCategory!);
  if (category) {
    const wordData = getRandomWord(category, room.gameState.usedWords);
    
    if (!wordData) {
      // All words used - end game early
      room.gameState.isGameActive = false;
      
      // Clear the timer
      if (room.gameTimer) {
        clearInterval(room.gameTimer);
        room.gameTimer = null;
      }
      
      broadcastToRoom(roomId, {
        type: 'END_GAME',
        payload: { 
          finalScore: room.gameState.score,
          reason: 'All words completed!'
        }
      });
      return;
    }
    
    // Get emojis for the new word
    const emojis = getRandomEmojis(wordData, 25);
    
    room.gameState.currentWord = wordData.word;
    room.gameState.currentEmojis = emojis;
    room.gameState.selectedEmojis = [];
    room.gameState.usedWords = [...room.gameState.usedWords, wordData.word];
  }

  broadcastToRoom(roomId, {
    type: 'GAME_STATE',
    payload: room.gameState
  });
}

function handleSkipWord(roomId: string, categoryId: string) {
  const room = rooms.get(roomId);
  if (!room || !room.gameState.isGameActive) return;

  const category = getCategoryById(categoryId);
  if (category) {
    const wordData = getRandomWord(category, room.gameState.usedWords);
    
    if (!wordData) {
      // All words used - end game early
      room.gameState.isGameActive = false;
      
      // Clear the timer
      if (room.gameTimer) {
        clearInterval(room.gameTimer);
        room.gameTimer = null;
      }
      
      broadcastToRoom(roomId, {
        type: 'END_GAME',
        payload: { 
          finalScore: room.gameState.score,
          reason: 'All words completed!'
        }
      });
      return;
    }
    
    // Get emojis for the new word
    const emojis = getRandomEmojis(wordData, 25);
    
    room.gameState.currentWord = wordData.word;
    room.gameState.currentEmojis = emojis;
    room.gameState.selectedEmojis = [];
    room.gameState.usedWords = [...room.gameState.usedWords, wordData.word];
  }

  broadcastToRoom(roomId, {
    type: 'GAME_STATE',
    payload: room.gameState
  });
}

function startGameTimer(roomId: string) {
  const room = rooms.get(roomId);
  if (!room) return;

  // Clear any existing timer for this room
  if (room.gameTimer) {
    clearInterval(room.gameTimer);
  }

  const interval = setInterval(() => {
    const room = rooms.get(roomId);
    if (!room || !room.gameState.isGameActive) {
      clearInterval(interval);
      return;
    }

    room.gameState.timeRemaining = Math.max(0, room.gameState.timeRemaining - 1);

    if (room.gameState.timeRemaining <= 0) {
      room.gameState.isGameActive = false;
      clearInterval(interval);
      room.gameTimer = null;
      
      broadcastToRoom(roomId, {
        type: 'END_GAME',
        payload: { 
          finalScore: room.gameState.score,
          reason: 'Time\'s up!'
        }
      });
    } else {
      broadcastToRoom(roomId, {
        type: 'GAME_STATE',
        payload: room.gameState
      });
    }
  }, 1000);

  // Store the timer reference so we can clear it later
  room.gameTimer = interval;
}

function broadcastToRoom(roomId: string, message: any) {
  const room = rooms.get(roomId);
  if (!room) return;
  
  room.clients.forEach((client: any) => {
    if (client.readyState === 1) { // WebSocket.OPEN
      client.send(JSON.stringify(message));
    }
  });
}

// Helper function to get random emojis from a word (shuffled)
function getRandomEmojis(word: GameWord, count: number = 25): string[] {
  const shuffled = [...word.emojis].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function createInitialGameState(): GameState {
  return {
    currentCategory: null,
    currentWord: null,
    currentEmojis: [],
    selectedEmojis: [],
    usedWords: [],
    score: 0,
    timeRemaining: 60,
    isGameActive: false,
    roundStartTime: null
  };
}

const oneHour = 60 * 60 * 1000;

// Clean up old rooms every hour
setInterval(() => {
  const now = Date.now();
  
  rooms.forEach((room, roomId) => {
    if (now - room.lastActivity > oneHour) {
      console.log(`Cleaning up inactive room: ${roomId}`);
      
      // Clear any active game timer
      if (room.gameTimer) {
        clearInterval(room.gameTimer);
      }
      
      rooms.delete(roomId);
    }
  });
}, oneHour);
