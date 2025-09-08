'use client'

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

interface MediaPermissionsState {
  camera: PermissionState | null
  microphone: PermissionState | null
  isRequesting: boolean
  hasPermissions: boolean
}

export var MediaPermissions = ({ children }: { children: React.ReactNode }) => {
  var {0: permissions, 1: setPermissions} = useState<MediaPermissionsState>({
    camera: null,
    microphone: null,
    isRequesting: false,
    hasPermissions: false
  })

  var checkDeviceAvailability = () => {
    return navigator.mediaDevices.enumerateDevices()
      .then(devices => {
        var hasCamera = devices.some(device => device.kind === 'videoinput')
        var hasMicrophone = devices.some(device => device.kind === 'audioinput')
        return { hasCamera, hasMicrophone }
      })
      .catch(() => ({ hasCamera: false, hasMicrophone: false }))
  }

  var checkPermissions = () => {
    return checkDeviceAvailability()
      .then(({ hasCamera, hasMicrophone }) => {
        if (!hasCamera && !hasMicrophone) {
          toast.error('Камера и микрофон не обнаружены')
          setPermissions(prev => ({ ...prev, isRequesting: false }))
          return null
        }
        
        if (!hasCamera) {
          toast.error('Камера не обнаружена. Будет доступен только аудио.')
        }
        
        if (!hasMicrophone) {
          toast.error('Микрофон не обнаружен. Будет доступно только видео.')
        }

        return Promise.all([
          navigator.permissions.query({ name: 'camera' as PermissionName }),
          navigator.permissions.query({ name: 'microphone' as PermissionName })
        ]).then(([cameraPermission, microphonePermission]) => {
          var newState = {
            camera: hasCamera ? cameraPermission.state : 'denied' as PermissionState,
            microphone: hasMicrophone ? microphonePermission.state : 'denied' as PermissionState,
            isRequesting: false,
            hasPermissions: (hasCamera ? cameraPermission.state === 'granted' : false) && 
                           (hasMicrophone ? microphonePermission.state === 'granted' : false)
          }
          setPermissions(newState)
          return newState
        })
      })
      .catch(() => {
        setPermissions(prev => ({ ...prev, isRequesting: false }))
        return null
      })
  }

  var requestPermissions = () => {
    setPermissions(prev => ({ ...prev, isRequesting: true }))

    return checkDeviceAvailability()
      .then(({ hasCamera, hasMicrophone }) => {
        if (!hasCamera && !hasMicrophone) {
          toast.error('Нет доступных устройств для видеозвонка')
          setPermissions(prev => ({ ...prev, isRequesting: false }))
          return null
        }

        var constraints: MediaStreamConstraints = {}
        hasCamera ? constraints.video = true : null
        hasMicrophone ? constraints.audio = true : null

        return navigator.mediaDevices.getUserMedia(constraints)
          .then(stream => {
            stream.getTracks().forEach(track => track.stop())
            
            var successMessage = hasCamera && hasMicrophone 
              ? 'Разрешения предоставлены'
              : hasCamera 
                ? 'Доступ к камере предоставлен (микрофон недоступен)'
                : 'Доступ к микрофону предоставлен (камера недоступна)'
            
            toast.success(successMessage)
            return checkPermissions()
          })
          .catch(error => {
            console.error('Ошибка получения разрешений:', error)
            
            var errorMessage = 'Не удалось получить разрешения'
            
            if (error.name === 'NotFoundError') {
              errorMessage = hasCamera && hasMicrophone 
                ? 'Устройства не найдены после проверки. Перезагрузите страницу.'
                : hasCamera 
                  ? 'Камера стала недоступна. Проверьте подключение.'
                  : 'Микрофон стал недоступен. Проверьте подключение.'
            } else if (error.name === 'NotAllowedError') {
              errorMessage = 'Доступ запрещен. Разрешите использование устройств в браузере.'
            } else if (error.name === 'NotReadableError') {
              errorMessage = 'Устройства заняты другим приложением.'
            } else if (error.name === 'OverconstrainedError') {
              errorMessage = 'Настройки устройств не поддерживаются.'
            }
            
            toast.error(errorMessage)
            setPermissions(prev => ({ ...prev, isRequesting: false }))
            return null
          })
      })
  }

  useEffect(() => {
    typeof navigator !== 'undefined' && navigator.permissions
      ? checkPermissions()
      : null
  }, [])

  var showPermissionPrompt = permissions.camera === 'denied' || 
                             permissions.microphone === 'denied' || 
                             (!permissions.hasPermissions && permissions.camera !== null && permissions.microphone !== null)

  return showPermissionPrompt ? (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-6">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6 text-center">
        <div className="mb-4">
          <svg className="w-16 h-16 mx-auto text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2zM7 9h0m4 0h0" />
          </svg>
        </div>
        
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Доступ к камере и микрофону
        </h2>
        
        <p className="text-gray-600 mb-6">
          Для видеозвонков необходимо разрешить доступ к камере и микрофону
        </p>

        <div className="space-y-2 mb-6 text-sm">
          <div className="flex items-center justify-between">
            <span>Камера:</span>
            <span className={permissions.camera === 'granted' ? 'text-green-600' : permissions.camera === 'denied' ? 'text-red-600' : 'text-yellow-600'}>
              {permissions.camera === 'granted' ? '✓ Разрешено' : permissions.camera === 'denied' ? '✗ Запрещено' : '⚠ Требуется разрешение'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Микрофон:</span>
            <span className={permissions.microphone === 'granted' ? 'text-green-600' : permissions.microphone === 'denied' ? 'text-red-600' : 'text-yellow-600'}>
              {permissions.microphone === 'granted' ? '✓ Разрешено' : permissions.microphone === 'denied' ? '✗ Запрещено' : '⚠ Требуется разрешение'}
            </span>
          </div>
        </div>

        <button
          onClick={requestPermissions}
          disabled={permissions.isRequesting}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {permissions.isRequesting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Запрашиваем разрешения...
            </>
          ) : (
            'Предоставить доступ'
          )}
        </button>

        {(permissions.camera === 'denied' || permissions.microphone === 'denied') ? (
          <p className="text-sm text-gray-500 mt-4">
            Если вы ранее запретили доступ, включите его в настройках браузера
          </p>
        ) : null}
      </div>
    </div>
  ) : (
    children
  )
}

