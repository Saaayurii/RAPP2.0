'use client'

import { useThemeRabbit } from '../../hooks/useThemeRabbit'
import { MicOff, VideoOff, User, Phone } from 'lucide-react'

interface NoMediaFallbackProps {
  hasAudio?: boolean
  hasVideo?: boolean
  displayName?: string
  isLocal?: boolean
}

export var NoMediaFallback = ({ 
  hasAudio = false, 
  hasVideo = false, 
  displayName = 'Пользователь',
  isLocal = false 
}: NoMediaFallbackProps) => {
  var rabbit = useThemeRabbit()

  return (
    <div className={`relative w-full h-full rounded-xl overflow-hidden flex items-center justify-center ${rabbit.isDark 
      ? 'bg-gradient-to-br from-gray-800 to-red-900/20 border border-red-700/30' 
      : 'bg-gradient-to-br from-purple-100 to-pink-100 border border-purple-200'
    }`}>
      <div className="flex flex-col items-center justify-center text-center space-y-4 p-6">
        <div className={`relative w-20 h-20 rounded-full flex items-center justify-center ${rabbit.isDark 
          ? 'bg-red-800/50 border-2 border-red-600/50' 
          : 'bg-purple-200 border-2 border-purple-300'
        }`}>
          <User className={`w-10 h-10 ${rabbit.isDark ? 'text-red-300' : 'text-purple-600'}`} />
        </div>
        
        <div className="space-y-2">
          <h3 className={`font-bold text-lg ${rabbit.isDark ? 'text-red-200' : 'text-purple-800'}`}>
            {isLocal ? 'Вы' : displayName}
          </h3>
          <p className={`text-sm ${rabbit.isDark ? 'text-red-300/70' : 'text-purple-600/70'}`}>
            {isLocal ? 'Вы подключены без медиа' : 'Участник без медиа'}
          </p>
        </div>

        <div className="flex gap-3">
          {!hasVideo && (
            <div className={`p-2 rounded-full ${rabbit.isDark ? 'bg-red-700/50' : 'bg-red-100'}`} title="Камера отключена">
              <VideoOff className={`w-5 h-5 ${rabbit.isDark ? 'text-red-300' : 'text-red-600'}`} />
            </div>
          )}
          {!hasAudio && (
            <div className={`p-2 rounded-full ${rabbit.isDark ? 'bg-red-700/50' : 'bg-red-100'}`} title="Микрофон отключен">
              <MicOff className={`w-5 h-5 ${rabbit.isDark ? 'text-red-300' : 'text-red-600'}`} />
            </div>
          )}
        </div>

        {isLocal && (
          <div className={`text-xs px-3 py-1 rounded-full ${rabbit.isDark 
            ? 'bg-yellow-900/50 text-yellow-300 border border-yellow-700/30' 
            : 'bg-yellow-100 text-yellow-700 border border-yellow-300'
          }`}>
            📞 Только голосовой звонок
          </div>
        )}
      </div>

      <div className={`absolute top-3 right-3 p-1 rounded-full ${rabbit.isDark 
        ? 'bg-black/50 text-red-400' 
        : 'bg-white/50 text-purple-600'
      }`}>
        <Phone className="w-4 h-4" />
      </div>
    </div>
  )
}