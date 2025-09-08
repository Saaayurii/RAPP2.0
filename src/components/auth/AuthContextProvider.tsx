'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { cacheUser, getCachedUser } from '../../lib/indexdb';

interface User {
  id: string;
  email: string;
  username: string;
  avatar?: string;
  isActive: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

export var AuthContext = createContext<AuthContextType | undefined>(undefined);

export var AuthContextProvider = ({ children }: { children: React.ReactNode }) => {
  var {0: user, 1: setUser} = useState<User | null>(null);
  var {0: loading, 1: setLoading} = useState(true);
  var {0: lastCheckTime, 1: setLastCheckTime} = useState(0);

  var checkAuthStatus = async () => {
    var now = Date.now()
    // Предотвращаем частые вызовы (минимум 5 секунд между проверками)
    if (now - lastCheckTime < 5000) {
      console.log('Auth check skipped (too frequent)')
      return
    }
    setLastCheckTime(now)
    setLoading(true)
    console.log('Checking auth status...')
    
    try {
      var response = await fetch('/api/auth/me')
      var userData = response.ok ? await response.json() : null
      
      console.log('Auth check result:', userData)
      setUser(userData || null)
      setLoading(false)
    } catch (error) {
      console.log('Auth check failed:', error)
      
      var cachedUserData = null
      try {
        var keys = await indexedDB.databases?.() || []
        cachedUserData = keys.length > 0 ? await getCachedUser('current') : null
      } catch (e) {
        console.log('No cached user found')
      }
      
      setUser(cachedUserData)
      setLoading(false)
    }
  }

  var login = async () => {
    try {
      var response = await fetch('/api/auth/me')
      var userData = response.ok ? await response.json() : null
      
      if (userData) {
        setUser(userData)
        try {
          await cacheUser(userData.id, userData)
        } catch (e) {
          console.warn('Failed to cache user:', e)
        }
      }
    } catch (error) {
      console.error('Login check failed:', error)
    }
  };

  var logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      setUser(null)
    } catch (error) {
      console.error('Logout failed:', error)
      setUser(null)
    }
  };

  useEffect(() => {
    checkAuthStatus();
    
    var handleStorageChange = () => {
      // Дебаунс для storage событий
      setTimeout(checkAuthStatus, 1000);
    };
    
    var handleFocus = () => {
      // Дебаунс для focus событий
      setTimeout(checkAuthStatus, 2000);
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  var value: AuthContextType = {
    user,
    loading,
    isLoading: loading,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {loading ? (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent"></div>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
};

export var useAuth = () => {
  var context = useContext(AuthContext);
  return !context 
    ? (() => {
        throw new Error('useAuth must be used within an AuthContextProvider');
      })()
    : context;
};