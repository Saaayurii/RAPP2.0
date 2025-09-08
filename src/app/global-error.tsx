'use client'

import { useEffect } from 'react'

interface GlobalErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

var GlobalError = ({ error, reset }: GlobalErrorProps) => {
  useEffect(() => {
    console.error('Global error:', error)
  }, [error])

  return (
    <html>
      <body>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950">
          <div className="text-center space-y-8 p-8 max-w-lg">
            <div className="space-y-4">
              <div className="text-9xl font-bold text-red-600 dark:text-red-400">
                💥
              </div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                Критическая ошибка
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Произошла серьезная ошибка в приложении. Кролик уже работает над её устранением! 🐰
              </p>
              
              {process.env.NODE_ENV === 'development' ? (
                <details className="mt-4 text-sm text-left">
                  <summary className="cursor-pointer text-gray-500 hover:text-gray-700">
                    Детали ошибки (только для разработки)
                  </summary>
                  <pre className="mt-2 p-3 bg-gray-100 dark:bg-gray-800 rounded overflow-auto text-xs">
                    {error.message}
                    {error.stack}
                  </pre>
                </details>
              ) : null}
            </div>
            
            <div className="space-y-4">
              <button 
                onClick={reset}
                className="w-full px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
              >
                🔄 Перезагрузить приложение
              </button>
              
              <button 
                className="w-full px-6 py-3 border border-red-600 text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors"
                onClick={() => window.location.href = '/'}
              >
                🏠 На главную
              </button>
            </div>
            
            <div className="pt-4 text-sm text-gray-500 dark:text-gray-400">
              Если проблема не исчезает, попробуйте очистить кеш браузера
            </div>
          </div>
        </div>
      </body>
    </html>
  )
}

export default GlobalError