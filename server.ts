import { WebSocketServer } from 'ws';
import {  GameWord, getCategoryById, getRandomWord } from './src/lib/game-data';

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
  showWordReveal?: {
    word: string;
    gifUrl: string;
    gifTitle: string;
  } | null;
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
    case 'HIDE_WORD_REVEAL':
      handleHideWordReveal(roomId);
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
    categoryName: category.name,
    currentWord: wordData.word,
    currentEmojis: emojis,
    selectedEmojis: [],
    usedWords: [...room.gameState.usedWords, wordData.word],
    timeRemaining: 180,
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

  const currentWord = room.gameState.currentWord;
  room.gameState.score += 1;

  // Show word reveal with GIF for 3 seconds
  showWordReveal(room, currentWord!, true);

  // Set timeout to continue to next word
  setTimeout(() => {
    proceedToNextWord(roomId);
  }, 3000);
}

function handleSkipWord(roomId: string, categoryId: string) {
  const room = rooms.get(roomId);
  if (!room || !room.gameState.isGameActive) return;

  const currentWord = room.gameState.currentWord;

  // Show word reveal with GIF for 3 seconds  
  showWordReveal(room, currentWord!, false);

  // Set timeout to continue to next word
  setTimeout(() => {
    proceedToNextWord(roomId);
  }, 3000);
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

async function showWordReveal(room: Room, word: string, wasCorrect: boolean) {
  try {
    // Try to fetch a GIF for the word
    const gifData = await fetchGiphyGif(word);
    
    if (gifData) {
      room.gameState.showWordReveal = {
        word: word,
        gifUrl: gifData.url,
        gifTitle: gifData.title
      };
    } else {
      // Fallback if no GIF found - still show the word
      room.gameState.showWordReveal = {
        word: word,
        gifUrl: '',
        gifTitle: word
      };
    }

    // Broadcast the word reveal
    broadcastToRoom(room.id, {
      type: 'GAME_STATE',
      payload: room.gameState
    });

    // Also send a word answered event
    broadcastToRoom(room.id, {
      type: 'WORD_ANSWERED',
      payload: { word, wasCorrect }
    });
  } catch (error) {
    console.error('Error showing word reveal:', error);
    // Continue without GIF but still show the word
    room.gameState.showWordReveal = {
      word: word,
      gifUrl: '',
      gifTitle: word
    };
    
    broadcastToRoom(room.id, {
      type: 'GAME_STATE',
      payload: room.gameState
    });

    // Still send the word answered event
    broadcastToRoom(room.id, {
      type: 'WORD_ANSWERED',
      payload: { word, wasCorrect }
    });
  }
}

function handleHideWordReveal(roomId: string) {
  const room = rooms.get(roomId);
  if (!room) return;

  room.gameState.showWordReveal = null;
  
  broadcastToRoom(roomId, {
    type: 'GAME_STATE',
    payload: room.gameState
  });

  // Continue to next word
  proceedToNextWord(roomId);
}

function proceedToNextWord(roomId: string) {
  const room = rooms.get(roomId);
  if (!room || !room.gameState.isGameActive) return;

  // Clear word reveal
  room.gameState.showWordReveal = null;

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

async function fetchGiphyGif(word: string) {
  try {
    const GIPHY_API_KEY = process.env.NEXT_PUBLIC_GIPHY_API_KEY || 'GlVGYHkr3WSBnllca54iNt0yFbjz7L65';
    
    // Format the word for better search results
    const searchQuery = formatWordForGiphySearch(word);
    const encodedQuery = encodeURIComponent(searchQuery + ' funny animated');
    
    const url = `https://api.giphy.com/v1/gifs/search?api_key=${GIPHY_API_KEY}&q=${encodedQuery}&limit=1&rating=pg&lang=en`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      console.error('GIPHY API error:', response.status, response.statusText);
      return null;
    }
    
    const data = await response.json();
    
    if (data.data && data.data.length > 0) {
      const gif = data.data[0];
      return {
        url: gif.images.fixed_height.url,
        title: gif.title || word
      };
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching GIF from GIPHY:', error);
    return null;
  }
}

function formatWordForGiphySearch(word: string): string {
  // Handle multi-word phrases
  const formattedWord = word.toLowerCase().trim();
  
  // For some common patterns, add context to improve search results
  const contextMap: { [key: string]: string } = {
    'snow white': 'snow white disney princess',
    'the little mermaid': 'little mermaid ariel disney',
    'lion king': 'lion king simba disney',
    'star wars': 'star wars jedi force',
    'harry potter': 'harry potter wizard hogwarts',
    'lord of the rings': 'lord rings gandalf frodo',
    'super mario': 'super mario nintendo game',
    'pokemon': 'pokemon pikachu anime',
    'apple': 'apple company iphone technology',
    'nike': 'nike swoosh just do it',
    'coca cola': 'coca cola coke soda',
    'thanksgiving': 'thanksgiving turkey gratitude',
    'football': 'american football nfl touchdown',
    'basketball': 'basketball nba dunk',
  };
  
  return contextMap[formattedWord] || formattedWord;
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
    timeRemaining: 180,
    isGameActive: false,
    roundStartTime: null,
    showWordReveal: null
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
