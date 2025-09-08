'use client'

import { useState, useEffect, useTransition, useMemo, useCallback } from 'react'
import { getUsersWithPresence, type UserPresence } from '../../app/actions/presence'
import { useUserCache } from '../../hooks/useUserCache'

// Используем UserPresence из API
type PotentialUser = UserPresence

interface PotentialUsersProps {
  onStartChat: (userId: string, username?: string) => Promise<void>
}

export var PotentialUsers = ({ onStartChat }: PotentialUsersProps) => {
  var {0: users, 1: setUsers} = useState<PotentialUser[]>([])
  var {0: loading, 1: setLoading} = useState(true)
  var {0: error, 1: setError} = useState<string | null>(null)
  var {0: retryCount, 1: setRetryCount} = useState(0)
  var [isPending, startTransition] = useTransition()
  var cache = useUserCache()

  var loadUsers = useCallback(() => {
    var cacheKey = 'potential_users'
    var cachedUsers = cache.get(cacheKey)
    
    cachedUsers ? (
      setUsers(cachedUsers as PotentialUser[]),
      setLoading(false)
    ) : startTransition(() => {
      setError(null)
      
      getUsersWithPresence(5)
        .then((usersWithPresence) => {
          setUsers(usersWithPresence)
          cache.set(cacheKey, usersWithPresence)
          setRetryCount(0)
          setLoading(false)
        })
        .catch((err) => {
          console.error('Error loading potential users:', err)
          var errorMessage = err?.message?.includes('connection') 
            ? 'Проблемы с подключением к серверу'
            : 'Ошибка загрузки пользователей'
          setError(errorMessage)
          setUsers([])
          setLoading(false)
        })
    })
  }, [cache])

  var retryLoad = useCallback(() => {
    setRetryCount(prev => prev + 1)
    setLoading(true)
    setError(null)
    cache.clear('potential_users')
    loadUsers()
  }, [loadUsers, cache])

  useEffect(() => {
    loadUsers()
    
    var interval = setInterval(loadUsers, 45000)
    return () => clearInterval(interval)
  }, [loadUsers])

  var getStatusColor = useCallback((status: PotentialUser['status']) => {
    return status === 'online' ? 'bg-green-400' : 
           status === 'away' ? 'bg-yellow-400' : 
           'bg-gray-400'
  }, [])

  var getStatusText = useCallback((user: PotentialUser) => {
    return user.lastSeenText
  }, [])

  var handleStartChat = useCallback((user: PotentialUser) => {
    onStartChat(user.id, user.username).catch(() => {})
  }, [onStartChat])

  var memoizedUsers = useMemo(() => users, [users])
  var hasUsers = useMemo(() => memoizedUsers.length > 0, [memoizedUsers])

  return error ? (
    <div className="p-4">
      <div className="text-center py-6">
        <div className="text-2xl mb-2">⚠️</div>
        <div className="text-sm text-red-600 dark:text-red-400 mb-2">
          {error}
        </div>
        <button 
          onClick={retryLoad}
          disabled={isPending}
          className="text-xs text-purple-600 dark:text-purple-400 hover:underline disabled:opacity-50"
        >
          {isPending ? 'Загрузка...' : `Попробовать снова${retryCount > 0 ? ` (${retryCount})` : ''}`}
        </button>
      </div>
    </div>
  ) : loading || isPending ? (
    <div className="p-4 space-y-3">
      <div className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-3 flex items-center gap-2">
        <div className="w-3 h-3 bg-purple-400 rounded-full animate-pulse" />
        Поиск собеседников...
      </div>
      {[...Array(3)].map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-r from-white/50 to-white/30 dark:from-gray-800/50 dark:to-gray-800/30 border border-purple-100/50 dark:border-purple-800/50">
          <div className="relative">
            <div className="w-10 h-10 bg-gradient-to-br from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700 rounded-full animate-pulse" />
            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded-full animate-pulse" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gradient-to-r from-gray-300 to-gray-200 dark:from-gray-600 dark:to-gray-700 rounded animate-pulse" style={{width: `${60 + i * 15}%`}} />
            <div className="h-3 bg-gradient-to-r from-gray-200 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded animate-pulse" style={{width: `${40 + i * 10}%`}} />
          </div>
          <div className="w-4 h-4 bg-gray-300 dark:bg-gray-600 rounded animate-pulse" />
        </div>
      ))}
    </div>
  ) : (
    <div className="p-4 space-y-3">
      <div className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-3 flex items-center gap-2">
        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
        Доступные собеседники
      </div>
      {memoizedUsers.map((user) => (
        <button
          key={user.id}
          onClick={() => handleStartChat(user)}
          className="w-full flex items-center gap-3 p-3 rounded-lg bg-white/50 dark:bg-gray-800/50 hover:bg-purple-100/50 dark:hover:bg-purple-900/20 border border-transparent hover:border-purple-200 dark:hover:border-purple-700 transition-all duration-300 group"
        >
          <div className="relative">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-lg">
              {user.avatar || user.username.charAt(0)}
            </div>
            <div className={`absolute -bottom-1 -right-1 w-3 h-3 ${getStatusColor(user.status)} rounded-full border-2 border-white dark:border-gray-800`} />
          </div>
          <div className="flex-1 text-left">
            <div className="font-medium text-gray-900 dark:text-gray-100 text-sm group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
              {user.username}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {getStatusText(user)}
            </div>
          </div>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
            <svg className="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
        </button>
      ))}
      
      {!hasUsers && (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">😔</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Пока никого нет онлайн
          </div>
        </div>
      )}
    </div>
  )
}