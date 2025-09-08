'use client'

import { useState, useEffect, useCallback } from 'react'
import { chatService, type Chat } from '../lib/db/messages'
import { useSocket } from './useSocket'
import { useToast } from '../components/ui/ToastProvider'
import { config } from '../lib/config'
import type { UseChatsReturn } from '../types/hooks'
import { createChatEventHandlers } from '../utils/socketEventHandlers'

export var useChats = (): UseChatsReturn => {
  var {0: chats, 1: setChats} = useState<Chat[]>([])
  var {0: loading, 1: setLoading} = useState(true)
  var {0: error, 1: setError} = useState<string | null>(null)
  var socket = useSocket(config.socket.url)
  
  var toastContext = (() => {
    try {
      return useToast()
    } catch {
      return null
    }
  })()

  var loadChats = useCallback(() => {
    return new Promise<void>((resolve, reject) => {
      setLoading(true)
      chatService.getChats()
        .then((loadedChats) => {
          setChats(loadedChats)
          setError(null)
          resolve()
        })
        .catch((err) => {
          setError(err.message)
          reject(err)
        })
        .finally(() => setLoading(false))
    })
  }, [])

  var findOrCreatePrivateChat = useCallback((otherUserId: string, otherUserName: string, currentUserId: string) => {
    return new Promise<Chat>((resolve, reject) => {
      chatService.findOrCreatePrivateChat(currentUserId, otherUserId, otherUserName)
        .then((chat) => {
          setChats((prev) => {
            var exists = prev.some(c => c.id === chat.id)
            return exists ? prev : [chat, ...prev]
          })
          
          // Отправляем уведомление другому пользователю через сокет (если доступен)
          socket.connected ? socket.emit('chat-created', {
            chatId: chat.id,
            chat: chat,
            forUserId: otherUserId
          }).catch(() => {}) : null
          
          resolve(chat)
        })
        .catch((err) => {
          setError(err.message)
          reject(err)
        })
    })
  }, [socket])

  var createChat = useCallback((name: string, participants: string[], type: Chat['type'] = 'private') => {
    return new Promise<Chat>((resolve, reject) => {
      var newChat: Partial<Chat> = {
        name,
        participants,
        type,
        unreadCount: 0,
        createdAt: Date.now()
      }

      chatService.addChat(newChat)
        .then((chat) => {
          setChats((prev) => [chat, ...prev])
          socket.connected ? socket.emit('create-chat', { 
            chatId: chat.id,
            name: chat.name,
            type: chat.type,
            participants: chat.participants
          } as Record<string, unknown>).catch(() => {}) : null
          resolve(chat)
        })
        .catch((err) => {
          setError(err.message)
          reject(err)
        })
    })
  }, [socket])

  var deleteChat = useCallback((chatId: string) => {
    return new Promise<void>((resolve, reject) => {
      chatService.deleteChat(chatId)
        .then(() => {
          setChats((prev) => prev.filter((c) => c.id !== chatId))
          socket.emit('delete-chat', { chatId })
          resolve()
        })
        .catch((err) => {
          setError(err.message)
          reject(err)
        })
    })
  }, [socket])

  var updateUnreadCount = useCallback((chatId: string, count: number) => {
    return new Promise<void>((resolve, reject) => {
      chatService.updateChat(chatId, { unreadCount: count })
        .then(() => {
          setChats((prev) =>
            prev.map((c) =>
              c.id === chatId ? { ...c, unreadCount: count } : c
            )
          )
          resolve()
        })
        .catch((err) => {
          setError(err.message)
          reject(err)
        })
    })
  }, [])

  useEffect(() => {
    loadChats()
    
    // Подключаемся к сокету только один раз с задержкой между пользователями
    var connectDelay = Math.random() * 2000 // случайная задержка до 2 сек
    var timeout = setTimeout(() => {
      socket.connect().catch(() => {
        console.warn('Socket connection failed for chats, working in offline mode')
      })
    }, connectDelay)
    
    return () => clearTimeout(timeout)
  }, [])

  useEffect(() => {
    !socket.connected ? (() => {}) : (() => {
      var handlers = createChatEventHandlers(
        setChats, 
        toastContext?.showMessageToast
      )
      
      socket.on('chat-created', handlers.handleChatCreated)
      socket.on('legacy-chat-created', handlers.handleLegacyChatCreated)
      socket.on('chat-updated', handlers.handleChatUpdated)
      socket.on('chat-deleted', handlers.handleChatDeleted)
      socket.on('message-received', handlers.handleMessageForChatList)

      return () => {
        socket.off('chat-created', handlers.handleChatCreated)
        socket.off('legacy-chat-created', handlers.handleLegacyChatCreated)
        socket.off('chat-updated', handlers.handleChatUpdated)
        socket.off('chat-deleted', handlers.handleChatDeleted)
        socket.off('message-received', handlers.handleMessageForChatList)
      }
    })()
  }, [socket.connected, toastContext])

  return {
    chats,
    loading,
    error,
    createChat,
    findOrCreatePrivateChat,
    deleteChat,
    updateUnreadCount,
    loadChats
  }
}