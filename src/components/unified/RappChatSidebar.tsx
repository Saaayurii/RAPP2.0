'use client'

import { useState } from 'react'
import { ChannelList } from 'stream-chat-react'
import { Hash, Plus, Search, Sparkles, User, X } from 'lucide-react'
import { RappChannelListEmpty } from './RappChannelListEmpty'
import toast from 'react-hot-toast'

// В этом интерфейсе можно добавить пояснения для каждого свойства
interface RappChatSidebarProps {
  user: any // Пользователь (объект)
  rabbit: any // Тема оформления (объект)
  isMobile: boolean // Флаг для мобильной версии
  showSidebar: boolean // Флаг для отображения сайдбара
  onChannelSelect: (channel: any) => void // Функция для выбора канала
  onCloseSidebar: () => void // Функция для закрытия сайдбара
}

// Переименована переменная "RappChatSidebar" в "RappChatSidebar" для единообразия
export var RappChatSidebar = ({ user, rabbit, isMobile, showSidebar, onChannelSelect, onCloseSidebar }: RappChatSidebarProps) => {
  var {0: searchQuery, 1: setSearchQuery} = useState('') // Поисковый запрос
  var {0: searchResults, 1: setSearchResults} = useState<any[]>([]) // Результаты поиска
  var {0: isSearching, 1: setIsSearching} = useState(false) // Флаг для состояния поиска
  var {0: showSearch, 1: setShowSearch} = useState(false) // Флаг для отображения результатов поиска
  
  var filters = { 
    type: 'messaging',
    members: { $in: [user.id] }
  }
  
  var sort = { last_message_at: -1 as const }
  var options = { limit: 10 }
  
  var searchUsers = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([])
      setShowSearch(false)
      return
    }
    
    setIsSearching(true)
    setShowSearch(true)
    console.log('Ищем:', query.trim()) // Перевод
    
    try {
      var response = await fetch('/api/users/search', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ query: query.trim() })
      })
      
      console.log('Статус ответа от поиска:', response.status) // Перевод
      
      if (response.ok) {
        var users = await response.json()
        console.log('Получили пользователей:', users) // Перевод
        setSearchResults(users.filter((u: any) => u.id !== user.id))
      } else {
        var errorData = await response.json()
        console.error('Ошибка API поиска:', errorData) // Перевод
      }
    } catch (error) {
      console.error('Ошибка поиска:', error) // Перевод
    } finally {
      setIsSearching(false)
    }
  }
  
  var handleSearchChange = (e: any) => {
    var query = e.target.value
    setSearchQuery(query)
    searchUsers(query)
  }
  
  var createDirectMessage = async (targetUser: any) => {
    console.log('Создаем личный чат с:', targetUser) // Перевод
    
    try {
      var response = await fetch('/api/chat/create-dm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ 
          targetUserId: targetUser.id,
          targetUsername: targetUser.username 
        })
      })
      
      console.log('Статус ответа создания чата:', response.status) // Перевод
      
      if (response.ok) {
        var result = await response.json()
        console.log('Результат создания чата:', result) // Перевод
        
        onChannelSelect(result.channel)
        setSearchQuery('')
        setShowSearch(false)
        toast.success(
          rabbit.isDark 
            ? `Адский портал с ${targetUser.username} открыт! 🔥👹`
            : `Чат с ${targetUser.username} создан! 🐰💬`,
          { position: 'bottom-right' }
        )
      } else {
        var errorData = await response.json()
        console.error('Ошибка API создания чата:', errorData) // Перевод
        toast.error(`Ошибка создания чата: ${errorData.error || 'Неизвестная ошибка'}`, { position: 'bottom-right' }) // Перевод
      }
    } catch (error) {
      console.error('Ошибка создания чата:', error) // Перевод
      toast.error('Ошибка создания чата', { position: 'bottom-right' }) // Перевод
    }
  }

  return (
    <>
      {/* Затемненный фон для адаптивности */}
      {isMobile && showSidebar ? (
        <div 
          className="fixed inset-0 bg-black/50 z-[9998] md:hidden" 
          onClick={onCloseSidebar}
        />
      ) : null}
      
    <div className={`
      ${isMobile 
        ? 'fixed top-0 left-0 bottom-0 z-[9999] w-full max-w-sm transform transition-transform duration-300 safe-area-inset' 
        : 'w-80'
      }
      ${isMobile && !showSidebar ? '-translate-x-full' : 'translate-x-0'}
      ${rabbit.isDark 
        ? 'border-r-2 border-red-700/30 bg-gradient-to-b from-gray-900 via-red-900/10 to-black' 
        : 'border-r-2 border-purple-200/30 bg-gradient-to-b from-white via-purple-50/30 to-pink-50/30'
      } backdrop-blur-xl flex flex-col
    `}>
      
      <RappSidebarHeader 
        rabbit={rabbit} 
        searchQuery={searchQuery}
        handleSearchChange={handleSearchChange}
        isSearching={isSearching}
        showSearch={showSearch}
        searchResults={searchResults}
        createDirectMessage={createDirectMessage}
        isMobile={isMobile}
        onCloseSidebar={onCloseSidebar}
      />
      
      <div className="flex-1 overflow-hidden ">
        <ChannelList
          filters={filters}
          sort={sort}
          options={options}
          EmptyStateIndicator={() => (
            <RappChannelListEmpty 
              rabbit={rabbit}
              onCreateChannel={() => {
                setSearchQuery('')
                setShowSearch(true)
                var inputElement = document.querySelector('input[type="text"]') as HTMLInputElement
                inputElement ? inputElement.focus() : null
                toast.success(
                  rabbit.isDark 
                    ? 'Ищи души в бездне выше! 👹🔍' 
                    : 'Найди друзей в поиске выше! 🐰🔍',
                  { position: 'bottom-right' }
                )
              }}
            />
          )}
          Preview={(props) => (
            <RappChannelPreview 
              {...props} 
              rabbit={rabbit}
              onSelect={() => onChannelSelect(props.channel)}
            />
          )}
        />
      </div>
    </div>
    </>
  )
}

