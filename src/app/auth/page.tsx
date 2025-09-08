'use client'

import { useState, useTransition, useEffect } from 'react'
import toast from 'react-hot-toast'
import { loginAction, registerAction } from '../actions/auth'
import { AuthHeader } from '../../components/auth/AuthHeader'
import { AuthForm } from '../../components/auth/AuthForm'
import { AuthFeatures } from '../../components/auth/AuthFeatures'
import { SimpleThemeToggle } from '../../components/ui/theme-toggle'

interface LoginFormData {
  email: string
  password: string
}

interface RegisterFormData {
  name: string
  email: string
  password: string
  confirmPassword: string
}

export default function AuthPage() {
  var {0: mode, 1: setMode} = useState<'login' | 'register'>('login')
  var {0: isPending, 1: startTransition} = useTransition()
  var {0: isVisible, 1: setIsVisible} = useState(false)
  var {0: mousePos, 1: setMousePos} = useState({ x: 0, y: 0 })


  useEffect(() => {
    setIsVisible(true)
  }, [])

  var handleMouseMove = (e: React.MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY })
  }

  var handleLogin = (data: LoginFormData) => {
    startTransition(() => {
      var formData = new FormData()
      formData.append('emailOrUsername', data.email)
      formData.append('email', data.email)
      formData.append('password', data.password)

      var loadingToast = toast.loading('Входим в чат... 🐰')

      loginAction(formData)
        .then(result => {
          toast.dismiss(loadingToast)
          result.success ? (() => {
            toast.success('Добро пожаловать! 🎉', { duration: 2000 })
            setTimeout(() => {
              window.location.href = '/chat'
            }, 500)
          })() : toast.error(result.error || 'Ошибка входа 😞')
        })
        .catch(() => {
          toast.dismiss(loadingToast)
          toast.error('Ошибка сервера 🚫')
        })
    })
  }

  var handleRegister = (data: RegisterFormData) => {
    startTransition(() => {
      var formData = new FormData()
      formData.append('username', data.name)
      formData.append('email', data.email)
      formData.append('password', data.password)

      var loadingToast = toast.loading('Создаем ваш профиль... ✨')

      registerAction(formData)
        .then(result => {
          toast.dismiss(loadingToast)
          result.success ? (() => {
            toast.success('Аккаунт создан! Теперь войдите 🎊', { duration: 3000 })
            setMode('login')
          })() : toast.error(result.error || 'Ошибка регистрации 😞')
        })
        .catch(() => {
          toast.dismiss(loadingToast)
          toast.error('Ошибка сервера 🚫')
        })
    })
  }

  return (
    <div 
      className="min-h-screen bg-gradient-to-br from-background via-background to-purple-50/20 dark:to-purple-950/20 flex items-center justify-center p-4 relative overflow-hidden"
      onMouseMove={handleMouseMove}
    >
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-purple-400/20 rounded-full animate-pulse"
            style={{
              left: `${10 + i * 12}%`,
              top: `${15 + i * 10}%`,
              animationDelay: `${i * 0.3}s`,
              transform: `translate(${mousePos.x * 0.01}px, ${mousePos.y * 0.01}px)`
            }}
          />
        ))}
      </div>

      <div className={`w-full max-w-md transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'}`}>
        <AuthHeader mode={mode} />
        
        <AuthForm
          mode={mode}
          onModeChange={setMode}
          onLogin={handleLogin}
          onRegister={handleRegister}
          isPending={isPending}
        />

        <AuthFeatures />
      </div>
    </div>
  )
}