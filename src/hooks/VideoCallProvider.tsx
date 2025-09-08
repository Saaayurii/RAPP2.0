'use client'

import { useState, createContext, useContext } from 'react'
import { useStreamVideoClient, Call } from '@stream-io/video-react-sdk'
import { useAuth } from '../components/auth/AuthContextProvider'
import toast from 'react-hot-toast'

interface VideoCallContextType {
  call: Call | null
  isCreating: boolean
  isJoining: boolean
  error: string | null
  createCall: (targetUserId: string) => Promise<Call>
  joinCall: (callId: string, callType?: string) => Promise<Call>
  leaveCall: () => void
  startVideoCall: (targetUserId: string) => Promise<Call>
}

var VideoCallContext = createContext<VideoCallContextType | undefined>(undefined)

export var VideoCallProvider = ({ children }) => {
  var {0: call, 1: setCall} = useState<Call | null>(null)
  var {0: isCreating, 1: setIsCreating} = useState(false)
  var {0: isJoining, 1: setIsJoining} = useState(false)
  var {0: error, 1: setError} = useState<string | null>(null)
  
  var client = useStreamVideoClient()
  var { user } = useAuth()

  var createCall = (targetUserId?: string) => {
    if (!client || !user) {
      setError('Клиент не инициализирован')
      return Promise.reject('Клиент не инициализирован')
    }

    setIsCreating(true)
    setError(null)

    // Создаем короткий callId (максимум 64 символа)
    var callId = targetUserId 
      ? [user.id, targetUserId].sort().join('-').substring(0, 40) + '-' + Date.now().toString(36)
      : crypto.randomUUID().substring(0, 32)
    
    console.log('Creating call with ID:', callId)
    var newCall = client.call('default', callId)

    return newCall.getOrCreate({
      data: {
        members: targetUserId ? [
          { user_id: user.id, role: 'admin' },
          { user_id: targetUserId, role: 'user' }
        ] : [
          { user_id: user.id, role: 'admin' }
        ],
        custom: {
          title: 'RAPP Video Call',
          description: `Call created by ${user.username || user.id}`
        }
      }
    })
    .then(() => {
      setCall(newCall)
      setIsCreating(false)
      console.log('Call created successfully:', callId)
      toast.success('Звонок создан!')
      return newCall
    })
    .catch(err => {
      console.error('Ошибка создания звонка:', err)
      setIsCreating(false)
      setError('Не удалось создать звонок')
      toast.error('Не удалось создать звонок')
      throw err
    })
  }

  var joinCall = (callId: string, callType: string = 'default') => {
    if (!client || !user) {
        setError('Клиент не инициализирован')
        return Promise.reject('Клиент не инициализирован')
    }

    setIsJoining(true)
    setError(null)

    console.log('Joining call with ID:', callId)
    var newCall = client.call(callType, callId)
    
    // Сначала пытаемся получить информацию о звонке
    return newCall.get()
      .then(() => {
        console.log('Call found, joining...')
        return newCall.join()
      })
      .catch(err => {
        // Если звонок не найден, создаем его
        console.log('Call not found, creating new call:', err.message)
        return newCall.getOrCreate({
          data: {
            members: [{ user_id: user.id }],
            custom: {
              title: 'RAPP Video Call',
              description: `Call joined by ${user.username || user.id}`
            }
          }
        }).then(() => newCall.join())
      })
      .then(() => {
        console.log('Successfully joined call:', callId)
        setCall(newCall)
        setIsJoining(false)
        toast.success('Подключен к звонку!')
        return newCall
      })
      .catch(err => {
        console.error('Ошибка подключения к звонку:', {
          name: err.name,
          message: err.message,
          callId
        })
        setIsJoining(false)
        var errorMessage = err.message.includes('not found') 
          ? 'Звонок не найден'
          : err.message.includes('permission')
          ? 'Нет доступа к звонку'
          : 'Не удалось подключиться к звонку'
        setError(errorMessage)
        toast.error(errorMessage)
        throw err
      })
  }

  var leaveCall = () => {
    call ? (() => {
      var currentCall = call
      setCall(null)
      
      currentCall.state.callingState !== 'left' ? currentCall.leave()
        .then(() => {
          toast.success('Звонок завершен')
        })
        .catch(err => {
          err.message !== 'Cannot leave call that has already been left.' ? (() => {
            console.error('Ошибка завершения звонка:', err)
            toast.error('Ошибка завершения звонка')
          })() : console.log('Звонок уже завершен')
        }) : console.log('Звонок уже покинут')
    })() : console.log('Нет активного звонка')
  }

  var startVideoCall = (targetUserId: string) => {
    return createCall(targetUserId)
  }

  var value = {
    call,
    isCreating,
    isJoining,
    error,
    createCall,
    joinCall,
    leaveCall,
    startVideoCall
  }

  return (
    <VideoCallContext.Provider value={value}>
      {children}
    </VideoCallContext.Provider>
  )
}

export var useVideoCall = () => {
  var context = useContext(VideoCallContext)
  if (context === undefined) {
    throw new Error('useVideoCall must be used within a VideoCallProvider')
  }
  return context
}
