'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Menu, Bell, Home, Settings, Sun, Moon, LogOut, UserCircle, Video, X, Hash, Sparkles } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useAuth } from '../auth/AuthContextProvider'
import { logoutAction } from '../../app/actions/auth'
import { useRouter } from 'next/navigation'
import { useSwipeGesture } from '../../hooks/useSwipeGesture'
import toast from 'react-hot-toast'

interface RappBurgerMenuProps {
  rabbit: any
  onVideoClick?: () => void
}

export var RappBurgerMenu = ({ rabbit, onVideoClick }: RappBurgerMenuProps) => {
  var {0: isMenuOpen, 1: setIsMenuOpen} = useState(false)
  var {0: isLoggingOut, 1: setIsLoggingOut} = useState(false)
  var {0: isAnimating, 1: setIsAnimating} = useState(false)
  var { theme, setTheme } = useTheme()
  var { user } = useAuth()
  var router = useRouter()

  // Блокировка скролла body при открытом меню
  useEffect(() => {
    isMenuOpen 
      ? (document.body.style.overflow = 'hidden')
      : (document.body.style.overflow = '')
    return () => {
      document.body.style.overflow = ''
    }
  }, [isMenuOpen])

  var closeSidebar = () => {
    setIsAnimating(true)
    setTimeout(() => {
      setIsMenuOpen(false)
      setIsAnimating(false)
    }, 200)
  }

  // Свайп жесты для закрытия
  var swipeHandlers = useSwipeGesture({
    onSwipeRight: () => isMenuOpen ? closeSidebar() : null,
    minSwipeDistance: 75,
    enabled: isMenuOpen
  })

  var handleLogout = () => {
    setIsLoggingOut(true)
    var loadingToast = toast.loading(
      rabbit.isDark ? 'Дьявол возвращается в ад... 👹' : 'Кролик уходит... 🐰'
    )
    
    logoutAction()
      .then(() => {
        toast.dismiss(loadingToast)
        toast.success(
          rabbit.isDark ? 'Дьявол покинул этот мир... 😈' : 'Кролик ускакал домой! 🏠',
          { duration: 2000, position: 'bottom-right' }
        )
        setTimeout(() => router.push('/'), 500)
      })
      .catch(() => {
        toast.dismiss(loadingToast)
        toast.error('Ошибка выхода', { position: 'bottom-right' })
        setIsLoggingOut(false)
      })
  }

  return (
    <div className="relative burger-menu-container">
      <button
        onClick={() => {
          !isAnimating ? (
            setIsAnimating(true),
            setIsMenuOpen(!isMenuOpen),
            setTimeout(() => setIsAnimating(false), 300)
          ) : null
        }}
        disabled={isAnimating}
        className={`p-2 rounded-lg border-2 ${rabbit.isDark 
          ? 'border-red-600/50 bg-gradient-to-r from-red-600/20 to-black/30 text-red-400 hover:from-red-600/40 hover:to-red-800/40' 
          : 'border-purple-500/50 bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-600 hover:from-purple-500/40 hover:to-pink-500/40'
        } transition-all duration-300 transform hover:scale-110 group disabled:opacity-60`}
        title="Меню"
      >
        <Menu className={`w-5 h-5 transition-transform duration-200 ${isMenuOpen ? 'rotate-90' : 'rotate-0'} ${rabbit.isDark ? 'group-hover:animate-pulse' : 'group-hover:animate-bounce'}`} />
      </button>

      {isMenuOpen && createPortal(
        <div className="burger-sidebar-overlay fixed inset-0 z-[99999]">
          {/* Затемненный фон */}
          <div 
            className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${isAnimating ? 'opacity-0' : 'opacity-100'}`}
            onClick={closeSidebar}
          />
          
          {/* Сайдбар справа */}
          <div 
            className={`burger-sidebar absolute top-0 right-0 bottom-0 w-80 max-w-[85vw] sm:max-w-sm transform transition-all duration-300 ease-out ${rabbit.isDark 
              ? 'bg-gradient-to-b from-gray-900 via-red-900/10 to-black border-l-2 border-red-700/30' 
              : 'bg-gradient-to-b from-white via-purple-50/30 to-pink-50/30 border-l-2 border-purple-200/30'
            } backdrop-blur-xl flex flex-col ${
              isAnimating ? 'translate-x-[100%]' : 'translate-x-0'
            } shadow-2xl`}
            {...swipeHandlers}
          >
            
            {/* Заголовок сайдбара */}
            <div className={`p-4 border-b ${rabbit.isDark ? 'border-red-700/30' : 'border-purple-200/30'}`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Hash className={`w-5 h-5 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`} />
                  <h2 className="font-bold text-lg">Меню</h2>
                  <Sparkles className={`w-4 h-4 ${rabbit.isDark ? 'text-red-400 animate-pulse' : 'text-purple-500 animate-spin'}`} style={{ animationDuration: '3s' }} />
                </div>
                <button 
                  onClick={closeSidebar}
                  className={`p-2 rounded-lg ${rabbit.isDark ? 'hover:bg-red-800/30 text-red-400' : 'hover:bg-purple-100 text-purple-600'} transition-colors`}
                  title="Закрыть"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            {/* Контент меню */}
            <div className="burger-sidebar-content flex-1 overflow-y-auto p-2">
          
          {/* Profile */}
          <button
            onClick={() => {
              closeSidebar()
              router.push('/profile')
            }}
            className={`burger-menu-item w-full p-3 m-2 rounded-xl text-left flex items-center gap-3 transition-all duration-200 ${rabbit.isDark 
              ? 'hover:bg-red-800/20 text-red-300 hover:text-red-200 border border-red-700/30' 
              : 'hover:bg-purple-100/50 text-purple-700 hover:text-purple-800 border border-purple-200/30'
            }`}
          >
            <UserCircle className={`w-5 h-5 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`} />
            <div>
              <div className="font-medium">{user?.username || 'Roman'}</div>
              <div className={`text-xs ${rabbit.isDark ? 'text-red-400/70' : 'text-purple-600/70'}`}>
                Онлайн
              </div>
            </div>
          </button>

          {/* Video Call */}
          {onVideoClick ? (
            <button
              onClick={() => {
                closeSidebar()
                onVideoClick()
              }}
              className={`burger-menu-item w-full px-4 py-3 text-left flex items-center gap-3 transition-all duration-200 ${rabbit.isDark 
                ? 'hover:bg-red-800/30 text-red-300 hover:text-red-200' 
                : 'hover:bg-purple-100/50 text-purple-700 hover:text-purple-800'
              }`}
            >
              <Video className={`w-5 h-5 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`} />
              <div>
                <div className="font-medium">
                  {rabbit.isDark ? 'Призвать дьявола' : 'Видеозвонки'}
                </div>
                <div className={`text-xs ${rabbit.isDark ? 'text-red-400/70' : 'text-purple-600/70'}`}>
                  {rabbit.isDark ? 'Тёмное видеообщение' : 'Кроличьи звонки'}
                </div>
              </div>
            </button>
          ) : null}

          {/* Notifications */}
          <button
            onClick={() => {
              closeSidebar()
              toast.success(
                rabbit.isDark ? 'Уведомления дьявола включены! 👹' : 'Уведомления кролика включены! 🔔',
                { position: 'bottom-right' }
              )
            }}
            className={`burger-menu-item w-full p-3 m-2 rounded-xl text-left flex items-center gap-3 transition-all duration-200 ${rabbit.isDark 
              ? 'hover:bg-red-800/20 text-red-300 hover:text-red-200 border border-red-700/30' 
              : 'hover:bg-purple-100/50 text-purple-700 hover:text-purple-800 border border-purple-200/30'
            }`}
          >
            <Bell className={`w-5 h-5 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`} />
            <div>
              <div className="font-medium">Уведомления</div>
              <div className={`text-xs ${rabbit.isDark ? 'text-red-400/70' : 'text-purple-600/70'}`}>
                Настройки звуков
              </div>
            </div>
          </button>

          <div className={`border-t my-1 ${rabbit.isDark ? 'border-red-700/30' : 'border-purple-200/30'}`}></div>

          {/* Home */}
          <button
            onClick={() => {
              closeSidebar()
              router.push('/')
            }}
            className={`burger-menu-item w-full p-3 m-2 rounded-xl text-left flex items-center gap-3 transition-all duration-200 ${rabbit.isDark 
              ? 'hover:bg-red-800/20 text-red-300 hover:text-red-200 border border-red-700/30' 
              : 'hover:bg-purple-100/50 text-purple-700 hover:text-purple-800 border border-purple-200/30'
            }`}
          >
            <Home className={`w-5 h-5 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`} />
            <div className="font-medium">На главную</div>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => {
              closeSidebar()
              setTheme(theme === 'dark' ? 'light' : 'dark')
              toast.success(
                theme === 'dark' 
                  ? 'Кролик прогнал тьму! ☀️' 
                  : 'Дьявол поглотил свет! 🌙',
                { position: 'bottom-right' }
              )
            }}
            className={`burger-menu-item w-full p-3 m-2 rounded-xl text-left flex items-center gap-3 transition-all duration-200 ${rabbit.isDark 
              ? 'hover:bg-red-800/20 text-red-300 hover:text-red-200 border border-red-700/30' 
              : 'hover:bg-purple-100/50 text-purple-700 hover:text-purple-800 border border-purple-200/30'
            }`}
          >
            {rabbit.isDark ? (
              <Sun className="w-5 h-5 text-yellow-400" />
            ) : (
              <Moon className="w-5 h-5 text-purple-600" />
            )}
            <div className="font-medium">
              {rabbit.isDark ? 'Светлая тема' : 'Темная тема'}
            </div>
          </button>

          {/* PWA Settings */}
          <button
            onClick={() => {
              closeSidebar()
              router.push('/settings')
            }}
            className={`burger-menu-item w-full p-3 m-2 rounded-xl text-left flex items-center gap-3 transition-all duration-200 ${rabbit.isDark 
              ? 'hover:bg-red-800/20 text-red-300 hover:text-red-200 border border-red-700/30' 
              : 'hover:bg-purple-100/50 text-purple-700 hover:text-purple-800 border border-purple-200/30'
            }`}
          >
            <Settings className={`w-5 h-5 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`} />
            <div>
              <div className="font-medium">PWA настройки</div>
              <div className={`text-xs ${rabbit.isDark ? 'text-red-400/70' : 'text-purple-600/70'}`}>
                {rabbit.isDark ? 'Адские приложения' : 'Кроличье приложение'}
              </div>
            </div>
          </button>

          <div className={`border-t my-1 ${rabbit.isDark ? 'border-red-700/30' : 'border-purple-200/30'}`}></div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className={`burger-menu-item w-full p-3 m-2 rounded-xl text-left flex items-center gap-3 transition-all duration-200 disabled:opacity-50 ${rabbit.isDark 
              ? 'hover:bg-red-800/20 text-red-300 hover:text-red-200 border border-red-700/30' 
              : 'hover:bg-purple-100/50 text-red-600 hover:text-red-700 border border-red-200/30'
            }`}
          >
            <LogOut className="w-5 h-5 text-red-500" />
            <div className="font-medium">
              {isLoggingOut 
                ? (rabbit.isDark ? 'Исчезаю...' : 'Ускакиваю...') 
                : 'Выйти'
              }
            </div>
          </button>
            </div>
          </div>
        </div>, document.body)}
    </div>
  )
}