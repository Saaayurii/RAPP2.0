'use client'

import { useState, useEffect } from 'react'
import {
  useCallStateHooks,
  useCall
} from '@stream-io/video-react-sdk'
import { 
  Maximize2,
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  PhoneOff,
  Clock,
  Users
} from 'lucide-react'
import { useThemeRabbit } from '../../hooks/useThemeRabbit'
import toast from 'react-hot-toast'

interface MinimizedCallProps {
  onMaximize: () => void
  onEndCall: () => void
  participantCount: number
  callDuration: string
}

export var MinimizedCall = ({ 
  onMaximize, 
  onEndCall, 
  participantCount, 
  callDuration 
}: MinimizedCallProps) => {
  var call = useCall()
  var rabbit = useThemeRabbit()
  var {0: isDragging, 1: setIsDragging} = useState(false)
  var {0: position, 1: setPosition} = useState({ x: 20, y: 20 })
  
  var { 
    useMicrophoneState, 
    useCameraState
  } = useCallStateHooks()
  
  var microphone = useMicrophoneState()
  var camera = useCameraState()

  var toggleMicrophone = () => {
    microphone.microphone.toggle() ? null : null
    toast.success(
      microphone.isMute ? '🎙️ Микрофон включен' : '🔇 Микрофон выключен',
      { position: 'bottom-right' }
    )
  }

  var toggleCamera = () => {
    camera.camera.toggle() ? null : null
    toast.success(
      camera.isMute ? '📹 Камера включена' : '📴 Камера выключена',
      { position: 'bottom-right' }
    )
  }

  var handleEndCall = () => {
    call?.endCall()
    onEndCall()
    toast.success(rabbit.isDark ? '🔥 Портал закрыт' : '👋 Звонок завершен')
  }

  return (
    <div
      className={`fixed z-50 transition-all duration-300 ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      style={{ left: position.x, top: position.y }}
      onMouseDown={(e) => {
        setIsDragging(true)
        var startX = e.clientX - position.x
        var startY = e.clientY - position.y
        
        var handleMouseMove = (moveEvent: MouseEvent) => {
          setPosition({
            x: Math.max(0, Math.min(window.innerWidth - 300, moveEvent.clientX - startX)),
            y: Math.max(0, Math.min(window.innerHeight - 100, moveEvent.clientY - startY))
          })
        }
        
        var handleMouseUp = () => {
          setIsDragging(false)
          document.removeEventListener('mousemove', handleMouseMove)
          document.removeEventListener('mouseup', handleMouseUp)
        }
        
        document.addEventListener('mousemove', handleMouseMove)
        document.addEventListener('mouseup', handleMouseUp)
      }}
    >
      <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl backdrop-blur-md border-2 shadow-2xl ${rabbit.isDark 
        ? 'bg-black/80 border-red-800/50 shadow-red-900/20' 
        : 'bg-white/90 border-purple-200/50 shadow-purple-500/20'
      }`}>
        {/* Кролик */}
        <div className={`text-2xl ${rabbit.isDark ? 'animate-pulse' : 'animate-bounce'}`}>
          {rabbit.mounted ? rabbit.emoji : '🐰'}
        </div>

        {/* Инфо */}
        <div className={`${rabbit.isDark ? 'text-red-100' : 'text-purple-900'}`}>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-3 h-3" />
            <span className="font-mono">{callDuration}</span>
            <Users className="w-3 h-3 ml-1" />
            <span>{participantCount}</span>
          </div>
          <div className="text-xs opacity-70">
            {rabbit.isDark ? 'Портал активен' : 'Звонок активен'}
          </div>
        </div>

        {/* Контролы */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleMicrophone}
            className={`p-2 rounded-lg transition-all duration-300 transform hover:scale-110 ${
              microphone.isMute 
                ? rabbit.isDark ? 'bg-red-600/30 text-red-400' : 'bg-red-100 text-red-600'
                : rabbit.isDark ? 'bg-gray-700/50 text-green-400' : 'bg-gray-100 text-green-600'
            }`}
          >
            {microphone.isMute ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <button
            onClick={toggleCamera}
            className={`p-2 rounded-lg transition-all duration-300 transform hover:scale-110 ${
              camera.isMute 
                ? rabbit.isDark ? 'bg-red-600/30 text-red-400' : 'bg-red-100 text-red-600'
                : rabbit.isDark ? 'bg-gray-700/50 text-green-400' : 'bg-gray-100 text-green-600'
            }`}
          >
            {camera.isMute ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
          </button>

          <button
            onClick={onMaximize}
            className={`p-2 rounded-lg transition-all duration-300 transform hover:scale-110 ${rabbit.isDark 
              ? 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50' 
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          <button
            onClick={handleEndCall}
            className="p-2 rounded-lg transition-all duration-300 transform hover:scale-110 bg-red-600 text-white hover:bg-red-700"
          >
            <PhoneOff className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}