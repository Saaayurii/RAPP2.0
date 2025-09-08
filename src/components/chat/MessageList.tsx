'use client'

import { useEffect, useRef, memo, useCallback, useMemo } from 'react'
import { MessageItem } from './MessageItem'
import { EmptyState } from './EmptyState'
import type { Message } from '../../lib/db/messages'

interface MessageListProps {
  messages: Message[]
  currentUserId: string
  loading?: boolean
  onDeleteMessage?: (messageId: string) => Promise<void>
  onEditMessage?: (messageId: string, content: string) => Promise<void>
  onMarkAsRead?: (messageId: string) => Promise<void>
}

var MessageListComponent = ({ 
  messages, 
  currentUserId, 
  loading = false,
  onDeleteMessage,
  onEditMessage,
  onMarkAsRead 
}: MessageListProps) => {
  var messagesEndRef = useRef<HTMLDivElement>(null)
  
  var scrollToBottom = useCallback(() => {
    messagesEndRef.current ? 
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' }) : null
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages])


  var skeletonMessages = useMemo(() => 
    [...Array(4)].map((_, i) => (
      <div key={i} className={`flex gap-3 ${i % 2 === 0 ? '' : 'flex-row-reverse'}`}>
        <div className="w-8 h-8 bg-gradient-to-br from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700 rounded-full animate-pulse flex-shrink-0" />
        <div className="max-w-[70%]">
          <div className={`inline-block p-3 rounded-2xl animate-pulse ${
            i % 2 === 0 
              ? 'bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded-bl-md' 
              : 'bg-gradient-to-r from-purple-200 to-pink-200 dark:from-purple-800 dark:to-pink-800 rounded-br-md'
          }`}>
            <div className={`space-y-2 ${i % 2 === 1 ? 'text-right' : ''}`}>
              <div className={`h-4 rounded animate-pulse ${
                i % 2 === 0 ? 'bg-gray-400 dark:bg-gray-600' : 'bg-purple-400 dark:bg-purple-600'
              }`} style={{ width: `${60 + (i * 15)}%` }} />
              {Math.random() > 0.5 ? (
                <div className={`h-4 rounded animate-pulse ${
                  i % 2 === 0 ? 'bg-gray-300 dark:bg-gray-500' : 'bg-purple-300 dark:bg-purple-500'
                }`} style={{ width: `${40 + (i * 10)}%` }} />
              ) : null}
            </div>
          </div>
          <div className={`flex items-center gap-1 mt-1 ${i % 2 === 1 ? 'justify-end' : 'justify-start'}`}>
            <div className="w-12 h-3 bg-gray-300 dark:bg-gray-600 rounded animate-pulse" />
            {i % 2 === 1 ? (
              <div className="w-4 h-3 bg-gray-300 dark:bg-gray-600 rounded animate-pulse" />
            ) : null}
          </div>
        </div>
      </div>
    )), []
  )

  return (
    <div className="flex-1 overflow-y-auto scroll-smooth relative">
      {/* Beautiful scrollable background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="h-full w-full bg-gradient-to-b from-white/30 via-purple-50/20 to-white/30 dark:from-gray-900/30 dark:via-purple-950/20 dark:to-gray-900/30" />
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-purple-400/10 rounded-full animate-pulse"
            style={{
              left: `${20 + i * 30}%`,
              top: `${10 + i * 25}%`,
              animationDelay: `${i * 1.5}s`,
              animationDuration: `${4 + i * 0.5}s`
            }}
          />
        ))}
      </div>

      {loading ? (
        <div className="p-4 space-y-4 relative z-10">
          <div className="text-center py-4">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-2xl mb-3 animate-bounce shadow-lg shadow-purple-500/30 mx-auto">
              🐰
            </div>
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm font-medium">Загружаем сообщения...</span>
            </div>
          </div>

          {/* Skeleton messages */}
          {skeletonMessages}
        </div>
      ) : messages.length === 0 ? (
        <div className="relative z-10">
          <EmptyState type="no-messages" />
        </div>
      ) : (
        <div className="p-4 space-y-4 relative z-10">
          {messages.map((message, index) => {
            var isOwn = message.senderId === currentUserId
            var showAvatar = !isOwn && (
              index === messages.length - 1 || 
              messages[index + 1]?.senderId !== message.senderId
            )
            var showTime = index === messages.length - 1 || 
                           messages[index + 1]?.senderId !== message.senderId ||
                           (messages[index + 1]?.timestamp - message.timestamp) > 300000

            return (
              <div
                key={message.id}
                style={{
                  animationDelay: `${index * 0.05}s`
                }}
                className="animate-in fade-in slide-in-from-bottom duration-300"
              >
                <MessageItem
                  message={message}
                  isOwn={isOwn}
                  showAvatar={showAvatar}
                  showTime={showTime}
                  currentUserId={currentUserId}
                  onDeleteMessage={onDeleteMessage}
                  onEditMessage={onEditMessage}
                  onMarkAsRead={onMarkAsRead}
                />
              </div>
            )
          })}
          <div ref={messagesEndRef} className="h-4" />
        </div>
      )}
    </div>
  )
}

export var MessageList = memo(MessageListComponent)