// Компонент заголовка сайдбара, перенесённый отдельно для удобства
var RappSidebarHeader = ({ rabbit, searchQuery, handleSearchChange, isSearching, showSearch, searchResults, createDirectMessage, isMobile, onCloseSidebar }: any) => (
  <div className={`p-4 border-b ${rabbit.isDark ? 'border-red-700/30' : 'border-purple-200/30'}`}>
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <Hash className={`w-5 h-5 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`} />
        <h2 className="font-bold text-lg">Чаты</h2>
        <Sparkles className={`w-4 h-4 ${rabbit.isDark ? 'text-red-400 animate-pulse' : 'text-purple-500 animate-spin'}`} style={{ animationDuration: '3s' }} />
      </div>
      <div className="flex items-center gap-2">
        {isMobile ? (
          <button 
            onClick={onCloseSidebar}
            className={`p-2 rounded-lg ${rabbit.isDark ? 'hover:bg-red-800/30 text-red-400' : 'hover:bg-purple-100 text-purple-600'} transition-colors`}
            title="Закрыть"
          >
            <X className="w-5 h-5" />
          </button>
        ) : null}
        <button className={`p-2 rounded-lg ${rabbit.isDark ? 'hover:bg-red-800/30 text-red-400' : 'hover:bg-purple-100 text-purple-600'} transition-colors`}>
          <Plus className="w-5 h-5" />
        </button>
      </div>
    </div>
    <div className="relative">
      <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${rabbit.isDark ? 'text-red-400/50' : 'text-purple-400/50'}`} />
      <input
        type="text"
        value={searchQuery}
        onChange={handleSearchChange}
        placeholder={rabbit.isDark ? 'Найти души в бездне...' : 'Найти пользователей...'}
        className={`w-full pl-10 pr-4 py-2 rounded-xl border ${rabbit.isDark 
          ? 'bg-black/30 border-red-700/30 text-white placeholder-red-400/50 focus:border-red-500' 
          : 'bg-white/50 border-purple-200/50 text-gray-900 placeholder-purple-400/50 focus:border-purple-500'
        } focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all`}
      />
      {isSearching ? (
        <div className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${rabbit.isDark ? 'text-red-400' : 'text-purple-500'}`}>
          <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full"></div>
        </div>
      ) : null}
    </div>
    
    {/* Результаты поиска */}
    {showSearch && searchQuery ? (
      <div className={`mt-4 rounded-xl border ${rabbit.isDark ? 'bg-black/20 border-red-700/30' : 'bg-white/80 border-purple-200/30'} backdrop-blur-xl`}>
        <div className={`p-3 border-b ${rabbit.isDark ? 'border-red-700/30' : 'border-purple-200/30'}`}>
          <h4 className={`text-sm font-medium ${rabbit.isDark ? 'text-red-300' : 'text-purple-700'}`}>
            {rabbit.isDark ? '👹 Найденные души' : '🐰 Найденные пользователи'}
          </h4>
        </div>
        <div className="max-h-60 overflow-y-auto">
          {searchResults.length > 0 ? (
            searchResults.map((foundUser: any) => (
              <div
                key={foundUser.id}
                onClick={() => createDirectMessage(foundUser)}
                className={`p-3 cursor-pointer transition-all duration-200 flex items-center gap-3 ${rabbit.isDark 
                  ? 'hover:bg-red-800/20 text-red-300' 
                  : 'hover:bg-purple-50/50 text-purple-700'
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${rabbit.isDark ? 'bg-gradient-to-r from-red-600 to-black' : 'bg-gradient-to-r from-purple-500 to-pink-500'} text-white font-bold`}>
                  {foundUser.username?.charAt(0).toUpperCase() || '👤'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate">
                    {foundUser.username || 'Пользователь'}
                  </div>
                  <div className={`text-sm truncate ${rabbit.isDark ? 'text-red-400/70' : 'text-purple-600/70'}`}>
                    {rabbit.isDark ? 'Кликни для адского общения' : 'Кликни для общения'}
                  </div>
                </div>
                <User className={`w-4 h-4 ${rabbit.isDark ? 'text-red-400' : 'text-purple-500'}`} />
              </div>
            ))
          ) : searchQuery && !isSearching ? (
            <div className={`p-6 text-center ${rabbit.isDark ? 'text-red-400/70' : 'text-purple-600/70'}`}>
              <div className="text-4xl mb-2">{rabbit.isDark ? '👹' : '🐰'}</div>
              <div className="text-sm">
                {rabbit.isDark ? 'Души не найдены в бездне' : 'Пользователи не найдены'}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    ) : null}
  </div>
)

// Компонент предпросмотра канала, перенесённый отдельно
var RappChannelPreview = ({ channel, lastMessage, unread, rabbit, onSelect }: any) => (
  <div 
    className={`p-4 cursor-pointer transition-all duration-200 border-l-4 ${
      rabbit.isDark
        ? 'border-transparent hover:bg-red-800/10 hover:border-red-600/50'
        : 'border-transparent hover:bg-purple-50/30 hover:border-purple-400/50'
    }`}
    onClick={onSelect}
  >
    <div className="flex items-center gap-3">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${rabbit.isDark ? 'bg-gradient-to-r from-red-600 to-black' : 'bg-gradient-to-r from-purple-500 to-pink-500'} text-white font-bold`}>
        #{channel.data?.name?.charAt(0).toUpperCase() || '🐰'}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold truncate">
          {channel.data?.name || `Чат ${channel.id.slice(0, 6)}`}
        </div>
        <div className={`text-sm truncate ${rabbit.isDark ? 'text-red-300/70' : 'text-purple-600/70'}`}>
          {lastMessage?.text || 'Пустой чат'}
        </div>
      </div>
      {unread ? (
        <div className={`w-2 h-2 rounded-full ${rabbit.isDark ? 'bg-red-500 animate-pulse' : 'bg-purple-500 animate-bounce'}`} />
      ) : null}
    </div>
  </div>
)