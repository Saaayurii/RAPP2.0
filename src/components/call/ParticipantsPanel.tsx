'use client'

import { useState } from 'react'
import { 
  useCallStateHooks,
  StreamVideoParticipant 
} from '@stream-io/video-react-sdk'
import { 
  X, 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Crown, 
  MoreVertical,
  Volume2,
  VolumeX,
  UserPlus,
  Copy
} from 'lucide-react'
import { useThemeRabbit } from '../../hooks/useThemeRabbit'
import toast from 'react-hot-toast'

interface ParticipantsPanelProps {
  isOpen: boolean
  onClose: () => void
}

export var ParticipantsPanel = ({ isOpen, onClose }: ParticipantsPanelProps) => {
  var rabbit = useThemeRabbit()
  var {0: activeDropdown, 1: setActiveDropdown} = useState<string | null>(null)
  
  var { useParticipants, useLocalParticipant } = useCallStateHooks()
  var participants = useParticipants()
  var localParticipant = useLocalParticipant()

  var inviteUser = () => {
    var meetingLink = `${window.location.origin}${window.location.pathname}`
    navigator.clipboard.writeText(meetingLink)
    toast.success('🔗 Ссылка для приглашения скопирована!')
  }

  var ParticipantCard = ({ participant, isLocal }: { 
    participant: StreamVideoParticipant
    isLocal?: boolean 
  }) => {
    var isHost = participant.roles.includes('host') || participant.roles.includes('admin')
    var hasAudio = participant.publishedTracks && participant.publishedTracks.includes('audio' as any) || false
    var hasVideo = participant.publishedTracks && participant.publishedTracks.includes('video' as any) || false
    
    return (
      <div className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${rabbit.isDark 
        ? 'hover:bg-red-800/10 bg-gray-800/30' 
        : 'hover:bg-purple-50 bg-gray-50/30'
      }`}>
        {/* Avatar */}
        <div className="relative">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${rabbit.isDark 
            ? 'bg-red-600/20 text-red-300 border border-red-600/30' 
            : 'bg-purple-100 text-purple-700 border border-purple-200'
          }`}>
            {participant.image ? (
              <img 
                src={participant.image} 
                alt={participant.name}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              participant.name?.[0]?.toUpperCase() || participant.userId[0]?.toUpperCase() || '?'
            )}
          </div>
          
          {/* Host Crown */}
          {isHost ? (
            <Crown className={`absolute -top-1 -right-1 w-4 h-4 ${rabbit.isDark ? 'text-yellow-400' : 'text-yellow-500'}`} />
          ) : null}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-medium truncate">
              {participant.name || participant.userId}
              {isLocal ? (
                <span className={`ml-2 text-xs ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`}>
                  (вы)
                </span>
              ) : null}
            </p>
            {isHost ? (
              <span className={`text-xs px-2 py-0.5 rounded-full ${rabbit.isDark 
                ? 'bg-yellow-600/20 text-yellow-400' 
                : 'bg-yellow-100 text-yellow-700'
              }`}>
                Хост
              </span>
            ) : null}
          </div>
          
          {/* Status indicators */}
          <div className="flex items-center gap-2 mt-1">
            {participant.connectionQuality ? (
              <div className="flex items-center gap-1">
                <div className={`flex gap-0.5 ${rabbit.isDark ? 'text-green-400' : 'text-green-600'}`}>
                  {[1, 2, 3].map(level => (
                    <div 
                      key={level}
                      className={`w-1 h-2 rounded-full ${
                        level <= (participant.connectionQuality || 0) 
                          ? 'bg-current' 
                          : rabbit.isDark ? 'bg-gray-600' : 'bg-gray-300'
                      }`} 
                    />
                  ))}
                </div>
                <span className={`text-xs ${rabbit.isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  {participant.connectionQuality === 3 ? 'Отлично' : 
                   participant.connectionQuality === 2 ? 'Хорошо' : 'Слабо'}
                </span>
              </div>
            ) : null}
          </div>
        </div>

        {/* Media Status */}
        <div className="flex items-center gap-2">
          {/* Microphone */}
          <div className={`p-1.5 rounded-lg ${
            hasAudio 
              ? rabbit.isDark ? 'text-green-400' : 'text-green-600'
              : rabbit.isDark ? 'text-red-400' : 'text-red-600'
          }`}>
            {hasAudio ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </div>

          {/* Camera */}
          <div className={`p-1.5 rounded-lg ${
            hasVideo 
              ? rabbit.isDark ? 'text-green-400' : 'text-green-600'
              : rabbit.isDark ? 'text-red-400' : 'text-red-600'
          }`}>
            {hasVideo ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
          </div>

          {/* More Options */}
          {!isLocal ? (
            <div className="relative">
              <button
                onClick={() => setActiveDropdown(
                  activeDropdown === participant.userId ? null : participant.userId
                )}
                className={`p-1.5 rounded-lg transition-colors ${rabbit.isDark 
                  ? 'hover:bg-gray-700 text-gray-400' 
                  : 'hover:bg-gray-200 text-gray-600'
                }`}
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {/* Dropdown */}
              {activeDropdown === participant.userId ? (
                <div className={`absolute right-0 top-full mt-1 min-w-40 rounded-lg backdrop-blur-md border shadow-xl z-10 ${rabbit.isDark 
                  ? 'bg-black/80 border-red-800/30' 
                  : 'bg-white/80 border-purple-200/30'
                }`}>
                  <button
                    className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-t-lg transition-colors ${rabbit.isDark 
                      ? 'hover:bg-red-800/20 text-red-300' 
                      : 'hover:bg-purple-100 text-purple-700'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                    Настроить звук
                  </button>
                  <button
                    className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-b-lg transition-colors ${rabbit.isDark 
                      ? 'hover:bg-red-800/20 text-red-300' 
                      : 'hover:bg-purple-100 text-purple-700'
                    }`}
                  >
                    <VolumeX className="w-4 h-4" />
                    Заблокировать
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    )
  }

  return isOpen ? (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
      />
      
      {/* Panel */}
      <div className={`fixed right-0 top-0 h-full w-80 z-50 backdrop-blur-md border-l shadow-2xl ${rabbit.isDark 
        ? 'bg-black/80 border-red-800/30' 
        : 'bg-white/80 border-purple-200/30'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-current/10">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-bold">
              {rabbit.isDark ? 'Обитатели портала' : 'Участники встречи'}
            </h3>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${rabbit.isDark 
              ? 'bg-red-600/20 text-red-400' 
              : 'bg-purple-100 text-purple-700'
            }`}>
              {participants.length}
            </span>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-lg transition-colors ${rabbit.isDark 
              ? 'hover:bg-red-800/20 text-red-400' 
              : 'hover:bg-purple-100 text-purple-600'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Invite Button */}
        <div className="p-4 border-b border-current/10">
          <button
            onClick={inviteUser}
            className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium transition-all duration-300 transform hover:scale-105 ${rabbit.isDark 
              ? 'bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white' 
              : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            {rabbit.isDark ? 'Призвать в портал' : 'Пригласить участника'}
          </button>
        </div>

        {/* Participants List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {/* Local Participant First */}
          {localParticipant ? (
            <ParticipantCard 
              participant={localParticipant} 
              isLocal={true}
            />
          ) : null}
          
          {/* Other Participants */}
          {participants
            .filter(p => p.userId !== localParticipant?.userId)
            .map(participant => (
              <ParticipantCard 
                key={participant.userId}
                participant={participant}
              />
            ))}

          {/* Empty State */}
          {participants.length === 1 ? (
            <div className="text-center py-8">
              <div className={`text-4xl mb-4 ${rabbit.isDark ? 'animate-bounce' : 'animate-pulse'}`}>
                {rabbit.isDark ? '👻' : '🐰'}
              </div>
              <p className={`${rabbit.isDark ? 'text-red-300/70' : 'text-purple-700/70'}`}>
                {rabbit.isDark ? 'Пока только вы в портале...' : 'Пока только вы на встрече...'}
              </p>
              <p className={`text-sm ${rabbit.isDark ? 'text-red-400/50' : 'text-purple-600/50'}`}>
                Пригласите других участников!
              </p>
            </div>
          ) : null}
        </div>

        {/* Click outside dropdown to close */}
        {activeDropdown ? (
          <div 
            className="fixed inset-0 z-[-1]"
            onClick={() => setActiveDropdown(null)}
          />
        ) : null}
      </div>
    </>
  ) : null
}