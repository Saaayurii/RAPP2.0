'use client'

import { useState, useEffect } from 'react'
import { 
  SpeakerLayout,
  useCallStateHooks
} from '@stream-io/video-react-sdk'
import { 
  Maximize,
  X
} from 'lucide-react'

interface MinimizedCallProps {
  onMaximize: () => void
  onLeave: () => void
}

export var MinimizedCall = ({ onMaximize, onLeave }: MinimizedCallProps) => {
  var { useParticipantCount, useCallStartedAt } = useCallStateHooks()
  var participantCount = useParticipantCount()
  var callStartedAt = useCallStartedAt()
  var {0: callDuration, 1: setCallDuration} = useState('00:00')
  var {0: position, 1: setPosition} = useState({ x: window.innerWidth - 336, y: window.innerHeight - 208 })
  var {0: isDragging, 1: setIsDragging} = useState(false)
  var {0: offset, 1: setOffset} = useState({ x: 0, y: 0 })

  useEffect(() => {
    callStartedAt ? (() => {
      var interval = setInterval(() => {
        var now = new Date()
        var duration = Math.floor((now.getTime() - callStartedAt.getTime()) / 1000)
        var minutes = Math.floor(duration / 60)
        var seconds = duration % 60
        setCallDuration(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`)
      }, 1000)
      return () => clearInterval(interval)
    })() : null
  }, [callStartedAt])

  var handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    setOffset({ x: e.clientX - position.x, y: e.clientY - position.y })
  }

  var handleMouseMove = (e: React.MouseEvent) => {
    isDragging ? (
      setPosition({ x: e.clientX - offset.x, y: e.clientY - offset.y })
    ) : null
  }

  var handleMouseUp = () => {
    setIsDragging(false)
  }

  return (
    <div 
      className={`fixed w-80 h-48 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border-2 border-purple-500/50 dark:border-red-700/50 flex flex-col overflow-hidden z-50 ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      style={{ left: position.x, top: position.y, pointerEvents: isDragging ? 'auto' : 'none' }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div className="flex-1" style={{ pointerEvents: 'auto' }}>
        <SpeakerLayout />
      </div>
      <div className="p-2 bg-white/80 dark:bg-black/50 backdrop-blur-lg flex items-center justify-between" style={{ pointerEvents: 'auto' }}>
        <div>
          <p className="font-bold text-sm">Кроличий звонок</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{participantCount} участников • {callDuration}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onMaximize} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
            <Maximize className="w-5 h-5" />
          </button>
          <button onClick={onLeave} className="p-2 rounded-full bg-red-500 text-white hover:bg-red-600">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  )
}