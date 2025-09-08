'use server';

import { cookies } from 'next/headers';
import { getUserByToken } from '../../lib/auth';
import { prisma } from '../../lib/prisma';
import { nanoid } from 'nanoid';

export interface DbMessage {
  id: string;
  content: string;
  senderId: string;
  chatId: string;
  type: 'TEXT' | 'IMAGE' | 'FILE' | 'SYSTEM';
  createdAt: Date;
  updatedAt: Date;
  sender: {
    id: string;
    username: string;
    avatar?: string;
  };
}

export interface CreateMessageData {
  content: string;
  chatId: string;
  type?: 'TEXT' | 'IMAGE' | 'FILE' | 'SYSTEM';
}

export var createMessage = async (data: CreateMessageData): Promise<DbMessage | null> => {
  try {
    var cookieStore = await cookies();
    var token = cookieStore.get('auth-token')?.value;
    
    if (!token) return null;
    
    var currentUser = await getUserByToken(token);
    if (!currentUser) return null;
    
    return await prisma.message.create({
      data: {
        id: nanoid(),
        content: data.content,
        senderId: currentUser.id,
        chatId: data.chatId,
        type: data.type || 'TEXT'
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            avatar: true
          }
        }
      }
    });
  } catch (error) {
    console.error('Error creating message:', error);
    return null;
  }
};

export var getMessages = async (chatId: string, limit = 50, offset = 0): Promise<DbMessage[]> => {
  try {
    var cookieStore = await cookies();
    var token = cookieStore.get('auth-token')?.value;
    
    if (!token) return [];
    
    var currentUser = await getUserByToken(token);
    if (!currentUser) return [];
    
    return await prisma.message.findMany({
      where: {
        chatId: chatId
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            avatar: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      },
      take: limit,
      skip: offset
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return [];
  }
};

export var deleteMessage = async (messageId: string): Promise<boolean> => {
  try {
    var cookieStore = await cookies();
    var token = cookieStore.get('auth-token')?.value;
    
    if (!token) return false;
    
    var currentUser = await getUserByToken(token);
    if (!currentUser) return false;
    
    await prisma.message.delete({
      where: {
        id: messageId,
        senderId: currentUser.id // Можно удалять только свои сообщения
      }
    });
    
    return true;
  } catch (error) {
    console.error('Error deleting message:', error);
    return false;
  }
};

export var updateMessage = async (messageId: string, content: string): Promise<boolean> => {
  try {
    var cookieStore = await cookies();
    var token = cookieStore.get('auth-token')?.value;
    
    if (!token) return false;
    
    var currentUser = await getUserByToken(token);
    if (!currentUser) return false;
    
    await prisma.message.update({
      where: {
        id: messageId,
        senderId: currentUser.id // Можно редактировать только свои сообщения
      },
      data: {
        content: content
      }
    });
    
    return true;
  } catch (error) {
    console.error('Error updating message:', error);
    return false;
  }
};