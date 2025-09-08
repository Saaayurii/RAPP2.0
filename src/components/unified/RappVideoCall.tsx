'use client'

import { useState } from 'react'
import { 
  StreamCall,
  StreamTheme,
  useCall,
  useCallStateHooks,
  CallingState
} from '@stream-io/video-react-sdk'
import { useThemeRabbit } from '../../hooks/useThemeRabbit'
import toast from 'react-hot-toast'
import { SetupVideoCall } from './SetupVideoCall'
import { CallMainInterface } from './CallMainInterface'
import { MinimizedCall } from './MinimizedCall'
import { CallDebugInfo } from '../debug/CallDebugInfo'

interface RappVideoCallProps {
  call: any
  onLeave: () => void
}

export var RappVideoCall = ({ call, onLeave }: RappVideoCallProps) => {
  var rabbit = useThemeRabbit()
  var {0: isMinimized, 1: setIsMinimized} = useState(false)

  var handleMinimize = () => setIsMinimized(!isMinimized)

  return call ? (
    <StreamCall call={call}>
      {isMinimized ? (
        <MinimizedCall onMaximize={handleMinimize} onLeave={onLeave} />
      ) : (
        <StreamTheme className={rabbit.isDark ? 'str-video__theme-dark' : 'str-video__theme-light'}>
          <RappVideoCallUI onLeave={onLeave} onMinimize={handleMinimize} rabbit={rabbit} />
          <CallDebugInfo />
        </StreamTheme>
      )}
    </StreamCall>
  ) : null
}

interface RappVideoCallUIProps {
  onLeave: () => void
  onMinimize: () => void
  rabbit: any
}

var RappVideoCallUI = ({ onLeave, onMinimize, rabbit }: RappVideoCallUIProps) => {
  var call = useCall()
  var { useCallCallingState } = useCallStateHooks()
  var callingState = useCallCallingState()
  
  var {0: showSetup, 1: setShowSetup} = useState(true)

  var handleJoinCall = () => {
    call?.join().then(() => {
      setShowSetup(false)
      toast.success(
        rabbit.isDark ? 'Дьявол вошел в портал! 👹🔥' : 'Кролик подключился! 🐰💫',
        { position: 'bottom-right' }
      )
    })
  }

  return showSetup && callingState !== CallingState.JOINED
    ? <SetupVideoCall onJoin={handleJoinCall} onLeave={onLeave} rabbit={rabbit} />
    : <CallMainInterface onLeave={onLeave} onMinimize={onMinimize} rabbit={rabbit} />
}


