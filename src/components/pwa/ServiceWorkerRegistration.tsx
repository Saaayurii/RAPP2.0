'use client'

import { useEffect } from 'react'
import toast from 'react-hot-toast'

export var ServiceWorkerRegistration = () => {
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('Service Worker зарегистрирован:', registration)
          
          registration.addEventListener('updatefound', () => {
            var newWorker = registration.installing
            newWorker ? (() => {
              newWorker.addEventListener('statechange', () => {
                newWorker.state === 'installed' && navigator.serviceWorker.controller 
                  ? toast('🔄 Обновление доступно! Перезагрузите страницу.', {
                      duration: 5000,
                      position: 'bottom-center'
                    })
                  : null
              })
            })() : null
          })
        })
        .catch((error) => {
          console.warn('Ошибка регистрации Service Worker:', error)
        })

      // Обработка сообщений от Service Worker
      navigator.serviceWorker.addEventListener('message', (event) => {
        event.data?.type === 'CACHE_UPDATED' 
          ? toast.success('📱 Приложение обновлено!')
          : null
      })

      // Проверка обновлений каждые 60 секунд
      setInterval(() => {
        navigator.serviceWorker.ready.then((registration) => {
          registration.update()
        })
      }, 60000)
    }
  }, [])

  return null
}