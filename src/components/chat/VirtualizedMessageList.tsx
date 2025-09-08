'use client'

import { useEffect, useRef, memo, useCallback, useMemo, useState } from 'react'
// @ts-ignore
import { FixedSizeList as List } from 'react-window'
import { MessageItem } from './MessageItem'
import { EmptyState } from './EmptyState'
import type { Message } from '../../lib/db/messages'

interface VirtualizedMessageListProps {
  messages: Message[]
  currentUserId: string
  loading?: boolean
  onDeleteMessage?: (messageId: string) => Promise<void>
  onEditMessage?: (messageId: string, content: string) => Promise<void>
  onMarkAsRead?: (messageId: string) => Promise<void>
}

interface MessageItemData {
  messages: Message[]
  currentUserId: string
  onDeleteMessage?: (messageId: string) => Promise<void>
  onEditMessage?: (messageId: string, content: string) => Promise<void>
  onMarkAsRead?: (messageId: string) => Promise<void>
}

var MessageRow = memo(({ index, style, data }: { 
  index: number
  style: React.CSSProperties
  data: MessageItemData 
}) => {
  var { messages, currentUserId, onDeleteMessage, onEditMessage, onMarkAsRead } = data
  var message = messages[index]
  
  var isOwn = useMemo(() => message.senderId === currentUserId, [message.senderId, currentUserId])
  
  var showAvatar = useMemo(() => 
    !isOwn && (
      index === messages.length - 1 || 
      messages[index + 1]?.senderId !== message.senderId
    ), [isOwn, index, messages, message.senderId])
  
  var showTime = useMemo(() => 
    index === messages.length - 1 || 
    messages[index + 1]?.senderId !== message.senderId ||
    (messages[index + 1]?.timestamp - message.timestamp) > 300000, 
    [index, messages, message.timestamp, message.senderId])

  return (
    <div style={style} className="px-4">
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
})

MessageRow.displayName = 'MessageRow'

var VirtualizedMessageListComponent = ({ 
  messages, 
  currentUserId, 
  loading = false,
  onDeleteMessage,
  onEditMessage,
  onMarkAsRead 
}: VirtualizedMessageListProps) => {
  var listRef = useRef<List>(null)
  var containerRef = useRef<HTMLDivElement>(null)
  var {0: containerHeight, 1: setContainerHeight} = useState(400)
  var {0: shouldScrollToBottom, 1: setShouldScrollToBottom} = useState(true)
  var lastMessageCountRef = useRef(messages.length)

  var scrollToBottom = useCallback(() => {
    listRef.current && messages.length > 0 ? (() => {
      listRef.current!.scrollToItem(messages.length - 1, 'end')
    })() : null
  }, [messages.length])

  var handleScroll = useCallback(({ scrollOffset, scrollUpdateWasRequested }: {
    scrollOffset: number
    scrollUpdateWasRequested: boolean
  }) => {
    !scrollUpdateWasRequested ? (() => {
      var isNearBottom = scrollOffset > (messages.length * 120 - containerHeight - 200)
      setShouldScrollToBottom(isNearBottom)
    })() : null
  }, [messages.length, containerHeight])

  useEffect(() => {
    var handleResize = () => {
      containerRef.current ? (() => {
        var rect = containerRef.current!.getBoundingClientRect()
        setContainerHeight(rect.height)
      })() : null
    }

    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    var hasNewMessages = messages.length > lastMessageCountRef.current
    var hasOptimisticMessage = messages.some(m => m.status === 'sending')
    
    shouldScrollToBottom || hasNewMessages || hasOptimisticMessage ? scrollToBottom() : null
    
    lastMessageCountRef.current = messages.length
  }, [messages, shouldScrollToBottom, scrollToBottom])

  var itemData = useMemo<MessageItemData>(() => ({
    messages,
    currentUserId,
    onDeleteMessage,
    onEditMessage,
    onMarkAsRead
  }), [messages, currentUserId, onDeleteMessage, onEditMessage, onMarkAsRead])

  var skeletonMessages = useMemo(() => 
    [...Array(4)].map((_, i) => (
      <div key={i} className={`flex gap-3 mb-4 ${i % 2 === 0 ? '' : 'flex-row-reverse'}`}>
        <div className="w-8 h-8 bg-gradient-to-br from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700 rounded-full animate-pulse flex-shrink-0" />
        <div className="max-w-[70%]">
          <div className={`inline-block p-3 rounded-2xl animate-pulse ${
            i % 2 === 0 
              ? 'bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded-bl-md' 
              : 'bg-gradient-to-r from-blue-200 to-blue-300 dark:from-blue-800 dark:to-blue-900 rounded-br-md'
          }`}>
            <div className={`space-y-2 ${i % 2 === 1 ? 'text-right' : ''}`}>
              <div className={`h-4 rounded animate-pulse ${
                i % 2 === 0 ? 'bg-gray-400 dark:bg-gray-600' : 'bg-blue-400 dark:bg-blue-600'
              }`} style={{ width: `${60 + (i * 15)}%` }} />
              {Math.random() > 0.5 ? (
                <div className={`h-4 rounded animate-pulse ${
                  i % 2 === 0 ? 'bg-gray-300 dark:bg-gray-500' : 'bg-blue-300 dark:bg-blue-500'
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
    <div ref={containerRef} className="flex-1 overflow-hidden relative">
      <div className="absolute inset-0 pointer-events-none">
        <div className="h-full w-full bg-gradient-to-b from-white/30 via-blue-50/20 to-white/30 dark:from-gray-900/30 dark:via-blue-950/20 dark:to-gray-900/30" />
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-blue-400/10 rounded-full animate-pulse"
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
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-blue-700 rounded-full flex items-center justify-center text-2xl mb-3 animate-bounce shadow-lg shadow-blue-500/30 mx-auto">
              💬
            </div>
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm font-medium">Загружаем сообщения...</span>
            </div>
          </div>
          {skeletonMessages}
        </div>
      ) : messages.length === 0 ? (
        <div className="relative z-10">
          <EmptyState type="no-messages" />
        </div>
      ) : (
        <div className="relative z-10 h-full">
          <List
            ref={listRef}
            height={containerHeight}
            itemCount={messages.length}
            itemSize={120}
            itemData={itemData}
            onScroll={handleScroll}
            overscanCount={5}
          >
            {MessageRow}
          </List>
        </div>
      )}
    </div>
  )
}

export var VirtualizedMessageList = memo(VirtualizedMessageListComponent)