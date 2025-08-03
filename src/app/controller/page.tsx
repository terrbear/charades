'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { gameCategories } from '@/lib/game-data'
import { GameWebSocket } from '@/lib/websocket'
import { GameState } from '@/types/game'

export default function ControllerPage() {
  const [roomId] = useState(() => Math.random().toString(36).substring(7))
  const [websocket, setWebsocket] = useState<GameWebSocket | null>(null)
  const [gameState, setGameState] = useState<GameState | null>(null)
  const [connected, setConnected] = useState(false)
  const [gameEndReason, setGameEndReason] = useState<string>('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  useEffect(() => {
    const ws = new GameWebSocket(roomId, 'controller')
    
    ws.onGameStateUpdate = (state: GameState) => {
      setGameState(state)
    }
    
    ws.onGameEnd = (score: number, reason?: string) => {
      setGameEndReason(reason || 'Time\'s up!')
    }
    
    ws.onConnectionChange = (isConnected: boolean) => {
      setConnected(isConnected)
    }
    
    ws.connect()
    setWebsocket(ws)

    return () => {
      ws.disconnect()
    }
  }, [roomId])

  const startGame = (categoryId: string) => {
    if (websocket) {
      setSelectedCategory(categoryId)
      websocket.startGame(categoryId)
    }
  }

  const handleEmojiClick = (emoji: string) => {
    if (websocket && gameState?.isGameActive) {
      websocket.selectEmoji(emoji)
    }
  }

  const handleDeleteEmoji = () => {
    if (websocket && gameState?.isGameActive) {
      websocket.deleteEmoji()
    }
  }

  const handleCorrectAnswer = () => {
    if (websocket && gameState?.isGameActive && selectedCategory) {
      websocket.correctAnswer()
    }
  }

  const handleSkipWord = () => {
    if (websocket && gameState?.isGameActive && selectedCategory) {
      websocket.skipWord(selectedCategory)
    }
  }

  // Show game over screen
  if (gameEndReason) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-400 to-blue-600 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-2xl p-8 text-center">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">🎉 Game Over!</h1>
            <div className="text-6xl font-bold text-green-600 mb-4">
              {gameState?.score || 0}
            </div>
            <p className="text-xl text-gray-600 mb-6">{gameEndReason}</p>
            
            <div className="space-y-4">
              <Button
                onClick={() => {
                  setGameEndReason('')
                  setSelectedCategory(null)
                  setGameState(null)
                }}
                className="w-full h-12"
              >
                🔄 Play Again
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Show category selection if no game is active and no category is selected
  if (!gameState || (!gameState.isGameActive && !gameState.currentCategory)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-400 to-purple-600 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-2xl p-6 mb-6">
            <h1 className="text-3xl font-bold text-center mb-2">🎮 Controller</h1>
            <p className="text-center text-gray-600 mb-4">Room ID: {roomId}</p>
            <div className={`text-center p-2 rounded-md ${connected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {connected ? '🟢 Connected' : '🔴 Connecting...'}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-2xl p-6">
            <h2 className="text-2xl font-bold text-center mb-6">Choose a Category</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {gameCategories.map((category) => (
                <Button
                  key={category.id}
                  onClick={() => startGame(category.id)}
                  className="h-20 text-lg"
                  disabled={!connected}
                >
                  {category.name}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 to-purple-600 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-2xl p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">🎮 Controller</h1>
              <p className="text-gray-600">Room: {roomId}</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-600">
                Score: {gameState.score}
              </div>
              <div className="text-lg text-gray-600">
                Time: {gameState.timeRemaining}s
              </div>
              <div className="text-sm text-gray-500">
                Words used: {gameState.usedWords?.length || 0}
              </div>
            </div>
          </div>
        </div>

        {/* Current Word */}
        <div className="bg-white rounded-lg shadow-2xl p-4 mb-4">
          <h2 className="text-xl font-bold text-center mb-2">Current Word:</h2>
          <div className="text-2xl font-bold text-center text-purple-600">
            {gameState.currentWord}
          </div>
        </div>

        {/* Emoji Grid */}
        <div className="bg-white rounded-lg shadow-2xl p-4 mb-4">
          <h3 className="text-lg font-bold mb-4">Select Emojis:</h3>
          <div className="grid grid-cols-5 gap-2">
            {gameState.currentEmojis.map((emoji, index) => (
              <button
                key={index}
                onClick={() => handleEmojiClick(emoji)}
                className="w-12 h-12 text-2xl bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                disabled={!gameState.isGameActive}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Emojis Display */}
        <div className="bg-white rounded-lg shadow-2xl p-4 mb-4">
          <h3 className="text-lg font-bold mb-2">Selected:</h3>
          <div className="flex flex-wrap gap-2 min-h-[3rem]">
            {gameState.selectedEmojis.map((emoji, index) => (
              <span key={index} className="text-2xl">{emoji}</span>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-3 gap-4">
          <Button
            onClick={handleDeleteEmoji}
            variant="outline"
            disabled={!gameState.isGameActive || gameState.selectedEmojis.length === 0}
            className="h-12"
          >
            🗑️ Delete
          </Button>
          <Button
            onClick={handleCorrectAnswer}
            className="h-12 bg-green-500 hover:bg-green-600"
            disabled={!gameState.isGameActive}
          >
            ✅ They got it!
          </Button>
          <Button
            onClick={handleSkipWord}
            variant="secondary"
            className="h-12"
            disabled={!gameState.isGameActive}
          >
            ⏭️ Skip
          </Button>
        </div>
      </div>
    </div>
  )
}
