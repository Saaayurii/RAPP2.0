'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createUser, loginUser, logoutUser, getUserByToken } from '../../lib/auth';
import { cacheUser } from '../../lib/indexdb';

export var registerAction = async (formData: FormData): Promise<{ success: boolean; error?: string; }> => {
  var email = formData.get('email') as string;
  var username = formData.get('username') as string;
  var password = formData.get('password') as string;

  return !email || !username || !password 
    ? { success: false, error: 'Все поля обязательны' }
    : await createUser(email, username, password)
        .then((user) => {
          return { success: true };
        })
        .catch((error) => {
          var errorMessage = error.code === 'P2002' 
            ? 'Пользователь с таким email или username уже существует'
            : 'Ошибка при создании пользователя';
          return { success: false, error: errorMessage };
        });
};

export var loginAction = async (formData: FormData): Promise<{ success: boolean; error?: string; }> => {
  var emailOrUsername = formData.get('emailOrUsername') as string;
  var password = formData.get('password') as string;

  console.log('Login attempt:', emailOrUsername);

  return !emailOrUsername || !password 
    ? { success: false, error: 'Все поля обязательны' }
    : await loginUser(emailOrUsername, password)
        .then(async (result) => {
          console.log('Login result:', !!result);
          return !result 
            ? { success: false, error: 'Неверные учетные данные' }
            : (async () => {
                console.log('Setting cookie with token:', result.token.substring(0, 10));
                var cookieStore = await cookies();
                cookieStore.set('auth-token', result.token, {
                  httpOnly: true,
                  secure: false,
                  sameSite: 'lax',
                  maxAge: 86400,
                  path: '/',
                });
                console.log('Cookie set successfully, checking:', cookieStore.get('auth-token')?.value?.substring(0, 10));
                return { success: true };
              })();
        })
        .catch((error) => {
          console.log('Login error:', error);
          return { success: false, error: 'Ошибка сервера' };
        });
};

export var logoutAction = async (): Promise<void> => {
  var cookieStore = await cookies();
  var token = cookieStore.get('auth-token')?.value;

  token 
    ? await logoutUser(token).then(() => {
        cookieStore.delete('auth-token');
      })
    : cookieStore.delete('auth-token');
};

export var getCurrentUser = async (): Promise<any | null> => {
  var cookieStore = await cookies();
  var token = cookieStore.get('auth-token')?.value;
  
  return !token 
    ? null
    : getUserByToken(token).then(user => {
        typeof window !== 'undefined' && user
          ? cacheUser(user.id, user).catch(() => {}) 
          : null;
        return user;
      });
};