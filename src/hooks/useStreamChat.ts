'use client'

import { useState, useEffect } from 'react'
import { StreamChat } from 'stream-chat'
import { useAuth } from '../components/auth/AuthContextProvider'

export var useStreamChat = () => {
  var { user } = useAuth()
  var {0: chatClient, 1: setChatClient} = useState<StreamChat | null>(null)
  var {0: isConnected, 1: setIsConnected} = useState(false)
  var {0: error, 1: setError} = useState<string | null>(null)
  var {0: isInitializing, 1: setIsInitializing} = useState(false)

  useEffect(() => {
    !user ? null : (() => {
      var currentClient = null
      var retryCount = 0
      var maxRetries = 3
      var retryDelay = 1000
      
      var initChat = () => {
        return new Promise((resolve, reject) => {
          try {
            setIsInitializing(true)
            console.log('Initializing Stream Chat for user:', user.id, `(attempt ${retryCount + 1})`)
            var apiKey = process.env.NEXT_PUBLIC_STREAM_CHAT_API_KEY
            
            !apiKey ? (() => {
              console.error('Missing Stream API key')
              setError('Stream API key не настроен')
              setIsInitializing(false)
              reject(new Error('API key missing'))
            })() : (() => {
              var client = StreamChat.getInstance(apiKey)
              currentClient = client
              
              console.log('Fetching token...')
              
              // Проверяем сетевое соединение
              !navigator.onLine ? (() => {
                console.log('No network connection, deferring chat initialization')
                setError('Нет подключения к интернету')
                reject(new Error('Network unavailable'))
              })() : 
              
              fetch('/api/stream-token', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                  userId: user.id,
                  name: user.username 
                })
              })
              .then(response => {
                console.log('Token response status:', response.status)
                return response.ok 
                  ? response.json()
                  : response.text().then(text => {
                      console.error('Token fetch failed:', response.status, text)
                      throw new Error(`Failed to get token: ${response.status} - ${text}`)
                    })
              })
              .then(({ token }) => {
                !token ? (() => {
                  console.error('No token in response')
                  throw new Error('No token received from server')
                })() : (() => {
                  console.log('Token received, connecting user...')
                  return client.connectUser({
                    id: user.id,
                    name: user.username,
                    image: user.avatar
                  }, token)
                })()
              })
              .then(() => {
                console.log('User connected to Stream Chat')
                setChatClient(client)
                setIsConnected(true)
                setError(null)
                setIsInitializing(false)
                resolve(client)
              })
              .catch(err => {
                console.error('Stream Chat connection error:', {
                  name: err.name,
                  message: err.message,
                  attempt: retryCount + 1,
                  stack: err.stack?.substring(0, 200)
                })
                
                var shouldRetry = retryCount < maxRetries && 
                                 (err.name === 'TypeError' && err.message.includes('fetch') ||
                                  err.message.includes('Network unavailable'))
                
                shouldRetry ? (() => {
                  retryCount++
                  console.log(`Retrying in ${retryDelay}ms... (${retryCount}/${maxRetries})`)
                  setTimeout(() => {
                    initChat().then(resolve).catch(reject)
                  }, retryDelay)
                  retryDelay *= 2 // Exponential backoff
                })() : (() => {
                  var errorMessage = err.name === 'TypeError' && err.message.includes('fetch') 
                    ? 'Проблема с подключением к серверу'
                    : err.message.includes('API key')
                    ? 'Ошибка конфигурации API'
                    : err.message.includes('token')
                    ? 'Ошибка аутентификации'
                    : 'Ошибка подключения к чату'
                  
                  setError(errorMessage)
                  setIsConnected(false)
                  setChatClient(null)
                  setIsInitializing(false)
                  reject(err)
                })()
              })
            })()
          } catch (err) {
            console.error('Stream Chat init error:', err)
            setError(err instanceof Error ? err.message : 'Unknown error')
            setIsInitializing(false)
            reject(err)
          }
        })
      }

      initChat().catch(err => {
        console.error('Initial chat connection failed:', err.message)
      })

      // Обработчик восстановления сети
      var handleOnline = () => {
        !isConnected && !chatClient && user ? (() => {
          console.log('Network restored, attempting to reconnect chat...')
          retryCount = 0 // Сброс счетчика попыток
          retryDelay = 1000 // Сброс задержки
          initChat().catch(err => {
            console.error('Reconnection failed:', err.message)
          })
        })() : null
      }

      window.addEventListener('online', handleOnline)

      return () => {
        window.removeEventListener('online', handleOnline)
        currentClient ? (() => {
          console.log('Disconnecting user from Stream Chat')
          currentClient.disconnectUser().catch(() => {
            console.log('Already disconnected or connection failed')
          })
        })() : null
      }
    })()
  }, [user?.id, user?.username])

  return { chatClient, isConnected, error, isInitializing }
}