'use client'

import { useAuth } from '../auth/AuthContextProvider'
import { RappBurgerMenu } from './RappBurgerMenu'
import Link from 'next/link'

interface RappChatHeaderProps {
  rabbit: any
  onVideoClick: () => void
  isMobile?: boolean
}

export var RappChatHeader = ({ rabbit, onVideoClick, isMobile }: RappChatHeaderProps) => {
  var { user } = useAuth()


  return (
  <div className={`border-b-2 ${rabbit.isDark ? 'border-red-700/30 bg-gradient-to-r from-gray-900 via-red-900/20 to-black' : 'border-purple-200/30 bg-gradient-to-r from-white via-purple-50/50 to-pink-50/50'} backdrop-blur-xl`}>
    <div className="flex items-center justify-between p-4">
      <div className="flex items-center gap-3">
        <div className={`p-3 rounded-2xl ${rabbit.isDark ? 'bg-gradient-to-r from-red-600/20 to-black/30' : 'bg-gradient-to-r from-purple-500/20 to-pink-500/20'} ${rabbit.isDark ? 'animate-pulse' : 'animate-bounce'}`}>
          <span className="text-3xl">{rabbit.mounted ? rabbit.emoji : '🐰'}</span>
        </div>
        <Link href="/">
          <h1 className={`text-2xl font-black bg-gradient-to-r ${rabbit.isDark ? 'from-red-600 via-purple-600 to-black' : 'from-purple-600 via-pink-600 to-purple-600'} bg-clip-text text-transparent`}>
            RAPP
          </h1>
          <p className="text-sm text-muted-foreground">
            {rabbit.isDark ? 'Тёмное общение' : 'Кроличий чат'}
          </p>
        </Link>
      </div>
      
      <div className="flex items-center gap-3">
        {/* User Profile */}
        {!isMobile ? (
          <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 ${rabbit.isDark 
            ? 'border-red-600/50 bg-gradient-to-r from-red-600/20 to-black/30' 
            : 'border-purple-200/50 bg-gradient-to-r from-purple-50/50 to-pink-50/50'
          } backdrop-blur-sm`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${rabbit.isDark ? 'bg-gradient-to-r from-red-600 to-black' : 'bg-gradient-to-r from-purple-600 to-pink-600'} text-white text-sm font-bold`}>
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="hidden sm:block">
              <div className="text-sm font-semibold">{user?.username || 'Пользователь'}</div>
              <div className={`text-xs ${rabbit.isDark ? 'text-red-300/70' : 'text-purple-600/70'}`}>Онлайн</div>
            </div>
          </div>
        ) : null}

        {/* Burger Menu */}
        <RappBurgerMenu 
          rabbit={rabbit} 
          onVideoClick={onVideoClick}
        />
      </div>
    </div>
  </div>
  )
}