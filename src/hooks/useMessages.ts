'use client'

import { useState, useEffect, useTransition, useCallback } from 'react'
import { messageService, chatService, type Message } from '../lib/db/messages'
import { createMessage, getMessages, deleteMessage as deleteDbMessage, updateMessage as updateDbMessage } from '../app/actions/messages'
import { useSocket } from './useSocket'
import { useToast } from '../components/ui/ToastProvider'
import { useAuth } from '../components/auth/AuthContextProvider'
import { config } from '../lib/config'
import type { UseMessagesReturn } from '../types/hooks'
import { 
  convertDbMessageToMessage, 
  createOptimisticMessage, 
  isValidChatId,
  updateMessageInArray,
  removeMessageFromArray
} from '../utils/messageUtils'
import { createMessageEventHandlers } from '../utils/socketEventHandlers'

export var useMessages = (chatId: string | undefined): UseMessagesReturn => {
  var {0: messages, 1: setMessages} = useState<Message[]>([])
  var {0: initialLoading, 1: setInitialLoading} = useState(true)
  var {0: error, 1: setError} = useState<string | null>(null)
  var [isPending, startTransition] = useTransition()
  var socket = useSocket(config.socket.url)
  var { showMessageToast } = useToast()
  var { user } = useAuth()

  var loadMessages = useCallback(() => {
    return new Promise<void>((resolve, reject) => {
      !isValidChatId(chatId) ? (() => {
        setInitialLoading(false)
        resolve()
      })() : (() => {
        setInitialLoading(true)
        setError(null)
        
        getMessages(chatId)
          .then((dbMessages) => {
            var convertedMessages = dbMessages.map(msg => convertDbMessageToMessage(msg, user?.id))
            setMessages(convertedMessages)
            
            convertedMessages.forEach(message => {
              messageService.addMessage(message).catch(() => {})
            })
            
            resolve()
          })
          .catch((err) => {
            setError('Ошибка загрузки сообщений')
            reject(err)
          })
          .finally(() => {
            setInitialLoading(false)
          })
      })()
    })
  }, [chatId])

  var sendMessage = useCallback((content: string, type: Message['type'] = 'text') => {
    return new Promise<Message>((resolve, reject) => {
      !isValidChatId(chatId) ? reject(new Error('No chat selected')) : (() => {
        var tempMessage = createOptimisticMessage(chatId, content, user?.id || 'anonymous', type)

        setMessages((prev) => [...prev, tempMessage])

        startTransition(() => {
          createMessage({
            content,
            chatId,
            type: type.toUpperCase() as 'TEXT' | 'IMAGE' | 'FILE' | 'SYSTEM'
          })
            .then((dbMessage) => {
              return !dbMessage ? (() => {
                // Обновляем статус временного сообщения на failed вместо выброса ошибки
                setMessages((prev) => 
                  updateMessageInArray(prev, tempMessage.id, { 
                    status: 'failed',
                    content: content + ' (не удалось отправить)' 
                  })
                )
                reject(new Error('Не удалось создать сообщение'))
                return null
              })() : (() => {
                var realMessage = convertDbMessageToMessage(dbMessage, user?.id)
                
                setMessages((prev) => 
                  prev.map(m => m.id === tempMessage.id ? realMessage : m)
                )

                messageService.addMessage(realMessage).catch(() => {})
                
                chatService.updateChat(chatId, {
                  lastMessage: content,
                  lastMessageTime: Date.now()
                }).catch(() => {})
                
                socket.connected ? 
                  socket.emit('send-message', {
                    chatId,
                    content,
                    type,
                    messageId: realMessage.id
                  }).catch(() => {}) : null
                
                resolve(realMessage)
                return realMessage
              })()
            })
            .catch((err) => {
              setMessages((prev) => 
                updateMessageInArray(prev, tempMessage.id, { status: 'failed' })
              )
              setError('Не удалось отправить сообщение')
              reject(err)
            })
        })
      })()
    })
  }, [chatId, socket, user])

  var deleteMessage = useCallback((messageId: string) => {
    return new Promise<void>((resolve, reject) => {
      startTransition(() => {
        deleteDbMessage(messageId)
          .then((success) => {
            return success ? (() => {
              setMessages((prev) => removeMessageFromArray(prev, messageId))
              messageService.deleteMessage(messageId).catch(() => {})
              socket.connected ? socket.emit('delete-message', { messageId, chatId }).catch(() => {}) : null
              resolve()
            })() : (() => {
              throw new Error('Не удалось удалить сообщение')
            })()
          })
          .catch((err) => {
            setError('Не удалось удалить сообщение')
            reject(err)
          })
      })
    })
  }, [chatId, socket])

  var editMessage = useCallback((messageId: string, newContent: string) => {
    return new Promise<void>((resolve, reject) => {
      var oldContent = messages.find(m => m.id === messageId)?.content || ''
      
      setMessages((prev) =>
        updateMessageInArray(prev, messageId, { content: newContent })
      )

      startTransition(() => {
        updateDbMessage(messageId, newContent)
          .then((success) => {
            return success ? (() => {
              socket.connected ? socket.emit('edit-message', { messageId, content: newContent, chatId }).catch(() => {}) : null
              resolve()
            })() : (() => {
              setMessages((prev) =>
                updateMessageInArray(prev, messageId, { content: oldContent })
              )
              throw new Error('Не удалось изменить сообщение')
            })()
          })
          .catch((err) => {
            setError('Не удалось изменить сообщение')
            reject(err)
          })
      })
    })
  }, [chatId, socket, messages])

  var markAsRead = useCallback((messageId: string) => {
    return new Promise<void>((resolve, reject) => {
      messageService.updateMessageStatus(messageId, 'read')
        .then(() => {
          setMessages((prev) =>
            updateMessageInArray(prev, messageId, { status: 'read' })
          )
          socket.connected ? socket.emit('mark-as-read', { messageId, chatId }).catch(() => {}) : null
          resolve()
        })
        .catch((err) => {
          setError(err.message)
          reject(err)
        })
    })
  }, [chatId, socket])

  useEffect(() => {
    isValidChatId(chatId) ? loadMessages() : (() => {
      setInitialLoading(false)
      setMessages([])
    })()
  }, [chatId])

  useEffect(() => {
    socket.connect().catch(() => {
      console.warn('Socket connection failed, working in offline mode')
    })
  }, [])

  useEffect(() => {
    !socket.connected ? null : (() => {
      var handlers = createMessageEventHandlers(chatId, setMessages, showMessageToast)
      
      socket.on('message-received', handlers.handleMessageReceived)
      socket.on('message-deleted', handlers.handleMessageDeleted)
      socket.on('message-edited', handlers.handleMessageEdited)
      socket.on('message-status-updated', handlers.handleMessageStatusUpdated)
    })()

    return () => {
      !socket.connected ? null : (() => {
        var handlers = createMessageEventHandlers(chatId, setMessages, showMessageToast)
        
        socket.off('message-received', handlers.handleMessageReceived)
        socket.off('message-deleted', handlers.handleMessageDeleted)
        socket.off('message-edited', handlers.handleMessageEdited)
        socket.off('message-status-updated', handlers.handleMessageStatusUpdated)
      })()
    }
  }, [socket.connected, chatId, showMessageToast])

  return {
    messages,
    loading: initialLoading,
    isPending,
    error,
    sendMessage,
    deleteMessage,
    editMessage,
    markAsRead,
    loadMessages
  }
}