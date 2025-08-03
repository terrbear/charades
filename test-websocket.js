// Simple WebSocket test script
// Run with: node test-websocket.js

const WebSocket = require('ws');

const ws = new WebSocket('ws://localhost:8080');

ws.on('open', function open() {
  console.log('✅ Connected to WebSocket server');
  
  // Test joining a room
  ws.send(JSON.stringify({
    type: 'JOIN_ROOM',
    roomId: 'test123',
    deviceType: 'controller'
  }));
  
  // Test starting a game
  setTimeout(() => {
    ws.send(JSON.stringify({
      type: 'START_GAME',
      roomId: 'test123',
      payload: { categoryId: 'movies' }
    }));
  }, 1000);
});

ws.on('message', function message(data) {
  const msg = JSON.parse(data);
  console.log('📨 Received:', msg.type, msg.payload);
});

ws.on('close', function close() {
  console.log('❌ WebSocket connection closed');
});

ws.on('error', function error(err) {
  console.error('🚨 WebSocket error:', err.message);
});
