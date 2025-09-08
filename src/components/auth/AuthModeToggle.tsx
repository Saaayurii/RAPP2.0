'use client'

interface AuthModeToggleProps {
  mode: 'login' | 'register'
  onModeChange: (mode: 'login' | 'register') => void
  isPending: boolean
}

export var AuthModeToggle = ({ mode, onModeChange, isPending }: AuthModeToggleProps) => {
  return (
    <div className="flex mb-6 bg-gray-100 dark:bg-gray-700 rounded-2xl p-1">
      <button
        type="button"
        onClick={() => onModeChange('login')}
        className={`flex-1 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
          mode === 'login'
            ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg scale-105'
            : 'text-muted-foreground hover:text-foreground'
        }`}
        disabled={isPending}
      >
        Вход
      </button>
      <button
        type="button"
        onClick={() => onModeChange('register')}
        className={`flex-1 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
          mode === 'register'
            ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg scale-105'
            : 'text-muted-foreground hover:text-foreground'
        }`}
        disabled={isPending}
      >
        Регистрация
      </button>
    </div>
  )
}