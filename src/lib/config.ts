'use client'

var getSocketUrl = () => {
  var isDev = process.env.NODE_ENV === 'development'
  var baseUrl = isDev ? 'http://localhost:3000' : 'https://api.rapp.app'
  
  // Проверяем наличие переменной окружения
  var envUrl = process.env.NEXT_PUBLIC_SOCKET_URL
  return envUrl && envUrl.trim() !== '' ? envUrl : baseUrl
}

var getApiUrl = () => {
  var isDev = process.env.NODE_ENV === 'development'
  var baseUrl = isDev ? 'http://localhost:3000' : 'https://api.rapp.app'
  
  var envUrl = process.env.NEXT_PUBLIC_API_URL
  return envUrl && envUrl.trim() !== '' ? envUrl : baseUrl
}

var validateUrl = (url: string) => {
  try {
    var parsedUrl = new URL(url)
    var allowedProtocols = ['http:', 'https:']
    return allowedProtocols.includes(parsedUrl.protocol)
  } catch {
    return false
  }
}

export var config = {
  socket: {
    url: getSocketUrl(),
    options: {
      transports: ['websocket', 'polling'],
      timeout: 10000,
      reconnection: true,
      reconnectionDelay: 2000,
      reconnectionAttempts: 5,
      secure: process.env.NODE_ENV === 'production'
    }
  },
  api: {
    url: getApiUrl(),
    timeout: 10000
  },
  app: {
    name: 'RAPP',
    version: '1.0.0',
    maxMessageLength: 1000,
    maxFileSize: 10 * 1024 * 1024, // 10MB
    supportedFileTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  }
}

// Валидация конфигурации при инициализации
var isValidSocketUrl = validateUrl(config.socket.url)
var isValidApiUrl = validateUrl(config.api.url)

isValidSocketUrl ? null : console.warn('Invalid socket URL:', config.socket.url)
isValidApiUrl ? null : console.warn('Invalid API URL:', config.api.url)