'use client'

import { useThemeRabbit } from '../../hooks/useThemeRabbit'
import { useStreamChat } from '../../hooks/useStreamChat'
import { Wifi, WifiOff, RefreshCw, AlertCircle } from 'lucide-react'

export var ChatConnectionStatus = () => {
  var { isConnected, error, isInitializing } = useStreamChat()
  var rabbit = useThemeRabbit()

  // Не показываем статус если все в порядке
  return isConnected && !error && !isInitializing ? null : (
    <div className={`fixed top-4 right-4 z-50 p-3 rounded-lg backdrop-blur-sm border ${rabbit.isDark 
      ? 'bg-black/50 border-red-700/30' 
      : 'bg-white/50 border-purple-200/30'
    } shadow-lg`}>
      <div className="flex items-center gap-2">
        {error ? (
          <>
            <AlertCircle className={`w-5 h-5 ${rabbit.isDark ? 'text-red-400' : 'text-red-500'}`} />
            <div>
              <p className={`text-sm font-medium ${rabbit.isDark ? 'text-red-300' : 'text-red-700'}`}>
                Ошибка подключения к чату
              </p>
              <p className={`text-xs ${rabbit.isDark ? 'text-red-400/70' : 'text-red-600/70'}`}>
                {error}
              </p>
            </div>
          </>
        ) : (
          <>
            <RefreshCw className={`w-5 h-5 animate-spin ${rabbit.isDark ? 'text-yellow-400' : 'text-yellow-500'}`} />
            <p className={`text-sm font-medium ${rabbit.isDark ? 'text-yellow-300' : 'text-yellow-700'}`}>
              Подключение к чату...
            </p>
          </>
        )}
      </div>
    </div>
  )
}