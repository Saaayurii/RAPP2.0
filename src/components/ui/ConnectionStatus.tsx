'use client'

import { useState, useEffect } from 'react'
import { useThemeRabbit } from '../../hooks/useThemeRabbit'
import { Wifi, WifiOff, AlertCircle } from 'lucide-react'
import { useStreamVideoClient } from '@stream-io/video-react-sdk'

type ConnectionState = 'connected' | 'connecting' | 'disconnected' | 'error'

export var ConnectionStatus = () => {
  var rabbit = useThemeRabbit()
  var videoClient = useStreamVideoClient()
  var {0: connectionState, 1: setConnectionState} = useState<ConnectionState>('connected')
  var {0: isVisible, 1: setIsVisible} = useState(false)

  useEffect(() => {
    var checkConnection = () => {
      // Проверяем обычное интернет соединение
      var isOnline = navigator.onLine
      
      if (!isOnline) {
        setConnectionState('disconnected')
        setIsVisible(true)
        return
      }

      // Проверяем Stream соединение
      try {
        videoClient && (videoClient as any).state 
          ? (() => {
              setConnectionState('connected')
              setIsVisible(false)
            })()
          : (() => {
                setConnectionState('connecting')
                setIsVisible(true)
              })()
      } catch {
        setConnectionState('connecting')
        setIsVisible(true)
      }
    }

    // Слушаем события онлайн/офлайн
    var handleOnline = () => checkConnection()
    var handleOffline = () => {
      setConnectionState('disconnected')
      setIsVisible(true)
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    // Проверяем подключение каждые 3 секунды
    var interval = setInterval(checkConnection, 3000)
    checkConnection()

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      clearInterval(interval)
    }
  }, [videoClient])

  // Скрываем через 3 секунды если подключение восстановлено
  useEffect(() => {
    connectionState === 'connected' ? (() => {
      var timeout = setTimeout(() => setIsVisible(false), 3000)
      return () => clearTimeout(timeout)
    })() : null
  }, [connectionState])

  var getStatusInfo = () => {
    switch (connectionState) {
      case 'connected':
        return {
          icon: <Wifi className="w-4 h-4" />,
          text: rabbit.isDark ? 'Портал активен' : 'Подключено',
          bgColor: rabbit.isDark 
            ? 'bg-green-900/80 border-green-700/50 text-green-300' 
            : 'bg-green-100/80 border-green-300/50 text-green-700'
        }
      case 'connecting':
        return {
          icon: <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />,
          text: rabbit.isDark ? 'Открываю портал...' : 'Подключение...',
          bgColor: rabbit.isDark 
            ? 'bg-yellow-900/80 border-yellow-700/50 text-yellow-300' 
            : 'bg-yellow-100/80 border-yellow-300/50 text-yellow-700'
        }
      case 'error':
        return {
          icon: <AlertCircle className="w-4 h-4" />,
          text: rabbit.isDark ? 'Портал нестабилен' : 'Проблемы с подключением',
          bgColor: rabbit.isDark 
            ? 'bg-orange-900/80 border-orange-700/50 text-orange-300' 
            : 'bg-orange-100/80 border-orange-300/50 text-orange-700'
        }
      case 'disconnected':
      default:
        return {
          icon: <WifiOff className="w-4 h-4" />,
          text: rabbit.isDark ? 'Портал закрыт' : 'Нет соединения',
          bgColor: rabbit.isDark 
            ? 'bg-red-900/80 border-red-700/50 text-red-300' 
            : 'bg-red-100/80 border-red-300/50 text-red-700'
        }
    }
  }

  var status = getStatusInfo()

  return isVisible ? (
    <div className="fixed top-4 right-4 z-40 animate-in slide-in-from-right duration-300">
      <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border backdrop-blur-sm transition-all duration-300 ${status.bgColor}`}>
        {status.icon}
        <span className="text-sm font-medium">
          {status.text}
        </span>
        
        {connectionState === 'connecting' ? (
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-1 h-1 rounded-full bg-current animate-bounce"
                style={{ animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  ) : null
}