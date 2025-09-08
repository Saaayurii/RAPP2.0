export interface ErrorInfo {
  code: number
  title: string
  description: string
  redirectPath: string
  emoji: string
}

export const ERROR_CODES = {
  NOT_FOUND: 404,
  FORBIDDEN: 403,
  SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  TIMEOUT: 408,
  TOO_MANY_REQUESTS: 429,
} as const

export const ERROR_INFO: Record<number, ErrorInfo> = {
  400: {
    code: 400,
    title: 'Неверный запрос',
    description: 'Кролик не понимает, что вы просите! 🐰❓',
    redirectPath: '/',
    emoji: '❓',
  },
  401: {
    code: 401,
    title: 'Необходима авторизация',
    description: 'Кролик просит вас войти в систему! 🐰🔐',
    redirectPath: '/auth',
    emoji: '🔐',
  },
  403: {
    code: 403,
    title: 'Доступ запрещён',
    description: 'Кролик охраняет эту территорию! 🐰🛡️',
    redirectPath: '/error-pages/403',
    emoji: '🚫',
  },
  404: {
    code: 404,
    title: 'Страница не найдена',
    description: 'Эта страница убежала как кролик! 🐰💨',
    redirectPath: '/',
    emoji: '🔍',
  },
  408: {
    code: 408,
    title: 'Время ожидания истекло',
    description: 'Кролик слишком долго думал! 🐰⏰',
    redirectPath: '/',
    emoji: '⏰',
  },
  429: {
    code: 429,
    title: 'Слишком много запросов',
    description: 'Кролик устал от такой активности! 🐰😴',
    redirectPath: '/',
    emoji: '🚦',
  },
  500: {
    code: 500,
    title: 'Внутренняя ошибка сервера',
    description: 'Кролик уже бежит исправлять! 🐰🔧',
    redirectPath: '/error-pages/500',
    emoji: '⚠️',
  },
  503: {
    code: 503,
    title: 'Сервис недоступен',
    description: 'Кролик проводит техническое обслуживание! 🐰🔧',
    redirectPath: '/error-pages/503',
    emoji: '⚙️',
  },
}

export function getErrorInfo(errorCode: number): ErrorInfo {
  return ERROR_INFO[errorCode] || {
    code: errorCode,
    title: 'Неизвестная ошибка',
    description: 'Кролик встретил что-то необычное! 🐰🤔',
    redirectPath: '/',
    emoji: '❓',
  }
}

export function redirectToErrorPage(errorCode: number): void {
  const errorInfo = getErrorInfo(errorCode)
  window.location.href = errorInfo.redirectPath
}

export function isNetworkError(error: Error): boolean {
  return error.message.toLowerCase().includes('network') ||
         error.message.toLowerCase().includes('fetch') ||
         error.message.toLowerCase().includes('connection')
}

export function getErrorFromResponse(response: Response): ErrorInfo {
  return getErrorInfo(response.status)
}

export function formatErrorForUser(error: Error): string {
  if (isNetworkError(error)) {
    return 'Проблемы с подключением к серверу. Кролик проверяет сеть! 🐰📶'
  }
  
  if (error.message.includes('timeout')) {
    return 'Запрос занял слишком много времени. Кролик спешит! 🐰⏰'
  }
  
  return 'Произошла неожиданная ошибка. Кролик уже работает над исправлением! 🐰🔧'
}