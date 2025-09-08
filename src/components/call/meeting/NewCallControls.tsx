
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
  Settings,
  Users,
  MessageSquare,
  MoreVertical,
  Minimize2,
  Copy,
  Link as LinkIcon
} from 'lucide-react'
import { useThemeRabbit } from '../../../hooks/useThemeRabbit'
import toast from 'react-hot-toast'

interface NewCallControlsProps {
  onLeave?: () => void
  onEndCall?: () => void
  onToggleParticipants?: () => void
  onToggleChat?: () => void
  onMinimize?: () => void
}

export var NewCallControls = ({ 
  onLeave, 
  onEndCall,
  onToggleParticipants,
  onToggleChat,
  onMinimize 
}: NewCallControlsProps) => {
  var call = useCall()
  var rabbit = useThemeRabbit()
  var {0: showMore, 1: setShowMore} = useState(false)
  var {0: isScreenSharing, 1: setIsScreenSharing} = useState(false)
  
  var { 
    useMicrophoneState, 
    useCameraState
  } = useCallStateHooks()
  
  var microphone = useMicrophoneState()
  var camera = useCameraState()

  var toggleMicrophone = () => {
    try {
      microphone.microphone.toggle()
      toast.success(microphone.isMute ? '🎙️ Микрофон включен' : '🔇 Микрофон выключен')
    } catch (error) {
      console.error('Microphone error:', error)
      toast.error('Ошибка доступа к микрофону')
    }
  }

  var toggleCamera = () => {
    try {
      camera.camera.toggle()
      toast.success(camera.isMute ? '📹 Камера включена' : '📴 Камера выключена')
    } catch (error) {
      console.error('Camera error:', error)
      toast.error('Ошибка доступа к камере')
    }
  }

  var toggleScreenShare = () => {
    !isScreenSharing 
      ? call?.screenShare.toggle().then(() => {
          setIsScreenSharing(true)
          toast.success('🖥️ Демонстрация экрана включена')
        })
      : call?.screenShare.toggle().then(() => {
          setIsScreenSharing(false)
          toast.success('🖥️ Демонстрация экрана выключена')
        })
  }

  var copyMeetingLink = () => {
    var meetingLink = `${window.location.origin}/call/${call?.id}`
    navigator.clipboard.writeText(meetingLink)
    toast.success('🔗 Ссылка скопирована!')
  }

  var handleEndCall = () => {
    call?.endCall()
    onEndCall ? onEndCall() : null
    toast.success(rabbit.isDark ? '🔥 Портал закрыт' : '👋 Звонок завершен')
  }

  var ControlButton = ({ onClick, title, children, className = '', isActive = false }: any) => (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-all duration-300 transform hover:scale-110 ${className} ${
        isActive
          ? rabbit.isDark
            ? 'bg-red-600/20 text-red-400 hover:bg-red-600/30'
            : 'bg-red-100 text-red-600 hover:bg-red-200'
          : rabbit.isDark
            ? 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
      }`}
      title={title}
    >
      {children}
      <span className="text-xs">{title}</span>
    </button>
  );

  return (
    <div className="relative">
      <div className={`flex items-center justify-between w-full max-w-4xl mx-auto px-6 py-4 rounded-2xl backdrop-blur-md border ${rabbit.isDark 
        ? 'bg-black/40 border-red-800/30 shadow-2xl shadow-red-900/20' 
        : 'bg-white/40 border-purple-200/30 shadow-2xl shadow-purple-500/10'
      }`}>
        
        {/* Left Controls */}
        <div className="flex items-center gap-4">
            <ControlButton onClick={onToggleParticipants} title="Участники" className="bg-gray-700/50" isActive={false}>
                <Users className="w-5 h-5" />
            </ControlButton>
            <ControlButton onClick={onToggleChat} title="Чат" className="bg-gray-700/50" isActive={false}>
                <MessageSquare className="w-5 h-5" />
            </ControlButton>
        </div>

        {/* Main Controls */}
        <div className="flex items-center gap-4">
            <ControlButton onClick={toggleMicrophone} title={microphone.isMute ? 'Вкл. микрофон' : 'Выкл. микрофон'} className="bg-gray-700/50" isActive={microphone.isMute}>
                {microphone.isMute ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </ControlButton>
            <ControlButton onClick={toggleCamera} title={camera.isMute ? 'Вкл. камеру' : 'Выкл. камеру'} className="bg-gray-700/50" isActive={camera.isMute}>
                {camera.isMute ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
            </ControlButton>
            <ControlButton onClick={toggleScreenShare} title={isScreenSharing ? 'Остановить' : 'Демонстрация'} className="bg-gray-700/50" isActive={isScreenSharing}>
                {isScreenSharing ? <MonitorOff className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
            </ControlButton>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-4">
            <button
              onClick={handleEndCall}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl transition-all duration-300 transform hover:scale-110 ${rabbit.isDark 
                ? 'bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-900/30' 
                : 'bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/30'
              }`}
              title={rabbit.isDark ? 'Закрыть портал' : 'Завершить звонок'}
            >
              <PhoneOff className="w-5 h-5" />
              <span className="font-bold">Выйти</span>
            </button>
        </div>
      </div>
    </div>
  )
}
