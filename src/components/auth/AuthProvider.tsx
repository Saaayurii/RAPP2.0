'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAppStore } from '../../stores/app-store'
import { storage } from '../../lib/storage'
import { security } from '../../lib/security'

export interface AuthUser {
  id: string
  name: string
  email: string
  avatar?: string
  token: string
}

export interface AuthContextType {
  user: AuthUser | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  updateProfile: (updates: Partial<AuthUser>) => Promise<void>
}

var AuthContext = createContext<AuthContextType | undefined>(undefined)

export var useAuth = () => {
  var context = useContext(AuthContext)
  return context ? context : (() => {
    throw new Error('useAuth must be used within an AuthProvider')
  })()
}

export var AuthProvider = ({ children }: { children: React.ReactNode }) => {
  var {0: user, 1: setUser} = useState<AuthUser | null>(null)
  var {0: isLoading, 1: setIsLoading} = useState(true)
  var router = useRouter()
  var { setUser: setStoreUser } = useAppStore()

  var login = (email: string, password: string) => {
    return new Promise<void>((resolve, reject) => {
      setIsLoading(true)
      
      // Mock login - replace with real API call
      setTimeout(() => {
        email.includes('@') && password.length >= 6 ? (() => {
          var mockUser: AuthUser = {
            id: `user_${Date.now()}`,
            name: email.split('@')[0],
            email,
            token: `token_${Date.now()}_${Math.random()}`,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`
          }
          
          setUser(mockUser)
          setStoreUser({
            id: mockUser.id,
            name: mockUser.name,
            email: mockUser.email,
            avatar: mockUser.avatar,
            status: 'online',
            lastSeen: Date.now()
          })
          
          // Store auth token securely
          storage.setItem('auth_token', mockUser.token, 7 * 24 * 60 * 60 * 1000) // 7 days
          storage.setItem('user_data', mockUser)
          
          setIsLoading(false)
          resolve()
        })() : (() => {
          setIsLoading(false)
          reject(new Error('Неверный email или пароль'))
        })()
      }, 1000) // Simulate API delay
    })
  }

  var register = (name: string, email: string, password: string) => {
    return new Promise<void>((resolve, reject) => {
      setIsLoading(true)
      
      // Basic validation
      !name.trim() ? (() => {
        setIsLoading(false)
        reject(new Error('Имя обязательно'))
        return
      })() : null
      
      !email.includes('@') ? (() => {
        setIsLoading(false)
        reject(new Error('Введите корректный email'))
        return
      })() : null
      
      password.length < 6 ? (() => {
        setIsLoading(false)
        reject(new Error('Пароль должен содержать минимум 6 символов'))
        return
      })() : null
      
      // Mock registration - replace with real API call
      setTimeout(() => {
        var hashedPassword = security.hashPassword(password)
        
        var mockUser: AuthUser = {
          id: `user_${Date.now()}`,
          name: name.trim(),
          email,
          token: `token_${Date.now()}_${Math.random()}`,
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`
        }
        
        setUser(mockUser)
        setStoreUser({
          id: mockUser.id,
          name: mockUser.name,
          email: mockUser.email,
          avatar: mockUser.avatar,
          status: 'online',
          lastSeen: Date.now()
        })
        
        // Store auth token and password hash
        storage.setItem('auth_token', mockUser.token, 7 * 24 * 60 * 60 * 1000)
        storage.setItem('user_data', mockUser)
        storage.setItem('password_hash', hashedPassword.hash, 7 * 24 * 60 * 60 * 1000)
        storage.setItem('password_salt', hashedPassword.salt, 7 * 24 * 60 * 60 * 1000)
        
        setIsLoading(false)
        resolve()
      }, 1000)
    })
  }

  var logout = () => {
    return new Promise<void>((resolve) => {
      setUser(null)
      setStoreUser(null)
      
      // Clear stored data
      storage.removeItem('auth_token')
      storage.removeItem('user_data')
      storage.removeItem('password_hash')
      storage.removeItem('password_salt')
      
      router.push('/auth')
      resolve()
    })
  }

  var updateProfile = (updates: Partial<AuthUser>) => {
    return new Promise<void>((resolve, reject) => {
      user ? (() => {
        var updatedUser = { ...user, ...updates }
        setUser(updatedUser)
        setStoreUser({
          id: updatedUser.id,
          name: updatedUser.name,
          email: updatedUser.email,
          avatar: updatedUser.avatar,
          status: 'online',
          lastSeen: Date.now()
        })
        
        storage.setItem('user_data', updatedUser)
        resolve()
      })() : reject(new Error('No user logged in'))
    })
  }

  var checkAuthStatus = () => {
    return new Promise<void>((resolve) => {
      var token = storage.getItem<string>('auth_token')
      var userData = storage.getItem<AuthUser>('user_data')
      
      token && userData ? (() => {
        setUser(userData)
        setStoreUser({
          id: userData.id,
          name: userData.name,
          email: userData.email,
          avatar: userData.avatar,
          status: 'online',
          lastSeen: Date.now()
        })
      })() : null
      
      setIsLoading(false)
      resolve()
    })
  }

  useEffect(() => {
    checkAuthStatus()
  }, [])

  var value: AuthContextType = {
    user,
    isLoading,
    login,
    register,
    logout,
    updateProfile
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}