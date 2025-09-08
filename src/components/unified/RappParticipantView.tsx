'use client'

import { 
  ParticipantView
} from '@stream-io/video-react-sdk'
import { useThemeRabbit } from '../../hooks/useThemeRabbit'
import { MicOff, VideoOff } from 'lucide-react'

export var RappParticipantView = ({ participant }) => {
  var rabbit = useThemeRabbit()
  var isLocal = participant.isLocalParticipant
  var isSpeaking = false
  var isCameraMuted = participant.publishedTracks && !participant.publishedTracks.includes('video' as any)
  var isMicrophoneMuted = participant.publishedTracks && !participant.publishedTracks.includes('audio' as any)

  var displayName = participant.name || participant.userId

  return (
    <div className={`relative w-full h-full rounded-xl overflow-hidden ${isSpeaking ? 'ring-4 ring-blue-500' : ''}`}>
      {/* Render video or fallback */}
      {isCameraMuted ? (
        <div className={`w-full h-full flex items-center justify-center ${rabbit.isDark ? 'bg-gray-900' : 'bg-gray-200'}`}>
          <div className={`text-6xl font-bold ${rabbit.isDark ? 'text-gray-600' : 'text-gray-400'}`}>
            {displayName.charAt(0).toUpperCase()}
          </div>
        </div>
      ) : (
        <ParticipantView participant={participant} />
      )}

      {/* Overlay for name and mute status */}
      <div className={`absolute bottom-0 left-0 right-0 p-2 flex items-center justify-between ${rabbit.isDark ? 'bg-black/50' : 'bg-white/50'} backdrop-blur-sm`}>
        <div className="flex items-center gap-2">
          <span className="font-semibold text-white text-shadow">
            {displayName}
          </span>
          {isMicrophoneMuted ? (
            <MicOff className="w-4 h-4 text-red-400" />
          ) : null}
          {isCameraMuted ? (
            <VideoOff className="w-4 h-4 text-red-400" />
          ) : null}
        </div>
        {isLocal ? (
          <span className={`text-xs font-medium px-2 py-1 rounded-full ${rabbit.isDark ? 'bg-blue-600/50 text-white' : 'bg-blue-200 text-blue-800'}`}>Вы</span>
        ) : null}
      </div>
    </div>
  )
}
