#!/bin/bash

echo "🎮 Installing Emoji Charades dependencies..."

# Check if npm is available
if ! command -v npm &> /dev/null; then
    echo "❌ npm not found. Please install Node.js and npm first."
    exit 1
fi

echo "📦 Installing npm packages..."
npm install

echo "✅ Installation complete!"
echo ""
echo "🚀 To start the development server (Next.js + WebSocket):"
echo "   npm run dev"
echo ""
echo "🔗 Or start components separately:"
echo "   npm run dev:next    # Next.js on port 3000"
echo "   npm run dev:server  # WebSocket server on port 8080"
echo ""
echo "📱 Controller: http://localhost:3000/controller"
echo "📺 Display: http://localhost:3000/display"
echo ""
echo "🎯 Make sure both devices are on the same WiFi network!"
