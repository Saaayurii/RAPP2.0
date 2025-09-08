'use client'

import { useThemeRabbit } from '../../hooks/useThemeRabbit'
import { Video, Loader2, Phone } from 'lucide-react'

interface CallLoadingIndicatorProps {
  isVisible: boolean
  message?: string
  type?: 'video' | 'audio'
}

export var CallLoadingIndicator = ({ 
  isVisible, 
  message = 'Создаю звонок...', 
  type = 'video' 
}: CallLoadingIndicatorProps) => {
  var rabbit = useThemeRabbit()

  return isVisible ? (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className={`max-w-sm mx-4 p-6 rounded-3xl border-2 backdrop-blur-md ${rabbit.isDark 
        ? 'bg-black/80 border-red-700/30 text-red-100' 
        : 'bg-white/90 border-purple-200/50 text-purple-900'
      }`}>
        <div className="text-center">
          {/* Анимированная иконка */}
          <div className="relative mb-4">
            <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${rabbit.isDark 
              ? 'bg-red-600/20' 
              : 'bg-purple-100'
            }`}>
              {type === 'video' ? (
                <Video className={`w-8 h-8 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`} />
              ) : (
                <Phone className={`w-8 h-8 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`} />
              )}
            </div>
            
            {/* Пульсирующие кольца */}
            <div className={`absolute inset-0 w-16 h-16 mx-auto rounded-full border-2 animate-ping ${rabbit.isDark 
              ? 'border-red-400/30' 
              : 'border-purple-400/30'
            }`} />
            <div className={`absolute inset-2 w-12 h-12 mx-auto rounded-full border-2 animate-ping animation-delay-200 ${rabbit.isDark 
              ? 'border-red-400/20' 
              : 'border-purple-400/20'
            }`} />
          </div>

          {/* Загрузочная анимация и текст */}
          <div className="flex items-center justify-center gap-3 mb-2">
            <Loader2 className={`w-5 h-5 animate-spin ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`} />
            <h3 className="text-lg font-semibold">
              {message}
            </h3>
          </div>

          {/* Дополнительный текст */}
          <p className={`text-sm ${rabbit.isDark ? 'text-red-300/70' : 'text-purple-700/70'}`}>
            {rabbit.isDark 
              ? 'Открываю портал в темную реальность...' 
              : 'Подключаюсь к кроличьей норе...'}
          </p>

          {/* Анимированные точки */}
          <div className="flex justify-center gap-1 mt-4">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full animate-bounce ${rabbit.isDark ? 'bg-red-400' : 'bg-purple-500'}`}
                style={{ animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  ) : null
}