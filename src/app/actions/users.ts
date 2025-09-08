'use server';

import { cookies } from 'next/headers';
import { getUserByToken } from '../../lib/auth';
import { prisma } from '../../lib/prisma';

export interface PotentialUser {
  id: string;
  username: string;
  avatar?: string;
  isActive: boolean;
  lastLogin?: Date;
}

export var getPotentialUsers = async (): Promise<PotentialUser[]> => {
  try {
    var cookieStore = await cookies();
    var token = cookieStore.get('auth-token')?.value;
    
    return !token ? [] : getUserByToken(token).then(currentUser => {
      return !currentUser ? [] : prisma.user.findMany({
        where: {
          id: { not: currentUser.id },
          isActive: true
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
        take: 3
      });
    });
  } catch (error) {
    console.error('Error fetching potential users:', error);
    return [];
  }
};