'use client'

import { Plus, Hash, Sparkles, MessageCircle, Users } from 'lucide-react'

interface RappChannelListEmptyProps {
  rabbit: any
  onCreateChannel?: () => void
}

export var RappChannelListEmpty = ({ rabbit, onCreateChannel }: RappChannelListEmptyProps) => (
  <div className={`flex flex-col items-center justify-center h-full p-6 text-center ${rabbit.isDark 
    ? 'bg-gradient-to-b from-gray-900 via-red-900/10 to-black' 
    : 'bg-white'
  }`}>
    <div className="relative mb-6">
      <div className={`text-6xl mb-4 ${rabbit.isDark ? 'animate-pulse' : 'animate-bounce'}`}>
        {rabbit.mounted ? (rabbit.isDark ? '🕳️' : '📝') : '📝'}
      </div>
      <div className="absolute -top-2 -right-2">
        <Sparkles className={`w-6 h-6 ${rabbit.isDark ? 'text-red-400 animate-spin' : 'text-purple-500 animate-spin'}`} style={{ animationDuration: '3s' }} />
      </div>
    </div>

    <h3 className={`text-xl font-bold mb-3 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`}>
      {rabbit.isDark ? 'В бездне нет каналов' : 'У вас нет каналов'}
    </h3>
    
    <p className={`text-sm mb-6 max-w-xs leading-relaxed ${rabbit.isDark ? 'text-red-300/70' : 'text-purple-600/70'}`}>
      {rabbit.isDark 
        ? 'Создайте первый канал для тёмного общения или присоединитесь к существующему порталу'
        : 'Создайте первый канал для уютного общения или присоединитесь к существующему чату'
      }
    </p>

    <div className="space-y-3 w-full max-w-xs">
      <button
        onClick={onCreateChannel}
        className={`w-full py-3 px-4 rounded-xl font-medium transition-all duration-300 transform hover:scale-105 ${rabbit.isDark
          ? 'bg-gradient-to-r from-red-600/80 to-black/60 text-white hover:from-red-600 hover:to-red-900 shadow-lg shadow-red-900/30'
          : 'bg-gradient-to-r from-purple-600/80 to-pink-600/80 text-white hover:from-purple-600 hover:to-pink-600 shadow-lg shadow-purple-500/30'
        } border ${rabbit.isDark ? 'border-red-600/30' : 'border-purple-500/30'}`}
      >
        <div className="flex items-center justify-center gap-2">
          <Plus className="w-5 h-5" />
          <span>{rabbit.isDark ? 'Создать портал' : 'Создать канал'}</span>
        </div>
      </button>

      <div className={`relative py-2`}>
        <div className={`absolute inset-0 flex items-center`}>
          <div className={`w-full border-t ${rabbit.isDark ? 'border-red-700/30' : 'border-purple-200/50'}`}></div>
        </div>
        <div className={`relative flex justify-center text-xs ${rabbit.isDark ? 'text-red-400/70' : 'text-purple-600/70'}`}>
          <span className={`px-2 ${rabbit.isDark ? 'bg-gradient-to-b from-gray-900 via-red-900/10 to-black' : 'bg-gradient-to-b from-white via-purple-50/30 to-pink-50/30'}`}>
            или
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <div className={`text-xs font-medium ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`}>
          {rabbit.isDark ? 'Тёмные возможности:' : 'Возможности:'}
        </div>
        
        <div className={`flex items-center gap-2 p-2 rounded-lg ${rabbit.isDark ? 'bg-red-900/20' : 'bg-purple-50/50'}`}>
          <Hash className={`w-4 h-4 ${rabbit.isDark ? 'text-red-400' : 'text-purple-500'}`} />
          <span className={`text-xs ${rabbit.isDark ? 'text-red-300' : 'text-purple-700'}`}>
            {rabbit.isDark ? 'Найти портал по ID' : 'Присоединиться по ID канала'}
          </span>
        </div>
        
        <div className={`flex items-center gap-2 p-2 rounded-lg ${rabbit.isDark ? 'bg-red-900/20' : 'bg-purple-50/50'}`}>
          <MessageCircle className={`w-4 h-4 ${rabbit.isDark ? 'text-red-400' : 'text-purple-500'}`} />
          <span className={`text-xs ${rabbit.isDark ? 'text-red-300' : 'text-purple-700'}`}>
            {rabbit.isDark ? 'Тёмная переписка' : 'Мгновенные сообщения'}
          </span>
        </div>
        
        <div className={`flex items-center gap-2 p-2 rounded-lg ${rabbit.isDark ? 'bg-red-900/20' : 'bg-purple-50/50'}`}>
          <Users className={`w-4 h-4 ${rabbit.isDark ? 'text-red-400' : 'text-purple-500'}`} />
          <span className={`text-xs ${rabbit.isDark ? 'text-red-300' : 'text-purple-700'}`}>
            {rabbit.isDark ? 'Легион участников' : 'Групповые чаты'}
          </span>
        </div>
      </div>
    </div>

    <div className="flex justify-center gap-3 mt-6">
      <div className={`w-2 h-2 rounded-full ${rabbit.isDark ? 'bg-red-500 animate-pulse' : 'bg-purple-500 animate-bounce'}`} style={{ animationDelay: '0s' }}></div>
      <div className={`w-2 h-2 rounded-full ${rabbit.isDark ? 'bg-red-400 animate-pulse' : 'bg-pink-500 animate-bounce'}`} style={{ animationDelay: '0.2s' }}></div>
      <div className={`w-2 h-2 rounded-full ${rabbit.isDark ? 'bg-red-600 animate-pulse' : 'bg-purple-400 animate-bounce'}`} style={{ animationDelay: '0.4s' }}></div>
    </div>
  </div>
)