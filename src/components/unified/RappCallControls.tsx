'use client'

import { useState } from 'react'
import {
  useCallStateHooks,
  useCall
} from '@stream-io/video-react-sdk'
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  PhoneOff, 
  Monitor, 
  MonitorOff,
  Users,
  MessageSquare,
  MoreVertical,
  Minimize2,
  Link as LinkIcon
} from 'lucide-react'
import { useThemeRabbit } from '../../hooks/useThemeRabbit'
import toast from 'react-hot-toast'
import { Tooltip } from './Tooltip'

interface RappCallControlsProps {
  onLeave?: () => void
  onToggleParticipants?: () => void
  onToggleChat?: () => void
  onMinimize?: () => void
}

export var RappCallControls = ({ 
  onLeave,
  onToggleParticipants,
  onToggleChat,
  onMinimize
}: RappCallControlsProps) => {
  var call = useCall()
  var rabbit = useThemeRabbit()
  var {0: isScreenSharing, 1: setIsScreenSharing} = useState(false)
  var {0: showMore, 1: setShowMore} = useState(false)
  
  var { 
    useMicrophoneState, 
    useCameraState
  } = useCallStateHooks()
  
  var microphone = useMicrophoneState()
  var camera = useCameraState()

  var toggleMicrophone = () => {
    navigator.mediaDevices.enumerateDevices()
      .then(devices => devices.some(device => device.kind === 'audioinput'))
      .then(hasAudio => {
        hasAudio ? microphone.microphone.toggle().then(() => {
          toast.success(microphone.isMute ? '🎙️ Микрофон включен' : '🔇 Микрофон выключен')
        }).catch(error => {
          console.log('[permissions]: Failed to getUserMedia', { 
            error: { name: error.name, message: error.message }, 
            permission: { audio: true } 
          })
          console.log('[devices]: Failed to get audio stream', { 
            error: { name: error.name, message: error.message }, 
            constraints: { audio: true } 
          })
          var message = error.name === 'NotFoundError' ? 'Микрофон не найден' :
                       error.name === 'NotAllowedError' ? 'Нет доступа к микрофону' :
                       'Ошибка микрофона'
          toast.error(message)
        }) : toast.error('Микрофон не подключен')
      })
      .catch(() => {
        toast.error('Не удалось проверить устройства')
      })
  }

  var toggleCamera = () => {
    navigator.mediaDevices.enumerateDevices()
      .then(devices => devices.some(device => device.kind === 'videoinput'))
      .then(hasVideo => {
        hasVideo ? camera.camera.toggle().then(() => {
          toast.success(camera.isMute ? '📹 Камера включена' : '📴 Камера выключена')
        }).catch(error => {
          console.log('[permissions]: Failed to getUserMedia', { 
            error: { name: error.name, message: error.message }, 
            permission: { video: true } 
          })
          console.log('[devices]: Failed to get video stream', { 
            error: { name: error.name, message: error.message }, 
            constraints: { video: true } 
          })
          var message = error.name === 'NotFoundError' ? 'Камера не найдена' :
                       error.name === 'NotAllowedError' ? 'Нет доступа к камере' :
                       'Ошибка камеры'
          toast.error(message)
        }) : toast.error('Камера не подключена')
      })
      .catch(() => {
        toast.error('Не удалось проверить устройства')
      })
  }

  var toggleScreenShare = () => {
    call?.screenShare.toggle().then(() => {
        setIsScreenSharing(!isScreenSharing)
        toast.success(isScreenSharing ? '🖥️ Демонстрация экрана выключена' : '🖥️ Демонстрация экрана включена')
    })
  }

  var copyMeetingLink = () => {
    var meetingLink = `${process.env.NEXT_PUBLIC_APP_URL || window.location.origin}/call/${call?.id}`
    navigator.clipboard.writeText(meetingLink)
    toast.success('🔗 Ссылка скопирована!')
  }

  const ControlButton = ({ onClick, title, children, isActive = false, isDanger = false }: {
    onClick: () => void;
    title: string;
    children: React.ReactNode;
    isActive?: boolean;
    isDanger?: boolean;
  }) => (
    <Tooltip text={title}>
        <button
          onClick={onClick}
          className={`p-3 rounded-full transition-all duration-300 transform hover:scale-110 ${rabbit.isDark 
            ? (isDanger ? 'bg-red-600 text-white' : (isActive ? 'bg-blue-600/80 text-white' : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50'))
            : (isDanger ? 'bg-red-500 text-white' : (isActive ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'))
          }`}
        >
          {children}
        </button>
    </Tooltip>
  );

  return (
    <div className={`flex items-center justify-center w-full max-w-4xl mx-auto px-2 sm:px-4 py-3 rounded-full backdrop-blur-xl border-2 ${rabbit.isDark 
        ? 'bg-black/50 border-red-800/30 shadow-2xl shadow-red-900/20' 
        : 'bg-white/50 border-purple-200/30 shadow-2xl shadow-purple-500/10'
    }`}>
        
        {/* Mobile Layout */}
        <div className="flex md:hidden items-center justify-center gap-2">
            <ControlButton onClick={toggleMicrophone} title={microphone.isMute ? 'Включить микрофон' : 'Выключить микрофон'} isActive={!microphone.isMute}>
                {microphone.isMute ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </ControlButton>
            <ControlButton onClick={toggleCamera} title={camera.isMute ? 'Включить камеру' : 'Выключить камеру'} isActive={!camera.isMute}>
                {camera.isMute ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
            </ControlButton>
            <div className="relative">
                <ControlButton onClick={() => setShowMore(!showMore)} title="Еще">
                    <MoreVertical className="w-5 h-5" />
                </ControlButton>
                {showMore && (
                    <div className={`absolute bottom-full right-0 mb-2 p-2 rounded-lg shadow-lg z-50 ${rabbit.isDark ? 'bg-gray-800 border border-red-700/30' : 'bg-white border'}`}>
                        <button onClick={toggleScreenShare} className={`flex items-center gap-2 w-full px-4 py-2 text-left text-sm rounded-md ${rabbit.isDark ? 'hover:bg-red-800/30' : 'hover:bg-gray-100'}`}>
                            {isScreenSharing ? <MonitorOff className="w-4 h-4" /> : <Monitor className="w-4 h-4" />}
                            {isScreenSharing ? 'Остановить экран' : 'Демонстрация экрана'}
                        </button>
                        <button onClick={onToggleParticipants} className={`flex items-center gap-2 w-full px-4 py-2 text-left text-sm rounded-md ${rabbit.isDark ? 'hover:bg-red-800/30' : 'hover:bg-gray-100'}`}>
                            <Users className="w-4 h-4" />
                            Участники
                        </button>
                        <button onClick={onToggleChat} className={`flex items-center gap-2 w-full px-4 py-2 text-left text-sm rounded-md ${rabbit.isDark ? 'hover:bg-red-800/30' : 'hover:bg-gray-100'}`}>
                            <MessageSquare className="w-4 h-4" />
                            Чат
                        </button>
                        <button onClick={copyMeetingLink} className={`flex items-center gap-2 w-full px-4 py-2 text-left text-sm rounded-md ${rabbit.isDark ? 'hover:bg-red-800/30' : 'hover:bg-gray-100'}`}>
                            <LinkIcon className="w-4 h-4" />
                            Копировать ссылку
                        </button>
                    </div>
                )}
            </div>
            <ControlButton onClick={onLeave} title="Завершить звонок" isDanger={true}>
                <PhoneOff className="w-5 h-5" />
            </ControlButton>
        </div>

        {/* Desktop Layout */}
        <div className="hidden md:flex items-center justify-between w-full">
            {/* Left Controls */}
            <div className="flex items-center gap-3 lg:gap-4">
                <ControlButton onClick={onToggleParticipants} title="Участники">
                    <Users className="w-6 h-6" />
                </ControlButton>
                <ControlButton onClick={onToggleChat} title="Чат">
                    <MessageSquare className="w-6 h-6" />
                </ControlButton>
            </div>

            {/* Main Controls */}
            <div className="flex items-center gap-3 lg:gap-4">
                <ControlButton onClick={toggleMicrophone} title={microphone.isMute ? 'Включить микрофон' : 'Выключить микрофон'} isActive={!microphone.isMute}>
                    {microphone.isMute ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                </ControlButton>
                <ControlButton onClick={toggleCamera} title={camera.isMute ? 'Включить камеру' : 'Выключить камеру'} isActive={!camera.isMute}>
                    {camera.isMute ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
                </ControlButton>
                <ControlButton onClick={toggleScreenShare} title={isScreenSharing ? 'Остановить демонстрацию' : 'Демонстрация экрана'} isActive={isScreenSharing}>
                    {isScreenSharing ? <MonitorOff className="w-6 h-6" /> : <Monitor className="w-6 h-6" />}
                </ControlButton>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-3 lg:gap-4">
                <div className="relative">
                    <ControlButton onClick={() => setShowMore(!showMore)} title="Еще">
                        <MoreVertical className="w-6 h-6" />
                    </ControlButton>
                    {showMore && (
                        <div className={`absolute bottom-full right-0 mb-2 p-2 rounded-lg shadow-lg z-50 ${rabbit.isDark ? 'bg-gray-800 border border-red-700/30' : 'bg-white border'}`}>
                            <button onClick={copyMeetingLink} className={`flex items-center gap-2 w-full px-4 py-2 text-left text-sm rounded-md ${rabbit.isDark ? 'hover:bg-red-800/30' : 'hover:bg-gray-100'}`}>
                                <LinkIcon className="w-4 h-4" />
                                Копировать ссылку
                            </button>
                        </div>
                    )}
                </div>
                <ControlButton onClick={onLeave} title="Завершить звонок" isDanger={true}>
                    <PhoneOff className="w-6 h-6" />
                </ControlButton>
            </div>
        </div>
    </div>
  )
}