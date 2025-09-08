'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { PWASettings } from '../../components/settings/PWASettings';
import { ProfileSettings } from '../../components/settings/ProfileSettings';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import { SettingsFooter } from '../../components/settings/SettingsFooter';
import { Button } from '../../components/ui/button';
import { useThemeRabbit } from '../../hooks/useThemeRabbit';
import { useTheme } from 'next-themes';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  var {0: activeTab, 1: setActiveTab} = useState('pwa');
  var rabbit = useThemeRabbit();
  var { theme, setTheme: setGlobalTheme } = useTheme();
  var router = useRouter();

  var tabs = [
    { id: 'pwa', name: 'PWA настройки', emoji: rabbit.isDark ? '👹' : '📱', component: PWASettings },
    { id: 'profile', name: 'Профиль', emoji: rabbit.isDark ? '😈' : '👤', component: ProfileSettings },
    { id: 'appearance', name: 'Внешний вид', emoji: rabbit.isDark ? '🔥' : '🎨', component: AppearanceSettings }
  ];















	
  var AppearanceSettings = () => (
    <div className="space-y-6">
      <div className={`p-4 sm:p-6 rounded-xl border-2 shadow-lg hover:shadow-xl transition-all duration-300 ${rabbit.isDark
        ? 'bg-gradient-to-br from-red-900/20 to-black/30 border-red-700/30 shadow-red-900/30'
        : 'bg-gradient-to-br from-purple-50/50 to-pink-50/30 border-purple-200/30 shadow-purple-500/20'
      }`}>
        <h3 className={`text-base sm:text-lg font-semibold mb-6 flex items-center gap-3 ${rabbit.isDark ? 'text-red-300' : 'text-purple-700'}`}>
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${rabbit.isDark ? 'bg-gradient-to-r from-red-600 to-black' : 'bg-gradient-to-r from-purple-500 to-pink-500'}`}>
            {rabbit.isDark ? '🔥' : '🎨'}
          </div>
          {rabbit.isDark ? 'Адская тема дьявола' : 'Пиксельная тема кроликов'}
        </h3>
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button 
              onClick={() => handleThemeChange('light')}
              className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-300 hover:scale-105 text-sm sm:text-base font-medium ${
                theme === 'light' 
                  ? 'border-purple-500 bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30'
                  : 'border-purple-300/50 bg-white/50 text-purple-700 hover:bg-purple-50'
              }`}
            >
              🐰☀️ Кролик (светлая)
            </button>
            <button 
              onClick={() => handleThemeChange('dark')}
              className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-300 hover:scale-105 text-sm sm:text-base font-medium ${
                theme === 'dark' 
                  ? 'border-red-600 bg-gradient-to-r from-red-600 to-black text-white shadow-lg shadow-red-900/30'
                  : 'border-red-400/50 bg-red-50/50 text-red-700 hover:bg-red-100'
              }`}
            >
              👹🌙 Дьявол (тёмная)
            </button>
            <button 
              onClick={() => handleThemeChange('system')}
              className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-300 hover:scale-105 text-sm sm:text-base font-medium ${
                theme === 'system' 
                  ? (rabbit.isDark 
                    ? 'border-red-600 bg-gradient-to-r from-red-600 to-black text-white shadow-lg shadow-red-900/30'
                    : 'border-purple-500 bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30')
                  : 'border-gray-300/50 bg-gray-50/50 text-gray-700 hover:bg-gray-100'
              }`}
            >
              🖥️ Система
            </button>
          </div>
        </div>
      </div>

      <div className={`p-4 sm:p-6 rounded-xl border-2 shadow-lg hover:shadow-xl transition-all duration-300 ${rabbit.isDark
        ? 'bg-gradient-to-br from-red-900/30 to-black/40 border-red-700/40 shadow-red-900/40'
        : 'bg-gradient-to-br from-amber-50/50 to-orange-50/30 border-amber-200/30 shadow-amber-500/20'
      }`}>
        <h3 className={`text-base sm:text-lg font-semibold mb-6 flex items-center gap-3 ${rabbit.isDark ? 'text-red-300' : 'text-amber-700'}`}>
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${rabbit.isDark ? 'bg-gradient-to-r from-red-600 to-black' : 'bg-gradient-to-r from-amber-500 to-orange-500'}`}>
            {rabbit.isDark ? '🔥' : '🗄️'}
          </div>
          {rabbit.isDark ? 'Управление адскими данными' : 'Управление данными'}
        </h3>
        <div className="space-y-3">
          <button 
            onClick={clearAppCache}
            className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-300 hover:scale-105 font-medium ${
              rabbit.isDark
                ? 'border-red-600/50 bg-gradient-to-r from-red-600/20 to-black/30 text-red-300 hover:from-red-600/40 hover:to-red-800/40 shadow-lg shadow-red-900/30'
                : 'border-orange-300/50 bg-gradient-to-r from-orange-100/50 to-yellow-100/50 text-orange-700 hover:from-orange-200/50 hover:to-yellow-200/50 shadow-lg shadow-orange-500/20'
            }`}
          >
            {rabbit.isDark ? '🔥 Очистить адский кэш' : '🧹 Очистить кэш приложения'}
          </button>
          <p className={`text-xs ${rabbit.isDark ? 'text-red-400/70' : 'text-amber-600/70'}`}>
            {rabbit.isDark 
              ? 'Очистка ада сожжёт все грехи и потребует перерождения'
              : 'Очистка кэша удалит временные файлы и потребует перезагрузки'
            }
          </p>
        </div>
      </div>

      <div className={`p-4 sm:p-6 rounded-xl border-2 shadow-lg hover:shadow-xl transition-all duration-300 ${rabbit.isDark
        ? 'bg-gradient-to-br from-red-900/30 to-black/40 border-red-700/40 shadow-red-900/40'
        : 'bg-gradient-to-br from-blue-50/50 to-cyan-50/30 border-blue-200/30 shadow-blue-500/20'
      }`}>
        <h3 className={`text-base sm:text-lg font-semibold mb-6 flex items-center gap-3 ${rabbit.isDark ? 'text-red-300' : 'text-blue-700'}`}>
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${rabbit.isDark ? 'bg-gradient-to-r from-red-600 to-black' : 'bg-gradient-to-r from-blue-500 to-cyan-500'}`}>
            {rabbit.isDark ? '👹' : 'ℹ️'}
          </div>
          {rabbit.isDark ? 'Информация о дьявольском приложении' : 'Информация о приложении'}
        </h3>
        <div className="space-y-3 text-sm">
          {[
            { icon: rabbit.isDark ? '👹' : '📱', label: 'Название', value: 'RAPP Messenger' },
            { icon: rabbit.isDark ? '🔥' : '🔖', label: 'Версия', value: '1.0.0-alpha' },
            { icon: rabbit.isDark ? '⚡' : '⚡', label: 'Тип', value: 'Progressive Web App' },
            { icon: rabbit.isDark ? '👹' : '🐰', label: 'Тема', value: rabbit.isDark ? 'Адские дьяволы' : 'Пиксельные кролики' },
            { icon: rabbit.isDark ? '🔥' : '🏠', label: 'Создано в', value: 'ДНР, Донецк' }
          ].map((item, index) => (
            <div key={index} className={`flex justify-between items-center p-3 rounded-lg border transition-colors duration-200 ${rabbit.isDark
              ? 'bg-red-900/20 border-red-700/30 hover:bg-red-900/30'
              : 'bg-blue-50/30 border-blue-200/30 hover:bg-blue-50/50'
            }`}>
              <span className={`flex items-center gap-2 ${rabbit.isDark ? 'text-red-300/70' : 'text-blue-600/70'}`}>
                <span className="text-lg">{item.icon}</span>
                {item.label}:
              </span>
              <span className={`font-medium text-right max-w-[50%] truncate ${rabbit.isDark ? 'text-red-300' : 'text-blue-700'}`}>
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  var handleThemeChange = (newTheme: string) => {
    setGlobalTheme(newTheme);
    toast.success(
      newTheme === 'dark' 
        ? 'Дьявол поглотил свет! 👹🔥' 
        : newTheme === 'light'
        ? 'Кролик прогнал тьму! 🐰☀️'
        : 'Система выбирает за тебя! 🖥️',
      { position: 'bottom-right' }
    );
  };

  var clearAppCache = () => {
    toast.loading(
      rabbit.isDark ? 'Дьявол очищает адскую память... 👹' : 'Кролик убирается в норке... 🐰🧹',
      { position: 'bottom-right' }
    );
    localStorage.clear();
    sessionStorage.clear();
    'caches' in window ? 
      caches.keys().then(names => {
        names.forEach(name => caches.delete(name));
        setTimeout(() => window.location.reload(), 1000);
      }) : setTimeout(() => window.location.reload(), 1000);
  };

  var ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component || PWASettings;

  return (
    <div className={`min-h-screen ${rabbit.isDark 
      ? 'bg-gradient-to-br from-gray-900 via-red-900/10 to-black' 
      : 'bg-gradient-to-br from-white via-purple-50/30 to-pink-50/30'
    } overflow-x-hidden`}>
      
      
      <SettingsHeader activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="container mx-auto px-3 sm:px-6 py-4 sm:py-8 max-w-full">
        <div className="max-w-5xl mx-auto w-full">
          <div className="grid lg:grid-cols-4 gap-4 sm:gap-8 w-full">
            {/* Sidebar Navigation */}
            <div className="lg:col-span-1">
              {/* Mobile Horizontal Nav */}
              <div className="lg:hidden mb-4 -mx-3 sm:mx-0">
                <nav className="flex gap-2 overflow-x-auto pb-2 px-3 sm:px-0 scrollbar-hide">
                  {tabs.map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex-shrink-0 text-center px-3 py-3 rounded-lg border-2 transition-all duration-300 flex flex-col items-center gap-1 min-w-[80px] touch-manipulation ${
                        activeTab === tab.id
                          ? (rabbit.isDark 
                            ? 'border-red-600/50 bg-gradient-to-r from-red-600/20 to-black/30 text-red-300 shadow-lg shadow-red-900/30 scale-105'
                            : 'border-purple-500/50 bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-700 shadow-lg shadow-purple-500/30 scale-105')
                          : (rabbit.isDark
                            ? 'border-red-700/30 bg-black/20 backdrop-blur-xl hover:scale-102 text-red-400/70'
                            : 'border-purple-200/50 bg-white/80 backdrop-blur-xl hover:scale-102 text-purple-600/70')
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        activeTab === tab.id 
                          ? (rabbit.isDark ? 'bg-gradient-to-r from-red-600 to-black text-white' : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white')
                          : (rabbit.isDark ? 'bg-red-900/30 text-red-400' : 'bg-purple-100 text-purple-600')
                      }`}>
                        <span className="text-sm">{tab.emoji}</span>
                      </div>
                      <div className="text-xs font-medium truncate max-w-[70px]">{tab.name}</div>
                    </button>
                  ))}
                </nav>
              </div>

              {/* Desktop Sidebar */}
              <div className="hidden lg:block sticky top-8">
                <nav className="space-y-2">
                  {tabs.map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full text-left px-4 py-4 rounded-xl border-2 transition-all duration-300 flex items-center gap-3 shadow-lg ${
                        activeTab === tab.id
                          ? (rabbit.isDark
                            ? 'border-red-600/50 bg-gradient-to-r from-red-600/20 to-black/30 text-red-300 shadow-red-900/30 scale-105'
                            : 'border-purple-500/50 bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-700 shadow-purple-500/30 scale-105')
                          : (rabbit.isDark
                            ? 'border-red-700/30 bg-black/20 backdrop-blur-xl hover:border-red-600/50 hover:bg-red-900/20 hover:scale-102 text-red-400/70'
                            : 'border-purple-200/50 bg-white/80 backdrop-blur-xl hover:border-purple-300/50 hover:bg-purple-50/50 hover:scale-102 text-purple-600/70')
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        activeTab === tab.id 
                          ? (rabbit.isDark ? 'bg-gradient-to-r from-red-600 to-black text-white' : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white')
                          : (rabbit.isDark ? 'bg-red-900/30 text-red-400' : 'bg-purple-100 text-purple-600')
                      }`}>
                        <span className="text-lg">{tab.emoji}</span>
                      </div>
                      <div>
                        <div className="font-semibold text-sm">{tab.name}</div>
                        <div className="text-xs opacity-75">
                          {tab.id === 'pwa' ? 'Приложение' : 
                           tab.id === 'profile' ? 'Аккаунт' : 'Внешний вид'}
                        </div>
                      </div>
                      {activeTab === tab.id ? (
                        <div className={`w-2 h-2 rounded-full animate-pulse ml-auto ${rabbit.isDark ? 'bg-red-500' : 'bg-purple-500'}`}></div>
                      ) : null}
                    </button>
                  ))}
                </nav>

                {/* Quick Stats - Desktop Only */}
                <div className={`mt-8 p-4 backdrop-blur-xl rounded-xl border-2 shadow-lg ${rabbit.isDark
                  ? 'bg-black/20 border-red-700/30 shadow-red-900/30'
                  : 'bg-white/80 border-purple-200/50 shadow-purple-500/20'
                }`}>
                  <h4 className={`text-sm font-semibold mb-3 flex items-center gap-2 ${
                    rabbit.isDark ? 'text-red-400' : 'text-purple-600'
                  }`}>
                    <span>{rabbit.isDark ? '👹' : '📊'}</span> 
                    {rabbit.isDark ? 'Адская статистика' : 'Статистика'}
                  </h4>
                  <div className="space-y-2">
                    <div className={`flex justify-between text-xs ${rabbit.isDark ? 'text-red-300/70' : 'text-purple-600/70'}`}>
                      <span>{rabbit.isDark ? 'Адский кэш:' : 'Размер кэша:'}</span>
                      <span className={`font-medium ${rabbit.isDark ? 'text-red-300' : 'text-purple-700'}`}>12.3 MB</span>
                    </div>
                    <div className={`flex justify-between text-xs ${rabbit.isDark ? 'text-red-300/70' : 'text-purple-600/70'}`}>
                      <span>{rabbit.isDark ? 'Душ поглощено:' : 'Сообщений:'}</span>
                      <span className={`font-medium ${rabbit.isDark ? 'text-red-300' : 'text-purple-700'}`}>1,247</span>
                    </div>
                    <div className={`flex justify-between text-xs ${rabbit.isDark ? 'text-red-300/70' : 'text-purple-600/70'}`}>
                      <span>Статус:</span>
                      <span className={`font-medium ${rabbit.isDark ? 'text-red-400' : 'text-green-600'}`}>
                        {rabbit.isDark ? '🔥 В аду' : '🟢 Онлайн'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3 min-w-0">
              <div className={`backdrop-blur-xl rounded-xl sm:rounded-2xl border-2 shadow-lg sm:shadow-2xl overflow-hidden ${rabbit.isDark
                ? 'bg-black/20 border-red-700/30 shadow-red-900/30'
                : 'bg-white/90 border-purple-200/50 shadow-purple-500/20'
              }`}>
                <div className="p-4 sm:p-8 max-w-full">
                  <ActiveComponent />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <SettingsFooter />
    </div>
  );
}