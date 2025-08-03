#!/bin/bash

echo "🔧 Testing WebSocket fix..."
echo ""

echo "1. Checking environment and certificates:"
node debug-env.js

echo ""
echo "2. Starting server in background..."
NODE_ENV=development npm run dev:server &
SERVER_PID=$!

echo "   Waiting for server to start..."
sleep 3

echo ""
echo "3. Testing WebSocket connections:"
node test-wss-connection.js

echo ""
echo "4. Stopping server..."
kill $SERVER_PID 2>/dev/null

echo ""
echo "✅ Test complete!"
