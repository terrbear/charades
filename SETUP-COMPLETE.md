# 🎮 Emoji Charades - SETUP COMPLETE! 

## ✅ What's Been Built

Your emoji charades app is now complete with:

- **🎯 5 Categories**: Movies, Video Games, American Brands, Thanksgiving, Sports
- **📝 5 Words per Category**: Ready to play, easily expandable to 50+ words
- **😀 25 Random Emojis**: Generated for each word (no letters/text)
- **📱 Controller Interface**: iPad-optimized with 5x5 emoji grid
- **📺 Display Interface**: TV-optimized via AirPlay
- **🔄 Real-time Communication**: WebSocket server for instant sync
- **⏱️ 60-second Rounds**: With live scoring and timing
- **🎨 Beautiful UI**: Using Tailwind CSS and responsive design

## 🚀 Quick Start

### 1. Install Dependencies
```bash
# Option A: Use the install script
chmod +x install.sh
./install.sh

# Option B: Manual installation
npm install
```

### 2. Start the App
```bash
# Start both Next.js and WebSocket server
npm run dev

# Or start them separately
npm run dev:next    # Next.js on http://localhost:3000
npm run dev:server  # WebSocket on ws://localhost:8080
```

### 3. Play the Game!
1. **Controller (iPad)**: Go to `http://localhost:3000/controller`
2. **Display (TV)**: Go to `http://localhost:3000/display`
3. **Connect**: Enter Room ID from controller into display
4. **Play**: Choose category, select emojis, guess words!

## 🎯 Game Categories & Words

### 🎬 Movies
- Snow White, Ghostbusters, Finding Nemo, Star Wars, The Lion King

### 🎮 Video Games  
- Super Mario, Minecraft, Pokemon, Pac-Man, Zelda

### 🏢 American Brands
- McDonald's, Apple, Nike, Coca Cola, Disney

### 🦃 Thanksgiving
- Turkey, Pumpkin Pie, Cranberry Sauce, Stuffing, Corn

### ⚽ Sports
- Basketball, Football, Baseball, Soccer, Tennis

## 🔧 Technical Details

### Project Structure
```
📁 emoji-charades/
├── 📁 src/app/
│   ├── 📱 controller/     # iPad interface
│   ├── 📺 display/        # TV interface  
│   └── 🏠 page.tsx        # Home page
├── 📁 src/components/ui/  # UI components
├── 📁 src/lib/           # Game logic & WebSocket
├── 📁 src/types/         # TypeScript types
├── 🔌 server.js          # WebSocket server
└── 📋 package.json       # Dependencies
```

### WebSocket Messages
- `JOIN_ROOM` - Connect device to game
- `START_GAME` - Begin with selected category  
- `EMOJI_SELECTED` - Add emoji to selection
- `CORRECT_ANSWER` - Award point, new word
- `SKIP_WORD` - New word without point
- `END_GAME` - Show final score

### Technology Stack
- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Real-time**: WebSocket server (ws library)
- **UI**: Custom components inspired by shadcn/ui
- **Styling**: CSS variables with Tailwind

## 🎮 How to Play

1. **Setup Phase**
   - One device = Controller (iPad)
   - Another device = Display (TV via AirPlay)
   - Both devices on same WiFi network

2. **Game Phase**
   - Choose one of 5 categories
   - Controller shows 5x5 grid of random emojis
   - Touch emojis to build clues for the current word
   - Display shows selected emojis in real-time

3. **Scoring Phase**
   - Players guess based on emoji clues
   - "They got it!" = +1 point, new word
   - "Skip" = new word, no points
   - "Delete" = remove last selected emoji

4. **End Phase**
   - Round lasts 60 seconds
   - Final score displays on both devices
   - Can start new game immediately

## 🛠️ Extending the Game

### Add More Words
Edit `src/lib/game-data.ts`:
```typescript
{
  word: 'New Movie',
  emojis: ['🎬', '🍿', /* 23 more emojis */]
}
```

### Add Categories
```typescript
{
  id: 'music',
  name: 'Music',
  words: [/* array of words */]
}
```

### Customize Emojis
Each word needs exactly 25 emojis (no text/letters):
- Use emojis that relate to the word
- Mix obvious and subtle clues
- Avoid letters, numbers, flags with text

## 🌐 Network Setup

### Development (Same Computer)
- Controller: `http://localhost:3000/controller`
- Display: `http://localhost:3000/display`

### Network Play (Different Devices)
- Find your computer's IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
- Controller: `http://[YOUR-IP]:3000/controller`
- Display: `http://[YOUR-IP]:3000/display`
- WebSocket: Automatically connects to same IP on port 8080

### Troubleshooting
- ✅ Both devices on same WiFi
- ✅ Firewall allows ports 3000 & 8080
- ✅ Modern browser (Chrome, Safari, Firefox)
- ✅ JavaScript enabled

## 🎯 Testing

Test WebSocket connection:
```bash
node test-websocket.js
```

Test individual components:
```bash
npm run dev:next    # Test Next.js app
npm run dev:server  # Test WebSocket server
```

## 🚀 Deployment

### Local Network
```bash
npm run build
npm start
```

### Cloud Deployment
- Deploy Next.js app to Vercel/Netlify
- Deploy WebSocket server to Heroku/Railway
- Update WebSocket URL in code

## 🎉 Success!

Your emoji charades app is complete and ready to play! The architecture supports:

- ✅ Real-time multiplayer gaming
- ✅ Responsive design for all devices  
- ✅ Extensible game data
- ✅ Professional code structure
- ✅ TypeScript type safety
- ✅ WebSocket communication
- ✅ Beautiful UI/UX

Have fun playing emoji charades! 🎭✨
