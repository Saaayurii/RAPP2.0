'use client'

import { Zap, ArrowRight } from 'lucide-react'

interface AuthSubmitButtonProps {
  mode: 'login' | 'register'
  isPending: boolean
  type?: 'button' | 'submit'
}

export var AuthSubmitButton = ({ mode, isPending, type = 'submit' }: AuthSubmitButtonProps) => {
  return (
    <button
      type={type}
      disabled={isPending}
      className="w-full relative group overflow-hidden bg-gradient-to-r from-purple-600 via-purple-500 to-pink-500 hover:from-purple-700 hover:via-purple-600 hover:to-pink-600 text-white py-4 px-6 rounded-2xl font-bold text-lg shadow-2xl hover:shadow-purple-500/50 transform hover:-translate-y-1 hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
    >
      {/* Animated background */}
      <div className="absolute inset-0 bg-gradient-to-r from-pink-500 via-pink-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      
      {/* Button content */}
      <div className="relative flex items-center justify-center gap-3">
        {isPending ? (
          <>
            <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            <span>{mode === 'login' ? 'Входим в чат...' : 'Создаем профиль...'}</span>
            <div className="flex gap-1">
              <div className="w-1 h-1 bg-current rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
              <div className="w-1 h-1 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-1 h-1 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </>
        ) : (
          <>
            <Zap className="w-5 h-5 group-hover:animate-pulse" />
            <span>{mode === 'login' ? 'Войти в чат' : 'Присоединиться'}</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
          </>
        )}
      </div>
      
      {/* Shine effect */}
      <div className="absolute inset-0 opacity-30 bg-gradient-to-r from-transparent via-white to-transparent transform -skew-x-12 translate-x-full group-hover:translate-x-full group-hover:duration-1000 transition-transform"></div>
    </button>
  )
}