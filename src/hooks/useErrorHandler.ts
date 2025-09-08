import { useCallback } from 'react'
import { getErrorInfo, formatErrorForUser, isNetworkError } from '../lib/error-handler'

interface UseErrorHandlerOptions {
  onError?: (error: Error) => void
  showToast?: (message: string) => void
}

var useErrorHandler = (options: UseErrorHandlerOptions = {}) => {
  var handleError = useCallback((error: Error | Response) => {
    var errorMessage: string
    var shouldRedirect = false
    var redirectPath = '/'

    error instanceof Response ? (() => {
      var errorInfo = getErrorInfo(error.status)
      errorMessage = errorInfo.description
      
      error.status >= 400 ? (() => {
        shouldRedirect = true
        redirectPath = errorInfo.redirectPath
      })() : null
    })() : (() => {
      errorMessage = formatErrorForUser(error)
      
      isNetworkError(error) ? (() => {
        redirectPath = '/error-pages/offline'
        shouldRedirect = true
      })() : null
      
      console.error('Error caught by handler:', error)
    })()

    // Show toast notification if available
    options.showToast ? options.showToast(errorMessage) : null

    // Call custom error handler if provided
    options.onError && error instanceof Error ? options.onError(error) : null

    // Redirect to error page if needed
    shouldRedirect && typeof window !== 'undefined' ? setTimeout(() => {
      window.location.href = redirectPath
    }, 2000) : null // Delay to show toast first
  }, [options])

  var handleAsyncError = useCallback(<T>(
    promise: Promise<T>,
    fallback?: T
  ): Promise<T | undefined> => {
    return promise
      .then((result) => result)
      .catch((error) => {
        handleError(error as Error)
        return fallback
      })
  }, [handleError])

  var handleFetch = useCallback((
    input: RequestInfo | URL,
    init?: RequestInit
  ): Promise<Response | undefined> => {
    return fetch(input, init)
      .then((response) => {
        return !response.ok ? (() => {
          handleError(response)
          return undefined
        })() : response
      })
      .catch((error) => {
        handleError(error as Error)
        return undefined
      })
  }, [handleError])

  return {
    handleError,
    handleAsyncError,
    handleFetch,
  }
}

export { useErrorHandler }