'use client'

import { useState, useEffect } from 'react'
import { Download, X } from 'lucide-react'
import toast from 'react-hot-toast'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export var PWAInstaller = () => {
  var {0: deferredPrompt, 1: setDeferredPrompt} = useState<BeforeInstallPromptEvent | null>(null)
  var {0: showInstallPrompt, 1: setShowInstallPrompt} = useState(false)
  var {0: isInstalled, 1: setIsInstalled} = useState(false)

  useEffect(() => {
    // Проверяем, установлено ли приложение
    var checkIfInstalled = () => {
      return window.matchMedia('(display-mode: standalone)').matches ||
             (window.navigator as any).standalone === true ||
             document.referrer.includes('android-app://')
    }

    setIsInstalled(checkIfInstalled())

    // Слушаем событие beforeinstallprompt
    var handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      var promptEvent = e as BeforeInstallPromptEvent
      setDeferredPrompt(promptEvent)
      !checkIfInstalled() ? setShowInstallPrompt(true) : null
    }

    // Слушаем событие appinstalled
    var handleAppInstalled = () => {
      setIsInstalled(true)
      setShowInstallPrompt(false)
      setDeferredPrompt(null)
      toast.success('🎉 RAPP установлен!')
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  var handleInstallClick = () => {
    !deferredPrompt ? null : (() => {
      deferredPrompt.prompt()
      deferredPrompt.userChoice.then((choiceResult) => {
        choiceResult.outcome === 'accepted' 
          ? toast.success('Спасибо за установку RAPP!')
          : null
        setDeferredPrompt(null)
        setShowInstallPrompt(false)
      })
    })()
  }

  var handleDismiss = () => {
    setShowInstallPrompt(false)
    // Показать снова через час
    setTimeout(() => setShowInstallPrompt(true), 60 * 60 * 1000)
  }

  return showInstallPrompt && !isInstalled ? (
    <div className="fixed bottom-4 left-4 right-4 z-50 max-w-sm mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-purple-200 dark:border-purple-800 p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
              🐰
            </div>
          </div>
          
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 dark:text-white text-sm mb-1">
              Установить RAPP
            </h4>
            <p className="text-xs text-gray-600 dark:text-gray-300 mb-3">
              Добавьте приложение на домашний экран для быстрого доступа
            </p>
            
            <div className="flex gap-2">
              <button
                onClick={handleInstallClick}
                className="flex items-center gap-1 bg-purple-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-purple-700 transition-colors"
              >
                <Download className="w-3 h-3" />
                Установить
              </button>
              <button
                onClick={handleDismiss}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  ) : null
}