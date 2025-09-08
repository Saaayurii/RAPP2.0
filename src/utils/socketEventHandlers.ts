import type { Message, Chat } from '../lib/db/messages'
import { messageService, chatService } from '../lib/db/messages'
import type { MessageStatusPayload } from '../types/socket'

export var createMessageEventHandlers = (
  chatId: string | undefined,
  setMessages: (updater: (prev: Message[]) => Message[]) => void,
  showMessageToast: (title: string, content: string) => void
) => ({
  handleMessageReceived: (data: Message) => {
    data.chatId === chatId ? (() => {
      messageService.addMessage(data)
        .then(() => {
          setMessages((prev) => {
            var exists = prev.some(m => m.id === data.id)
            return exists ? prev : [...prev, data]
          })
          chatService.updateChat(data.chatId, {
            lastMessage: data.content,
            lastMessageTime: data.timestamp
          }).catch(() => {})
        })
        .catch(() => {})
    })() : (() => {
      messageService.addMessage(data).then(() => {
        showMessageToast(`Собеседник`, data.content)
        chatService.updateChat(data.chatId, {
          lastMessage: data.content,
          lastMessageTime: data.timestamp,
          unreadCount: 1
        }).catch(() => {})
      }).catch(() => {})
    })()
  },

  handleMessageDeleted: (data: { messageId: string }) => {
    setMessages((prev) => prev.filter((m) => m.id !== data.messageId))
  },

  handleMessageEdited: (data: { messageId: string; content: string }) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === data.messageId ? { ...m, content: data.content } : m
      )
    )
  },

  handleMessageStatusUpdated: (data: MessageStatusPayload) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === data.messageId ? { ...m, status: data.status } : m
      )
    )
  }
})

export var createChatEventHandlers = (
  setChats: (updater: (prev: Chat[]) => Chat[]) => void,
  showToast?: (title: string, content: string) => void
) => ({
  handleChatCreated: (data: { chatId: string; chat: Chat; forUserId?: string }) => {
    // Проверяем, существует ли уже чат с такими участниками
    setChats((prev) => {
      var existingChatIndex = prev.findIndex(c => 
        c.type === 'private' &&
        c.participants.length === data.chat.participants.length &&
        data.chat.participants.every(p => c.participants.includes(p))
      )
      
      return existingChatIndex >= 0 ? prev : (() => {
        // Синхронизируем с локальным хранилищем
        chatService.syncChatToAllParticipants(data.chat).catch(() => {})
        return [data.chat, ...prev]
      })()
    })
  },

  handleLegacyChatCreated: (data: Chat) => {
    setChats((prev) => {
      var exists = prev.some(c => c.id === data.id)
      return exists ? prev : [data, ...prev]
    })
  },

  handleChatUpdated: (data: { chatId: string; updates: Partial<Chat> }) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === data.chatId ? { ...c, ...data.updates } : c
      )
    )
  },

  handleChatDeleted: (data: { chatId: string }) => {
    setChats((prev) => prev.filter((c) => c.id !== data.chatId))
  },

  handleMessageForChatList: (data: Message) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === data.chatId ? {
          ...c,
          lastMessage: data.content,
          lastMessageTime: data.timestamp,
          unreadCount: c.unreadCount + 1
        } : c
      )
    )
    showToast?.('Новое сообщение', data.content)
  }
})