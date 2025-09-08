'use client'

import { useEffect } from 'react'
import { Button } from '../components/ui/button'

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

var Error = ({ error, reset }: ErrorProps) => {
  useEffect(() => {
    console.error('App error:', error)
  }, [error])

  var getErrorTitle = (error: Error) => {
    return error.message.includes('fetch') ? 'Проблемы с подключением' :
           error.message.includes('permission') ? 'Недостаточно прав' :
           error.message.includes('timeout') ? 'Превышено время ожидания' :
           'Что-то пошло не так'
  }

  var getErrorDescription = (error: Error) => {
    return error.message.includes('fetch') ? 'Не удается подключиться к серверу. Проверьте интернет-соединение.' :
           error.message.includes('permission') ? 'У вас нет прав для выполнения этого действия.' :
           error.message.includes('timeout') ? 'Запрос занял слишком много времени. Попробуйте еще раз.' :
           'Произошла неожиданная ошибка. Кролик уже бежит её исправлять! 🐰'
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950">
      <div className="text-center space-y-8 p-8 max-w-lg">
        <div className="space-y-4">
          <div className="text-8xl font-bold text-red-600 dark:text-red-400">
            ⚠️
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {getErrorTitle(error)}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {getErrorDescription(error)}
          </p>
          
          {process.env.NODE_ENV === 'development' ? (
            <details className="mt-4 text-sm text-left">
              <summary className="cursor-pointer text-gray-500 hover:text-gray-700">
                Детали ошибки (только для разработки)
              </summary>
              <pre className="mt-2 p-3 bg-gray-100 dark:bg-gray-800 rounded overflow-auto">
                {error.message}
                {error.stack}
              </pre>
            </details>
          ) : null}
        </div>
        
        <div className="space-y-4">
          <Button 
            onClick={reset}
            className="w-full bg-red-600 hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600"
          >
            🔄 Попробовать снова
          </Button>
          
          <Button 
            variant="outline" 
            className="w-full border-red-600 text-red-600 hover:bg-red-50 dark:border-red-400 dark:text-red-400 dark:hover:bg-red-950"
            onClick={() => window.location.href = '/'}
          >
            🏠 На главную
          </Button>
        </div>
        
        <div className="pt-4 text-sm text-gray-500 dark:text-gray-400">
          Если проблема повторяется, попробуйте обновить страницу или обратитесь в поддержку
        </div>
      </div>
    </div>
  )
}

export default Error