'use client'

import { useCall, useCallStateHooks } from '@stream-io/video-react-sdk'
import { useThemeRabbit } from '../../hooks/useThemeRabbit'

export var CallDebugInfo = () => {
  var call = useCall()
  var { useCallCallingState, useParticipants } = useCallStateHooks()
  var callingState = useCallCallingState()
  var participants = useParticipants()
  var rabbit = useThemeRabbit()

  return process.env.NODE_ENV === 'development' ? (
    <div className={`fixed bottom-4 left-4 p-4 rounded-lg text-xs font-mono ${rabbit.isDark 
      ? 'bg-black/80 text-green-400 border border-green-700/30' 
      : 'bg-white/80 text-green-700 border border-green-300'
    } backdrop-blur-sm shadow-lg z-50`}>
      <h4 className="font-bold mb-2">🐛 Debug Info</h4>
      <div className="space-y-1">
        <div><strong>Call ID:</strong> {call?.id || 'null'}</div>
        <div><strong>Call Type:</strong> {call?.type || 'null'}</div>
        <div><strong>State:</strong> {callingState || 'null'}</div>
        <div><strong>Participants:</strong> {participants?.length || 0}</div>
        <div><strong>URL:</strong> {`/call/${call?.id}`}</div>
        <div><strong>Link:</strong> {`${window.location.origin}/call/${call?.id}`}</div>
      </div>
      {participants?.length > 0 && (
        <div className="mt-2">
          <strong>Users:</strong>
          <ul className="ml-2">
            {participants.map(p => (
              <li key={p.sessionId}>• {p.name || p.userId}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  ) : null
}