# QR Code Setup Guide

## Overview
The emoji charades app now supports QR code functionality that allows the display device to automatically create a new game room and generate a QR code for controller devices to join.

## How It Works

### Display Device (TV/Large Screen)
1. Navigate to `/display`
2. Click "🎮 Start New Game" instead of entering a room ID
3. A QR code will be generated with a unique room ID
4. Click "Connect Display to Game" to join the display to the new room
5. The QR code remains visible for controllers to scan

### Controller Device (iPad/Phone)
1. Scan the QR code with your device's camera
2. This will automatically open the controller page with the room ID
3. Choose a category and start playing immediately

## Installation Requirements

The QR code functionality requires the `qrcode.react` library. To install it:

```bash
npm install qrcode.react
```

This dependency has already been added to `package.json`, so running `npm install` will install it.

## Features Implemented

### ✅ Display Page Enhancements
- Added "Start New Game" option
- Auto-generates unique room IDs 
- Shows QR code with controller URL
- Maintains existing manual room entry option

### ✅ Controller Page Enhancements  
- Handles `?room=<roomId>` URL parameters
- Automatically joins rooms when accessed via QR code
- Falls back to generating new room if no parameter provided

### ✅ User Flow
1. Display creates new room → Shows QR code
2. Controller scans QR code → Auto-joins room
3. Both devices connected → Game can start

## URL Structure

QR codes generate URLs in this format:
```
http://localhost:3000/controller?room=<roomId>
```

## Technical Implementation

### Key Files Modified
- `/src/app/display/page.tsx` - Added QR code generation and new room creation
- `/src/app/controller/page.tsx` - Added URL parameter handling
- `/package.json` - Added qrcode.react dependency

### Libraries Used
- `qrcode.react` - QR code generation component
- Next.js `useSearchParams` - URL parameter handling

## Testing

To test the QR code functionality:

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Open display page: `http://localhost:3000/display`
3. Click "🎮 Start New Game"
4. Note the generated URL in the QR code
5. Open that URL in another browser/device to test auto-joining

## Production Notes

- QR codes will automatically use the correct domain in production
- Ensure both devices are on the same network for WebSocket connectivity
- The WebSocket server must be running on port 8080

## Fallback

If the QR code library isn't installed, a placeholder component shows the room joining URL for manual entry.
