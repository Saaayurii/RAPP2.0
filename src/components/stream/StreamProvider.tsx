'use client'

import { useState, useEffect } from 'react'
import { StreamVideo, StreamVideoClient, User } from '@stream-io/video-react-sdk'
import { useCurrentUser } from '../../hooks/useCurrentUser'
import { getStreamToken } from '../../lib/stream'

interface StreamProviderProps {
  children: React.ReactNode
}

export var StreamProvider = ({ children }: StreamProviderProps) => {
  var { user, userId, loading } = useCurrentUser()
  var {0: videoClient, 1: setVideoClient} = useState<StreamVideoClient | null>(null)
  var {0: isInitializing, 1: setIsInitializing} = useState(false)
  var {0: initTimeout, 1: setInitTimeout} = useState(false)

  useEffect(() => {
    console.log('StreamProvider useEffect:', { loading, userId: !!userId, user: !!user })
    
    loading ? null : (
      !userId || !user ? (() => {
        console.log('StreamProvider: No user/userId, clearing client')
        setVideoClient(null)
        setIsInitializing(false)
        setInitTimeout(false)
      })() : (() => {
        console.log('StreamProvider: Initializing for user:', userId)
        setIsInitializing(true)
        setInitTimeout(false)
        
        var timeoutId = setTimeout(() => {
          console.warn('StreamProvider: Initialization timeout, continuing without Stream')
          setIsInitializing(false)
          setInitTimeout(true)
        }, 5000)
        
        var streamUser: User = {
          id: userId,
          name: user.username || `Пользователь ${userId}`,
          image: user.avatar || undefined
        }

        var apiKey = process.env.NEXT_PUBLIC_STREAM_VIDEO_API_KEY
        console.log('StreamProvider: API key exists:', !!apiKey)

        !apiKey ? (() => {
          console.error('Stream API key не настроен')
          clearTimeout(timeoutId)
          setIsInitializing(false)
          setInitTimeout(true)
          return
        })() : null

        console.log('StreamProvider: Getting token for user:', userId)
        getStreamToken(userId).then((token) => {
          console.log('StreamProvider: Token received, creating client')
          clearTimeout(timeoutId)
          
          var client = new StreamVideoClient({
            apiKey,
            user: streamUser,
            token
          })

          setVideoClient(client)
          setIsInitializing(false)
          console.log('StreamProvider: Client created successfully')

          return () => {
            client.disconnectUser()
            setVideoClient(null)
          }
        }).catch((error) => {
          console.error('StreamProvider: Ошибка получения Stream токена:', error)
          clearTimeout(timeoutId)
          setIsInitializing(false)
          setInitTimeout(true)
        })
      })()
    )
  }, [userId, user, loading])

  return loading ? (
    <div className="flex h-screen items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
  ) : isInitializing ? (
    <div className="flex h-screen items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
        <p className="text-sm text-gray-600">Подключаем видеозвонки...</p>
      </div>
    </div>
  ) : !userId || !user || initTimeout || !videoClient ? (
    children
  ) : (
    <StreamVideo client={videoClient}>
      {children}
    </StreamVideo>
  )
}