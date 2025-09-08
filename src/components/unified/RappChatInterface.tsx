'use client'

import { useState, useEffect } from 'react'
import { Chat } from 'stream-chat-react'
import { useStreamChat } from '../../hooks/useStreamChat'
import { useAuth } from '../auth/AuthContextProvider'
import { useThemeRabbit } from '../../hooks/useThemeRabbit'
import { useVideoCall } from '../../hooks/VideoCallProvider'
import { RappChatSidebar } from './RappChatSidebar'
import { RappChatMain } from './RappChatMain'
import { RappChatHeader } from './RappChatHeader'
import { RappChatEmpty } from './RappChatEmpty'

import 'stream-chat-react/dist/css/v2/index.css'

export var RappChatInterface = () => {
  var { chatClient, error } = useStreamChat()
  var { user } = useAuth()
  var rabbit = useThemeRabbit()
  var { startVideoCall } = useVideoCall()
  var {0: selectedChannel, 1: setSelectedChannel} = useState<any>(null)
  var {0: isMobile, 1: setIsMobile} = useState(false)
  var {0: showSidebar, 1: setShowSidebar} = useState(true)

  useEffect(() => {
    var checkMobile = () => {
      var mobile = window.innerWidth < 768
      setIsMobile(mobile)
      setShowSidebar(!mobile)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  useEffect(() => {
    var chatContainer = document.querySelector('.str-chat')
    chatContainer ? (
      rabbit.isDark 
        ? chatContainer.classList.add('dark') 
        : chatContainer.classList.remove('dark'),
      rabbit.isDark 
        ? chatContainer.classList.remove('light') 
        : chatContainer.classList.add('light')
    ) : null
  }, [rabbit.isDark])

  var handleChannelSelect = (channel: any) => {
    setSelectedChannel(channel)
    isMobile ? setShowSidebar(false) : null
  }

  var handleVideoCall = (targetUserId?: string) => {
    selectedChannel ? (() => {
      var otherUserId = Object.keys(selectedChannel.state.members)
        .find((id: string) => id !== user.id)
      
      otherUserId ? startVideoCall(otherUserId) : null
    })() : targetUserId ? startVideoCall(targetUserId) : null
  }

  return !chatClient || !user ? (
    <RappChatLoading error={error} rabbit={rabbit} />
  ) : (
    <div className={`h-screen flex flex-col bg-gradient-to-br from-background via-background ${rabbit.isDark ? 'to-red-950/20 dark' : 'to-purple-50/20 light'}`}>
      <RappChatHeader 
        rabbit={rabbit} 
        onVideoClick={handleVideoCall}
        isMobile={isMobile}
      />
      
      <Chat client={chatClient} theme={rabbit.isDark ? 'str-chat__theme-dark' : 'str-chat__theme-light'}>
        <div className="flex flex-1 overflow-hidden">
          <RappChatSidebar
            user={user}
            rabbit={rabbit}
            isMobile={isMobile}
            showSidebar={showSidebar}
            onChannelSelect={handleChannelSelect}
            onCloseSidebar={() => setShowSidebar(false)}
          />
          
          {selectedChannel ? (
            <RappChatMain
              channel={selectedChannel}
              rabbit={rabbit}
              isMobile={isMobile}
              showSidebar={showSidebar}
              onShowSidebar={() => setShowSidebar(true)}
              onVideoClick={handleVideoCall}
            />
          ) : (
            <RappChatEmpty 
              rabbit={rabbit}
              isMobile={isMobile}
              showSidebar={showSidebar}
              onShowSidebar={() => setShowSidebar(true)}
            />
          )}
        </div>
      </Chat>
      
    </div>
  )
}

var RappChatLoading = ({ error, rabbit }: any) => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-purple-50/20 dark:to-purple-950/20">
    {error ? (
      <div className="text-center">
        <div className={`text-6xl mb-4 ${rabbit.isDark ? 'animate-pulse' : 'animate-bounce'}`}>
          {rabbit.mounted ? rabbit.emoji : '😞'}
        </div>
        <p className="text-xl font-bold text-red-500 mb-2">
          {rabbit.isDark ? 'Дьявол не может подключиться!' : 'Кролик не может подключиться!'}
        </p>
        <p className="text-muted-foreground">{error}</p>
      </div>
    ) : (
      <div className="text-center">
        <div className={`text-6xl mb-6 ${rabbit.isDark ? 'animate-spin' : 'animate-bounce'}`}>
          {rabbit.mounted ? rabbit.emoji : '🐰'}
        </div>
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent mx-auto mb-4"></div>
        <p className="text-xl font-bold">
          {rabbit.isDark ? 'Дьявол готовит портал...' : 'Кролик прыгает в чат...'}
        </p>
      </div>
    )}
  </div>
)