'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '../../components/auth/AuthContextProvider'
import { useTheme } from 'next-themes'
import { useRouter } from 'next/navigation'
import { 
  UserCircle, 
  Camera, 
  Edit3, 
  Save, 
  X, 
  Sun, 
  Moon, 
  Settings, 
  Shield,
  Sparkles,
  Hash,
  ArrowLeft
} from 'lucide-react'
import toast from 'react-hot-toast'

export var ProfilePage = () => {
  var { user } = useAuth()
  var { theme, setTheme } = useTheme()
  var router = useRouter()
  var {0: isEditing, 1: setIsEditing} = useState(false)
  var {0: mounted, 1: setMounted} = useState(false)
  var {0: profileData, 1: setProfileData} = useState({
    username: user?.username || 'Roman',
    email: user?.email || 'roman@example.com',
    bio: 'Разработчик веб-приложений',
    avatar: null as string | null
  })

  useEffect(() => {
    setMounted(true)
  }, [])

  var rabbit = {
    isDark: theme === 'dark'
  }

  var handleSave = () => {
    setIsEditing(false)
    toast.success(
      rabbit.isDark ? 'Профиль дьявола обновлен! 👹' : 'Профиль кролика обновлен! 🐰',
      { position: 'bottom-right' }
    )
  }

  var handleThemeToggle = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
    toast.success(
      theme === 'dark' 
        ? 'Кролик прогнал тьму! ☀️' 
        : 'Дьявол поглотил свет! 🌙',
      { position: 'bottom-right' }
    )
  }

  mounted ? null : <div>Загрузка...</div>

  return (
    <div className={`min-h-screen transition-colors duration-300 ${rabbit.isDark 
      ? 'bg-gradient-to-br from-gray-900 via-red-900/20 to-black text-red-100' 
      : 'bg-gradient-to-br from-purple-50 via-pink-50 to-white text-purple-900'
    }`}>
      
      {/* Header */}
      <div className={`sticky top-0 z-50 backdrop-blur-xl border-b ${rabbit.isDark 
        ? 'bg-gray-900/80 border-red-700/30' 
        : 'bg-white/80 border-purple-200/30'
      }`}>
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.back()}
                className={`p-2 rounded-lg transition-colors ${rabbit.isDark 
                  ? 'hover:bg-red-800/30 text-red-400' 
                  : 'hover:bg-purple-100 text-purple-600'
                }`}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <Hash className={`w-6 h-6 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`} />
              <h1 className="text-xl font-bold">Профиль</h1>
              <Sparkles className={`w-5 h-5 ${rabbit.isDark ? 'text-red-400 animate-pulse' : 'text-purple-500 animate-spin'}`} style={{ animationDuration: '3s' }} />
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={handleThemeToggle}
                className={`p-2 rounded-lg transition-colors ${rabbit.isDark 
                  ? 'hover:bg-red-800/30 text-yellow-400' 
                  : 'hover:bg-purple-100 text-purple-600'
                }`}
              >
                {rabbit.isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              
              {isEditing ? (
                <div className="flex gap-2">
                  <button
                    onClick={handleSave}
                    className={`p-2 rounded-lg transition-colors ${rabbit.isDark 
                      ? 'hover:bg-green-800/30 text-green-400' 
                      : 'hover:bg-green-100 text-green-600'
                    }`}
                  >
                    <Save className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className={`p-2 rounded-lg transition-colors ${rabbit.isDark 
                      ? 'hover:bg-red-800/30 text-red-400' 
                      : 'hover:bg-red-100 text-red-600'
                    }`}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className={`p-2 rounded-lg transition-colors ${rabbit.isDark 
                    ? 'hover:bg-red-800/30 text-red-400' 
                    : 'hover:bg-purple-100 text-purple-600'
                  }`}
                >
                  <Edit3 className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        
        {/* Profile Card */}
        <div className={`rounded-2xl shadow-2xl overflow-hidden mb-8 ${rabbit.isDark 
          ? 'bg-gradient-to-br from-gray-800 via-red-900/10 to-black border border-red-700/30' 
          : 'bg-gradient-to-br from-white via-purple-50/30 to-pink-50/30 border border-purple-200/30'
        }`}>
          
          {/* Cover */}
          <div className={`h-32 ${rabbit.isDark 
            ? 'bg-gradient-to-r from-red-600/40 to-purple-600/40' 
            : 'bg-gradient-to-r from-purple-500/40 to-pink-500/40'
          }`} />
          
          {/* Avatar & Info */}
          <div className="relative px-6 pb-6 -mt-16">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4">
              
              {/* Avatar */}
              <div className="relative">
                <div className={`w-32 h-32 rounded-full border-4 ${rabbit.isDark 
                  ? 'border-gray-800 bg-gradient-to-br from-red-600 to-purple-600' 
                  : 'border-white bg-gradient-to-br from-purple-500 to-pink-500'
                } flex items-center justify-center shadow-xl`}>
                  <UserCircle className="w-20 h-20 text-white" />
                </div>
                
                {isEditing ? (
                  <button className={`absolute bottom-0 right-0 p-2 rounded-full ${rabbit.isDark 
                    ? 'bg-red-600 hover:bg-red-700 text-white' 
                    : 'bg-purple-600 hover:bg-purple-700 text-white'
                  } shadow-lg transition-colors`}>
                    <Camera className="w-4 h-4" />
                  </button>
                ) : null}
              </div>
              
              {/* User Info */}
              <div className="flex-1 text-center sm:text-left">
                {isEditing ? (
                  <input
                    value={profileData.username}
                    onChange={(e) => setProfileData({...profileData, username: e.target.value})}
                    className={`text-2xl font-bold bg-transparent border-b-2 ${rabbit.isDark 
                      ? 'border-red-400/50 text-red-100 focus:border-red-400' 
                      : 'border-purple-400/50 text-purple-900 focus:border-purple-600'
                    } focus:outline-none mb-2 w-full`}
                  />
                ) : (
                  <h2 className="text-2xl font-bold mb-2">{profileData.username}</h2>
                )}
                
                <p className={`${rabbit.isDark ? 'text-red-300/80' : 'text-purple-700/80'} mb-2`}>
                  {profileData.email}
                </p>
                
                {isEditing ? (
                  <textarea
                    value={profileData.bio}
                    onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                    className={`w-full bg-transparent border rounded-lg p-2 ${rabbit.isDark 
                      ? 'border-red-400/50 text-red-100 focus:border-red-400' 
                      : 'border-purple-400/50 text-purple-900 focus:border-purple-600'
                    } focus:outline-none resize-none`}
                    rows={3}
                  />
                ) : (
                  <p className={`${rabbit.isDark ? 'text-red-200/70' : 'text-purple-600/70'}`}>
                    {profileData.bio}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Settings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Theme Settings */}
          <div className={`rounded-xl p-6 ${rabbit.isDark 
            ? 'bg-gradient-to-br from-gray-800/50 to-red-900/10 border border-red-700/30' 
            : 'bg-gradient-to-br from-white/50 to-purple-50/30 border border-purple-200/30'
          } backdrop-blur-sm`}>
            <div className="flex items-center gap-3 mb-4">
              {rabbit.isDark ? (
                <Sun className="w-6 h-6 text-yellow-400" />
              ) : (
                <Moon className="w-6 h-6 text-purple-600" />
              )}
              <h3 className="font-semibold text-lg">Тема</h3>
            </div>
            
            <button
              onClick={handleThemeToggle}
              className={`w-full p-4 rounded-lg transition-all duration-200 ${rabbit.isDark 
                ? 'bg-red-800/20 hover:bg-red-800/40 text-red-300 border border-red-700/30' 
                : 'bg-purple-100/50 hover:bg-purple-200/50 text-purple-700 border border-purple-200/50'
              }`}
            >
              {rabbit.isDark ? 'Светлая тема' : 'Темная тема'}
            </button>
          </div>

          {/* Privacy */}
          <div className={`rounded-xl p-6 ${rabbit.isDark 
            ? 'bg-gradient-to-br from-gray-800/50 to-red-900/10 border border-red-700/30' 
            : 'bg-gradient-to-br from-white/50 to-purple-50/30 border border-purple-200/30'
          } backdrop-blur-sm`}>
            <div className="flex items-center gap-3 mb-4">
              <Shield className={`w-6 h-6 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`} />
              <h3 className="font-semibold text-lg">Приватность</h3>
            </div>
            
            <button className={`w-full p-4 rounded-lg transition-all duration-200 ${rabbit.isDark 
              ? 'bg-red-800/20 hover:bg-red-800/40 text-red-300 border border-red-700/30' 
              : 'bg-purple-100/50 hover:bg-purple-200/50 text-purple-700 border border-purple-200/50'
            }`}>
              Настройки приватности
            </button>
          </div>

          {/* General Settings */}
          <div className={`rounded-xl p-6 md:col-span-2 ${rabbit.isDark 
            ? 'bg-gradient-to-br from-gray-800/50 to-red-900/10 border border-red-700/30' 
            : 'bg-gradient-to-br from-white/50 to-purple-50/30 border border-purple-200/30'
          } backdrop-blur-sm`}>
            <div className="flex items-center gap-3 mb-4">
              <Settings className={`w-6 h-6 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`} />
              <h3 className="font-semibold text-lg">Общие настройки</h3>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button className={`p-4 rounded-lg transition-all duration-200 ${rabbit.isDark 
                ? 'bg-red-800/20 hover:bg-red-800/40 text-red-300 border border-red-700/30' 
                : 'bg-purple-100/50 hover:bg-purple-200/50 text-purple-700 border border-purple-200/50'
              }`}>
                Уведомления
              </button>
              
              <button className={`p-4 rounded-lg transition-all duration-200 ${rabbit.isDark 
                ? 'bg-red-800/20 hover:bg-red-800/40 text-red-300 border border-red-700/30' 
                : 'bg-purple-100/50 hover:bg-purple-200/50 text-purple-700 border border-purple-200/50'
              }`}>
                Звуки
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage