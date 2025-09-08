'use server';

import { cookies } from 'next/headers';
import { getUserByToken } from '../../lib/auth';
import { prisma, safeQuery } from '../../lib/prisma';

export interface UserPresence {
  id: string;
  username: string;
  avatar?: string | null;
  isActive: boolean;
  lastLogin?: Date | null;
  status: 'online' | 'away' | 'offline';
  lastSeenText: string;
}

export var updateUserPresence = async (isActive: boolean = true): Promise<boolean> => {
  try {
    var cookieStore = await cookies();
    var token = cookieStore.get('auth-token')?.value;
    
    return !token ? false : getUserByToken(token).then(currentUser => {
      return !currentUser ? false : safeQuery(() => prisma.user.update({
        where: { id: currentUser.id },
        data: {
          isActive: isActive,
          lastLogin: new Date()
        }
      })).then(() => true);
    });
  } catch (error) {
    console.error('Error updating user presence:', error);
    return false;
  }
};

export var setUserOffline = async (): Promise<boolean> => {
  try {
    var cookieStore = await cookies();
    var token = cookieStore.get('auth-token')?.value;
    
    return !token ? false : getUserByToken(token).then(currentUser => {
      return !currentUser ? false : safeQuery(() => prisma.user.update({
        where: { id: currentUser.id },
        data: {
          isActive: false,
          lastLogin: new Date() // Обновляем время последней активности при выходе
        }
      })).then(() => true);
    });
  } catch (error) {
    console.error('Error setting user offline:', error);
    return false;
  }
};

export var getUsersWithPresence = async (limit = 10): Promise<UserPresence[]> => {
  try {
    var cookieStore = await cookies();
    var token = cookieStore.get('auth-token')?.value;
    
    return !token ? [] : getUserByToken(token).then(currentUser => {
      return !currentUser ? [] : safeQuery(() => prisma.user.findMany({
        where: {
          id: { not: currentUser.id }
        },
        select: {
          id: true,
          username: true,
          avatar: true,
          isActive: true,
          lastLogin: true,
        },
        orderBy: {
          lastLogin: 'desc'
        },
        take: limit
      })).then(users => users.map(user => {
        var now = Date.now();
        var lastLoginTime = user.lastLogin ? user.lastLogin.getTime() : 0;
        var diffMinutes = Math.floor((now - lastLoginTime) / 60000);
        var diffHours = Math.floor(diffMinutes / 60);
        var diffDays = Math.floor(diffHours / 24);
        
        var status: UserPresence['status'] = !user.lastLogin ? 'offline' :
          user.isActive && diffMinutes <= 5 ? 'online' :
          diffMinutes <= 30 ? 'away' :
          'offline';
        
        var lastSeenText = !user.lastLogin ? 'Давно не был в сети' :
          status === 'online' ? 'В сети' :
          diffMinutes < 60 ? `${diffMinutes} мин. назад` :
          diffHours < 24 ? `${diffHours} ч. назад` :
          diffDays === 1 ? 'Вчера' :
          diffDays < 7 ? `${diffDays} дн. назад` :
          user.lastLogin.toLocaleDateString('ru-RU', { 
            day: '2-digit', 
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
          });
        
        return {
          ...user,
          status,
          lastSeenText
        };
      }));
    });
  } catch (error) {
    console.error('Error fetching users with presence:', error);
    return [];
  }
};