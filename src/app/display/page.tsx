'use client'

import { useState, useEffect } from 'react'
import { GameWebSocket } from '@/lib/websocket'
import { GameState } from '@/types/game'

export default function DisplayPage() {
  const [roomId, setRoomId] = useState('')
  const [websocket, setWebsocket] = useState<GameWebSocket | null>(null)
  const [gameState, setGameState] = useState<GameState | null>(null)
  const [connected, setConnected] = useState(false)
  const [finalScore, setFinalScore] = useState<number | null>(null)
  const [gameEndReason, setGameEndReason] = useState<string>('')
  const [showRoomInput, setShowRoomInput] = useState(true)

  const connectToRoom = () => {
    if (!roomId.trim()) return
    
    const ws = new GameWebSocket(roomId, 'display')
    
    ws.onGameStateUpdate = (state: GameState) => {
      setGameState(state)
      setFinalScore(null)
      setGameEndReason('')
    }
    
    ws.onGameEnd = (score: number, reason?: string) => {
      setFinalScore(score)
      setGameEndReason(reason || 'Time\'s up!')
    }
    
    ws.onConnectionChange = (isConnected: boolean) => {
      setConnected(isConnected)
    }
    
    ws.connect()
    setWebsocket(ws)
    setShowRoomInput(false)
  }

  const disconnect = () => {
    websocket?.disconnect()
    setWebsocket(null)
    setGameState(null)
    setConnected(false)
    setFinalScore(null)
    setGameEndReason('')
    setShowRoomInput(true)
  }

  if (showRoomInput) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-400 to-pink-600 flex items-center justify-center p-8">
        <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-8">
            📺 Display Device
          </h1>
          
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Enter Room ID"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg text-center text-lg"
              onKeyPress={(e) => e.key === 'Enter' && connectToRoom()}
            />
            
            <button
              onClick={connectToRoom}
              disabled={!roomId.trim()}
              className="w-full bg-purple-500 hover:bg-purple-600 disabled:bg-gray-300 text-white font-bold py-3 px-6 rounded-lg transition-colors"
            >
              Connect to Game
            </button>
          </div>
          
          <p className="text-gray-600 mt-6 text-sm">
            Get the Room ID from the controller device
          </p>
        </div>
      </div>
    )
  }

  if (finalScore !== null) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-400 to-blue-600 flex items-center justify-center p-8">
        <div className="bg-white rounded-lg shadow-2xl p-12 max-w-lg w-full text-center">
          <h1 className="text-6xl font-bold text-gray-800 mb-8">
            🎉 Game Over!
          </h1>
          
          <div className="text-8xl font-bold text-green-600 mb-8">
            {finalScore}
          </div>
          
          <p className="text-2xl text-gray-600 mb-8">
            {gameEndReason}
          </p>
          
          <p className="text-xl text-gray-500 mb-8">
            {finalScore === 0 ? 'Better luck next time!' :
             finalScore === 1 ? 'Nice try!' :
             finalScore <= 3 ? 'Good job!' :
             finalScore <= 5 ? 'Great work!' :
             'Amazing performance!'}
          </p>
          
          <button
            onClick={disconnect}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-8 rounded-lg transition-colors"
          >
            Start New Game
          </button>
        </div>
      </div>
    )
  }

  if (!gameState) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-400 to-pink-600 flex items-center justify-center p-8">
        <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            📺 Display
          </h1>
          <p className="text-gray-600 mb-4">Room: {roomId}</p>
          <div className={`p-4 rounded-md ${connected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {connected ? '🟢 Connected - Waiting for game...' : '🔴 Connecting...'}
          </div>
          
          <button
            onClick={disconnect}
            className="mt-4 bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
          >
            Disconnect
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 to-pink-600 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-2xl p-6 mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold">📺 Game Display</h1>
              <p className="text-gray-600">Room: {roomId}</p>
            </div>
            <div className="text-right">
              <div className="text-6xl font-bold text-purple-600">
                {gameState.score}
              </div>
              <p className="text-lg text-gray-600">Score</p>
            </div>
            <div className="text-right">
              <div className="text-6xl font-bold text-blue-600">
                {gameState.timeRemaining}
              </div>
              <p className="text-lg text-gray-600">Seconds</p>
            </div>
          </div>
        </div>

        {/* Current Word (for controller reference - optional) */}
        {gameState.isGameActive && (
          <div className="bg-white rounded-lg shadow-2xl p-8 mb-8 text-center">
            <h2 className="text-2xl font-bold text-gray-600 mb-4">Current Category:</h2>
            <div className="text-4xl font-bold text-purple-600">
              {gameState.currentCategory?.toUpperCase()}
            </div>
          </div>
        )}

        {/* Previous Word Display */}
        {gameState.previousWord && (
          <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg shadow-2xl p-6 mb-8 text-center">
            <h2 className="text-xl font-bold text-gray-600 mb-2">Previous Word:</h2>
            <div className="text-3xl font-bold text-yellow-600">
              {gameState.previousWord}
            </div>
          </div>
        )}

        {/* Selected Emojis Display */}
        <div className="bg-white rounded-lg shadow-2xl p-8">
          <h2 className="text-3xl font-bold text-center mb-8">Selected Emojis:</h2>
          
          {gameState.selectedEmojis.length === 0 ? (
            <div className="text-center text-gray-400 text-2xl py-16">
              Waiting for emoji selection...
            </div>
          ) : (
            <div className="flex flex-wrap justify-center gap-6">
              {gameState.selectedEmojis.map((emoji, index) => (
                <div
                  key={index}
                  className="text-8xl animate-bounce"
                  style={{
                    animationDelay: `${index * 0.1}s`,
                    animationDuration: '0.6s',
                    animationIterationCount: '1'
                  }}
                >
                  {emoji}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Game Status */}
        {!gameState.isGameActive && (
          <div className="bg-white rounded-lg shadow-2xl p-8 mt-8 text-center">
            <h2 className="text-2xl font-bold text-gray-600">
              Game is not active. Waiting for controller to start...
            </h2>
          </div>
        )}
      </div>
    </div>
  )
}
