#!/usr/bin/env node

// Test WebSocket connection to verify server is working
const WebSocket = require('ws');

console.log('🧪 Testing WebSocket connection...\n');

// Test both WS and WSS connections
const tests = [
  { url: 'ws://localhost:8080', name: 'WS (HTTP)' },
  { url: 'wss://localhost:8080', name: 'WSS (HTTPS)' }
];

async function testConnection(url, name) {
  return new Promise((resolve) => {
    console.log(`Testing ${name}: ${url}`);
    
    const ws = new WebSocket(url, {
      // Accept self-signed certificates for testing
      rejectUnauthorized: false
    });
    
    let timeout = setTimeout(() => {
      console.log(`❌ ${name}: Connection timeout`);
      ws.terminate();
      resolve(false);
    }, 5000);
    
    ws.on('open', () => {
      clearTimeout(timeout);
      console.log(`✅ ${name}: Connected successfully`);
      
      // Test sending a message
      ws.send(JSON.stringify({
        type: 'JOIN_ROOM',
        roomId: 'test-room',
        deviceType: 'controller'
      }));
      
      setTimeout(() => {
        ws.close();
        resolve(true);
      }, 1000);
    });
    
    ws.on('message', (data) => {
      console.log(`📨 ${name}: Received message:`, data.toString());
    });
    
    ws.on('error', (error) => {
      clearTimeout(timeout);
      console.log(`❌ ${name}: Connection error:`, error.message);
      resolve(false);
    });
    
    ws.on('close', () => {
      console.log(`🔌 ${name}: Connection closed\n`);
    });
  });
}

async function runTests() {
  console.log('Make sure your server is running with: npm run dev:https\n');
  
  for (const test of tests) {
    await testConnection(test.url, test.name);
    await new Promise(resolve => setTimeout(resolve, 1000)); // Wait between tests
  }
  
  console.log('✅ Test complete! Check results above.');
}

runTests().catch(console.error);
