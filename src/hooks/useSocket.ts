'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import io from 'socket.io-client'
import { useAuth } from '../components/auth/AuthContextProvider'

// Глобальный сокет для всех пользователей
var globalSocket: any = null
var globalConnected = false
var globalError: string | null = null
var connectionListeners: ((connected: boolean, error?: string | null) => void)[] = []

export var useSocket = (url: string) => {
  var {0: connected, 1: setConnected} = useState(globalConnected)
  var {0: error, 1: setError} = useState<string | null>(globalError)
  var { user } = useAuth()

  var connect = useCallback(() => {
    return new Promise<any>((resolve, reject) => {
      // Если уже подключены глобально, возвращаем существующий сокет
      globalSocket?.connected ? resolve(globalSocket) : (() => {
        // Отключаем старый сокет если есть
        globalSocket?.disconnect()
        
        var socket = io(url, {
          transports: ['websocket', 'polling'],
          timeout: 10000,
          reconnection: true,
          reconnectionDelay: 2000,
          reconnectionAttempts: 3,
          forceNew: false
        })

        socket.on('connect', () => {
          globalConnected = true
          globalError = null
          connectionListeners.forEach(listener => listener(true, null))
          setConnected(true)
          setError(null)
          
          // Автоматически регистрируем пользователя при подключении
          console.log('🔌 Socket connected, registering authenticated user...')
          
          // Используем user из AuthContext
          user?.id ? (() => {
            var userId = user.id
            console.log('📋 Registering authenticated user:', userId)
            try {
              socket.emit('register-user', { userId })
            } catch (err) {
              console.warn('Failed to register user:', err)
            }
          })() : console.warn('❌ No authenticated user found, cannot register socket')
          
          resolve(socket)
        })

        socket.on('disconnect', () => {
          globalConnected = false
          connectionListeners.forEach(listener => listener(false))
          setConnected(false)
        })

        socket.on('connect_error', (err) => {
          globalError = err.message
          globalConnected = false
          connectionListeners.forEach(listener => listener(false, err.message))
          setError(err.message)
          setConnected(false)
          reject(err)
        })

        globalSocket = socket
      })()
    })
  }, [url, user])

  var disconnect = useCallback(() => {
    return new Promise<void>((resolve) => {
      globalSocket ? 
        (() => {
          globalSocket?.disconnect()
          globalSocket = null
          globalConnected = false
          connectionListeners.forEach(listener => listener(false))
          setConnected(false)
          resolve()
        })() : resolve()
    })
  }, [])

  var emit = useCallback(<T extends Record<string, unknown>>(event: string, data: T) => {
    return new Promise<void>((resolve, reject) => {
      globalSocket ? 
        (() => {
          try {
            globalSocket.emit(event, data)
            resolve()
          } catch (err) {
            reject(err)
          }
        })() : reject(new Error('Сокет не подключен'))
    })
  }, [])

  var on = useCallback((event: string, callback: (data: any) => void) => {
    globalSocket ? globalSocket.on(event, callback) : null
  }, [])

  var off = useCallback((event: string, callback?: (data: any) => void) => {
    globalSocket ? globalSocket.off(event, callback) : null
  }, [])

  useEffect(() => {
    // Подписываемся на изменения состояния подключения
    var listener = (isConnected: boolean, errorMsg?: string | null) => {
      setConnected(isConnected)
      setError(errorMsg || null)
    }
    
    connectionListeners.push(listener)
    
    return () => {
      connectionListeners.splice(connectionListeners.indexOf(listener), 1)
    }
  }, [])

  return {
    socket: globalSocket,
    connected,
    error,
    connect,
    disconnect,
    emit,
    on,
    off
  }
}