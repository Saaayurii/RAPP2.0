'use client'

import { Sparkles } from 'lucide-react'

interface AuthHeaderProps {
  mode: 'login' | 'register'
}

export var AuthHeader = ({ mode }: AuthHeaderProps) => {
  return (
    <div className="text-center mb-8">
      <div className="relative inline-block">
        <div className="w-24 h-24 bg-gradient-to-r from-purple-600 via-pink-500 to-purple-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-4 shadow-2xl shadow-purple-500/30 animate-bounce hover:animate-pulse transition-all duration-300 cursor-pointer group">
          <span className="group-hover:scale-110 transition-transform duration-300">🐰</span>
        </div>
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full animate-ping"></div>
        <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '0.5s' }}></div>
      </div>
      <h1 className="text-4xl font-black mb-2 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 bg-clip-text text-transparent animate-pulse">
        RAPP
      </h1>
      <p className="text-lg text-muted-foreground flex items-center justify-center gap-2">
        <Sparkles className="w-4 h-4 text-purple-500 animate-spin" style={{ animationDuration: '3s' }} />
        {mode === 'login' ? 'С возвращением, кролик!' : 'Присоединяйся к семье кроликов!'}
        <Sparkles className="w-4 h-4 text-pink-500 animate-spin" style={{ animationDuration: '3s', animationDirection: 'reverse' }} />
      </p>
    </div> 
  )
}