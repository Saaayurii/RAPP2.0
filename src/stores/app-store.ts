'use client'

import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { persist } from 'zustand/middleware'
import { storage } from '../lib/storage'
import type { Chat, Message } from '../lib/db/messages'

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  status: 'online' | 'offline' | 'busy' | 'away'
  lastSeen: number
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system'
  notifications: {
    enabled: boolean
    sound: boolean
    desktop: boolean
    messagePreview: boolean
  }
  privacy: {
    readReceipts: boolean
    lastSeen: boolean
    profilePhoto: 'everyone' | 'contacts' | 'nobody'
  }
  chat: {
    enterToSend: boolean
    fontSize: 'small' | 'medium' | 'large'
    messageGrouping: boolean
  }
}

export interface AppState {
  // User state
  user: User | null
  isAuthenticated: boolean
  
  // Chat state
  currentChatId: string | null
  chats: Chat[]
  messages: Record<string, Message[]>
  unreadCount: number
  
  // UI state
  isLoading: boolean
  isSidebarOpen: boolean
  isCallPanelOpen: boolean
  activeModal: string | null
  
  // Settings
  settings: AppSettings
  
  // Network state
  isOnline: boolean
  lastSync: number
}

export interface AppActions {
  // User actions
  setUser: (user: User | null) => void
  updateUserStatus: (status: User['status']) => void
  
  // Chat actions
  setCurrentChat: (chatId: string | null) => void
  addChat: (chat: Chat) => void
  updateChat: (chatId: string, updates: Partial<Chat>) => void
  removeChat: (chatId: string) => void
  
  // Message actions
  addMessage: (chatId: string, message: Message) => void
  updateMessage: (chatId: string, messageId: string, updates: Partial<Message>) => void
  removeMessage: (chatId: string, messageId: string) => void
  markMessagesAsRead: (chatId: string) => void
  
  // UI actions
  setLoading: (loading: boolean) => void
  toggleSidebar: () => void
  toggleCallPanel: () => void
  openModal: (modalId: string) => void
  closeModal: () => void
  
  // Settings actions
  updateSettings: (settings: Partial<AppSettings>) => void
  
  // Network actions
  setOnlineStatus: (online: boolean) => void
  updateLastSync: () => void
  
  // Utility actions
  reset: () => void
}

var initialSettings: AppSettings = {
  theme: 'system',
  notifications: {
    enabled: true,
    sound: true,
    desktop: true,
    messagePreview: true
  },
  privacy: {
    readReceipts: true,
    lastSeen: true,
    profilePhoto: 'everyone'
  },
  chat: {
    enterToSend: true,
    fontSize: 'medium',
    messageGrouping: true
  }
}

var initialState: AppState = {
  user: null,
  isAuthenticated: false,
  currentChatId: null,
  chats: [],
  messages: {},
  unreadCount: 0,
  isLoading: false,
  isSidebarOpen: true,
  isCallPanelOpen: false,
  activeModal: null,
  settings: initialSettings,
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  lastSync: 0
}

