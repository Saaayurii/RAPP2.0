'use client'

import { useState, useCallback, useRef, useEffect } from 'react'

interface MediaPermissions {
  camera: boolean
  microphone: boolean
}

interface MediaDevicesState {
  localStream: MediaStream | null
  isVideoEnabled: boolean
  isAudioEnabled: boolean
  isLoading: boolean
  error: string | null
  permissions: MediaPermissions
  devices: MediaDeviceInfo[]
}

export var useMediaDevices = () => {
  var {0: state, 1: setState} = useState<MediaDevicesState>({
    localStream: null,
    isVideoEnabled: false,
    isAudioEnabled: false,
    isLoading: false,
    error: null,
    permissions: { camera: false, microphone: false },
    devices: []
  })

  var localVideoRef = useRef<HTMLVideoElement>(null)

  var updatePermissions = useCallback(async () => {
    try {
      var cameraPermission = await navigator.permissions.query({ name: 'camera' as PermissionName })
      var microphonePermission = await navigator.permissions.query({ name: 'microphone' as PermissionName })
      
      setState(prev => ({
        ...prev,
        permissions: {
          camera: cameraPermission.state === 'granted',
          microphone: microphonePermission.state === 'granted'
        }
      }))
    } catch (err) {
      console.warn('Permission API not supported')
    }
  }, [])

  var getDevices = useCallback(async () => {
    try {
      var devices = await navigator.mediaDevices.enumerateDevices()
      setState(prev => ({ ...prev, devices }))
    } catch (err) {
      console.error('Error enumerating devices:', err)
    }
  }, [])

  var requestMediaAccess = useCallback(async (video = false, audio = true) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      var constraints: MediaStreamConstraints = {
        audio: audio ? {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } : false,
        video: video ? {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 }
        } : false
      }

      var stream = await navigator.mediaDevices.getUserMedia(constraints)

      setState(prev => ({
        ...prev,
        localStream: stream,
        isVideoEnabled: video && stream.getVideoTracks().length > 0,
        isAudioEnabled: audio && stream.getAudioTracks().length > 0,
        isLoading: false
      }))

      // Подключаем видео к элементу
      localVideoRef.current ? (localVideoRef.current.srcObject = stream) : null

      await updatePermissions()
      await getDevices()

      return stream
    } catch (err: any) {
      var errorMessage = err.name === 'NotAllowedError' 
        ? 'Доступ к камере/микрофону запрещен'
        : err.name === 'NotFoundError'
        ? 'Камера/микрофон не найдены'
        : err.name === 'NotReadableError'
        ? 'Камера/микрофон заняты другим приложением'
        : 'Ошибка доступа к медиа-устройствам'

      setState(prev => ({
        ...prev,
        error: errorMessage,
        isLoading: false
      }))
      
      throw err
    }
  }, [updatePermissions, getDevices])

  var stopMediaStream = useCallback(() => {
    state.localStream ? (
      state.localStream.getTracks().forEach(track => {
        track.stop()
      }),
      setState(prev => ({
        ...prev,
        localStream: null,
        isVideoEnabled: false,
        isAudioEnabled: false
      })),
      localVideoRef.current ? (localVideoRef.current.srcObject = null) : null
    ) : null
  }, [state.localStream])

  var toggleVideo = useCallback(async () => {
    state.localStream ? (
      state.localStream.getVideoTracks().forEach(track => {
        track.enabled = !track.enabled
      }),
      setState(prev => ({
        ...prev,
        isVideoEnabled: !prev.isVideoEnabled
      }))
    ) : state.isVideoEnabled ? (
      // Если видео включено но нет стрима, пытаемся получить доступ
      requestMediaAccess(true, state.isAudioEnabled)
    ) : null
  }, [state.localStream, state.isVideoEnabled, state.isAudioEnabled, requestMediaAccess])

  var toggleAudio = useCallback(() => {
    state.localStream ? (
      state.localStream.getAudioTracks().forEach(track => {
        track.enabled = !track.enabled
      }),
      setState(prev => ({
        ...prev,
        isAudioEnabled: !prev.isAudioEnabled
      }))
    ) : null
  }, [state.localStream])

  var shareScreen = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true }))

      var displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      })

      // Заменяем видео трек на трек с демонстрацией экрана
      state.localStream ? (
        displayStream.getVideoTracks().forEach(track => {
          var sender = state.localStream!.getVideoTracks()[0]
          sender ? state.localStream!.removeTrack(sender) : null
          state.localStream!.addTrack(track)
        })
      ) : null

      setState(prev => ({ ...prev, isLoading: false }))

      // Когда пользователь останавливает демонстрацию экрана
      displayStream.getVideoTracks()[0].onended = () => {
        // Возвращаем камеру
        requestMediaAccess(state.isVideoEnabled, state.isAudioEnabled)
      }

      return displayStream
    } catch (err) {
      setState(prev => ({ 
        ...prev, 
        error: 'Ошибка демонстрации экрана',
        isLoading: false 
      }))
      throw err
    }
  }, [state.localStream, state.isVideoEnabled, state.isAudioEnabled, requestMediaAccess])

  useEffect(() => {
    updatePermissions()
    getDevices()
  }, [updatePermissions, getDevices])

  // Очистка при размонтировании
  useEffect(() => {
    return () => {
      state.localStream ? stopMediaStream() : null
    }
  }, [])

  return {
    ...state,
    localVideoRef,
    requestMediaAccess,
    stopMediaStream,
    toggleVideo,
    toggleAudio,
    shareScreen,
    updatePermissions,
    getDevices
  }
}