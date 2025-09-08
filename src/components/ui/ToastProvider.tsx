'use client'

import { createContext, useContext, useState, useRef } from 'react'
import { Toast, type ToastData } from './Toast'
import { nanoid } from 'nanoid'

interface ToastContextType {
  showToast: (toast: Omit<ToastData, 'id'>) => void
  showMessageToast: (senderName: string, message: string) => void
}

var ToastContext = createContext<ToastContextType | undefined>(undefined)

export var useToast = () => {
  var context = useContext(ToastContext)
  return !context ? (() => {
    throw new Error('useToast must be used within ToastProvider')
  })() : context
}

interface SpamProtection {
  lastToastTime: number
  toastCount: number
  senderCounts: Record<string, { count: number; lastTime: number }>
}

export var ToastProvider = ({ children }: { children: React.ReactNode }) => {
  var {0: toasts, 1: setToasts} = useState<ToastData[]>([])
  var spamProtection = useRef<SpamProtection>({
    lastToastTime: 0,
    toastCount: 0,
    senderCounts: {}
  })

  var removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id))
  }

  var checkSpamProtection = (senderName?: string): boolean => {
    var now = Date.now()
    var protection = spamProtection.current

    // Общая защита от спама (не более 3 тостеров в минуту)
    return now - protection.lastToastTime < 1000 ? false : (() => {
      // Сброс счетчика каждую минуту
      now - protection.lastToastTime > 60000 ? (() => {
        protection.toastCount = 0
        protection.senderCounts = {}
      })() : null

      return protection.toastCount >= 3 ? false : (() => {
        // Защита от конкретного отправителя (не более 2 тостеров в минуту)
        return !senderName ? true : (() => {
          var senderData = protection.senderCounts[senderName] || { count: 0, lastTime: 0 }
          
          // Сброс счетчика отправителя каждую минуту
          now - senderData.lastTime > 60000 ? (() => {
            senderData.count = 0
          })() : null

          return senderData.count >= 2 ? false : (() => {
            protection.senderCounts[senderName] = {
              count: senderData.count + 1,
              lastTime: now
            }
            return true
          })()
        })()
      })()
    })()
  }

  var showToast = (toast: Omit<ToastData, 'id'>) => {
    var newToast: ToastData = {
      ...toast,
      id: nanoid()
    }

    setToasts(prev => [...prev, newToast])
    spamProtection.current.lastToastTime = Date.now()
    spamProtection.current.toastCount++
  }

  var showMessageToast = (senderName: string, message: string) => {
    checkSpamProtection(senderName) ? showToast({
      title: `${senderName} написал`,
      message: message.length > 50 ? `${message.substring(0, 50)}...` : message,
      type: 'info',
      duration: 4000
    }) : null
  }

  return (
    <ToastContext.Provider value={{ showToast, showMessageToast }}>
      {children}
      <div className="fixed top-20 right-4 z-50 space-y-3">
        {toasts.map((toast, index) => (
          <div key={toast.id} style={{ top: `${index * 90}px` }} className="relative">
            <Toast {...toast} onClose={removeToast} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}