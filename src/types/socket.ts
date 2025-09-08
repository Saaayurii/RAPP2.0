'use client'

export interface SocketResponse<T = Record<string, unknown>> {
  success: boolean
  data?: T
  error?: string
}

export interface MessagePayload {
  chatId: string
  content: string
  type: 'text' | 'image' | 'file' | 'system'
  messageId: string
}

export interface MessageStatusPayload {
  messageId: string
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed'
  chatId: string
}

export interface ChatPayload {
  chatId: string
  name?: string
  participants?: string[]
  type?: 'private' | 'group'
}

export type SocketEventMap = {
  'send-message': MessagePayload
  'delete-message': { messageId: string; chatId: string }
  'edit-message': { messageId: string; content: string; chatId: string }
  'mark-as-read': { messageId: string; chatId: string }
  'create-chat': ChatPayload
  'delete-chat': { chatId: string }
  'message-received': MessagePayload
  'message-deleted': { messageId: string }
  'message-edited': { messageId: string; content: string }
  'message-status-updated': MessageStatusPayload
  'chat-created': ChatPayload
  'chat-updated': { chatId: string; updates: Partial<ChatPayload> }
  'chat-deleted': { chatId: string }
}

export type SocketEventHandler<T extends keyof SocketEventMap> = (
  data: SocketEventMap[T]
) => void