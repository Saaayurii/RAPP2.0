'use client'

import { useState } from 'react'
import { useForm, SubmitHandler } from 'react-hook-form'
import { User, Mail, Lock, Shield } from 'lucide-react'
import { AuthModeToggle } from './AuthModeToggle'
import { AuthInput } from './AuthInput'
import { AuthSubmitButton } from './AuthSubmitButton'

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

interface AuthFormProps {
  mode: 'login' | 'register'
  onModeChange: (mode: 'login' | 'register') => void
  onLogin: (data: LoginFormData) => void
  onRegister: (data: RegisterFormData) => void
  isPending: boolean
}

export var AuthForm = ({ mode, onModeChange, onLogin, onRegister, isPending }: AuthFormProps) => {
  var {0: showPassword, 1: setShowPassword} = useState(false)
  var {0: showConfirmPassword, 1: setShowConfirmPassword} = useState(false)
  var {0: focusedField, 1: setFocusedField} = useState('')

  var loginForm = useForm<LoginFormData>({
    mode: 'onChange',
    defaultValues: { email: '', password: '' }
  })

  var registerForm = useForm<RegisterFormData>({
    mode: 'onChange',
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' }
  })

  var loginErrors = loginForm.formState.errors
  var registerErrors = registerForm.formState.errors

  var handleModeSwitch = (newMode: 'login' | 'register') => {
    onModeChange(newMode)
    loginForm.reset()
    registerForm.reset()
    setFocusedField('')
  }

  var handleLogin: SubmitHandler<LoginFormData> = (data) => {
    onLogin(data)
  }

  var handleRegister: SubmitHandler<RegisterFormData> = (data) => {
    data.password !== data.confirmPassword ? (() => {
      registerForm.setError('confirmPassword', { message: 'Пароли не совпадают' })
      return
    })() : onRegister(data)
  }

  return (
    <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border-2 border-purple-200/50 dark:border-purple-700/50 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-50/10 via-transparent to-pink-50/10 pointer-events-none"></div>
      
      <div className="relative">
        <AuthModeToggle mode={mode} onModeChange={handleModeSwitch} isPending={isPending} />

        <form onSubmit={mode === 'login' ? loginForm.handleSubmit(handleLogin) : registerForm.handleSubmit(handleRegister)} className="space-y-6">
          {mode === 'register' ? (
            <div className={`transition-all duration-500 ${mode === 'register' ? 'opacity-100 max-h-32' : 'opacity-0 max-h-0 overflow-hidden'}`}>
              <AuthInput
                {...registerForm.register('name', {
                  required: 'Имя обязательно',
                  minLength: { value: 2, message: 'Имя должно содержать минимум 2 символа' }
                })}
                label="Имя"
                placeholder="Введите ваше имя"
                error={registerErrors.name?.message}
                icon={<User className="w-4 h-4" />}
                focusedField={focusedField}
                fieldName="name"
                onFocus={() => setFocusedField('name')}
                onBlur={() => setFocusedField('')}
                isPending={isPending}
              />
            </div>
          ) : null}

          <AuthInput
            {...(mode === 'login' ? loginForm.register('email', {
              required: 'Email обязателен',
              pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Введите корректный email' }
            }) : registerForm.register('email', {
              required: 'Email обязателен',
              pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Введите корректный email' }
            }))}
            label="Email"
            type="email"
            placeholder="your@email.com 📧"
            error={mode === 'login' ? loginErrors.email?.message : registerErrors.email?.message}
            icon={<Mail className="w-4 h-4" />}
            focusedField={focusedField}
            fieldName="email"
            onFocus={() => setFocusedField('email')}
            onBlur={() => setFocusedField('')}
            isPending={isPending}
          />

          <AuthInput
            {...(mode === 'login' ? loginForm.register('password', {
              required: 'Пароль обязателен',
              minLength: { value: 6, message: 'Пароль должен содержать минимум 6 символов' }
            }) : registerForm.register('password', {
              required: 'Пароль обязателен',
              minLength: { value: 6, message: 'Пароль должен содержать минимум 6 символов' }
            }))}
            label="Пароль"
            placeholder="Введите пароль 🔒"
            error={mode === 'login' ? loginErrors.password?.message : registerErrors.password?.message}
            icon={<Lock className="w-4 h-4" />}
            focusedField={focusedField}
            fieldName="password"
            onFocus={() => setFocusedField('password')}
            onBlur={() => setFocusedField('')}
            isPending={isPending}
            isPassword={true}
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword(!showPassword)}
          />

          {mode === 'register' ? (
            <div className={`transition-all duration-500 ${mode === 'register' ? 'opacity-100 max-h-36' : 'opacity-0 max-h-0 overflow-hidden'}`}>
              <AuthInput
                {...registerForm.register('confirmPassword', {
                  required: 'Подтвердите пароль',
                  validate: (value) => {
                    var password = registerForm.getValues('password')
                    return value === password || 'Пароли не совпадают'
                  }
                })}
                label="Подтвердите пароль"
                placeholder="Повторите пароль 🔐"
                error={registerErrors.confirmPassword?.message}
                icon={<Shield className="w-4 h-4" />}
                focusedField={focusedField}
                fieldName="confirmPassword"
                onFocus={() => setFocusedField('confirmPassword')}
                onBlur={() => setFocusedField('')}
                isPending={isPending}
                isPassword={true}
                showPassword={showConfirmPassword}
                onTogglePassword={() => setShowConfirmPassword(!showConfirmPassword)}
              />
            </div>
          ) : null}

          <AuthSubmitButton mode={mode} isPending={isPending} />
        </form>

        <div className="relative mt-8 mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200 dark:border-gray-600"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-white dark:bg-gray-800 text-muted-foreground">
              {mode === 'login' ? "Впервые здесь?" : "Уже есть аккаунт?"}
            </span>
          </div>
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={() => handleModeSwitch(mode === 'login' ? 'register' : 'login')}
            className="text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 font-semibold text-lg underline decoration-purple-300 hover:decoration-purple-500 underline-offset-4 transition-all duration-300 hover:scale-105"
            disabled={isPending}
          >
            {mode === 'login' ? '🐰 Создать аккаунт' : '🐰 Войти в аккаунт'}
          </button>
        </div>
      </div>
    </div>
  )
}