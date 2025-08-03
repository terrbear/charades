# Emoji Charades App

A real-time emoji charades game that works across two devices - a controller (iPad) and a display (TV via AirPlay).

## Features

- 🎮 Two-device gameplay (Controller + Display)
- � QR code auto-joining (NEW!)
- �🔄 Real-time WebSocket communication
- 🎯 5 game categories with 5 words each (expandable to 50)
- 😀 25 random emojis in 5x5 grid
- ⏱️ 60-second game rounds
- 📊 Live scoring system
- 📱 Responsive design for different devices

## Categories

1. **Movies** - Snow White, Ghostbusters, Finding Nemo, Star Wars, The Lion King
2. **Video Games** - Super Mario, Minecraft, Pokemon, Pac-Man, Zelda
3. **American Brands** - McDonald's, Apple, Nike, Coca Cola, Disney
4. **Thanksgiving** - Turkey, Pumpkin Pie, Cranberry Sauce, Stuffing, Corn
5. **Sports** - Basketball, Football, Baseball, Soccer, Tennis

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Backend**: TypeScript WebSocket server
- **UI Components**: shadcn/ui
- **Real-time Communication**: WebSockets (ws library)
- **Styling**: Tailwind CSS with CSS variables

## Quick Start

### Option 1: Automatic Installation
```bash
chmod +x install.sh
./install.sh
```

### Option 2: Manual Installation
```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

## How to Play

### Setup
1. **Start the server**: Run `npm run dev`
2. **Option A - QR Code (Easy)**:
   - **Display Device** (TV): Go to `http://localhost:3000/display`
   - Click "🎮 Start New Game" to generate QR code
   - **Controller Device** (iPad): Scan the QR code to auto-join
3. **Option B - Manual**:
   - **Controller Device** (iPad): Go to `http://localhost:3000/controller`
   - **Display Device** (TV): Go to `http://localhost:3000/display`
   - **Connect**: Enter the Room ID shown on controller into the display

### Gameplay
1. **Choose Category**: Select one of 5 categories on the controller
2. **Build Clues**: Touch emojis from the 5x5 grid to create your clue
3. **Guess**: Other players guess the word based on emojis shown on display
4. **Score**: Use "They got it!" for points or "Skip" for new word
5. **Time Limit**: Each round lasts 60 seconds

### Controls
- **Controller**: Category selection, emoji grid, scoring buttons
- **Display**: Shows selected emojis, score, and timer
- **Delete**: Remove the most recently selected emoji
- **They got it!**: Award a point and get a new word
- **Skip**: Get a new word without scoring

## Project Structure

```
src/
├── app/                 # Next.js app router
│   ├── controller/      # Controller device interface (iPad)
│   ├── display/         # Display device interface (TV)
│   ├── api/             # API routes for WebSocket
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Home page
├── components/          # Reusable components
│   └── ui/              # shadcn/ui components
├── lib/                 # Utility functions
│   ├── websocket.ts     # WebSocket client logic
│   ├── game-data.ts     # Game categories and words
│   └── utils.ts         # General utilities
└── types/               # TypeScript type definitions
    └── game.ts          # Game-related types
```

## Game Data Structure

Each category contains words with corresponding emoji pools:
- **Categories**: 5 categories (movies, video games, brands, thanksgiving, sports)
- **Words per Category**: 5 words (easily expandable to 50)
- **Emojis per Word**: 25 unique emojis (no letters/text)
- **Grid Size**: 5x5 emoji selection grid

## WebSocket Communication

The app uses WebSocket messages for real-time communication:
- `JOIN_ROOM`: Connect device to game room
- `START_GAME`: Begin new game with category
- `EMOJI_SELECTED`: Add emoji to selection
- `EMOJI_DELETED`: Remove last emoji
- `CORRECT_ANSWER`: Award point and new word
- `SKIP_WORD`: Get new word without point
- `GAME_STATE`: Sync game state between devices
- `END_GAME`: Show final score

## Development

### Server Architecture
The WebSocket server is now built with TypeScript and directly imports game data from the UI's lib/categories files, ensuring consistency between frontend and backend.

### Adding More Words
Edit `src/lib/game-data.ts` to add more words to any category:
```typescript
{
  word: 'New Movie Title',
  emojis: ['🎬', '🍿', '⭐', /* ...22 more emojis */]
}
```

### Adding Categories
Add new categories to the `gameCategories` array:
```typescript
{
  id: 'new-category',
  name: 'New Category',
  words: [/* array of words with emojis */]
}
```

### WebSocket Configuration
- **Development**: Connects to `ws://localhost:8080`
- **Production**: Adapts to current hostname
- **Auto-reconnect**: 5 attempts with exponential backoff

## Deployment

1. **Build the app**: `npm run build`
2. **Start production**: `npm start`
3. **WebSocket**: Ensure port 8080 is available
4. **Network**: Both devices must be on same network

## Troubleshooting

### Connection Issues
- Ensure both devices are on the same WiFi network
- Check that port 8080 is not blocked by firewall
- Verify Room ID is entered correctly

### Game Not Starting
- Make sure WebSocket connection is established (green status)
- Try refreshing both devices
- Check browser console for errors

### Performance
- Use modern browsers (Chrome, Safari, Firefox)
- Ensure stable WiFi connection
- Close other apps on devices for better performance

## Browser Compatibility
- ✅ Chrome 80+
- ✅ Safari 13+
- ✅ Firefox 75+
- ✅ Edge 80+

## License
MIT License - feel free to modify and expand the game!
