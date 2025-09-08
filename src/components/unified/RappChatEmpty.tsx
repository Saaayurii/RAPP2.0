'use client'

import { Hash, Heart, Sparkles, Zap } from 'lucide-react'

interface RappChatEmptyProps {
  rabbit: any
  isMobile: boolean
  showSidebar: boolean
  onShowSidebar: () => void
}

export var RappChatEmpty = ({ rabbit, isMobile, showSidebar, onShowSidebar }: RappChatEmptyProps) => (
  <div className="flex-1 flex items-center justify-center">
    <div className="text-center">
      <div className={`text-8xl mb-6 ${rabbit.isDark ? 'animate-pulse' : 'animate-bounce'}`}>
        {rabbit.mounted ? rabbit.face : '🐰'}
      </div>
      <h3 className={`text-2xl font-bold mb-4 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`}>
        {rabbit.isDark ? 'Выбери чат для темного общения' : 'Выбери чат для уютного общения'}
      </h3>
      <p className={`text-lg ${rabbit.isDark ? 'text-red-300/70' : 'text-purple-600/70'}`}>
        {rabbit.isDark ? 'Дьявол ждет...' : 'Кролик готов болтать!'}
      </p>
      <div className="flex justify-center gap-4 mt-6">
        <Heart className={`w-6 h-6 ${rabbit.isDark ? 'text-red-500 animate-pulse' : 'text-pink-500 animate-bounce'}`} />
        <Sparkles className={`w-6 h-6 ${rabbit.isDark ? 'text-red-400 animate-spin' : 'text-purple-500 animate-spin'}`} style={{ animationDuration: '3s' }} />
        <Zap className={`w-6 h-6 ${rabbit.isDark ? 'text-red-500 animate-pulse' : 'text-yellow-500 animate-bounce'}`} style={{ animationDelay: '0.5s' }} />
      </div>
    </div>
    
    {isMobile && !showSidebar ? (
      <button
        onClick={onShowSidebar}
        className={`fixed bottom-6 right-6 w-16 h-16 rounded-full shadow-2xl ${rabbit.isDark 
          ? 'bg-gradient-to-r from-red-600 to-black text-white shadow-red-500/50' 
          : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-purple-500/50'
        } flex items-center justify-center transform hover:scale-110 transition-all duration-300 z-40 ${rabbit.isDark ? 'animate-pulse' : 'animate-bounce'}`}
      >
        <Hash className="w-8 h-8" />
      </button>
    ) : null}
  </div>
)