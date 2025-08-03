const { WebSocketServer } = require('ws');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const PORT = 8080;
const rooms = new Map();

// Import game data from the TypeScript files
// Since this is a Node.js server, we need to load the compiled JS or parse the TS files
let gameCategories = {};

// Function to load game data from TypeScript files
function loadGameData() {
  try {
    // Try to load from the built Next.js app first
    const gameDataPath = path.join(__dirname, '.next', 'server', 'chunks');
    
    // If that doesn't work, we'll create a simple data structure based on the TS files
    // For now, let's create a minimal structure and expand it
    gameCategories = {
      movies: {
        id: 'movies',
        name: 'Movies', 
        words: []
      },
      videogames: {
        id: 'videogames',
        name: 'Video Games',
        words: []
      },
      brands: {
        id: 'brands', 
        name: 'American Brands',
        words: []
      },
      thanksgiving: {
        id: 'thanksgiving',
        name: 'Thanksgiving',
        words: []
      },
      sports: {
        id: 'sports',
        name: 'Sports', 
        words: []
      }
    };

    // Try to dynamically import the category files
    loadCategoryData();
    
  } catch (error) {
    console.error('Error loading game data:', error);
    // Fallback to minimal data structure
  }
}

// Function to load category data from TypeScript files
function loadCategoryData() {
  const categoriesPath = path.join(__dirname, 'src', 'lib', 'categories');
  
  try {
    // Since we can't directly require TypeScript files, we'll need to use a different approach
    // For now, let's use require-ts or create a simple data loader
    
    // We'll use a workaround - create a simple JS file that exports the data
    // or use a runtime TypeScript loader
    
    console.log('Loading category data from:', categoriesPath);
    
    // Try to read the TypeScript files and extract data
    const movieFile = path.join(categoriesPath, 'movies.ts');
    const videogamesFile = path.join(categoriesPath, 'videogames.ts');
    const brandsFile = path.join(categoriesPath, 'brands.ts');
    const thanksgivingFile = path.join(categoriesPath, 'thanksgiving.ts');
    const sportsFile = path.join(categoriesPath, 'sports.ts');
    
    // For now, we'll populate with minimal data and let the specific category loaders handle details
    gameCategories.movies.words = loadWordsFromTSFile(movieFile);
    gameCategories.videogames.words = loadWordsFromTSFile(videogamesFile);
    gameCategories.brands.words = loadWordsFromTSFile(brandsFile);
    gameCategories.thanksgiving.words = loadWordsFromTSFile(thanksgivingFile);
    gameCategories.sports.words = loadWordsFromTSFile(sportsFile);
    
  } catch (error) {
    console.error('Error loading category data:', error);
  }
}

// Function to parse TypeScript files and extract word data
function loadWordsFromTSFile(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      console.warn('File not found:', filePath);
      return [];
    }
    
    const content = fs.readFileSync(filePath, 'utf8');
    const words = [];
    
    // Simple regex to extract word objects from the TypeScript file
    const wordRegex = /{\s*word:\s*['"`]([^'"`]+)['"`],\s*emojis:\s*\[([\s\S]*?)\]/g;
    
    let match;
    while ((match = wordRegex.exec(content)) !== null) {
      const word = match[1];
      const emojiString = match[2];
      
      // Extract emojis from the array string
      const emojiRegex = /['"`]([^'"`]+)['"`]/g;
      const emojis = [];
      let emojiMatch;
      while ((emojiMatch = emojiRegex.exec(emojiString)) !== null) {
        emojis.push(emojiMatch[1]);
      }
      
      if (emojis.length > 0) {
        words.push({ word, emojis });
      }
    }
    
    console.log(`Loaded ${words.length} words from ${path.basename(filePath)}`);
    return words;
    
  } catch (error) {
    console.error('Error parsing TypeScript file:', filePath, error);
    return [];
  }
}

// Initialize game data
loadGameData();

