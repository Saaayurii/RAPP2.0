'use client'

import { forwardRef } from 'react'
import { Eye, EyeOff } from 'lucide-react'

interface AuthInputProps {
  label: string
  type?: string
  placeholder?: string
  error?: string
  icon: React.ReactNode
  focusedField: string
  fieldName: string
  onFocus: () => void
  onBlur: () => void
  isPending: boolean
  showPassword?: boolean
  onTogglePassword?: () => void
  isPassword?: boolean
}

export var AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(
  ({ label, type = 'text', placeholder, error, icon, focusedField, fieldName, onFocus, onBlur, isPending, showPassword, onTogglePassword, isPassword, ...props }, ref) => {
    return (
      <div>
        <label className="block text-sm font-medium text-foreground mb-2 flex items-center gap-2">
          {icon}
          {label}
        </label>
        <div className="relative group">
          <div className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors duration-300 ${
            focusedField === fieldName || error ? 'text-purple-600' : 'text-muted-foreground'
          }`}>
            {icon}
          </div>
          <input
            ref={ref}
            type={isPassword ? (showPassword ? 'text' : 'password') : type}
            onFocus={onFocus}
            onBlur={onBlur}
            className={`w-full pl-12 ${isPassword ? 'pr-14' : 'pr-4'} py-4 border-2 rounded-2xl
                     bg-white/50 dark:bg-gray-800/50 text-foreground placeholder:text-muted-foreground
                     focus:border-purple-500 focus:outline-none focus:shadow-lg focus:shadow-purple-500/20
                     transition-all duration-300 group-hover:border-purple-400 ${
                       error ? 'border-red-500 focus:border-red-500' : 'border-gray-200 dark:border-gray-600'
                     }`}
            placeholder={placeholder}
            disabled={isPending}
            {...props}
          />
          {isPassword && onTogglePassword ? (
            <button
              type="button"
              onClick={onTogglePassword}
              className={`absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-all duration-300 ${
                focusedField === fieldName ? 'text-purple-600 scale-110' : 'text-muted-foreground'
              } hover:text-purple-600 hover:scale-110`}
              disabled={isPending}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          ) : null}
          <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 opacity-0 transition-opacity duration-300 pointer-events-none ${
            focusedField === fieldName ? 'opacity-100' : ''
          }`}></div>
        </div>
        {error ? (
          <p className="text-red-500 text-sm mt-2 flex items-center gap-2 animate-shake">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            {error}
          </p>
        ) : null}
      </div>
    )
  }
)