export var useAppStore = create<AppState & AppActions>()(
  persist(
    immer((set, get) => ({
      ...initialState,
      
      // User actions
      setUser: (user) => {
        set((state) => {
          state.user = user
          state.isAuthenticated = !!user
        })
      },
      
      updateUserStatus: (status) => {
        set((state) => {
          state.user ? (() => {
            state.user.status = status
            state.user.lastSeen = Date.now()
          })() : null
        })
      },
      
      // Chat actions
      setCurrentChat: (chatId) => {
        set((state) => {
          state.currentChatId = chatId
        })
        
        // Mark messages as read when switching chat
        chatId ? get().markMessagesAsRead(chatId) : null
      },
      
      addChat: (chat) => {
        set((state) => {
          var existingIndex = state.chats.findIndex(c => c.id === chat.id)
          existingIndex >= 0 ? (() => {
            state.chats[existingIndex] = chat
          })() : (() => {
            state.chats.unshift(chat)
          })()
        })
      },
      
      updateChat: (chatId, updates) => {
        set((state) => {
          var chatIndex = state.chats.findIndex(c => c.id === chatId)
          chatIndex >= 0 ? (() => {
            Object.assign(state.chats[chatIndex], updates)
          })() : null
        })
      },
      
      removeChat: (chatId) => {
        set((state) => {
          state.chats = state.chats.filter(c => c.id !== chatId)
          delete state.messages[chatId]
          state.currentChatId === chatId ? (() => {
            state.currentChatId = null
          })() : null
        })
      },
      
      // Message actions
      addMessage: (chatId, message) => {
        set((state) => {
          state.messages[chatId] ? (() => {
            state.messages[chatId].push(message)
          })() : (() => {
            state.messages[chatId] = [message]
          })()
          
          // Update chat's last message info
          var chat = state.chats.find(c => c.id === chatId)
          chat ? (() => {
            chat.lastMessage = message.content
            chat.lastMessageTime = message.timestamp
            
            // Increment unread count if not current chat
            state.currentChatId !== chatId ? (() => {
              chat.unreadCount = (chat.unreadCount || 0) + 1
              state.unreadCount += 1
            })() : null
          })() : null
        })
      },
      
      updateMessage: (chatId, messageId, updates) => {
        set((state) => {
          var messages = state.messages[chatId]
          messages ? (() => {
            var messageIndex = messages.findIndex(m => m.id === messageId)
            messageIndex >= 0 ? (() => {
              Object.assign(messages[messageIndex], updates)
            })() : null
          })() : null
        })
      },
      
      removeMessage: (chatId, messageId) => {
        set((state) => {
          state.messages[chatId] ? (() => {
            state.messages[chatId] = state.messages[chatId].filter(m => m.id !== messageId)
          })() : null
        })
      },
      
      markMessagesAsRead: (chatId) => {
        set((state) => {
          var chat = state.chats.find(c => c.id === chatId)
          chat ? (() => {
            state.unreadCount -= chat.unreadCount || 0
            chat.unreadCount = 0
          })() : null
          
          // Mark messages as read
          var messages = state.messages[chatId]
          messages ? (() => {
            messages.forEach(message => {
              message.status !== 'read' ? (() => {
                message.status = 'read'
              })() : null
            })
          })() : null
        })
      },
      
      // UI actions
      setLoading: (loading) => {
        set((state) => {
          state.isLoading = loading
        })
      },
      
      toggleSidebar: () => {
        set((state) => {
          state.isSidebarOpen = !state.isSidebarOpen
        })
      },
      
      toggleCallPanel: () => {
        set((state) => {
          state.isCallPanelOpen = !state.isCallPanelOpen
        })
      },
      
      openModal: (modalId) => {
        set((state) => {
          state.activeModal = modalId
        })
      },
      
      closeModal: () => {
        set((state) => {
          state.activeModal = null
        })
      },
      
      // Settings actions
      updateSettings: (settings) => {
        set((state) => {
          Object.assign(state.settings, settings)
        })
      },
      
      // Network actions
      setOnlineStatus: (online) => {
        set((state) => {
          state.isOnline = online
        })
      },
      
      updateLastSync: () => {
        set((state) => {
          state.lastSync = Date.now()
        })
      },
      
      // Utility actions
      reset: () => {
        set(initialState)
      }
    })),
    {
      name: 'rapp-store',
      skipHydration: true
    }
  )
)

// Selectors for better performance
export var useCurrentChat = () => useAppStore((state) => 
  state.currentChatId ? state.chats.find(c => c.id === state.currentChatId) : null
)

export var useCurrentMessages = () => useAppStore((state) => 
  state.currentChatId ? state.messages[state.currentChatId] || [] : []
)

export var useUnreadChats = () => useAppStore((state) => 
  state.chats.filter(c => (c.unreadCount || 0) > 0)
)