'use client'

import React, { Component, ErrorInfo, ReactNode } from 'react'
import { Button } from './ui/button'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: undefined })
  }

  public render() {
    return this.state.hasError ? (() => {
      return this.props.fallback ? this.props.fallback : (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950">
          <div className="text-center space-y-8 p-8 max-w-lg">
            <div className="space-y-4">
              <div className="text-8xl font-bold text-red-600 dark:text-red-400">
                💥
              </div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                Что-то пошло не так
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Кролик столкнулся с неожиданной проблемой! 🐰💔
                <br />
                Но не волнуйтесь, мы уже работаем над исправлением.
              </p>
              
              {process.env.NODE_ENV === 'development' && this.state.error ? (
                <details className="mt-4 text-sm text-left">
                  <summary className="cursor-pointer text-gray-500 hover:text-gray-700">
                    Детали ошибки (только для разработки)
                  </summary>
                  <pre className="mt-2 p-3 bg-gray-100 dark:bg-gray-800 rounded overflow-auto text-xs">
                    {this.state.error.message}
                    {this.state.error.stack}
                  </pre>
                </details>
              ) : null}
            </div>
            
            <div className="space-y-4">
              <Button 
                onClick={this.handleReset}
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
          </div>
        </div>
      )
    })() : this.props.children
  }
}

export default ErrorBoundary