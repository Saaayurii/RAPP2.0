'use client'

import { useState, useEffect } from 'react'

export interface ToastData {
  id: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'error'
  duration?: number
}

interface ToastProps extends ToastData {
  onClose: (id: string) => void
}

export var Toast = ({ id, title, message, type, duration = 5000, onClose }: ToastProps) => {
  var {0: visible, 1: setVisible} = useState(false)
  var {0: removing, 1: setRemoving} = useState(false)

  useEffect(() => {
    // Появляется с анимацией
    var showTimer = setTimeout(() => setVisible(true), 50)
    
    // Автоматически скрывается
    var hideTimer = setTimeout(() => {
      handleClose()
    }, duration)

    return () => {
      clearTimeout(showTimer)
      clearTimeout(hideTimer)
    }
  }, [duration])

  var handleClose = () => {
    setRemoving(true)
    setTimeout(() => {
      onClose(id)
    }, 300)
  }

  var getTypeStyles = () => {
    return type === 'success' ? 'bg-green-500 border-green-400' :
           type === 'warning' ? 'bg-yellow-500 border-yellow-400' :
           type === 'error' ? 'bg-red-500 border-red-400' :
           'bg-blue-500 border-blue-400'
  }

  var getIcon = () => {
    return type === 'success' ? '✅' :
           type === 'warning' ? '⚠️' :
           type === 'error' ? '❌' :
           '💬'
  }

  return (
    <div className={`
      fixed right-4 z-50 w-80 max-w-sm
      transform transition-all duration-300 ease-out
      ${visible && !removing ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
      ${removing ? 'translate-x-full opacity-0' : ''}
    `}>
      <div className={`
        ${getTypeStyles()} 
        text-white rounded-lg shadow-xl border-l-4 p-4
        backdrop-blur-sm bg-opacity-95
      `}>
        <div className="flex items-start gap-3">
          <div className="text-xl flex-shrink-0 mt-0.5">
            {getIcon()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-sm mb-1">
              {title}
            </div>
            <div className="text-sm opacity-90 break-words">
              {message}
            </div>
          </div>
          <button
            onClick={handleClose}
            className="flex-shrink-0 ml-2 text-white hover:bg-white/20 rounded-full w-6 h-6 flex items-center justify-center transition-colors text-sm"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  )
}