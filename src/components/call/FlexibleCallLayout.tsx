
'use client'

import useStreamCall from "../../hooks/useStreamCall";
import {
  PaginatedGridLayout,
  SpeakerLayout,
} from "@stream-io/video-react-sdk";
import {
  BetweenHorizonalEnd,
  BetweenVerticalEnd,
  LayoutGrid,
  Clock,
  Wifi,
  Users,
  Sparkles
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { NewCallControls } from "./meeting/NewCallControls";
import { ParticipantsPanel } from "./ParticipantsPanel";
import { useThemeRabbit } from "../../hooks/useThemeRabbit";

type CallLayout = "speaker-vert" | "speaker-horiz" | "grid";

var FlexibleCallLayout = () => {
  var layoutState = useState<CallLayout>("speaker-vert")
  var layout = layoutState[0]
  var setLayout = layoutState[1]
  
  var {0: showParticipants, 1: setShowParticipants} = useState(false)
  var {0: isMinimized, 1: setIsMinimized} = useState(false)
  var {0: callDuration, 1: setCallDuration} = useState(0)
  var {0: connectionQuality, 1: setConnectionQuality} = useState(3)

  var call = useStreamCall()
  var router = useRouter()
  var rabbit = useThemeRabbit()

  // Call duration timer
  useEffect(() => {
    var interval = setInterval(() => {
      setCallDuration(prev => prev + 1)
    }, 1000)
    
    return () => clearInterval(interval)
  }, [])

  var formatDuration = (seconds: number) => {
    var hours = Math.floor(seconds / 3600)
    var minutes = Math.floor((seconds % 3600) / 60)
    var remainingSeconds = seconds % 60
    
    return hours > 0 
      ? `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
      : `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  var handleLeave = () => {
    router.push(`/call/${call.id}/left`)
  }

  var handleEndCall = () => {
    call?.endCall()
    router.push(`/call/${call.id}/left`)
  }

  var handleMinimize = () => {
    setIsMinimized(!isMinimized)
  }

  return (
    <div className={`min-h-screen relative overflow-hidden ${rabbit.isDark 
      ? 'bg-gradient-to-br from-gray-900 via-red-900/20 to-black' 
      : 'bg-gradient-to-br from-purple-50 via-pink-50 to-white'
    }`}>
      {/* Background Pattern */}
      <div className={`absolute inset-0 opacity-5 ${rabbit.isDark ? 'opacity-10' : ''}`}>
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23${rabbit.isDark ? 'ff0000' : '8b5cf6'}' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '60px 60px'
        }} />
      </div>

      {/* Header */}
      <div className={`relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 backdrop-blur-sm ${rabbit.isDark 
        ? 'bg-black/20 border-b border-red-800/20' 
        : 'bg-white/20 border-b border-purple-200/20'
      }`}>
        {/* Call Info */}
        <div className="flex items-center gap-4 mb-3 sm:mb-0">
          <div className="flex items-center gap-2">
            <div className={`text-2xl ${rabbit.isDark ? 'animate-bounce' : 'animate-pulse'}`}>
              {rabbit.mounted ? rabbit.emoji : '🐰'}
            </div>
            <div>
              <h1 className={`font-bold text-lg ${rabbit.isDark ? 'text-red-100' : 'text-purple-900'}`}>
                {rabbit.isDark ? 'Адский портал' : 'Кроличья встреча'}
              </h1>
              <div className="flex items-center gap-3 text-sm">
                <div className={`flex items-center gap-1 ${rabbit.isDark ? 'text-red-300/70' : 'text-purple-700/70'}`}>
                  <Clock className="w-4 h-4" />
                  {formatDuration(callDuration)}
                </div>
                <div className={`flex items-center gap-1 ${rabbit.isDark ? 'text-green-400' : 'text-green-600'}`}>
                  <Wifi className="w-4 h-4" />
                  <div className="flex gap-0.5">
                    {[1, 2, 3].map(level => (
                      <div 
                        key={level}
                        className={`w-1 h-2 rounded-full ${
                          level <= connectionQuality ? 'bg-current' : 'bg-current/30'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Layout Controls */}
        <div className="flex items-center gap-2">
          <CallLayoutButtons layout={layout} setLayout={setLayout} />
          <Sparkles className={`w-5 h-5 ml-2 ${rabbit.isDark ? 'text-red-400 animate-pulse' : 'text-purple-500 animate-spin'}`} />
        </div>
      </div>

      {/* Main Content */}
      <div className={`relative flex-1 transition-all duration-300 ${isMinimized ? 'h-20' : 'h-[calc(100vh-140px)]'}`}>
        {!isMinimized ? (
          <div className="h-full p-4">
            <div className={`h-full rounded-2xl overflow-hidden backdrop-blur-sm border-2 ${rabbit.isDark 
              ? 'bg-black/10 border-red-800/20 shadow-2xl shadow-red-900/10' 
              : 'bg-white/10 border-purple-200/20 shadow-2xl shadow-purple-500/10'
            }`}>
              <CallLayoutView layout={layout} />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-20">
            <p className={`text-lg font-medium ${rabbit.isDark ? 'text-red-300' : 'text-purple-700'}`}>
              {rabbit.isDark ? 'Портал свернут' : 'Встреча свернута'}
            </p>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className={`relative z-20 flex justify-center p-4 backdrop-blur-sm ${rabbit.isDark 
        ? 'bg-black/20 border-t border-red-800/20' 
        : 'bg-white/20 border-t border-purple-200/20'
      }`}>
        <NewCallControls
          onLeave={handleLeave}
          onEndCall={handleEndCall}
          onToggleParticipants={() => setShowParticipants(!showParticipants)}
          onMinimize={handleMinimize}
        />
      </div>

      {/* Participants Panel */}
      <ParticipantsPanel
        isOpen={showParticipants}
        onClose={() => setShowParticipants(false)}
      />
    </div>
  )
};

interface CallLayoutButtonsProps {
  layout: CallLayout;
  setLayout: (layout: CallLayout) => void;
}

var CallLayoutButtons = ({ layout, setLayout }: CallLayoutButtonsProps) => {
  var rabbit = useThemeRabbit()
  
  var buttons = [
    { key: "speaker-vert", icon: BetweenVerticalEnd, label: "Спикер вертикально" },
    { key: "speaker-horiz", icon: BetweenHorizonalEnd, label: "Спикер горизонтально" },
    { key: "grid", icon: LayoutGrid, label: "Сетка" }
  ] as const

  return (
    <div className={`flex items-center gap-1 p-1 rounded-xl backdrop-blur-sm ${rabbit.isDark 
      ? 'bg-black/30 border border-red-800/30' 
      : 'bg-white/30 border border-purple-200/30'
    }`}>
      {buttons.map(({ key, icon: Icon, label }) => (
        <button
          key={key}
          onClick={() => setLayout(key)}
          title={label}
          className={`p-2 rounded-lg transition-all duration-300 transform hover:scale-110 ${
            layout === key
              ? rabbit.isDark
                ? 'bg-red-600/30 text-red-400 shadow-lg'
                : 'bg-purple-600/30 text-purple-700 shadow-lg'
              : rabbit.isDark
                ? 'text-red-300/70 hover:text-red-300 hover:bg-red-800/20'
                : 'text-purple-600/70 hover:text-purple-600 hover:bg-purple-100/50'
          }`}
        >
          <Icon className="w-5 h-5" />
        </button>
      ))}
    </div>
  )
};

interface CallLayoutViewProps {
  layout: CallLayout;
}

var CallLayoutView = ({ layout }: CallLayoutViewProps) => {
  return layout === "speaker-vert" ? (
    <SpeakerLayout />
  ) : layout === "speaker-horiz" ? (
    <SpeakerLayout participantsBarPosition="right" />
  ) : layout === "grid" ? (
    <PaginatedGridLayout />
  ) : null;
};

export default FlexibleCallLayout;
