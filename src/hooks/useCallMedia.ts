'use client'

import { useState, useRef } from 'react'
import { 
  getUserMedia, 
  stopMediaStream, 
  toggleMicrophone, 
  toggleCamera,
  switchCamera,
  type CallOptions 
} from '../lib/webrtc/peer-connection'

export interface MediaState {
  localStream?: MediaStream
  remoteStream?: MediaStream
  isMuted: boolean
  isCameraOff: boolean
  isScreenSharing: boolean
}

export var useCallMedia = () => {
  var {0: mediaState, 1: setMediaState} = useState<MediaState>({
    isMuted: false,
    isCameraOff: false,
    isScreenSharing: false
  })

  var localVideoRef = useRef<HTMLVideoElement>(null)
  var remoteVideoRef = useRef<HTMLVideoElement>(null)

  var setupVideoElement = (videoRef: React.RefObject<HTMLVideoElement>, stream: MediaStream) => {
    videoRef.current ? (() => {
      videoRef.current.srcObject = stream
    })() : null
  }

  var initLocalStream = (options: CallOptions = { video: true, audio: true }) => {
    return new Promise<MediaStream>((resolve, reject) => {
      getUserMedia(options)
        .then((localStream) => {
          setMediaState(prev => ({ ...prev, localStream }))
          setupVideoElement(localVideoRef, localStream)
          resolve(localStream)
        })
        .catch(reject)
    })
  }

  var setRemoteStream = (remoteStream: MediaStream) => {
    setMediaState(prev => ({ ...prev, remoteStream }))
    setupVideoElement(remoteVideoRef, remoteStream)
  }

  var toggleMute = () => {
    var isEnabled = mediaState.localStream ? toggleMicrophone(mediaState.localStream) : false
    var newMutedState = !isEnabled
    setMediaState(prev => ({ ...prev, isMuted: newMutedState }))
    return newMutedState
  }

  var toggleVideo = () => {
    var isEnabled = mediaState.localStream ? toggleCamera(mediaState.localStream) : false
    var newCameraState = !isEnabled
    setMediaState(prev => ({ ...prev, isCameraOff: newCameraState }))
    return newCameraState
  }

  var switchCameraMode = () => {
    return new Promise<MediaStream>((resolve, reject) => {
      mediaState.localStream ? (() => {
        switchCamera(mediaState.localStream)
          .then((newStream) => {
            setMediaState(prev => ({ ...prev, localStream: newStream }))
            setupVideoElement(localVideoRef, newStream)
            resolve(newStream)
          })
          .catch(reject)
      })() : reject(new Error('No local stream'))
    })
  }

  var shareScreen = () => {
    return new Promise<MediaStream>((resolve, reject) => {
      !mediaState.isScreenSharing ? (() => {
        getUserMedia({ screen: true })
          .then((screenStream) => {
            setMediaState(prev => ({ ...prev, isScreenSharing: true }))
            resolve(screenStream)
          })
          .catch(reject)
      })() : resolve(mediaState.localStream!)
    })
  }

  var stopScreenShare = () => {
    return new Promise<MediaStream>((resolve, reject) => {
      getUserMedia({ video: true, audio: true })
        .then((normalStream) => {
          setMediaState(prev => ({ 
            ...prev, 
            localStream: normalStream,
            isScreenSharing: false 
          }))
          setupVideoElement(localVideoRef, normalStream)
          resolve(normalStream)
        })
        .catch(reject)
    })
  }

  var cleanupStreams = () => {
    stopMediaStream(mediaState.localStream)
    stopMediaStream(mediaState.remoteStream)
    setMediaState({
      isMuted: false,
      isCameraOff: false,
      isScreenSharing: false
    })
  }

  return {
    mediaState,
    localVideoRef,
    remoteVideoRef,
    initLocalStream,
    setRemoteStream,
    toggleMute,
    toggleVideo,
    switchCameraMode,
    shareScreen,
    stopScreenShare,
    cleanupStreams
  }
}