// Legacy structure for backward compatibility - convert from new structure
const legacyGameCategories = {
  movies: {
    id: 'movies',
    name: 'Movies',
    words: [
      {
        word: 'Snow White',
        emojis: ['🍎', '🍇', '🍓', '🌸', '🌹', '🌺', '🏔️', '🏰', '👑', '👗', '👸', '💎', '💐', '💍', '💫', '🔕', '🕊️', '🦋', '🦌', '🦢', '🧚', '❄️', '⭐', '🌟', '🎭']
      },
      {
        word: 'Ghostbusters',
        emojis: ['🌆', '🌙', '💥', '💨', '📞', '📡', '🔊', '🔋', '🔥', '🔫', '🏃', '🏢', '🎬', '🎯', '👨‍🔬', '🚗', '🚨', '🧪', '🦇', '⚗️', '⚡', '⭐', '🌪️', '🚫', '👻']
      },
      {
        word: 'Finding Nemo',
        emojis: ['🌊', '🌀', '🌍', '🌺', '💙', '🔍', '🏄', '🏖️', '🏝️', '👨‍👦', '🐋', '🐙', '🐚', '🐟', '🐠', '🐢', '🚢', '🤿', '🦀', '🦐', '🦈', '🦞', '🪸', '⚓', '🏊']
      },
      {
        word: 'Star Wars',
        emojis: ['🌌', '🌙', '🌟', '🌠', '💫', '🔥', '🔫', '🔮', '🏰', '🎭', '👑', '👨‍🚀', '👼', '👽', '🚀', '🛸', '🦅', '⚔️', '⚖️', '⚡', '⭐']
      },
      {
        word: 'The Lion King',
        emojis: ['🌅', '🌍', '🌙', '🌸', '🌟', '🌳', '🌿', '🍃', '🔥', '🎵', '👑', '👶', '🐆', '🐘', '🐗', '🦋', '🦏', '🦒', '🦓', '🦘', '🦢', '🪨', '☀️', '⭐', '🦁']
      },
      {
        word: 'Titanic',
        emojis: ['🌊', '🌙', '🌟', '💎', '💍', '💔', '💕', '🔥', '🏔️', '🎭', '🎵', '👑', '👗', '👫', '🚢', '🛟', '⚓', '⭐', '❄️', '💙', '🌹', '🥶']
      },
      {
        word: 'Frozen',
        emojis: ['🌨️', '🌟', '💎', '💙', '🔮', '🏔️', '🏰', '🎵', '👗', '👸', '🚪', '🛷', '🦌', '☃️', '⛄', '⭐', '❄️', '❤️', '🌬️', '✨', '🎭', '💫', '🌀']
      },
      {
        word: 'Avatar',
        emojis: ['🌍', '🌊', '🌳', '🌿', '🍃', '💙', '🔥', '🏹', '🎯', '👽', '🐲', '🐯', '🚁', '🛸', '🦋', '⚡', '⭐', '🌸', '💫', '🎭', '🌌']
      },
      {
        word: 'The Matrix',
        emojis: ['🌆', '💊', '💻', '📱', '🔋', '🔌', '🕶️', '👨‍💻', '🤖', '⚡', '⭐', '🌟', '💫', '🔥', '🔫', '🚀', '🛸', '🔮', '👽', '🎭']
      },
      {
        word: 'Jurassic Park',
        emojis: ['🌍', '🌳', '🌿', '🍃', '🔥', '🏝️', '🎯', '👨‍🔬', '🚁', '🚗', '🛟', '🦕', '🦖', '🦴', '🧬', '⚡', '⭐', '🌟', '💫', '🔬', '🧪', '💎', '🎭', '💥', '🌋']
      }
    ]
  },
  videogames: {
    id: 'videogames',
    name: 'Video Games',
    words: [
      {
        word: 'Super Mario',
        emojis: ['🍄', '⭐', '👨‍🔧', '🏰', '🐢', '🔥', '💰', '🎯', '🚀', '🌟', '🎮', '👑', '💎', '🌸', '🦘', '🔨', '🎪', '🏃', '💥', '🎭', '🌈', '🎨', '🎲', '🎊', '🏆']
      },
      {
        word: 'Minecraft',
        emojis: ['⛏️', '🧱', '🌍', '🔥', '💎', '🌳', '🐄', '🐷', '🐑', '🕷️', '🧟', '🏹', '⚔️', '🪓', '🛠️', '🌙', '⭐', '🌋', '💧', '🍞', '🥕', '🐔', '🥚', '🌱', '🔨']
      },
      {
        word: 'Pokemon',
        emojis: ['⚡', '🔥', '💧', '🌱', '🦋', '🐉', '⭐', '🎯', '🏆', '💎', '🌟', '🦅', '🐢', '🐭', '🐺', '🐻', '🦊', '🐱', '🐛', '🕷️', '🦇', '🐸', '🐍', '🦎', '🎮']
      },
      {
        word: 'Pac-Man',
        emojis: ['🟡', '👻', '🍒', '🔴', '🔵', '🟠', '🟣', '💥', '🎯', '⭐', '🏃', '🌟', '💎', '🎮', '🔊', '🎵', '💰', '🍓', '🍇', '🍊', '🍋', '🎪', '🎨', '🎭', '🎊']
      },
      {
        word: 'Zelda',
        emojis: ['⚔️', '🏹', '🛡️', '👑', '🔮', '🗝️', '🏰', '🧝', '⭐', '💎', '🌟', '🦅', '🌍', '🌳', '💧', '🔥', '⚡', '🌙', '🎭', '🎵', '🦋', '🌸', '🍃', '💫', '🗡️']
      }
    ]
  },
  brands: {
    id: 'brands',
    name: 'American Brands',
    words: [
      {
        word: 'McDonalds',
        emojis: ['🍟', '🍔', '🟡', '🔴', '🇺🇸', '🤡', '👑', '🥤', '🍎', '🧸', '🎪', '🌟', '⭐', '🎯', '🏃', '👶', '🎮', '🎊', '🎨', '🏆', '💰', '🎭', '🎵', '🍓', '🌈']
      },
      {
        word: 'Apple',
        emojis: ['🍎', '📱', '💻', '⌚', '🎧', '📷', '🖥️', '🎧', '⚡', '🚀', '💎', '🌟', '⭐', '🎯', '🔮', '💫', '✨', '🎭', '🎪', '🌈', '👑', '🔥', '🌈', '✨', '🚀']
      },
      {
        word: 'Nike',
        emojis: ['👟', '✅', '🏃', '⚡', '🏆', '🥇', '💪', '🔥', '⭐', '🌟', '🎯', '🏀', '⚽', '🏈', '🎾', '🏐', '🎨', '🌈', '💨', '🚀', '💫', '👑', '💎', '🦅', '✨']
      },
      {
        word: 'Coca Cola',
        emojis: ['🥤', '🔴', '⚪', '🥶', '🧊', '🎄', '🌟', '⭐', '🎊', '🎉', '🎭', '🔥', '🌍', '🎯', '💎', '👑', '🎭', '🎪', '🎨', '🌈', '💫', '✨', '🚀', '🦋', '🌸']
      },
      {
        word: 'Disney',
        emojis: ['🏰', '✨', '⭐', '🎭', '👸', '🤴', '🧚', '🦋', '🌟', '🎪', '🎠', '🎢', '🎡', '💫', '🌈', '👑', '👑', '💎', '🎵', '🎬', '🎊', '🎉', '🌸', '🌺', '💐']
      }
    ]
  },
  thanksgiving: {
    id: 'thanksgiving',
    name: 'Thanksgiving',
    words: [
      {
        word: 'Turkey',
        emojis: ['🦃', '🍗', '🔥', '🍽️', '👨‍🍳', '🏡', '👨‍👩‍👧‍👦', '🍞', '🥕', '🧈', '🥧', '🥧', '🍯', '🌿', '🍃', '🍂', '🧡', '🤎', '🟤', '🔴', '🟡', '⭐', '🌟', '🙏', '❤️']
      },
      {
        word: 'Pumpkin Pie',
        emojis: ['🎃', '🥧', '🧡', '🥛', '🥛', '🧈', '🥚', '🌟', '⭐', '🍂', '🏡', '🍽️', '🔥', '👨‍🍳', '🍽️', '🏡', '👨‍👩‍👧‍👦', '❤️', '🙏', '🎉', '🎉', '💫', '✨', '🤎', '🟤']
      },
      {
        word: 'Cranberry Sauce',
        emojis: ['🔴', '🍓', '🍯', '🍯', '🥄', '🍽️', '🦃', '🍗', '⭐', '⭐', '🔥', '👨‍🍳', '🏡', '👨‍👩‍👧‍👦', '❤️', '🙏', '🍃', '🍃', '🌿', '🧡', '💫', '💫', '✨', '🎊', '🎉']
      },
      {
        word: 'Stuffing',
        emojis: ['🍞', '🌿', '🥕', '🧅', '🥕', '🔥', '🍽️', '🦃', '🍗', '👨‍🍳', '🏡', '👨‍👩‍👧‍👦', '❤️', '🙏', '🌟', '⭐', '🍂', '🧡', '🧡', '🟤', '🤎', '✨', '✨', '🎊']
      },
      {
        word: 'Corn',
        emojis: ['🌽', '🟡', '🌱', '🌾', '🚜', '👨‍🌾', '🔥', '🧈', '🍽️', '🍽️', '🦃', '🍗', '👨‍🍳', '🏡', '👨‍👩‍👧‍👦', '❤️', '🙏', '🌟', '⭐', '🍃', '🍃', '🌿', '🧡', '✨', '✨']
      }
    ]
  },
  sports: {
    id: 'sports',
    name: 'Sports',
    words: [
      {
        word: 'Basketball',
        emojis: ['🏀', '🏆', '⭐', '🥇', '🔥', '💪', '🏃', '⚡', '🎯', '🌟', '👑', '💎', '🦅', '🚀', '💥', '🎊', '🎉', '🏟️', '👨‍💼', '👕', '🩳', '👟', '🥤', '📱', '📺']
      },
      {
        word: 'Football',
        emojis: ['🏈', '🏆', '⭐', '🥇', '🔥', '💪', '🏃', '⚡', '🎯', '🌟', '👑', '💎', '🦅', '🚀', '💥', '🎊', '🎉', '🏟️', '👨‍💼', '👕', '🩳', '👟', '🥤', '📱', '📺']
      },
      {
        word: 'Baseball',
        emojis: ['⚾', '🏆', '⭐', '🥇', '🔥', '💪', '🏃', '⚡', '🎯', '🌟', '👑', '💎', '🦅', '🚀', '💥', '🎊', '🎉', '🏟️', '👨‍💼', '👕', '🩳', '👟', '🥤', '📱', '📺']
      },
      {
        word: 'Soccer',
        emojis: ['⚽', '🏆', '⭐', '🥇', '🔥', '💪', '🏃', '⚡', '🎯', '🌟', '👑', '💎', '🦅', '🚀', '💥', '🎊', '🎉', '🏟️', '👨‍💼', '👕', '🩳', '👟', '🥤', '📱', '📺']
      },
      {
        word: 'Tennis',
        emojis: ['🎾', '🏆', '⭐', '🥇', '🔥', '💪', '🏃', '⚡', '🎯', '🌟', '👑', '💎', '🦅', '🚀', '💥', '🎊', '🎉', '🏟️', '👨‍💼', '👕', '🩳', '👟', '🥤', '📱', '📺']
      }
    ]
  }
};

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
    if (ws.roomId) {
      const room = rooms.get(ws.roomId);
      if (room) {
        room.clients.delete(ws);
        
        // If no clients left in room, clear timer and remove room
        if (room.clients.size === 0) {
          if (room.gameTimer) {
            clearInterval(room.gameTimer);
          }
          rooms.delete(ws.roomId);
        }
      }
    }
  });
});

