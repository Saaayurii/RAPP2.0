import type { Message } from '../lib/db/messages'
import type { DbMessage } from '../app/actions/messages'

export var convertDbMessageToMessage = (dbMessage: DbMessage, currentUserId?: string): Message => {
  var isOwnMessage = currentUserId && dbMessage.senderId === currentUserId
  
  return {
    id: dbMessage.id,
    chatId: dbMessage.chatId,
    senderId: dbMessage.senderId,
    content: dbMessage.content,
    timestamp: dbMessage.createdAt.getTime(),
    type: dbMessage.type.toLowerCase() as Message['type'],
    status: isOwnMessage ? 'sent' : 'sent',
    metadata: {
      senderName: dbMessage.sender.username,
      senderAvatar: dbMessage.sender.avatar
    }
  }
}

export var createOptimisticMessage = (
  chatId: string,
  content: string,
  senderId: string,
  type: Message['type'] = 'text'
): Message => {
  console.log('Debug optimistic: senderId =', senderId)
  return {
    id: `temp-${Date.now()}`,
    chatId,
    content,
    type,
    senderId,
    status: 'sending',
    timestamp: Date.now()
  }
}

export var isValidChatId = (chatId: string | undefined): chatId is string => 
  Boolean(chatId && chatId.trim() !== '')

export var updateMessageInArray = (
  messages: Message[],
  messageId: string,
  updates: Partial<Message>
): Message[] => 
  messages.map(message =>
    message.id === messageId ? { ...message, ...updates } : message
  )

export var removeMessageFromArray = (
  messages: Message[],
  messageId: string
): Message[] => 
  messages.filter(message => message.id !== messageId)

export var addMessageToArray = (
  messages: Message[],
  newMessage: Message
): Message[] => {
  var exists = messages.some(m => m.id === newMessage.id)
  return exists ? messages : [...messages, newMessage]
}