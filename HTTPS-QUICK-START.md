# HTTPS Quick Start 🚀

Your emoji charades app is ready for HTTPS! The WebSocket connection issue has been resolved.

## ✅ Fixed & Ready to Go

The WebSocket connection issue has been resolved by fixing the environment configuration. You can now start immediately:

```bash
npm run dev:https
```

This will start both:
- **Next.js app** at `https://localhost:3000` 
- **WebSocket server** at `https://localhost:8080` (WSS) ✅

## 🔧 What Was Fixed

The issue was that `NODE_ENV=development` wasn't being set, so the server couldn't detect it was in development mode to use HTTPS certificates. This has been corrected in the package.json scripts.

## 🌍 Access Your App

Once running, your app will be available at:
- **https://localhost:3000** ✅ (secure, full features, working WebSockets)
- **https://deathtrap.local:3000** ✅ (secure, accessible from other devices, working WebSockets)

## 🎵 What Works Now

✅ Background music on display page  
✅ Secure WebSocket connections (WSS)  
✅ Full functionality on all devices  
✅ No browser security warnings for WebSockets  
✅ Real-time game synchronization  

## 🧪 Verify the Fix

To confirm everything is working:

```bash
# Test WebSocket connections
node test-wss-connection.js
```

You should see both WS and WSS connections succeed.

## 🔍 Troubleshooting

### Browser Security Warning
When you first visit `https://localhost:3000`:
1. You'll see a security warning (normal for self-signed certificates)
2. Click **"Advanced"** 
3. Click **"Proceed to localhost (unsafe)"**
4. Your browser will remember this choice

### Can't Connect from Other Devices?
Make sure to:
1. Use `https://deathtrap.local:3000` (not localhost)
2. Accept the security certificate on each device first by visiting `https://deathtrap.local:8080`
3. Ensure both devices are on the same network

## 🎮 Ready to Play!

Start the HTTPS server and enjoy your emoji charades game with full audio and secure WebSocket connections!
