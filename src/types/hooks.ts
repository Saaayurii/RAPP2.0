import type { Message, Chat } from '../lib/db/messages'

export interface UseMessagesReturn {
  messages: Message[]
  loading: boolean
  isPending: boolean
  error: string | null
  sendMessage: (content: string, type?: Message['type']) => Promise<Message>
  deleteMessage: (messageId: string) => Promise<void>
  editMessage: (messageId: string, newContent: string) => Promise<void>
  markAsRead: (messageId: string) => Promise<void>
  loadMessages: () => Promise<void>
}

export interface UseChatsReturn {
  chats: Chat[]
  loading: boolean
  error: string | null
  createChat: (name: string, participants: string[], type?: Chat['type']) => Promise<Chat>
  findOrCreatePrivateChat: (otherUserId: string, otherUserName: string, currentUserId: string) => Promise<Chat>
  deleteChat: (chatId: string) => Promise<void>
  updateUnreadCount: (chatId: string, count: number) => Promise<void>
  loadChats: () => Promise<void>
}

export interface MessageOperationOptions {
  chatId: string
  optimistic?: boolean
  emitSocket?: boolean
}

export interface SocketEventHandlers {
  onMessageReceived: (data: Message) => void
  onMessageDeleted: (data: { messageId: string }) => void
  onMessageEdited: (data: { messageId: string; content: string }) => void
  onMessageStatusUpdated: (data: { messageId: string; status: Message['status'] }) => void
  onChatCreated: (data: Chat) => void
  onChatUpdated: (data: { chatId: string; updates: Partial<Chat> }) => void
  onChatDeleted: (data: { chatId: string }) => void
}