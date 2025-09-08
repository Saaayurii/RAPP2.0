'use client'

import { useState, useCallback, useEffect } from 'react'
import { useSocket } from './useSocket'
import { config } from '../lib/config'

interface IncomingCallData {
  callerId: string
  callerName: string
  callType: 'audio' | 'video'
  timestamp: number
}

export var useIncomingCalls = () => {
  var {0: incomingCall, 1: setIncomingCall} = useState<IncomingCallData | null>(null)
  var {0: isCallActive, 1: setIsCallActive} = useState(false)
  var socket = useSocket(config.socket.url)

  // Инициализируем подключение при загрузке
  useEffect(() => {
    console.log('🎯 Initializing incoming calls listener...')
    socket.connect().catch(() => {
      console.warn('Failed to connect socket for incoming calls')
    })
  }, [])

  var handleIncomingCall = useCallback((data: IncomingCallData) => {
    console.log('📞 Incoming call received:', data)
    !isCallActive ? (
      console.log('✅ Showing incoming call modal'),
      setIncomingCall(data)
    ) : (
      console.log('📵 Already in call, rejecting'),
      // Если уже в звонке, автоматически отклоняем
      socket.connected ? socket.emit('call-response', {
        callerId: data.callerId,
        accepted: false,
        reason: 'busy'
      }).catch(() => {}) : null
    )
  }, [isCallActive, socket])

  var acceptCall = useCallback(() => {
    incomingCall ? (
      socket.connected ? socket.emit('call-response', {
        callerId: incomingCall.callerId,
        accepted: true
      }).then(() => {
        setIsCallActive(true)
        setIncomingCall(null)
      }).catch(err => {
        console.error('Error accepting call:', err)
        setIncomingCall(null)
      }) : setIncomingCall(null)
    ) : null
  }, [incomingCall, socket])

  var rejectCall = useCallback(() => {
    incomingCall ? (
      socket.connected ? socket.emit('call-response', {
        callerId: incomingCall.callerId,
        accepted: false,
        reason: 'declined'
      }).then(() => {
        setIncomingCall(null)
      }).catch(err => {
        console.error('Error rejecting call:', err)
        setIncomingCall(null)
      }) : setIncomingCall(null)
    ) : null
  }, [incomingCall, socket])

  var endCall = useCallback(() => {
    setIsCallActive(false)
    setIncomingCall(null)
  }, [])

  useEffect(() => {
    console.log('🔗 Setting up socket listeners, connected:', socket.connected)
    socket.connected ? (() => {
      console.log('✅ Adding incoming-call listener')
      socket.on('incoming-call', handleIncomingCall)
      socket.on('call-ended', endCall)
      socket.on('call-cancelled', () => {
        console.log('📴 Call cancelled')
        setIncomingCall(null)
      })

      return () => {
        console.log('🧹 Cleaning up socket listeners')
        socket.off('incoming-call', handleIncomingCall)
        socket.off('call-ended', endCall) 
        socket.off('call-cancelled')
      }
    })() : console.log('❌ Socket not connected, skipping listeners')
  }, [socket.connected, handleIncomingCall, endCall])

  return {
    incomingCall,
    isCallActive,
    acceptCall,
    rejectCall,
    endCall
  }
}