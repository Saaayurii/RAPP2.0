'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Home, MessageCircle, Settings, Bell, Wifi, Shield, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

interface SettingsHeaderProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

export var SettingsHeader = ({ activeTab = 'pwa', onTabChange }: SettingsHeaderProps) => {
  var {0: isOnline, 1: setIsOnline} = useState(true); // Default to true for SSR
  var router = useRouter();

  useEffect(() => {
    // Set actual online status on client
    setIsOnline(navigator.onLine);
    
    var handleOnline = () => setIsOnline(true);
    var handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  var handleBackToChats = () => {
    toast.success('Возвращаемся к чатам! 🐰', { duration: 1500 });
    router.push('/chat');
  };

  var handleGoHome = () => {
    router.push('/');
  };

  var getStatusIndicators = () => ({
    pwa: isPWAInstalled() ? '✅' : '⚠️',
    notifications: getNotificationStatus(),
    connection: isOnline ? '🟢' : '🔴'
  });

  var isPWAInstalled = () => {
    return typeof window !== 'undefined' ? 
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true : false;
  };

  var getNotificationStatus = () => {
    return typeof window !== 'undefined' ?
      Notification.permission === 'granted' ? '🔔' : '🔕' : '🔕';
  };

  var indicators = getStatusIndicators();

  return (
    <header className="bg-gradient-to-r from-purple-600 via-pink-500 to-purple-600 text-white shadow-2xl relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-32 h-32 bg-white/10 rounded-full animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-24 h-24 bg-purple-300/20 rounded-full animate-bounce"></div>
      </div>
      
      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-3 sm:py-4 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={handleBackToChats}
              className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 bg-white/20 hover:bg-white/30 rounded-lg sm:rounded-xl transition-all duration-300 hover:scale-105 border border-white/30"
            >
              <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="font-medium text-sm sm:text-base hidden xs:inline">Чаты</span>
            </button>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="relative">
                <div className="w-8 h-8 sm:w-12 sm:h-12 bg-white/20 rounded-xl sm:rounded-2xl flex items-center justify-center text-lg sm:text-2xl border border-white/30 sm:border-2 backdrop-blur-sm hover:bg-white/30 transition-all duration-300 hover:scale-110 hover:rotate-12">
                  🐰
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full animate-bounce"></div>
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-lg sm:text-2xl font-black truncate">Настройки RAPP</h1>
                <div className="hidden sm:flex items-center gap-3 lg:gap-4 text-xs sm:text-sm opacity-90">
                  <div className="flex items-center gap-1">
                    <span>{indicators.pwa}</span>
                    <span className="hidden lg:inline">PWA</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span>{indicators.notifications}</span>
                    <span className="hidden lg:inline">Уведомления</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span>{indicators.connection}</span>
                    <span className="hidden md:inline">{isOnline ? 'Онлайн' : 'Офлайн'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={handleGoHome}
              className="p-2 sm:p-3 hover:bg-white/20 rounded-lg sm:rounded-xl transition-all duration-300 hover:scale-110"
              title="На главную"
            >
              <Home className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            
            <div className="hidden sm:block w-1 h-8 bg-white/30 rounded-full"></div>
            
            <div className="hidden sm:block text-right">
              <div className="text-xs opacity-75">Версия</div>
              <div className="font-bold text-sm">1.0.0-alpha</div>
            </div>
          </div>
        </div>

        {/* Mobile status indicators */}
        <div className="sm:hidden mt-3 flex items-center justify-center gap-4 text-xs opacity-90">
          <div className="flex items-center gap-1">
            <span>{indicators.pwa}</span>
            <span>PWA</span>
          </div>
          <div className="flex items-center gap-1">
            <span>{indicators.notifications}</span>
            <span>Push</span>
          </div>
          <div className="flex items-center gap-1">
            <span>{indicators.connection}</span>
            <span>{isOnline ? 'On' : 'Off'}</span>
          </div>
        </div>

        <div className="mt-4 sm:mt-6 flex gap-1 sm:gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {[
            { id: 'pwa', name: 'PWA', icon: <Wifi className="w-3.5 h-3.5 sm:w-4 sm:h-4" />, desc: 'Приложение' },
            { id: 'profile', name: 'Профиль', icon: <Settings className="w-3.5 h-3.5 sm:w-4 sm:h-4" />, desc: 'Аккаунт' },
            { id: 'appearance', name: 'Вид', icon: <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />, desc: 'Тема' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => onTabChange ? onTabChange(tab.id) : null}
              className={`flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl transition-all duration-300 whitespace-nowrap min-w-0 flex-shrink-0 ${
                activeTab === tab.id
                  ? 'bg-white/30 border border-white/50 sm:border-2 shadow-lg'
                  : 'bg-white/10 hover:bg-white/20 border border-transparent sm:border-2'
              }`}
            >
              {tab.icon}
              <div className="text-left min-w-0">
                <div className="font-semibold text-xs sm:text-sm truncate">{tab.name}</div>
                <div className="text-xs opacity-75 hidden sm:block truncate">{tab.desc}</div>
              </div>
              {activeTab === tab.id ? (
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full animate-pulse flex-shrink-0"></div>
              ) : null}
            </button>
          ))}
        </div>
      </div>

      <div className="h-0.5 sm:h-1 bg-gradient-to-r from-transparent via-white/50 to-transparent"></div>
    </header>
  );
};