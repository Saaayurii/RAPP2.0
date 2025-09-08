'use client'

import { Channel, Window, MessageList, Thread } from 'stream-chat-react'
import { Hash, Video, Phone } from 'lucide-react'
import { RappMessageInput } from './RappMessageInput'

interface RappChatMainProps {
  channel: any
  rabbit: any
  isMobile: boolean
  showSidebar: boolean
  onShowSidebar: () => void
  onVideoClick: () => void
}

export var RappChatMain = ({ channel, rabbit, isMobile, onShowSidebar, onVideoClick }: RappChatMainProps) => (
  <div className="flex-1 flex flex-col relative z-10">
    <Channel channel={channel}>
      <Window>
        <RappChatMainHeader 
          channel={channel}
          rabbit={rabbit}
          isMobile={isMobile}
          onShowSidebar={onShowSidebar}
          onVideoClick={onVideoClick}
        />
        <div className={`flex-1 relative ${rabbit.isDark 
          ? 'bg-gradient-to-b from-gray-900 via-red-900/5 to-black' 
          : 'bg-gradient-to-b from-white via-purple-50/30 to-pink-50/20'
        }`}>
          <MessageList />
        </div>
        <RappMessageInput rabbit={rabbit} isMobile={isMobile} />
      </Window>
      <Thread />
    </Channel>
  </div>
)

var RappChatMainHeader = ({ channel, rabbit, isMobile, onShowSidebar, onVideoClick }: any) => (
  <div className={`p-4 border-b ${rabbit.isDark ? 'border-red-700/30 bg-gradient-to-r from-gray-900/50 to-red-900/20' : 'border-purple-200/30 bg-gradient-to-r from-white/50 to-purple-50/30'} backdrop-blur-sm`}>
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        {isMobile ? (
          <button
            onClick={onShowSidebar}
            className={`p-2 rounded-lg ${rabbit.isDark ? 'hover:bg-red-800/30 text-red-400' : 'hover:bg-purple-100 text-purple-600'} transition-colors`}
          >
            <Hash className="w-5 h-5" />
          </button>
        ) : null}
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${rabbit.isDark ? 'bg-gradient-to-r from-red-600 to-black' : 'bg-gradient-to-r from-purple-500 to-pink-500'} text-white font-bold`}>
          #{channel.data?.name?.charAt(0).toUpperCase() || '🐰'}
        </div>
        <div>
          <h3 className="font-bold">
            {channel.data?.name || 'Безымянный канал'}
          </h3>
          <p className={`text-sm ${rabbit.isDark ? 'text-red-300/70' : 'text-purple-600/70'}`}>
            {Object.keys(channel.state.members).length} участников
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onVideoClick()}
          className={`p-2 rounded-lg ${rabbit.isDark 
            ? 'hover:bg-red-800/30 text-red-400 hover:text-red-300' 
            : 'hover:bg-purple-100 text-purple-600 hover:text-purple-700'
          } transition-colors group`}
          title={rabbit.isDark ? 'Открыть портал дьявола' : 'Начать видеозвонок'}
        >
          <Video className={`w-5 h-5 ${rabbit.isDark ? 'group-hover:animate-pulse' : 'group-hover:animate-bounce'}`} />
        </button>
        <button
          onClick={() => onVideoClick()}
          className={`p-2 rounded-lg ${rabbit.isDark 
            ? 'hover:bg-red-800/30 text-red-400 hover:text-red-300' 
            : 'hover:bg-purple-100 text-purple-600 hover:text-purple-700'
          } transition-colors group`}
          title={rabbit.isDark ? 'Голосовой портал' : 'Голосовой звонок'}
        >
          <Phone className={`w-5 h-5 ${rabbit.isDark ? 'group-hover:animate-pulse' : 'group-hover:animate-bounce'}`} />
        </button>
      </div>
    </div>
  </div>
)

var RappMessage = ({ message, rabbit, ...props }: any) => (
  <div className={`px-4 py-2 group ${message.user?.id === props.client?.userID ? 'text-right' : 'text-left'}`}>
    <div className={`inline-block max-w-xs lg:max-w-md px-4 py-3 rounded-2xl transition-all duration-300 hover:scale-105 ${
      message.user?.id === props.client?.userID 
        ? (rabbit.isDark 
          ? 'bg-gradient-to-r from-red-600/80 to-black/60 text-white shadow-lg shadow-red-900/30' 
          : 'bg-gradient-to-r from-purple-600/80 to-pink-600/80 text-white shadow-lg shadow-purple-500/30'
        )
        : (rabbit.isDark
          ? 'bg-gradient-to-r from-red-900/20 to-black/30 text-red-200 border border-red-700/30'
          : 'bg-gradient-to-r from-purple-50/80 to-pink-50/80 text-purple-900 border border-purple-200/30'
        )
    }`}>
      <div className="text-sm font-medium mb-1">
        {message.user?.name || 'Пользователь'}
      </div>
      <div className="break-words">
        {message.text}
      </div>
      <div className={`text-xs mt-1 opacity-70 ${
        message.user?.id === props.client?.userID 
          ? 'text-white/70' 
          : (rabbit.isDark ? 'text-red-300/70' : 'text-purple-600/70')
      }`}>
        {new Date(message.created_at).toLocaleTimeString()}
      </div>
    </div>
  </div>
)

