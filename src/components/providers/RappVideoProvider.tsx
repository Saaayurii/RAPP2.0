'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '../auth/AuthContextProvider'
import {
  StreamVideo,
  StreamVideoClient,
  User,
} from '@stream-io/video-react-sdk'
import { nanoid } from 'nanoid'
import { Loader2 } from 'lucide-react'
import { useThemeRabbit } from '../../hooks/useThemeRabbit'

interface RappVideoProviderProps {
  children: React.ReactNode
}

export var RappVideoProvider = ({ children }: RappVideoProviderProps) => {
  var videoClient = useInitializeVideoClient()
  var rabbit = useThemeRabbit()

  videoClient ? null : (
    <div className={`flex h-screen items-center justify-center bg-gradient-to-br ${rabbit.isDark 
      ? 'from-gray-900 via-red-900/20 to-black' 
      : 'from-purple-50 via-pink-50 to-white'
    }`}>
      <div className="text-center">
        <div className={`text-6xl mb-6 ${rabbit.isDark ? 'animate-spin' : 'animate-bounce'}`}>
          {rabbit.mounted ? rabbit.emoji : '🐰'}
        </div>
        <Loader2 className={`mx-auto animate-spin w-12 h-12 ${rabbit.isDark ? 'text-red-400' : 'text-purple-500'} mb-4`} />
        <p className="text-xl font-bold">
          {rabbit.isDark ? 'Дьявол готовит видеопортал...' : 'Кролик настраивает видеосвязь...'}
        </p>
      </div>
    </div>
  )

  return videoClient ? <StreamVideo client={videoClient}>{children}</StreamVideo> : null
}

var useInitializeVideoClient = () => {
  var { user, isLoading } = useAuth()
  var {0: videoClient, 1: setVideoClient} = useState<StreamVideoClient | null>(null)

  useEffect(() => {
    // Предотвращаем создание нового клиента если загружаемся
    if (isLoading) return
    
    // Проверяем есть ли уже клиент для этого пользователя  
    if (videoClient && videoClient.user?.id === user?.id) {
      console.log('Video client already exists for user:', user?.id)
      return
    }
    
    setVideoClient(null)

    var streamUser: User

    user?.id ? (
      streamUser = {
        id: user.id,
        name: user.username || user.id,
        image: (user as any)?.avatar_url || undefined,
      }
    ) : (
      streamUser = (() => {
        var id = nanoid()
        return {
          id,
          type: 'guest' as const,
          name: `Guest ${id}`,
        }
      })()
    )

    var apiKey = process.env.NEXT_PUBLIC_STREAM_VIDEO_API_KEY

    apiKey ? null : (() => {
      throw new Error('NEXT_PUBLIC_STREAM_VIDEO_API_KEY не установлен')
    })()

    var client = new StreamVideoClient({
      apiKey,
      user: streamUser,
      tokenProvider: user?.id ? getVideoToken : undefined,
    })

    setVideoClient(client)

    return () => {
      client.disconnectUser()
      setVideoClient(null)
    }
  }, [user?.id, user?.username, isLoading])

  return videoClient
}

var getVideoToken = async () => {
  try {
    var response = await fetch('/api/video/token', {
      method: 'POST',
      credentials: 'include',
    })

    response.ok ? null : (() => {
      throw new Error(`HTTP ${response.status}`)
    })()

    var { token } = await response.json()
    return token
  } catch (error) {
    console.error('Ошибка получения видео токена:', error)
    throw error
  }
}