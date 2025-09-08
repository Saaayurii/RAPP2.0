'use client'

import { formatDistanceToNow } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Users, MoreVertical } from 'lucide-react'
import type { Chat } from '../../lib/db/messages'

interface ChatItemProps {
  chat: Chat
  isSelected: boolean
  onSelect: (chatId: string) => void
  onDelete?: (chatId: string) => Promise<void>
}

export var ChatItem = ({ 
  chat, 
  isSelected, 
  onSelect,
  onDelete
}: ChatItemProps) => {
  var formatLastMessageTime = (timestamp?: number) => {
    return timestamp ? formatDistanceToNow(new Date(timestamp), { 
      addSuffix: false, 
      locale: ru 
    }) : ''
  }

  var getChatAvatar = (chat: Chat) => {
    return chat.avatar || (chat.type === 'group' ? '👥' : '🐰')
  }

  var getChatName = (chat: Chat) => {
    return chat.name || (chat.type === 'group' ? 'Групповой чат' : 'Личный чат')
  }

  var truncateMessage = (message: string, maxLength = 50) => {
    return message.length > maxLength ? 
      `${message.slice(0, maxLength)}...` : 
      message
  }

  return (
    <div
      className={`p-3 sm:p-4 cursor-pointer hover:bg-secondary/50 transition-all duration-200 group relative overflow-hidden ${
        isSelected ? 'bg-secondary border-l-4 border-l-rabbit-primary shadow-sm' : ''
      }`}
      onClick={() => onSelect(chat.id)}
    >
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-lg sm:text-xl
                        rabbit-gradient shadow-md transition-transform duration-200 group-hover:scale-105">
            {getChatAvatar(chat)}
          </div>
          {chat.unreadCount > 0 && (
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-rabbit-primary text-white text-xs rounded-full flex items-center justify-center font-bold animate-pulse">
              {chat.unreadCount > 9 ? '9+' : chat.unreadCount}
            </div>
          )}
        </div>

        {/* Chat Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-semibold text-sm sm:text-base text-foreground truncate pr-2">
              {getChatName(chat)}
            </h3>
            {chat.lastMessageTime ? (
              <span className="text-xs text-muted-foreground flex-shrink-0 whitespace-nowrap">
                {formatLastMessageTime(chat.lastMessageTime)}
              </span>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-2">
            <p className="text-xs sm:text-sm text-muted-foreground truncate pr-1">
              {chat.lastMessage ? 
                truncateMessage(chat.lastMessage, 35) : 
                'Нет сообщений'
              }
            </p>
            
            <div className="flex items-center gap-1 flex-shrink-0">
              {chat.type === 'group' && (
                <Users className="w-3 h-3 text-muted-foreground" />
              )}
              {chat.unreadCount === 0 && chat.lastMessageTime && (
                <div className="w-2 h-2 bg-green-400 rounded-full opacity-60"></div>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <button
          className="p-1 sm:p-2 opacity-0 group-hover:opacity-100 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all duration-200 flex-shrink-0"
          onClick={(e) => {
            e.stopPropagation()
            // TODO: implement chat actions menu
          }}
        >
          <MoreVertical className="w-3 h-3 sm:w-4 sm:h-4 text-muted-foreground" />
        </button>
      </div>
    </div>
  )
}