'use client'

import Dexie, { Table } from 'dexie'
import { nanoid } from 'nanoid'

export interface Message {
  id: string
  chatId: string
  senderId: string
  content: string
  timestamp: number
  type: 'text' | 'image' | 'file' | 'system'
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed'
  replyTo?: string
  encrypted?: boolean
  metadata?: Record<string, unknown>
}

export interface Chat {
  id: string
  name: string
  type: 'private' | 'group'
  participants: string[]
  lastMessage?: string
  lastMessageTime?: number
  unreadCount: number
  avatar?: string
  createdAt: number
}

class MessagesDB extends Dexie {
  messages!: Table<Message>
  chats!: Table<Chat>

  constructor() {
    super('RappMessagesDB')
    this.version(1).stores({
      messages: 'id, chatId, senderId, timestamp, status',
      chats: 'id, type, lastMessageTime, name'
    })
  }
}

var db = new MessagesDB()

export var messageService = {
  addMessage: (messageData: Partial<Message>) => {
    return new Promise<Message>((resolve, reject) => {
      var message: Message = {
        id: messageData.id || nanoid(),
        chatId: messageData.chatId || '',
        senderId: messageData.senderId || '',
        content: messageData.content || '',
        timestamp: messageData.timestamp || Date.now(),
        type: messageData.type || 'text',
        status: messageData.status || 'sending',
        ...messageData
      }

      db.messages.add(message)
        .then(() => resolve(message))
        .catch((error) => reject(error))
    })
  },

  getMessages: (chatId: string, limit = 50, offset = 0) => {
    return new Promise<Message[]>((resolve, reject) => {
      db.messages
        .where('chatId')
        .equals(chatId)
        .reverse()
        .offset(offset)
        .limit(limit)
        .toArray()
        .then((messages) => resolve(messages.reverse()))
        .catch((error) => reject(error))
    })
  },

  updateMessageStatus: (messageId: string, status: Message['status']) => {
    return new Promise<void>((resolve, reject) => {
      db.messages.update(messageId, { status })
        .then(() => resolve())
        .catch((error) => reject(error))
    })
  },

  deleteMessage: (messageId: string) => {
    return new Promise<void>((resolve, reject) => {
      db.messages.delete(messageId)
        .then(() => resolve())
        .catch((error) => reject(error))
    })
  },

  searchMessages: (query: string, chatId?: string) => {
    return new Promise<Message[]>((resolve, reject) => {
      var collection = chatId ? 
        db.messages.where('chatId').equals(chatId) : 
        db.messages.toCollection()
      
      collection
        .filter((message) => 
          message.content.toLowerCase().includes(query.toLowerCase())
        )
        .toArray()
        .then((messages) => resolve(messages))
        .catch((error) => reject(error))
    })
  }
}

export var chatService = {
  findOrCreatePrivateChat: (currentUserId: string, otherUserId: string, otherUserName: string) => {
    return new Promise<Chat>((resolve, reject) => {
      // Генерируем стабильный ID чата на основе пользователей (сортированных)
      var sortedUsers = [currentUserId, otherUserId].sort()
      var chatId = `private_${sortedUsers[0]}_${sortedUsers[1]}`
      
      // Проверяем существование чата по стабильному ID
      db.chats.get(chatId)
        .then((existingChat) => {
          existingChat ? resolve(existingChat) : (() => {
            // Дополнительно проверяем на существующие чаты между этими пользователями
            db.chats.filter(chat => 
              chat.type === 'private' && 
              chat.participants.length === 2 &&
              chat.participants.includes(currentUserId) && 
              chat.participants.includes(otherUserId)
            ).first().then((duplicateChat) => {
              duplicateChat ? resolve(duplicateChat) : (() => {
                // Создаем новый чат с предсказуемым ID
                var newChat: Chat = {
                  id: chatId,
                  name: `Чат с ${otherUserName}`,
                  type: 'private',
                  participants: sortedUsers,
                  unreadCount: 0,
                  createdAt: Date.now()
                }
                
                // Используем put для гарантии создания с нужным ID
                db.chats.put(newChat)
                  .then(() => resolve(newChat))
                  .catch((error) => reject(error))
              })()
            }).catch((error) => reject(error))
          })()
        })
        .catch((error) => reject(error))
    })
  },

  // Добавляем функцию для синхронизации чата с другими пользователями
  syncChatToAllParticipants: (chat: Chat) => {
    return new Promise<void>((resolve, reject) => {
      // Добавляем чат в локальную базу (он должен быть у всех участников)
      db.chats.put(chat)
        .then(() => resolve())
        .catch((error) => reject(error))
    })
  },

  addChat: (chatData: Partial<Chat>) => {
    return new Promise<Chat>((resolve, reject) => {
      var chat: Chat = {
        id: chatData.id || nanoid(),
        name: chatData.name || '',
        type: chatData.type || 'private',
        participants: chatData.participants || [],
        unreadCount: chatData.unreadCount || 0,
        createdAt: chatData.createdAt || Date.now(),
        ...chatData
      }

      db.chats.add(chat)
        .then(() => resolve(chat))
        .catch((error) => reject(error))
    })
  },

  getChats: () => {
    return new Promise<Chat[]>((resolve, reject) => {
      db.chats
        .orderBy('lastMessageTime')
        .reverse()
        .toArray()
        .then((chats) => resolve(chats))
        .catch((error) => reject(error))
    })
  },

  findChatWithUser: (userId: string) => {
    return new Promise<Chat | undefined>((resolve, reject) => {
      db.chats
        .filter((chat) => 
          chat.type === 'private' && 
          chat.participants.includes(userId) && 
          chat.participants.length === 1
        )
        .first()
        .then((chat) => resolve(chat))
        .catch((error) => reject(error))
    })
  },

  updateChat: (chatId: string, updates: Partial<Chat>) => {
    return new Promise<void>((resolve, reject) => {
      db.chats.update(chatId, updates)
        .then(() => resolve())
        .catch((error) => reject(error))
    })
  },

  deleteChat: (chatId: string) => {
    return new Promise<void>((resolve, reject) => {
      db.messages.where('chatId').equals(chatId).delete()
        .then(() => db.chats.delete(chatId))
        .then(() => resolve())
        .catch((error) => reject(error))
    })
  },

  markAsRead: (chatId: string) => {
    return new Promise<void>((resolve, reject) => {
      db.chats.update(chatId, { unreadCount: 0 })
        .then(() => resolve())
        .catch((error) => reject(error))
    })
  }
}

export { db }