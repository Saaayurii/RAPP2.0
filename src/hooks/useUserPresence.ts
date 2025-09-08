'use client'

import { useEffect, useRef } from 'react'
import { updateUserPresence, setUserOffline } from '../app/actions/presence'
import { useAuth } from '../components/auth/AuthContextProvider'

export var useUserPresence = () => {
  var { user } = useAuth()
  var intervalRef = useRef<NodeJS.Timeout | null>(null)
  var isActiveRef = useRef(true)
  var lastUpdateRef = useRef<number>(0)

  var updatePresence = () => {
    user ? updateUserPresence(true).catch(() => {}) : null
  }

  var handleActivity = () => {
    isActiveRef.current = true
    
    // Throttle: обновляем не чаще чем раз в 5 секунд
    var now = Date.now()
    now - lastUpdateRef.current > 5000 ? (() => {
      lastUpdateRef.current = now
      updatePresence()
    })() : null
  }

  var handleVisibilityChange = () => {
    document.visibilityState === 'visible' ? (() => {
      isActiveRef.current = true
      updatePresence()
    })() : (() => {
      isActiveRef.current = false
    })()
  }

  var handleBeforeUnload = () => {
    // Отправляем синхронный запрос при закрытии страницы
    user ? setUserOffline().catch(() => {}) : null
  }

  useEffect(() => {
    return !user ? () => {} : (() => {
      // Помечаем пользователя как онлайн при входе
      updatePresence()

      // Отслеживаем активность
      var events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click']
      events.forEach(event => {
        document.addEventListener(event, handleActivity, true)
      })

      // Отслеживаем видимость вкладки
      document.addEventListener('visibilitychange', handleVisibilityChange)

      // Отслеживаем закрытие страницы
      window.addEventListener('beforeunload', handleBeforeUnload)

      // Периодически обновляем статус (каждые 2 минуты)
      intervalRef.current = setInterval(() => {
        isActiveRef.current ? updatePresence() : setUserOffline().catch(() => {})
      }, 120000)

      // Cleanup
      return () => {
        events.forEach(event => {
          document.removeEventListener(event, handleActivity, true)
        })
        document.removeEventListener('visibilitychange', handleVisibilityChange)
        window.removeEventListener('beforeunload', handleBeforeUnload)
        
        intervalRef.current ? clearInterval(intervalRef.current) : null
        
        // Помечаем как офлайн при размонтировании
        setUserOffline().catch(() => {})
      }
    })()
  }, [user])

  return {
    updatePresence,
    setOffline: () => setUserOffline()
  }
}