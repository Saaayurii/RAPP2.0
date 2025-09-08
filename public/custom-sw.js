// RAPP Custom Service Worker для расширенной PWA функциональности
var CACHE_PREFIX = 'rapp-media'
var CACHE_VERSION = 'v1.0.0'
var MEDIA_CACHE = `${CACHE_PREFIX}-${CACHE_VERSION}`

// Обработчик для media-related запросов
self.addEventListener('fetch', event => {
  var { request } = event
  var url = new URL(request.url)
  
  // Обработка getUserMedia и media-related запросов
  url.pathname.includes('getUserMedia') || 
  url.pathname.includes('enumerateDevices') ||
  request.headers.get('accept')?.includes('mediastream') ? 
    event.respondWith(handleMediaRequest(request)) : null
})

// Специальная обработка media запросов
var handleMediaRequest = request => {
  // Для media запросов всегда идем в сеть
  return fetch(request).catch(error => {
    console.log('[Custom SW] Media request failed:', error)
    
    // Возвращаем fallback ответ для media запросов
    return new Response(JSON.stringify({
      error: 'media_unavailable',
      message: 'Медиа устройства недоступны в оффлайн режиме',
      fallback: true
    }), {
      status: 503,
      statusText: 'Media Service Unavailable',
      headers: {
        'Content-Type': 'application/json',
        'X-Rapp-Fallback': 'true'
      }
    })
  })
}

// Обработка background sync для отложенных действий
self.addEventListener('sync', event => {
  event.tag === 'rapp-media-retry' ? 
    event.waitUntil(retryMediaOperations()) : null
})

var retryMediaOperations = () => {
  console.log('[Custom SW] Retrying media operations...')
  
  // Здесь можно добавить логику повторных попыток
  // подключения к медиа устройствам
  return Promise.resolve()
}

// Обработка push уведомлений для видеозвонков
self.addEventListener('push', event => {
  var data = event.data ? event.data.json() : {}
  
  data.type === 'video_call' ? (() => {
    var options = {
      body: `Входящий видеозвонок от ${data.caller || 'неизвестного'}`,
      icon: '/icon-192.png',
      badge: '/icon-96.png',
      tag: 'video-call',
      requireInteraction: true,
      vibrate: [200, 100, 200, 100, 200],
      actions: [
        {
          action: 'accept',
          title: 'Принять',
          icon: '/icon-96.png'
        },
        {
          action: 'decline',
          title: 'Отклонить',
          icon: '/icon-96.png'
        }
      ],
      data: {
        callId: data.callId,
        caller: data.caller
      }
    }
    
    event.waitUntil(
      self.registration.showNotification('Входящий звонок', options)
    )
  })() : null
})

// Обработка кликов по уведомлениям звонков
self.addEventListener('notificationclick', event => {
  event.notification.close()
  
  var { action, data } = event
  
  action === 'accept' ? event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then(clients => {
      var client = clients.find(c => c.url.includes('/call/'))
      
      client ? (() => {
        client.focus()
        client.postMessage({
          type: 'ACCEPT_CALL',
          callId: data.callId
        })
      })() : self.clients.openWindow(`/call/${data.callId}?auto=accept`)
    })
  ) : action === 'decline' ? event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then(clients => {
      clients.forEach(client => {
        client.postMessage({
          type: 'DECLINE_CALL',
          callId: data.callId
        })
      })
    })
  ) : null
})

// Периодическая проверка медиа устройств в фоне
self.addEventListener('periodicsync', event => {
  event.tag === 'check-media-devices' ? 
    event.waitUntil(checkMediaDevices()) : null
})

var checkMediaDevices = () => {
  console.log('[Custom SW] Checking media devices in background...')
  
  // Отправляем сообщение всем клиентам о проверке устройств
  return self.clients.matchAll().then(clients => {
    clients.forEach(client => {
      client.postMessage({
        type: 'CHECK_MEDIA_DEVICES'
      })
    })
  })
}

console.log('[Custom SW] RAPP Custom Service Worker loaded')