function handleMessage(ws, message) {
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

function handleJoinRoom(ws, roomId, deviceType) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      id: roomId,
      gameState: createInitialGameState(),
      clients: new Set(),
      lastActivity: Date.now(),
      gameTimer: null
    });
  }

  const room = rooms.get(roomId);
  room.clients.add(ws);
  ws.roomId = roomId;
  ws.deviceType = deviceType;

  broadcastToRoom(roomId, {
    type: 'GAME_STATE',
    payload: room.gameState
  });
}

function handleStartGame(roomId, categoryId) {
  const room = rooms.get(roomId);
  if (!room) return;

  const category = gameCategories[categoryId];
  if (!category) return;

  // Clear any existing timer
  if (room.gameTimer) {
    clearInterval(room.gameTimer);
    room.gameTimer = null;
  }

  // Filter out used words
  const availableWords = category.words.filter(wordObj => !room.gameState.usedWords.includes(wordObj.word));
  
  if (availableWords.length === 0) {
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

  const wordObj = availableWords[Math.floor(Math.random() * availableWords.length)];
  const word = wordObj.word;
  let emojis = [...wordObj.emojis]; // Use the emojis from the word object

  room.gameState = {
    ...room.gameState,
    currentCategory: categoryId,
    currentWord: word,
    currentEmojis: emojis,
    selectedEmojis: [],
    usedWords: [...room.gameState.usedWords, word],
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

function handleEmojiSelected(roomId, emoji) {
  const room = rooms.get(roomId);
  if (!room || !room.gameState.isGameActive) return;

  room.gameState.selectedEmojis.push(emoji);
  broadcastToRoom(roomId, {
    type: 'GAME_STATE',
    payload: room.gameState
  });
}

function handleEmojiDeleted(roomId) {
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

function handleCorrectAnswer(roomId) {
  const room = rooms.get(roomId);
  if (!room || !room.gameState.isGameActive) return;

  room.gameState.score += 1;

  // Get new word from same category
  const words = gameCategories[room.gameState.currentCategory];
  if (words) {
    const availableWords = words.filter(word => !room.gameState.usedWords.includes(word));
    
    if (availableWords.length === 0) {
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
    
    const word = availableWords[Math.floor(Math.random() * availableWords.length)];
    let emojis;
    
    // Use word-specific emojis from our mappings
    emojis = generateWordEmojis(word);
    
    room.gameState.currentWord = word;
    room.gameState.currentEmojis = emojis;
    room.gameState.selectedEmojis = [];
    room.gameState.usedWords = [...room.gameState.usedWords, word];
  }

  broadcastToRoom(roomId, {
    type: 'GAME_STATE',
    payload: room.gameState
  });
}

function handleSkipWord(roomId, categoryId) {
  const room = rooms.get(roomId);
  if (!room || !room.gameState.isGameActive) return;

  const words = gameCategories[categoryId];
  if (words) {
    const availableWords = words.filter(word => !room.gameState.usedWords.includes(word));
    
    if (availableWords.length === 0) {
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
    
    const word = availableWords[Math.floor(Math.random() * availableWords.length)];
    let emojis;
    
    // Use word-specific emojis from our mappings
    emojis = generateWordEmojis(word);
    
    room.gameState.currentWord = word;
    room.gameState.currentEmojis = emojis;
    room.gameState.selectedEmojis = [];
    room.gameState.usedWords = [...room.gameState.usedWords, word];
  }

  broadcastToRoom(roomId, {
    type: 'GAME_STATE',
    payload: room.gameState
  });
}

function startGameTimer(roomId) {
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

function broadcastToRoom(roomId, message) {
  const room = rooms.get(roomId);
  if (!room) return;
  
  room.clients.forEach((client) => {
    if (client.readyState === 1) { // WebSocket.OPEN
      client.send(JSON.stringify(message));
    }
  });
}

// Game-specific emoji pools for video games
const videoGameEmojiPools = {
  'Super Mario': ['🍄', '⭐', '👨‍🔧', '🏰', '🐢', '🔥', '💰', '🎯', '🚀', '🌟', '🎮', '👑', '💎', '🌸', '🦘', '🔨', '🎪', '🏃', '💥', '🎭', '🌈', '🎨', '🎲', '🎊', '🏆', '🍯', '🌺', '🎪', '🎡', '🎠', '🌙', '☁️', '🏔️', '🌋', '🎈', '🎀', '🦆', '🐧', '🌻', '🌼', '🎵', '🎶', '💫', '✨', '🦋', '🕊️', '🌿', '🍃', '🌱'],
  'Minecraft': ['⛏️', '🧱', '🌍', '🔥', '💎', '🌳', '🐄', '🐷', '🐑', '🕷️', '🧟', '🏹', '⚔️', '🪓', '🛠️', '🌙', '⭐', '🌋', '💧', '🍞', '🥕', '🐔', '🥚', '🌱', '🔨', '🌾', '🪨', '🏠', '🏡', '🗻', '🌲', '🌿', '🍃', '☀️', '🌛', '💀', '🕯️', '🔦', '🧨', '💣', '⚡', '🌊', '❄️', '🧊', '🪣', '🚪', '🪟', '📦', '🎒'],
  'Pokemon': ['⚡', '🔥', '💧', '🌱', '🦋', '🐉', '⭐', '🎯', '🏆', '💎', '🌟', '🦅', '🐢', '🐭', '🐺', '🐻', '🦊', '🐱', '🐛', '🕷️', '🦇', '🐸', '🐍', '🦎', '🎮', '🏐', '⚽', '💊', '🎪', '🎡', '🌈', '🌸', '🌺', '🌻', '🌼', '🌷', '🌹', '🥀', '💮', '🏵️', '🌾', '🌿', '🍃', '🌱', '🌳', '🌲', '🎋', '🎍', '🗾'],
  'Pac-Man': ['🟡', '👻', '🍒', '🔴', '🔵', '🟠', '🟣', '💥', '🎯', '⭐', '🏃', '🌟', '💎', '🎮', '🔊', '🎵', '💰', '🍓', '🍇', '🍊', '🍋', '🎪', '🎨', '🎭', '🎊', '🎈', '🎀', '🎁', '🎂', '🍰', '🧁', '🍬', '🍭', '🍫', '🍩', '🍪', '🎶', '🎼', '🎹', '🔔', '🔕', '📢', '📣', '📯', '🎤', '🎧', '🎷', '🎺', '🎸'],
  'Zelda': ['⚔️', '🏹', '🛡️', '👑', '🔮', '🗝️', '🏰', '🧝', '⭐', '💎', '🌟', '🦅', '🌍', '🌳', '💧', '🔥', '⚡', '🌙', '🎭', '🎵', '🦋', '🌸', '🍃', '💫', '🗡️', '🛡️', '🏺', '📜', '🧙‍♂️', '🔱', '⚓', '🗻', '🏔️', '🌋', '🌊', '🌀', '🌪️', '⭐', '💫', '✨', '🌌', '🌠', '☄️', '🌑', '🌒', '🌓', '🌔', '🌕', '🌖'],
  'Tetris': ['🔲', '🔳', '🟦', '🟩', '🟨', '🟪', '🟫', '🔶', '🔷', '📱', '⭐', '🌟', '💎', '🎮', '🎯', '🏆', '💥', '🔥', '⚡', '💫', '🎊', '🎭', '🌈', '🎨', '✨', '🔻', '🔺', '🔸', '🔹', '🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '⚫', '⚪', '🟤', '📐', '📏', '🧮', '⚙️', '🔧', '🔩', '⚒️', '🛠️', '⛏️', '🔨', '🪚'],
  'Fortnite': ['🏗️', '🔫', '🛡️', '🏃', '💥', '🌪️', '🎯', '🏆', '👑', '⭐', '🌟', '💎', '🎮', '🔥', '⚡', '💰', '🚀', '🏖️', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '🦅', '🪂', '🚁', '✈️', '🎪', '🎡', '🎢', '🎠', '🎯', '🎲', '🃏', '🎨', '🎭', '🎪', '🎫', '🎟️', '🏝️', '🏞️', '🏜️', '🏕️', '⛺', '🏚️', '🏠', '🏡', '🏘️'],
  'Grand Theft Auto': ['🚗', '🔫', '💰', '🌆', '🏢', '👮', '🚓', '🎯', '💥', '🔥', '⚡', '⭐', '🌟', '💎', '🎮', '🎊', '🎭', '🌈', '💫', '✨', '🦅', '🌊', '🚀', '💪', '🏆', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🛻', '🚚', '🚛', '🚜', '🏍️', '🛵', '🚲', '🛴', '🛹', '🛼', '🚤', '⛵', '🛥️', '🚢', '⚓'],
  'Call of Duty': ['🔫', '💥', '⚡', '🎯', '🏆', '🔥', '💪', '🚀', '🌟', '⭐', '💎', '🎮', '🎊', '🎭', '🌈', '💫', '✨', '🦅', '🌊', '🌆', '🏃', '💰', '👑', '🛡️', '⚔️', '🪖', '🚁', '✈️', '🛩️', '💣', '🧨', '🎖️', '🏅', '🥇', '🥈', '🥉', '🏵️', '🎗️', '🏴', '🚩', '🏁', '🎌', '🏳️', '🔭', '🔬', '🧪', '⚗️', '🧬', '💊'],
  'World of Warcraft': ['⚔️', '🏰', '🧙‍♂️', '🐉', '🛡️', '👑', '💎', '🔮', '🏹', '⭐', '🌟', '🎮', '🔥', '⚡', '💫', '✨', '🦅', '🌊', '🎊', '🎭', '🌈', '🧝‍♂️', '💰', '🏆', '🗡️', '🪓', '🔱', '⚒️', '🛠️', '⛏️', '🪨', '🧱', '🏺', '📜', '📖', '📚', '🗝️', '🔐', '🔒', '🔓', '💰', '💴', '💵', '💶', '💷', '💸', '💳', '💎', '⚱️'],
  'The Sims': ['🏠', '👨‍👩‍👧‍👦', '💼', '💰', '🍽️', '🛏️', '🚿', '📺', '⭐', '🌟', '💎', '🎮', '🔥', '⚡', '💫', '✨', '🦅', '🌊', '🎊', '🎭', '🌈', '💕', '👑', '🏆', '🎨', '🛋️', '🪑', '🛏️', '🚪', '🪟', '🚽', '🛁', '🧼', '🧽', '🧴', '🧻', '🍳', '🍽️', '🥄', '🍴', '🔪', '🥢', '🍷', '🍸', '🍹', '🍺', '🍻', '☕', '🍵'],
  'Overwatch': ['🔫', '🛡️', '⚡', '🔥', '💥', '🎯', '🏆', '👑', '⭐', '🌟', '💎', '🎮', '🚀', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '🌆', '🏃', '💰', '⚔️', '🤖', '👽', '🛸', '⚗️', '🧪', '💊', '💉', '🩹', '🔬', '🔭', '📡', '📻', '📺', '📱', '💻', '⌨️', '🖱️', '🖥️', '💾', '💿', '📀', '🎧', '🎤', '🔊'],
  'League of Legends': ['⚔️', '🏰', '🐉', '👑', '💎', '🔮', '⚡', '🔥', '💥', '🎯', '🏆', '⭐', '🌟', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '🚀', '💰', '🗡️', '🛡️', '🏹', '🪓', '🔱', '⚒️', '🛠️', '⛏️', '🪨', '🧱', '🏺', '📜', '📖', '📚', '🗝️', '🔐', '🔒', '🔓', '🧙‍♂️', '🧙‍♀️', '🧝‍♂️', '🧝‍♀️', '🧚‍♂️', '🧚‍♀️', '🧞‍♂️'],
  'Counter-Strike': ['🔫', '💥', '🎯', '🏆', '💰', '🔥', '⚡', '💪', '🌟', '⭐', '💎', '🎮', '🚀', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '🌆', '🏃', '👑', '🛡️', '⚔️', '💣', '🧨', '🔪', '🪖', '🥽', '🎖️', '🏅', '🥇', '🥈', '🥉', '🏵️', '🎗️', '🏴', '🚩', '🏁', '🎌', '🏳️', '🔭', '🔬', '🧪', '⚗️', '🧬', '💊', '💉'],
  'Among Us': ['🚀', '👽', '🔪', '💀', '🔧', '⚡', '🎯', '🔥', '💥', '⭐', '🌟', '💎', '🎮', '🏆', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '👑', '💰', '🌆', '🛸', '🌌', '🌠', '☄️', '🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘', '🌙', '⭐', '💫', '✨', '🔬', '🧪', '⚗️', '🧬', '💊', '💉', '🩹', '🔋'],
  'Candy Crush': ['🍬', '🍭', '🍒', '🍓', '🍊', '🍋', '🍌', '🍇', '💎', '⭐', '🌟', '🎮', '🔥', '⚡', '💥', '🎯', '🏆', '💫', '✨', '🦅', '🌊', '🎊', '🎭', '🌈', '💰', '🍎', '🍑', '🥭', '🍍', '🥥', '🥝', '🫐', '🍈', '🥔', '🍠', '🧁', '🍰', '🎂', '🍮', '🍯', '🍼', '☕', '🍵', '🧃', '🥤', '🍹', '🍸', '🍷', '🍾'],
  'Angry Birds': ['🐦', '🐷', '💥', '🎯', '🔥', '⚡', '🏆', '⭐', '🌟', '💎', '🎮', '🚀', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '👑', '💰', '🌆', '🎨', '🎲', '🪃', '🏹', '🎪', '🎡', '🎢', '🎠', '🎈', '🎀', '🎁', '🎂', '🍰', '🧁', '🍬', '🍭', '🍫', '🍩', '🍪', '🎵', '🎶', '🎼', '🎹', '🔔', '🔕', '📢'],
  'Doom': ['👹', '🔫', '💥', '🔥', '⚡', '💀', '🎯', '🏆', '⭐', '🌟', '💎', '🎮', '🚀', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '👑', '💰', '🌆', '⚔️', '🗡️', '🛡️', '💣', '🧨', '👿', '😈', '🔴', '🟠', '🟡', '🔥', '💀', '☠️', '⚰️', '🪦', '🧟', '👻', '🦇', '🕷️', '🕸️', '🌋', '🌪️', '⛈️', '🌩️', '⚡'],
  'Street Fighter': ['🥊', '💥', '🔥', '⚡', '🎯', '🏆', '👑', '💪', '⭐', '🌟', '💎', '🎮', '🚀', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🥋', '⚔️', '🥇', '🥈', '🥉', '🏅', '🎖️', '🏵️', '🎗️', '🏴', '🚩', '🏁', '🎌', '🏳️', '👊', '✊', '👍', '👎', '👌', '✌️', '🤞', '🤜', '🤛', '👏', '🙌', '👐', '🤲'],
  'Mortal Kombat': ['💀', '🥊', '⚔️', '💥', '🔥', '⚡', '🎯', '🏆', '👑', '💪', '⭐', '🌟', '💎', '🎮', '🚀', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🗡️', '🛡️', '🔪', '🗡️', '⚔️', '🛡️', '🪓', '🔱', '⚒️', '🛠️', '⛏️', '💣', '🧨', '👿', '😈', '☠️', '⚰️', '🪦', '🧟', '👻', '🦇', '🕷️', '🕸️', '🌋', '🌪️', '⛈️'],
  'FIFA': ['⚽', '🏆', '🥅', '🏟️', '👑', '🥇', '🔥', '⚡', '🎯', '💪', '⭐', '🌟', '💎', '🎮', '🚀', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🏃', '🥈', '🥉', '🏅', '🎖️', '🏵️', '🎗️', '🏴', '🚩', '🏁', '🎌', '🏳️', '🌍', '🌎', '🌏', '🗺️', '🏝️', '🏞️', '🏜️', '🏕️', '⛺', '🏚️', '🏠', '🏡', '🏘️'],
  'Madden NFL': ['🏈', '🏆', '🏟️', '👑', '🥇', '🔥', '⚡', '🎯', '💪', '⭐', '🌟', '💎', '🎮', '🚀', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🏃', '🥅', '🥈', '🥉', '🏅', '🎖️', '🏵️', '🎗️', '🏴', '🚩', '🏁', '🎌', '🏳️', '⛩️', '🎪', '🎡', '🎢', '🎠', '🎈', '🎀', '🎁', '🎂', '🍰', '🧁', '🍬', '🍭'],
  'NBA 2K': ['🏀', '🏆', '🏟️', '👑', '🥇', '🔥', '⚡', '🎯', '💪', '⭐', '🌟', '💎', '🎮', '🚀', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🏃', '🥅', '🥈', '🥉', '🏅', '🎖️', '🏵️', '🎗️', '🏴', '🚩', '🏁', '🎌', '🏳️', '⛩️', '🎪', '🎡', '🎢', '🎠', '🎈', '🎀', '🎁', '🎂', '🍰', '🧁', '🍬', '🍭'],
  'Halo': ['👽', '🚀', '🔫', '⚡', '🔥', '💥', '🎯', '🏆', '👑', '⭐', '🌟', '💎', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🛡️', '⚔️', '🛸', '🌌', '🌠', '☄️', '🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘', '🌙', '⭐', '💫', '✨', '🔬', '🧪', '⚗️', '🧬', '💊', '💉', '🩹', '🔋'],
  'Resident Evil': ['🧟', '💀', '🔫', '🔦', '🏠', '💊', '🔥', '⚡', '💥', '🎯', '🏆', '⭐', '🌟', '💎', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🏚️', '🏠', '🏡', '🏘️', '🏢', '🏣', '🏤', '🏥', '🏦', '🏨', '🏩', '🏪', '🏫', '🏬', '🏭', '🏯', '🏰', '🗼', '🗽', '⛪', '🕌', '🛕', '🕍', '⛩️'],
  'Silent Hill': ['👻', '🌫️', '🔦', '🏠', '💀', '🔥', '⚡', '💥', '🎯', '🏆', '⭐', '🌟', '💎', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🌙', '🌚', '🌛', '🌜', '🌝', '🌞', '🌟', '💫', '✨', '🌌', '🌠', '☄️', '🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘', '🌙', '⭐', '💫', '✨', '🔮'],
  'Final Fantasy': ['⚔️', '🐉', '👑', '💎', '🔮', '⚡', '🔥', '💥', '🎯', '🏆', '⭐', '🌟', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🧙‍♂️', '🗡️', '🛡️', '🏹', '🪓', '🔱', '⚒️', '🛠️', '⛏️', '🪨', '🧱', '🏺', '📜', '📖', '📚', '🗝️', '🔐', '🔒', '🔓', '🧙‍♀️', '🧝‍♂️', '🧝‍♀️', '🧚‍♂️', '🧚‍♀️', '🧞‍♂️'],
  'Metal Gear Solid': ['🤖', '🔫', '🎯', '⚡', '🔥', '💥', '🏆', '👑', '⭐', '🌟', '💎', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🚀', '🛡️', '⚔️', '🔬', '🧪', '⚗️', '🧬', '💊', '💉', '🩹', '🔋', '🔌', '💡', '🔦', '🕯️', '🪔', '📡', '📻', '📺', '📱', '💻', '⌨️', '🖱️', '🖥️', '💾', '💿', '📀'],
  'Assassins Creed': ['🗡️', '🏰', '👑', '⚔️', '🔥', '⚡', '💥', '🎯', '🏆', '⭐', '🌟', '💎', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🛡️', '🧝‍♂️', '🏹', '🪓', '🔱', '⚒️', '🛠️', '⛏️', '🪨', '🧱', '🏺', '📜', '📖', '📚', '🗝️', '🔐', '🔒', '🔓', '🧙‍♂️', '🧙‍♀️', '🧝‍♀️', '🧚‍♂️', '🧚‍♀️', '🧞‍♂️', '🧞‍♀️'],
  'God of War': ['⚔️', '🔥', '⚡', '💥', '👑', '🏆', '💪', '🎯', '⭐', '🌟', '💎', '🎮', '🚀', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🛡️', '🗡️', '🧙‍♂️', '🐉', '👹', '😈', '💀', '☠️', '⚰️', '🪦', '🧟', '👻', '🦇', '🕷️', '🕸️', '🌋', '🌪️', '⛈️', '🌩️', '⚡', '🔱', '⚒️', '🛠️', '⛏️', '🪓', '🗡️'],
  'Dark Souls': ['💀', '⚔️', '🔥', '👑', '💎', '⚡', '💥', '🎯', '🏆', '⭐', '🌟', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🛡️', '🗡️', '🧙‍♂️', '🐉', '👹', '😈', '☠️', '⚰️', '🪦', '🧟', '👻', '🦇', '🕷️', '🕸️', '🌋', '🌪️', '⛈️', '🌩️', '⚡', '🔱', '⚒️', '🛠️', '⛏️', '🪓', '🗡️', '🛡️'],
  'Skyrim': ['🐉', '⚔️', '🏰', '👑', '💎', '🔮', '🔥', '⚡', '💥', '🎯', '🏆', '⭐', '🌟', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🧙‍♂️', '🗡️', '🛡️', '🏹', '🪓', '🔱', '⚒️', '🛠️', '⛏️', '🪨', '🧱', '🏺', '📜', '📖', '📚', '🗝️', '🔐', '🔒', '🔓', '🧙‍♀️', '🧝‍♂️', '🧝‍♀️', '🧚‍♂️', '🧚‍♀️', '🧞‍♂️'],
  'Fallout': ['☢️', '🔫', '🤖', '💥', '🔥', '⚡', '🎯', '🏆', '👑', '⭐', '🌟', '💎', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🚀', '⚔️', '🛡️', '💣', '🧨', '🔬', '🧪', '⚗️', '🧬', '💊', '💉', '🩹', '🔋', '🔌', '💡', '🔦', '🕯️', '🪔', '📡', '📻', '📺', '📱', '💻', '⌨️', '🖱️', '🖥️'],
  'Bioshock': ['🌊', '🔫', '⚡', '🔥', '💥', '🎯', '🏆', '👑', '⭐', '🌟', '💎', '🎮', '💪', '🦅', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🚀', '🛡️', '⚔️', '🤖', '🔬', '🧪', '⚗️', '🧬', '💊', '💉', '🩹', '🔋', '🔌', '💡', '🔦', '🕯️', '🪔', '📡', '📻', '📺', '📱', '💻', '⌨️', '🖱️', '🖥️', '💾', '💿'],
  'Portal': ['🌀', '🔫', '🤖', '⚡', '🔥', '💥', '🎯', '🏆', '👑', '⭐', '🌟', '💎', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🚀', '🔮', '🔬', '🧪', '⚗️', '🧬', '💊', '💉', '🩹', '🔋', '🔌', '💡', '🔦', '🕯️', '🪔', '📡', '📻', '📺', '📱', '💻', '⌨️', '🖱️', '🖥️', '💾', '💿'],
  'Half Life': ['👽', '🔫', '⚡', '🔥', '💥', '🎯', '🏆', '👑', '⭐', '🌟', '💎', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🚀', '🛡️', '⚔️', '🔬', '🧪', '⚗️', '🧬', '💊', '💉', '🩹', '🔋', '🔌', '💡', '🔦', '🕯️', '🪔', '📡', '📻', '📺', '📱', '💻', '⌨️', '🖱️', '🖥️', '💾', '💿', '📀'],
  'Diablo': ['👹', '⚔️', '🔥', '⚡', '💥', '💀', '👑', '💎', '🎯', '🏆', '⭐', '🌟', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🛡️', '🗡️', '🐉', '😈', '☠️', '⚰️', '🪦', '🧟', '👻', '🦇', '🕷️', '🕸️', '🌋', '🌪️', '⛈️', '🌩️', '⚡', '🔱', '⚒️', '🛠️', '⛏️', '🪓', '🗡️', '🛡️', '🔮'],
  'Starcraft': ['👽', '🚀', '⚡', '🔥', '💥', '🎯', '🏆', '👑', '⭐', '🌟', '💎', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🤖', '🛡️', '⚔️', '🛸', '🌌', '🌠', '☄️', '🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘', '🌙', '⭐', '💫', '✨', '🔬', '🧪', '⚗️', '🧬', '💊', '💉', '🩹'],
  'Warcraft': ['⚔️', '🏰', '🧙‍♂️', '🐉', '👑', '💎', '🔮', '🔥', '⚡', '💥', '🎯', '🏆', '⭐', '🌟', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🗡️', '🛡️', '🏹', '🪓', '🔱', '⚒️', '🛠️', '⛏️', '🪨', '🧱', '🏺', '📜', '📖', '📚', '🗝️', '🔐', '🔒', '🔓', '🧙‍♀️', '🧝‍♂️', '🧝‍♀️', '🧚‍♂️', '🧚‍♀️', '🧞‍♂️'],
  'Sonic': ['⭐', '⚡', '🔥', '💨', '🏃', '💍', '🌟', '💎', '🎮', '🏆', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '👑', '🎯', '💥', '🚀', '💪', '🌀', '🌪️', '⛈️', '🌩️', '⚡', '🔵', '🟦', '🔷', '🔹', '💙', '🌌', '🌠', '☄️', '🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘', '🌙', '🎵', '🎶'],
  'Donkey Kong': ['🍌', '🥨', '🏃', '⚡', '🔥', '💥', '🎯', '🏆', '👑', '⭐', '🌟', '💎', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🚀', '🪃', '🏹', '🎪', '🎡', '🎢', '🎠', '🎈', '🎀', '🎁', '🎂', '🍰', '🧁', '🍬', '🍭', '🍫', '🍩', '🍪', '🎵', '🎶', '🎼', '🎹', '🔔', '🔕', '📢', '🎨'],
  'Crash Bandicoot': ['🍎', '🏃', '💨', '⚡', '🔥', '💥', '🎯', '🏆', '👑', '⭐', '🌟', '💎', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🚀', '🌀', '🌪️', '⛈️', '🌩️', '⚡', '🟠', '🟡', '🔶', '🔸', '🧡', '💛', '🌌', '🌠', '☄️', '🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘', '🌙', '🎵', '🎶'],
  'Spyro': ['', '💎', '⚡', '💥', '🎯', '🏆', '👑', '⭐', '🌟', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🚀', '🛡️', '⚔️', '🔮', '🟣', '🟪', '🔷', '🔹', '💜', '🌌', '🌠', '☄️', '🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘', '🌙', '⭐', '💫', '✨', '🔵', '🟦', '💙', '🎭', '🎪'],
  'Tomb Raider': ['🏺', '💎', '🔫', '🏃‍♀️', '⚡', '🔥', '💥', '🎯', '🏆', '👑', '⭐', '🌟', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🚀', '🗡️', '🏹', '🪓', '🔱', '⚒️', '🛠️', '⛏️', '🪨', '🧱', '📜', '📖', '📚', '🗝️', '🔐', '🔒', '🔓', '🏔️', '🗻', '🌋', '🏜️', '🏞️', '🏕️', '⛺', '🏚️'],
  'Uncharted': ['🏺', '💎', '🔫', '🏃', '⚡', '🔥', '💥', '🎯', '🏆', '👑', '⭐', '🌟', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🚀', '⚔️', '🏹', '🪓', '🔱', '⚒️', '🛠️', '⛏️', '🪨', '🧱', '📜', '📖', '📚', '🗝️', '🔐', '🔒', '🔓', '🏔️', '🗻', '🌋', '🏜️', '🏞️', '🏕️', '⛺', '🏚️'],
  'The Last of Us': ['🧟', '🔫', '💀', '🌱', '⚡', '🔥', '💥', '🎯', '🏆', '👑', '⭐', '🌟', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🚀', '🛡️', '🏠', '🏡', '🏘️', '🏢', '🏣', '🏤', '🏥', '🏦', '🏨', '🏩', '🏪', '🏫', '🏬', '🏭', '🏯', '🏰', '🗼', '🗽', '⛪', '🕌', '🛕', '🕍', '⛩️'],
  'Red Dead Redemption': ['🤠', '🔫', '🐎', '🌵', '⚡', '🔥', '💥', '🎯', '🏆', '👑', '⭐', '🌟', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🚀', '⚔️', '🗡️', '🛡️', '🏹', '🪓', '🔱', '⚒️', '🛠️', '⛏️', '🪨', '🧱', '🏺', '📜', '📖', '📚', '🗝️', '🔐', '🔒', '🔓', '🏔️', '🗻', '🌋', '🏜️', '🏞️'],
  'Rocket League': ['🚗', '⚽', '🚀', '⚡', '🔥', '💥', '🎯', '🏆', '👑', '⭐', '🌟', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🏃', '🥅', '🏁', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🛻', '🚚', '🚛', '🚜', '🏍️', '🛵', '🚲', '🛴', '🛹', '🛼', '🚤', '⛵', '🛥️', '🚢', '⚓'],
  'Fall Guys': ['👥', '🏃', '🏆', '👑', '⚡', '🔥', '💥', '🎯', '⭐', '🌟', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🚀', '🥇', '🎪', '🎨', '🎡', '🎢', '🎠', '🎈', '🎀', '🎁', '🎂', '🍰', '🧁', '🍬', '🍭', '🍫', '🍩', '🍪', '🎵', '🎶', '🎼', '🎹', '🔔', '🔕', '📢', '📣', '📯', '🎤'],
  'Apex Legends': ['🔫', '🛡️', '⚡', '🔥', '💥', '🎯', '🏆', '👑', '⭐', '🌟', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🚀', '💎', '⚔️', '🏃', '🗡️', '🏹', '🪓', '🔱', '⚒️', '🛠️', '⛏️', '🪨', '🧱', '🏺', '📜', '📖', '📚', '🗝️', '🔐', '🔒', '🔓', '🏔️', '🗻', '🌋', '🏜️', '🏞️', '🏕️', '⛺'],
  'Valorant': ['🔫', '💥', '⚡', '🔥', '🎯', '🏆', '👑', '⭐', '🌟', '🎮', '💪', '🦅', '🌊', '🎊', '🎭', '🌈', '💫', '✨', '💰', '🌆', '🚀', '💎', '⚔️', '🏃', '🛡️', '🗡️', '🏹', '🪓', '🔱', '⚒️', '🛠️', '⛏️', '🪨', '🧱', '🏺', '📜', '📖', '📚', '🗝️', '🔐', '🔒', '🔓', '🏔️', '🗻', '🌋', '🏜️', '🏞️', '🏕️', '⛺']
};

function generateRandomEmojis() {
  const allEmojis = [
    '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇',
    '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚',
    '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🥸',
    '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️',
    '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯',
    '🦁', '🐮', '🐷', '🐽', '🐸', '🐵', '🙈', '🙉', '🙊', '🐒',
    '🍎', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒',
    '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🍆', '🥑', '🥦', '🥬',
    '⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱'
  ];
  
  const shuffled = allEmojis.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 25);
}

function generateVideoGameEmojis(gameName) {
  // Use the same logic as generateWordEmojis now
  return generateWordEmojis(gameName);
}

// NEW FUNCTION: Generate emojis using word-specific mappings
function generateWordEmojis(word) {
  // Check if we have specific emojis for this word
  if (wordEmojiMappings[word]) {
    return [...wordEmojiMappings[word]]; // Return a copy of the specific emoji array
  }
  
  // Fallback to random emojis if word not found in mappings
  return generateRandomEmojis();
}

function createInitialGameState() {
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
  
  for (const [roomId, room] of rooms.entries()) {
    if (now - room.lastActivity > oneHour) {
      console.log(`Cleaning up inactive room: ${roomId}`);
      
      // Clear any active game timer
      if (room.gameTimer) {
        clearInterval(room.gameTimer);
      }
      
      rooms.delete(roomId);
    }
  }
}, oneHour);
