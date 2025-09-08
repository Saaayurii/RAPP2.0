'use client'

import { useVideoCall } from '../hooks/VideoCallProvider'
import { RappVideoCall } from '../components/unified/RappVideoCall'
import { ToasterProvider } from '../components/ui/toaster'

export var AppContent = ({ children }) => {
  var { call, leaveCall } = useVideoCall()
  return (
    <>
      {children}
      {call && (<div className="fixed inset-0 z-[9999]"><RappVideoCall call={call} onLeave={leaveCall} /></div>)}
      <ToasterProvider />
    </>
  )
}
