'use client'

import { useState, useEffect, useRef } from 'react'
import { useSocket } from './useSocket'
import { useCallPeer } from './useCallPeer'
import { useCallMedia } from './useCallMedia'
import { config } from '../lib/config'
import { type CallOptions } from '../lib/webrtc/peer-connection'

export interface CallState {
  status: 'idle' | 'calling' | 'incoming' | 'connected' | 'ended' | 'failed'
  localStream?: MediaStream
  remoteStream?: MediaStream
  peer?: any
  callId?: string
  participantId?: string
  startTime?: number
  duration: number
  isMuted: boolean
  isCameraOff: boolean
  isScreenSharing: boolean
  error?: string
}

export var useCall = () => {
  var {0: callState, 1: setCallState} = useState<CallState>({
    status: 'idle',
    duration: 0,
    isMuted: false,
    isCameraOff: false,
    isScreenSharing: false
  })
  
  var socket = useSocket(config.socket.url)
  var peer = useCallPeer()
  var media = useCallMedia()
  var durationTimerRef = useRef<NodeJS.Timeout | undefined>(undefined)

  var startCall = (participantId: string, options: CallOptions = { video: true, audio: true }) => {
    return new Promise<void>((resolve, reject) => {
      callState.status === 'idle' ? (() => {
        setCallState(prev => ({ ...prev, status: 'calling', participantId }))
        
        peer.createPeer(true, options)
          .then((peerInstance) => {
            var callId = `call_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`
            
            peer.setupPeerHandlers(peerInstance, {
              onSignal: (data) => {
                socket.emit('call-signal', { 
                  callId, 
                  targetId: participantId, 
                  signal: data,
                  options
                } as Record<string, unknown>)
              },
              onStream: (stream) => {
                media.setRemoteStream(stream)
                setCallState(prev => ({ 
                  ...prev, 
                  status: 'connected',
                  startTime: Date.now()
                }))
                startDurationTimer()
              },
              onClose: () => endCall(),
              onError: (error) => {
                setCallState(prev => ({ 
                  ...prev, 
                  status: 'failed', 
                  error: error.message 
                }))
                reject(error)
              }
            })

            media.initLocalStream(options)
              .then((localStream) => {
                setCallState(prev => ({ 
                  ...prev, 
                  callId,
                  peer: peerInstance
                }))
                resolve()
              })
              .catch(reject)
          })
          .catch(reject)
      })() : reject(new Error('Call already in progress'))
    })
  }

  var acceptCall = (callId: string, signal: any) => {
    return new Promise<void>((resolve, reject) => {
      callState.status === 'incoming' ? (() => {
        peer.createPeer(false, { video: true, audio: true })
          .then((peerInstance) => {
            peer.signalPeer(signal)
            
            peer.setupPeerHandlers(peerInstance, {
              onSignal: (data) => {
                socket.emit('call-signal', { callId, signal: data } as Record<string, unknown>)
              },
              onStream: (stream) => {
                media.setRemoteStream(stream)
                setCallState(prev => ({ 
                  ...prev, 
                  status: 'connected',
                  startTime: Date.now()
                }))
                startDurationTimer()
              },
              onClose: () => endCall(),
              onError: (error) => {
                setCallState(prev => ({ 
                  ...prev, 
                  status: 'failed', 
                  error: error.message 
                }))
                reject(error)
              }
            })

            media.initLocalStream({ video: true, audio: true })
              .then(() => {
                setCallState(prev => ({ 
                  ...prev, 
                  peer: peerInstance,
                  callId,
                  status: 'connected'
                }))
                resolve()
              })
              .catch(reject)
          })
          .catch(reject)
      })() : reject(new Error('No incoming call'))
    })
  }

  var rejectCall = (callId: string) => {
    setCallState(prev => ({ ...prev, status: 'idle' }))
    socket.emit('call-reject', { callId } as Record<string, unknown>)
  }

  var endCall = () => {
    peer.destroyPeer()
    media.cleanupStreams()
    
    durationTimerRef.current ? (() => {
      clearInterval(durationTimerRef.current)
    })() : null
    
    var currentCallId = callState.callId
    
    setCallState({
      status: 'idle',
      duration: 0,
      isMuted: false,
      isCameraOff: false,
      isScreenSharing: false
    })
    
    currentCallId ? socket.emit('call-end', { callId: currentCallId } as Record<string, unknown>) : null
  }

  var toggleMute = () => {
    var isMuted = media.toggleMute()
    setCallState(prev => ({ ...prev, isMuted }))
    return isMuted
  }

  var toggleVideo = () => {
    var isCameraOff = media.toggleVideo()
    setCallState(prev => ({ ...prev, isCameraOff }))
    return isCameraOff
  }

  var switchCameraMode = () => {
    return new Promise<void>((resolve, reject) => {
      media.switchCameraMode()
        .then((newStream) => {
          media.mediaState.localStream ? (() => {
            peer.replaceTrack(
              media.mediaState.localStream!.getVideoTracks()[0],
              newStream.getVideoTracks()[0],
              media.mediaState.localStream!
            )
              .then(() => resolve())
              .catch(reject)
          })() : reject(new Error('No local stream'))
        })
        .catch(reject)
    })
  }

  var shareScreen = () => {
    return new Promise<void>((resolve, reject) => {
      !callState.isScreenSharing ? (() => {
        media.shareScreen()
          .then((screenStream) => {
            var videoTrack = screenStream.getVideoTracks()[0]
            
            media.mediaState.localStream ? (() => {
              peer.replaceTrack(
                media.mediaState.localStream!.getVideoTracks()[0],
                videoTrack,
                media.mediaState.localStream!
              )
                .then(() => {
                  videoTrack.onended = () => stopScreenShare()
                  setCallState(prev => ({ ...prev, isScreenSharing: true }))
                  resolve()
                })
                .catch(reject)
            })() : reject(new Error('No local stream'))
          })
          .catch(reject)
      })() : resolve()
    })
  }

  var stopScreenShare = () => {
    media.stopScreenShare()
      .then((normalStream) => {
        var videoTrack = normalStream.getVideoTracks()[0]
        
        media.mediaState.localStream ? (() => {
          peer.replaceTrack(
            media.mediaState.localStream!.getVideoTracks()[0],
            videoTrack,
            media.mediaState.localStream!
          )
            .then(() => {
              setCallState(prev => ({ ...prev, isScreenSharing: false }))
            })
            .catch(() => {})
        })() : null
      })
      .catch(() => {})
  }

  var startDurationTimer = () => {
    durationTimerRef.current = setInterval(() => {
      setCallState(prev => ({
        ...prev,
        duration: prev.startTime ? Date.now() - prev.startTime : 0
      }))
    }, 1000)
  }

  useEffect(() => {
    socket.connected ? (() => {
      var handleCallIncoming = (data: { callId: string; fromId: string; signal: any; options: CallOptions }) => {
        setCallState(prev => ({ 
          ...prev, 
          status: 'incoming',
          callId: data.callId,
          participantId: data.fromId
        }))
      }

      var handleCallSignal = (data: { callId: string; signal: any }) => {
        peer.signalPeer(data.signal)
      }

      var handleCallReject = () => {
        setCallState(prev => ({ ...prev, status: 'ended' }))
        setTimeout(() => {
          setCallState(prev => ({ ...prev, status: 'idle' }))
        }, 2000)
      }

      socket.on('call-incoming', handleCallIncoming)
      socket.on('call-signal', handleCallSignal)
      socket.on('call-reject', handleCallReject)
      socket.on('call-end', endCall)

      return () => {
        socket.off('call-incoming', handleCallIncoming)
        socket.off('call-signal', handleCallSignal)
        socket.off('call-reject', handleCallReject)
        socket.off('call-end', endCall)
      }
    })() : null
  }, [socket.connected, peer.peerState.peer])

  useEffect(() => {
    return () => {
      durationTimerRef.current ? clearInterval(durationTimerRef.current) : null
      endCall()
    }
  }, [])

  return {
    callState: {
      ...callState,
      localStream: media.mediaState.localStream,
      remoteStream: media.mediaState.remoteStream,
      isMuted: media.mediaState.isMuted,
      isCameraOff: media.mediaState.isCameraOff,
      isScreenSharing: media.mediaState.isScreenSharing,
      peer: peer.peerState.peer
    },
    localVideoRef: media.localVideoRef,
    remoteVideoRef: media.remoteVideoRef,
    startCall,
    acceptCall,
    rejectCall,
    endCall,
    toggleMute,
    toggleVideo,
    switchCameraMode,
    shareScreen,
    stopScreenShare
  }
}