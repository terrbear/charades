import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-400 to-purple-600 flex items-center justify-center p-8">
      <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">
          🎭 Emoji Charades
        </h1>
        
        <div className="space-y-4">
          <Link 
            href="/controller" 
            className="block w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-4 px-6 rounded-lg transition-colors"
          >
            📱 Controller (iPad)
          </Link>
          
          <Link 
            href="/display" 
            className="block w-full bg-purple-500 hover:bg-purple-600 text-white font-bold py-4 px-6 rounded-lg transition-colors"
          >
            📺 Display (TV)
          </Link>
        </div>
        
        <p className="text-gray-600 mt-6 text-sm">
          Choose your device type to start the game
        </p>
      </div>
    </main>
  )
}
