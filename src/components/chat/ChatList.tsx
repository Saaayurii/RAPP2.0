'use client'

import { useState } from 'react'
import { Search, Plus, MessageCircle } from 'lucide-react'
import { ChatItem } from './ChatItem'
import { EmptyState } from './EmptyState'
import type { Chat } from '../../lib/db/messages'

interface ChatListProps {
  chats: Chat[]
  selectedChatId?: string
  onSelectChat: (chatId: string) => void
  onCreateChat: () => void
  onDeleteChat?: (chatId: string) => Promise<void>
  loading?: boolean
}

export var ChatList = ({ 
  chats, 
  selectedChatId, 
  onSelectChat, 
  onCreateChat,
  onDeleteChat,
  loading = false 
}: ChatListProps) => {
  var {0: searchQuery, 1: setSearchQuery} = useState('')
  var {0: showSearch, 1: setShowSearch} = useState(false)

  var filteredChats = searchQuery.trim() ? 
    chats.filter((chat) =>
      chat.name.toLowerCase().includes(searchQuery.toLowerCase())
    ) : chats

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b-2 border-purple-200/30 dark:border-purple-700/30">
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 className="text-lg sm:text-xl font-black text-foreground flex items-center gap-2">
            <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" />
            <span className="hidden sm:inline">Чаты</span>
          </h2>
          <div className="flex gap-1 sm:gap-2">
            <button
              onClick={() => setShowSearch(!showSearch)}
              className="p-1.5 sm:p-2 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-lg sm:rounded-xl transition-all duration-300 group"
              title="Поиск"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground group-hover:text-purple-600 transition-colors duration-300" />
            </button>
          </div>
        </div>

        {/* Search Input */}
        {showSearch ? (
          <div className="relative animate-in slide-in-from-top duration-300">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск чатов... 🔍"
              className="w-full pl-10 pr-4 py-2.5 sm:py-3 text-sm border-2 border-purple-200 dark:border-purple-700 rounded-lg sm:rounded-xl
                       bg-white/80 dark:bg-gray-800/80 text-foreground placeholder:text-muted-foreground
                       focus:border-purple-500 focus:outline-none focus:shadow-lg focus:shadow-purple-500/20
                       transition-all duration-300"
              autoFocus
            />
          </div>
        ) : null}
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto scroll-smooth">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-2xl mb-4 animate-bounce">
              🐰
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm font-medium">Загружаем чаты...</span>
            </div>
          </div>
        ) : filteredChats.length === 0 ? (
          searchQuery.trim() ? (
            <EmptyState type="no-search-results" searchQuery={searchQuery} />
          ) : (
            <EmptyState type="no-chats" onCreateChat={onCreateChat} />
          )
        ) : (
          <div className="p-2 space-y-1">
            {filteredChats.map((chat, index) => (
              <div
                key={chat.id}
                style={{
                  animationDelay: `${index * 0.1}s`
                }}
                className="animate-in fade-in slide-in-from-left duration-500"
              >
                <ChatItem
                  chat={chat}
                  isSelected={selectedChatId === chat.id}
                  onSelect={onSelectChat}
                  onDelete={onDeleteChat}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Stats */}
      <div className="p-3 sm:p-4 border-t border-border">
        <div className="flex items-center gap-3 sm:gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <MessageCircle className="w-3 h-3" />
            <span>{chats.length} чатов</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span>Онлайн</span>
          </div>
        </div>
      </div>
    </div>
  )
}