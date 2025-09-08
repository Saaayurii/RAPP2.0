'use client'

import { useState, useEffect } from 'react'
import { 
  SpeakerLayout,
  PaginatedGridLayout,
  useCall,
  useCallStateHooks
} from '@stream-io/video-react-sdk'
import { 
  Grid3X3,
  Users,
  Maximize,
  Minimize
} from 'lucide-react'
import toast from 'react-hot-toast'
import { RappCallControls } from './RappCallControls'
import { ParticipantsPanel } from '../call/ParticipantsPanel'

interface CallMainInterfaceProps {
  onLeave: () => void
  onMinimize: () => void
  rabbit: any
}

export var CallMainInterface = ({ onLeave, onMinimize, rabbit }: CallMainInterfaceProps) => {
  var call = useCall()
  var { useParticipantCount, useCallStartedAt } = useCallStateHooks()
  var participantCount = useParticipantCount()
  var callStartedAt = useCallStartedAt()

  var {0: layout, 1: setLayout} = useState<'speaker' | 'grid'>('speaker')
  var {0: showParticipants, 1: setShowParticipants} = useState(false)
  var {0: callDuration, 1: setCallDuration} = useState('00:00')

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

  var handleLeaveCall = () => {
    call?.leave().then(() => {
      toast.success(
        rabbit.isDark ? 'Дьявол покинул портал... 👹💨' : 'Кролик отключился... 🐰👋',
        { position: 'bottom-right' }
      )
      onLeave()
    })
  }

  var toggleFullscreen = () => {
    var element = document.documentElement
    document.fullscreenElement ? 
      document.exitFullscreen() : 
      element.requestFullscreen().catch(() => {
        toast.error('Не удалось включить полноэкранный режим')
      })
  }

  return (
    <div className={`min-h-screen flex flex-col bg-gradient-to-br ${rabbit.isDark 
      ? 'from-gray-900 via-red-900/10 to-black' 
      : 'from-purple-50 via-pink-50/20 to-white'
    }`}>
      <div className={`p-4 border-b ${rabbit.isDark 
        ? 'border-red-700/30 bg-gradient-to-r from-gray-900/80 to-red-900/20' 
        : 'border-purple-200/30 bg-gradient-to-r from-white/80 to-purple-50/30'
      } backdrop-blur-xl`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${rabbit.isDark 
              ? 'bg-gradient-to-r from-red-600 to-black' 
              : 'bg-gradient-to-r from-purple-500 to-pink-500'
            } text-white font-bold`}>
              {rabbit.mounted ? rabbit.emoji : '🐰'}
            </div>
            <div>
              <h1 className="font-bold text-lg">
                {rabbit.isDark ? 'Адский портал' : 'Кроличий звонок'}
              </h1>
              <p className={`text-sm ${rabbit.isDark ? 'text-red-300/70' : 'text-purple-600/70'}`}>
                {participantCount} участников • {callDuration}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setLayout(layout === 'speaker' ? 'grid' : 'speaker')}
              className={`p-2 rounded-lg transition-colors ${rabbit.isDark 
                ? 'hover:bg-red-800/30 text-red-400 hover:text-red-300' 
                : 'hover:bg-purple-100 text-purple-600 hover:text-purple-700'
              }`}
              title="Сменить раскладку"
            >
              {layout === 'speaker' ? <Grid3X3 className="w-5 h-5" /> : <Users className="w-5 h-5" />}
            </button>
            <button
              onClick={toggleFullscreen}
              className={`p-2 rounded-lg transition-colors ${rabbit.isDark 
                ? 'hover:bg-red-800/30 text-red-400 hover:text-red-300' 
                : 'hover:bg-purple-100 text-purple-600 hover:text-purple-700'
              }`}
              title="Полный экран"
            >
              <Maximize className="w-5 h-5" />
            </button>
            <button
              onClick={onMinimize}
              className={`p-2 rounded-lg transition-colors ${rabbit.isDark 
                ? 'hover:bg-red-800/30 text-red-400 hover:text-red-300' 
                : 'hover:bg-purple-100 text-purple-600 hover:text-purple-700'
              }`}
              title={rabbit.isDark ? 'Свернуть портал' : 'Свернуть окно'}
            >
              <Minimize className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 p-4 relative">
        <div className="w-full h-full">
          {layout === 'speaker' ? <SpeakerLayout /> : <PaginatedGridLayout />}
        </div>
        <ParticipantsPanel isOpen={showParticipants} onClose={() => setShowParticipants(false)} />
      </div>

      <div className={`p-6 border-t-2 ${rabbit.isDark 
        ? 'border-red-700/30 bg-gradient-to-r from-gray-900/90 to-red-900/30' 
        : 'border-purple-200/30 bg-gradient-to-r from-white/90 to-purple-50/50'
      } backdrop-blur-xl`}>
        <div className="flex justify-center">
          <RappCallControls 
            onLeave={handleLeaveCall}
            onToggleParticipants={() => setShowParticipants(!showParticipants)}
            onMinimize={onMinimize}
          />
        </div>
      </div>
    </div>
  )
}