'use client'

import { useRef, useState, useCallback, useEffect } from 'react'
import { useSocket } from './useSocket'
import { config } from '../lib/config'

export var useWebRTC = (calleeId?: string) => {
  var peerConnectionRef = useRef<RTCPeerConnection | null>(null)
  var {0: localStream, 1: setLocalStream} = useState<MediaStream | null>(null)
  var {0: remoteStream, 1: setRemoteStream} = useState<MediaStream | null>(null)
  var {0: isConnected, 1: setIsConnected} = useState(false)
  var {0: isConnecting, 1: setIsConnecting} = useState(false)
  var socket = useSocket(config.socket.url)

  var createPeerConnection = useCallback(() => {
    var peerConnection = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    })

    peerConnection.onicecandidate = (event) => {
      event.candidate && socket.connected ? socket.emit('ice-candidate', {
        candidate: event.candidate,
        calleeId
      }).catch(() => {}) : null
    }

    peerConnection.ontrack = (event) => {
      event.streams[0] ? setRemoteStream(event.streams[0]) : null
    }

    peerConnection.onconnectionstatechange = () => {
      peerConnection.connectionState === 'connected' ? setIsConnected(true) : 
      peerConnection.connectionState === 'disconnected' || 
      peerConnection.connectionState === 'failed' ? (
        setIsConnected(false),
        setIsConnecting(false)
      ) : null
    }

    return peerConnection
  }, [calleeId, socket])

  var startCall = useCallback(async (video = false) => {
    try {
      setIsConnecting(true)
      
      var stream = await navigator.mediaDevices.getUserMedia({
        video: video ? { width: 1280, height: 720 } : false,
        audio: { echoCancellation: true, noiseSuppression: true }
      })
      
      setLocalStream(stream)
      
      var peerConnection = createPeerConnection()
      peerConnectionRef.current = peerConnection
      
      stream.getTracks().forEach(track => {
        peerConnection.addTrack(track, stream)
      })
      
      var offer = await peerConnection.createOffer()
      await peerConnection.setLocalDescription(offer)
      
      socket.connected ? socket.emit('call-offer', {
        offer,
        calleeId,
        video
      }).catch(() => {
        setIsConnecting(false)
      }) : setIsConnecting(false)
      
    } catch (error) {
      console.error('Error starting call:', error)
      setIsConnecting(false)
    }
  }, [calleeId, createPeerConnection, socket])

  var answerCall = useCallback(async (offer: RTCSessionDescriptionInit, video = false) => {
    try {
      setIsConnecting(true)
      
      var stream = await navigator.mediaDevices.getUserMedia({
        video: video ? { width: 1280, height: 720 } : false,
        audio: { echoCancellation: true, noiseSuppression: true }
      })
      
      setLocalStream(stream)
      
      var peerConnection = createPeerConnection()
      peerConnectionRef.current = peerConnection
      
      stream.getTracks().forEach(track => {
        peerConnection.addTrack(track, stream)
      })
      
      await peerConnection.setRemoteDescription(offer)
      var answer = await peerConnection.createAnswer()
      await peerConnection.setLocalDescription(answer)
      
      socket.connected ? socket.emit('call-answer', {
        answer,
        calleeId
      }).catch(() => {
        setIsConnecting(false)
      }) : setIsConnecting(false)
      
    } catch (error) {
      console.error('Error answering call:', error)
      setIsConnecting(false)
    }
  }, [calleeId, createPeerConnection, socket])

  var handleAnswer = useCallback(async (answer: RTCSessionDescriptionInit) => {
    peerConnectionRef.current ? 
      peerConnectionRef.current.setRemoteDescription(answer).catch(console.error) : null
  }, [])

  var handleIceCandidate = useCallback(async (candidate: RTCIceCandidate) => {
    peerConnectionRef.current ? 
      peerConnectionRef.current.addIceCandidate(candidate).catch(console.error) : null
  }, [])

  var endCall = useCallback(() => {
    localStream ? (
      localStream.getTracks().forEach(track => track.stop()),
      setLocalStream(null)
    ) : null
    
    remoteStream ? (
      remoteStream.getTracks().forEach(track => track.stop()),
      setRemoteStream(null)
    ) : null
    
    peerConnectionRef.current ? (
      peerConnectionRef.current.close(),
      peerConnectionRef.current = null
    ) : null
    
    setIsConnected(false)
    setIsConnecting(false)
  }, [localStream, remoteStream])

  useEffect(() => {
    socket.connected ? (() => {
      socket.on('call-answer', handleAnswer)
      socket.on('ice-candidate', (data: { candidate: RTCIceCandidate }) => {
        handleIceCandidate(data.candidate)
      })

      return () => {
        socket.off('call-answer', handleAnswer)
        socket.off('ice-candidate')
      }
    })() : null
  }, [socket.connected, handleAnswer, handleIceCandidate])

  useEffect(() => {
    return () => {
      endCall()
    }
  }, [])

  return {
    localStream,
    remoteStream,
    isConnected,
    isConnecting,
    startCall,
    answerCall,
    endCall
  }
}