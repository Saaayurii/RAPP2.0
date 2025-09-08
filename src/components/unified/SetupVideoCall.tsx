'use client'

import { useState, useEffect } from 'react'
import { 
  useCall,
  VideoPreview,
  DeviceSettings
} from '@stream-io/video-react-sdk'
import { 
  Hash,
  Sparkles,
  X,
  Share2,
  Copy
} from 'lucide-react'
import toast from 'react-hot-toast'

interface SetupVideoCallProps {
  onJoin: () => void
  onLeave: () => void
  rabbit: any
}

export var SetupVideoCall = ({ onJoin, onLeave, rabbit }: SetupVideoCallProps) => {
  var call = useCall()
  var {0: callLink, 1: setCallLink} = useState('')
  var {0: isLinkGenerated, 1: setIsLinkGenerated} = useState(false)
  var {0: permissionsStatus, 1: setPermissionsStatus} = useState({ camera: 'unknown', microphone: 'unknown' })
  var {0: mediaError, 1: setMediaError} = useState<string | null>(null)

  useEffect(() => {
    checkMediaPermissions()
    call?.id ? (() => {
      var link = `${window.location.origin}/call/${call.id}`
      setCallLink(link)
      setIsLinkGenerated(true)
    })() : null
  }, [call?.id])

  var checkMediaPermissions = () => {
    navigator.permissions ? Promise.all([
      navigator.permissions.query({ name: 'camera' as PermissionName }).catch(() => ({ state: 'prompt' })),
      navigator.permissions.query({ name: 'microphone' as PermissionName }).catch(() => ({ state: 'prompt' }))
    ]).then(([cameraPermission, microphonePermission]) => {
      setPermissionsStatus({
        camera: cameraPermission.state,
        microphone: microphonePermission.state
      })
      
      try {
        'onchange' in cameraPermission && ((cameraPermission as any).onchange = () => setPermissionsStatus(prev => ({ ...prev, camera: cameraPermission.state })))
        'onchange' in microphonePermission && ((microphonePermission as any).onchange = () => setPermissionsStatus(prev => ({ ...prev, microphone: microphonePermission.state })))
      } catch (e) {
        // Ignore permission change listener errors
      }
    }).catch(() => {
      checkDeviceAvailability()
    }) : checkDeviceAvailability()
  }

  var checkDeviceAvailability = () => {
    navigator.mediaDevices.enumerateDevices()
      .then(devices => {
        var hasCamera = devices.some(device => device.kind === 'videoinput')
        var hasMicrophone = devices.some(device => device.kind === 'audioinput')
        
        hasCamera || hasMicrophone ? requestMediaAccess(hasCamera, hasMicrophone) : (() => {
          setMediaError('no_devices')
          setPermissionsStatus({ camera: 'denied', microphone: 'denied' })
        })()
      })
      .catch(() => {
        requestMediaAccess(true, true)
      })
  }

  var requestMediaAccess = (hasCamera = true, hasMicrophone = true) => {
    var constraints: MediaStreamConstraints = {}
    hasCamera && (constraints.video = { width: { ideal: 1280 }, height: { ideal: 720 } })
    hasMicrophone && (constraints.audio = { echoCancellation: true, noiseSuppression: true })

    Object.keys(constraints).length > 0 ? navigator.mediaDevices.getUserMedia(constraints)
      .then(stream => {
        setPermissionsStatus({ 
          camera: hasCamera ? 'granted' : 'denied', 
          microphone: hasMicrophone ? 'granted' : 'denied' 
        })
        setMediaError(null)
        stream.getTracks().forEach(track => track.stop())
      })
      .catch(err => {
        var errorType = err.name === 'NotAllowedError' ? 'permissions_denied' : 
                       err.name === 'NotFoundError' ? 'device_not_found' : 
                       'unknown_error'
        setMediaError(errorType)
        setPermissionsStatus({ camera: 'denied', microphone: 'denied' })
      }) : (() => {
        setMediaError('no_devices')
        setPermissionsStatus({ camera: 'denied', microphone: 'denied' })
      })()
  }

  var generateCallLink = () => {
    call?.id ? (() => {
      var link = `${window.location.origin}/call/${call.id}`
      setCallLink(link)
      setIsLinkGenerated(true)
      toast.success(
        rabbit.isDark ? 'Портал создан! 👹🔗' : 'Ссылка создана! 🐰✨',
        { position: 'bottom-right' }
      )
    })() : toast.error('Ошибка: ID звонка не найден')
  }

  var copyCallLink = () => {
    navigator.clipboard.writeText(callLink).then(() => {
      toast.success(
        rabbit.isDark ? 'Ссылка на портал скопирована! 👹📋' : 'Ссылка скопирована! 🐰📋',
        { position: 'bottom-right' }
      )
    }).catch(() => {
      toast.error('Не удалось скопировать ссылку')
    })
  }

  return (
    <div className={`min-h-screen flex flex-col bg-gradient-to-br ${rabbit.isDark 
      ? 'from-gray-900 via-red-900/20 to-black text-red-100' 
      : 'from-purple-50 via-pink-50 to-white text-purple-900'
    }`}>
      <div className={`p-4 border-b ${rabbit.isDark ? 'border-red-700/30' : 'border-purple-200/30'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Hash className={`w-6 h-6 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`} />
            <h1 className="text-xl font-bold">Подготовка к звонку</h1>
            <Sparkles className={`w-5 h-5 ${rabbit.isDark ? 'text-red-400 animate-pulse' : 'text-purple-500 animate-spin'}`} style={{ animationDuration: '2s' }} />
          </div>
          <button
            onClick={onLeave}
            className={`p-2 rounded-lg ${rabbit.isDark ? 'hover:bg-red-800/30 text-red-400' : 'hover:bg-purple-100 text-purple-600'} transition-colors`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-md w-full space-y-6">
          <div className="text-center">
            <div className={`text-6xl mb-4 ${rabbit.isDark ? 'animate-pulse' : 'animate-bounce'}`}>
              {rabbit.mounted ? rabbit.emoji : '🐰'}
            </div>
            <h2 className="text-2xl font-bold mb-2">
              {rabbit.isDark ? 'Портал дьявола готовится...' : 'Кролик настраивает связь...'}
            </h2>
            <p className={`${rabbit.isDark ? 'text-red-300/70' : 'text-purple-600/70'}`}>
              Проверьте камеру и микрофон перед началом
            </p>
          </div>

          {mediaError ? (
            <div className={`p-4 rounded-2xl border-2 ${rabbit.isDark 
              ? 'border-red-600/50 bg-red-900/20' 
              : 'border-red-300/50 bg-red-50'
            } backdrop-blur-sm`}>
              <div className="text-center space-y-2">
                <div className="text-4xl">
                  {mediaError === 'permissions_denied' ? '🚫' : 
                   mediaError === 'no_devices' ? '🔌' : '📹'}
                </div>
                <h3 className={`font-bold ${rabbit.isDark ? 'text-red-300' : 'text-red-700'}`}>
                  {mediaError === 'permissions_denied' 
                    ? (rabbit.isDark ? 'Доступ к порталу заблокирован!' : 'Нет доступа к камере/микрофону') 
                    : mediaError === 'no_devices'
                    ? (rabbit.isDark ? 'Нет адских устройств!' : 'Устройства не подключены')
                    : (rabbit.isDark ? 'Ошибка портала!' : 'Ошибка устройства')
                  }
                </h3>
                <p className={`text-sm ${rabbit.isDark ? 'text-red-400/70' : 'text-red-600/70'}`}>
                  {mediaError === 'permissions_denied' 
                    ? 'Разрешите доступ к камере и микрофону в настройках браузера'
                    : mediaError === 'no_devices'
                    ? 'Подключите камеру и/или микрофон к устройству'
                    : 'Проверьте работу камеры и микрофона'
                  }
                </p>
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={() => checkDeviceAvailability()}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${rabbit.isDark 
                      ? 'bg-red-700/50 hover:bg-red-600/50 text-red-200' 
                      : 'bg-red-100 hover:bg-red-200 text-red-700'
                    }`}
                  >
                    🔄 Проверить снова
                  </button>
                  {mediaError === 'no_devices' && (
                    <button
                      onClick={() => {
                        setMediaError(null)
                        setPermissionsStatus({ camera: 'granted', microphone: 'granted' })
                      }}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors ${rabbit.isDark 
                        ? 'bg-yellow-700/50 hover:bg-yellow-600/50 text-yellow-200' 
                        : 'bg-yellow-100 hover:bg-yellow-200 text-yellow-700'
                      }`}
                    >
                      📞 Продолжить без медиа
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="flex gap-4 justify-center">
                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
                  permissionsStatus.camera === 'granted' 
                    ? (rabbit.isDark ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-700')
                    : (rabbit.isDark ? 'bg-yellow-900/30 text-yellow-400' : 'bg-yellow-100 text-yellow-700')
                }`}>
                  <div className={`w-2 h-2 rounded-full ${
                    permissionsStatus.camera === 'granted' ? 'bg-green-500' : 'bg-yellow-500'
                  }`} />
                  <span className="text-sm font-medium">📹 Камера</span>
                </div>
                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
                  permissionsStatus.microphone === 'granted' 
                    ? (rabbit.isDark ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-700')
                    : (rabbit.isDark ? 'bg-yellow-900/30 text-yellow-400' : 'bg-yellow-100 text-yellow-700')
                }`}>
                  <div className={`w-2 h-2 rounded-full ${
                    permissionsStatus.microphone === 'granted' ? 'bg-green-500' : 'bg-yellow-500'
                  }`} />
                  <span className="text-sm font-medium">🎤 Микрофон</span>
                </div>
              </div>

              <div className={`rounded-2xl overflow-hidden border-2 ${rabbit.isDark 
                ? 'border-red-700/30 bg-black/30' 
                : 'border-purple-200/30 bg-white/50'
              } backdrop-blur-sm`}>
                <VideoPreview />
              </div>

              <div className="flex justify-center">
                <DeviceSettings />
              </div>
            </>
          )}

          <button
            onClick={onJoin}
            className={`w-full py-4 px-6 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 ${rabbit.isDark 
              ? 'bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white shadow-lg shadow-red-900/30' 
              : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-lg shadow-purple-500/30'
            }`}
          >
            {rabbit.isDark ? 'Открыть портал 👹' : 'Начать звонок 🐰'}
          </button>

          <div className={`p-4 rounded-2xl border-2 ${rabbit.isDark 
            ? 'border-red-700/30 bg-black/20' 
            : 'border-purple-200/30 bg-white/30'
          } backdrop-blur-sm space-y-3`}>
            <div className="flex items-center gap-2">
              <Share2 className={`w-5 h-5 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`} />
              <h3 className="font-bold">
                {rabbit.isDark ? 'Создать портал для собеседника' : 'Пригласить собеседника'}
              </h3>
            </div>
            
            {!isLinkGenerated ? (
              <button
                onClick={generateCallLink}
                className={`w-full py-3 px-4 rounded-xl font-medium transition-all ${rabbit.isDark 
                  ? 'bg-red-800/50 hover:bg-red-700/50 text-red-200 border border-red-600/30' 
                  : 'bg-purple-100 hover:bg-purple-200 text-purple-700 border border-purple-300'
                }`}
              >
                {rabbit.isDark ? '🔗 Показать ссылку на портал' : '🔗 Показать ссылку приглашения'}
              </button>
            ) : (
              <div className="space-y-2">
                <p className={`text-sm ${rabbit.isDark ? 'text-red-300/70' : 'text-purple-600/70'}`}>
                  Отправьте эту ссылку собеседнику:
                </p>
                <div className="flex gap-2">
                  <input
                    readOnly
                    value={callLink}
                    className={`flex-1 px-3 py-2 rounded-lg text-sm ${rabbit.isDark 
                      ? 'bg-black/50 border border-red-700/30 text-red-200' 
                      : 'bg-white/70 border border-purple-200 text-purple-900'
                    } backdrop-blur-sm`}
                  />
                  <button
                    onClick={copyCallLink}
                    className={`p-2 rounded-lg transition-colors ${rabbit.isDark 
                      ? 'hover:bg-red-800/30 text-red-400' 
                      : 'hover:bg-purple-100 text-purple-600'
                    }`}
                    title="Скопировать ссылку"
                  >
                    <Copy className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}