export var useMediaPermissions = () => {
  var {0: hasPermissions, 1: setHasPermissions} = useState(false)
  var {0: isChecking, 1: setIsChecking} = useState(true)

  var checkDevicesForHook = () => {
    return navigator.mediaDevices.enumerateDevices()
      .then(devices => {
        var hasCamera = devices.some(device => device.kind === 'videoinput')
        var hasMicrophone = devices.some(device => device.kind === 'audioinput')
        return { hasCamera, hasMicrophone }
      })
      .catch(() => ({ hasCamera: false, hasMicrophone: false }))
  }

  var checkAndRequestPermissions = () => {
    setIsChecking(true)
    
    return checkDevicesForHook()
      .then(({ hasCamera, hasMicrophone }) => {
        if (!hasCamera && !hasMicrophone) {
          setHasPermissions(false)
          setIsChecking(false)
          toast.error('Устройства для видеозвонка не найдены')
          return false
        }

        var constraints: MediaStreamConstraints = {}
        hasCamera ? constraints.video = true : null
        hasMicrophone ? constraints.audio = true : null

        return navigator.mediaDevices.getUserMedia(constraints)
          .then(stream => {
            stream.getTracks().forEach(track => track.stop())
            setHasPermissions(true)
            setIsChecking(false)
            return true
          })
          .catch(error => {
            console.error('Ошибка проверки разрешений:', error)
            setHasPermissions(false)
            setIsChecking(false)
            
            var message = error.name === 'NotFoundError' 
              ? 'Устройства стали недоступны'
              : error.name === 'NotAllowedError'
                ? 'Разрешите доступ к устройствам в браузере'  
                : 'Ошибка доступа к устройствам'
                
            toast.error(message)
            return false
          })
      })
  }

  useEffect(() => {
    typeof navigator !== 'undefined' && navigator.mediaDevices
      ? checkAndRequestPermissions()
      : setIsChecking(false)
  }, [])

  return {
    hasPermissions,
    isChecking,
    checkAndRequestPermissions
  }
}