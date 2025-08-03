<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

This is an emoji charades app built with Next.js and TypeScript that allows two devices to communicate through websockets:

## Project Structure
- Controller device (iPad): Shows emoji grid, category selection, scoring controls
- Display device (TV via AirPlay): Shows selected emojis, score, and timer
- WebSocket server: Handles real-time communication between devices

## Key Features
- 5 categories: movies, video games, american brands, thanksgiving, sports
- Each category has 50 words with corresponding emoji pools
- 5x5 emoji grid on controller
- 60-second game rounds
- Real-time scoring and communication
- Responsive design for different devices

## Tech Stack
- Next.js 14+ with App Router
- TypeScript
- shadcn/ui components
- WebSocket for real-time communication
- Tailwind CSS for styling
