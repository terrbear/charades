# Background Music for Emoji Charades

This folder contains audio files for the game's background music.

## Current Implementation
The game uses Web Audio API to generate a fun, game-show style background music loop that plays during active games on the display device.

## Features:
- Upbeat melody with bass line and percussion
- Automatically loops during gameplay
- Volume is set low to not interfere with gameplay
- Can be toggled on/off with the music button
- Only plays on the display device (not controller)

## Alternative Audio Files
If you want to use custom audio files instead of the generated music, you can:

1. Add your audio file (MP3, WAV, etc.) to this /public folder
2. Update the audio source in the display page component
3. Replace the Web Audio API generation with:
   ```javascript
   gameAudio.src = '/your-music-file.mp3'
   ```

## Current Generated Music Style
- Game show inspired melody
- 30+ second loop
- Multiple instrument layers (melody, bass, percussion)
- Pleasant background volume level
