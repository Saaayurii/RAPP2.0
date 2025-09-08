'use client';

import { useState, useEffect } from 'react';
import { isPWA, canInstallPWA, installPWA, requestNotificationPermission, showNotification } from '../../lib/pwa';
import { Button } from '../ui/button';

export var PWASettings = () => {
  var {0: mounted, 1: setMounted} = useState(false);
  var {0: isAppPWA, 1: setIsAppPWA} = useState(false);
  var {0: canInstall, 1: setCanInstall} = useState(false);
  var {0: notificationPermission, 1: setNotificationPermission} = useState<NotificationPermission>('default');
  var {0: isInstalling, 1: setIsInstalling} = useState(false);
  var {0: storageInfo, 1: setStorageInfo} = useState({ used: 0, quota: 0 });
  var {0: isOnline, 1: setIsOnline} = useState(true); // Default true for SSR
  var {0: syncStatus, 1: setSyncStatus} = useState('idle');

  useEffect(() => {
    setMounted(true);
    setIsAppPWA(isPWA());
    setCanInstall(canInstallPWA());
    setNotificationPermission(Notification.permission);
    
    // Set actual online status on client
    setIsOnline(navigator.onLine);
    
    // Get storage info
    'storage' in navigator && 'estimate' in navigator.storage ?
      navigator.storage.estimate().then(estimate => {
        setStorageInfo({
          used: Math.round((estimate.usage || 0) / 1024 / 1024),
          quota: Math.round((estimate.quota || 0) / 1024 / 1024)
        });
      }) : null;

    // Listen for online/offline events
    var handleOnline = () => setIsOnline(true);
    var handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  var handleInstallPWA = () => {
    setIsInstalling(true);
    installPWA()
      .then(installed => {
        installed ? (
          setCanInstall(false),
          setIsAppPWA(true)
        ) : null;
      })
      .finally(() => setIsInstalling(false));
  };

  var handleNotificationPermission = () => {
    requestNotificationPermission()
      .then(permission => {
        setNotificationPermission(permission);
        permission === 'granted' ? 
          showNotification('🐰 RAPP уведомления включены!', {
            body: 'Теперь вы будете получать уведомления от кроликов',
            icon: '/icons/icon-192x192.png'
          }) : null;
      });
  };

  var testNotification = () => {
    showNotification('🐰 Тестовое уведомление', {
      body: 'Кролик говорит: "Привет! Уведомления работают!"',
      icon: '/icons/icon-192x192.png'
    });
  };

  var getInstallStatus = () => ({
    text: isAppPWA ? '✅ Установлено' : canInstall ? '📲 Доступно' : '❌ Недоступно',
    style: isAppPWA ? 
      'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
      canInstall ? 
      'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
      'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
  });

  var getPermissionStatus = () => ({
    'granted': { text: '✅ Разрешены', style: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' },
    'denied': { text: '❌ Запрещены', style: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' },
    'default': { text: '⏳ Не заданы', style: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' }
  }[notificationPermission]);

  var installStatusInfo = getInstallStatus();
  var permissionStatusInfo = getPermissionStatus();

  var syncData = () => {
    setSyncStatus('syncing');
    setTimeout(() => {
      setSyncStatus('completed');
      setTimeout(() => setSyncStatus('idle'), 2000);
    }, 1500);
  };

  var clearPWACache = () => {
    'caches' in window ? 
      caches.keys().then(names => {
        Promise.all(names.map(name => caches.delete(name))).then(() => {
          window.location.reload();
        });
      }) : null;
  };

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <div className={`p-4 rounded-xl border-2 ${isOnline ? 'border-green-200 bg-green-50 dark:bg-green-900/20' : 'border-red-200 bg-red-50 dark:bg-red-900/20'}`}>
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
          <div>
            <div className="font-medium text-sm">
              {isOnline ? '🟢 Соединение активно' : '🔴 Офлайн режим'}
            </div>
            <div className="text-xs text-muted-foreground">
              {isOnline ? 'Все функции доступны' : 'Работаем из локального кэша'}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-card via-card to-blue-50/10 dark:to-blue-950/10 p-4 sm:p-6 rounded-xl border-2 border-card-foreground/10 shadow-lg hover:shadow-xl transition-all duration-300">
        <h3 className="text-base sm:text-lg font-semibold mb-6 text-card-foreground flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center text-white">📱</div>
          Статус PWA приложения
        </h3>
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 p-4 bg-muted/30 rounded-xl border border-muted-foreground/20 hover:bg-muted/50 transition-colors duration-200">
            <span className="text-sm font-medium flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
              Статус установки:
            </span>
            <span className={`px-4 py-2 rounded-full text-xs font-semibold shadow-md ${installStatusInfo.style} transition-all duration-200 hover:scale-105`}>
              {installStatusInfo.text}
            </span>
          </div>
          
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 p-4 bg-muted/30 rounded-xl border border-muted-foreground/20 hover:bg-muted/50 transition-colors duration-200">
            <span className="text-sm font-medium flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              Режим отображения:
            </span>
            <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 shadow-sm transition-all duration-200 ${isAppPWA ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'}`}>
              {isAppPWA ? '📱 Standalone App' : '🌐 Browser Tab'}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 p-4 bg-muted/30 rounded-xl border border-muted-foreground/20 hover:bg-muted/50 transition-colors duration-200">
            <span className="text-sm font-medium flex items-center gap-2">
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
              Service Worker:
            </span>
            <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 shadow-sm transition-all duration-200 ${
              !mounted ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
              ('serviceWorker' in navigator ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
              'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300')
            }`}>
              {mounted ? ('serviceWorker' in navigator ? '✅ Активен' : '❌ Недоступен') : '⏳ Проверяем...'}
            </span>
          </div>

          {canInstall && !isAppPWA ? (
            <Button 
              onClick={handleInstallPWA} 
              disabled={isInstalling}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              {isInstalling ? '⏳ Установка...' : '📲 Установить RAPP как приложение'}
            </Button>
          ) : null}
        </div>
      </div>

      <div className="bg-card p-4 sm:p-6 rounded-lg border shadow-lg">
        <h3 className="text-base sm:text-lg font-semibold mb-4 text-card-foreground flex items-center gap-2">
          🔔 Управление уведомлениями
        </h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm">Статус разрешений:</span>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${permissionStatusInfo?.style}`}>
              {permissionStatusInfo?.text}
            </span>
          </div>

          <div className="space-y-2">
            {notificationPermission !== 'granted' ? (
              <Button 
                onClick={handleNotificationPermission} 
                variant="outline"
                className="w-full"
              >
                🔔 Включить уведомления от кроликов
              </Button>
            ) : (
              <Button 
                onClick={testNotification} 
                variant="outline"
                className="w-full"
              >
                🧪 Тестовое уведомление
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Storage Information */}
      <div className="bg-card p-4 sm:p-6 rounded-lg border shadow-lg">
        <h3 className="text-base sm:text-lg font-semibold mb-4 text-card-foreground flex items-center gap-2">
          💾 Управление хранилищем
        </h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm">Использовано:</span>
            <span className="text-xs text-muted-foreground">
              {storageInfo.used} MB / {storageInfo.quota} MB
            </span>
          </div>
          
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-300"
              style={{ 
                width: storageInfo.quota > 0 ? `${Math.min((storageInfo.used / storageInfo.quota) * 100, 100)}%` : '0%' 
              }}
            ></div>
          </div>

          <div className="block gap-2 sm:flex">
            <Button 
              onClick={clearPWACache}
              variant="outline"
              className="flex-1"
            >
              🗑️ Очистить кэш
            </Button>
            <Button 
              onClick={syncData}
              disabled={syncStatus === 'syncing'}
              variant="outline"
              className="mt-4 flex-1 sm:mt-0"
            >
              {syncStatus === 'syncing' ? '⏳ Синхронизация...' : 
               syncStatus === 'completed' ? '✅ Синхронизировано' : '🔄 Синхронизировать'}
            </Button>
          </div>
        </div>
      </div>

      {/* Advanced Settings */}
      <div className="bg-card p-4 sm:p-6 rounded-lg border shadow-lg">
        <h3 className="text-base sm:text-lg font-semibold mb-4 text-card-foreground flex items-center gap-2">
          ⚡ Дополнительные настройки
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
            <div>
              <div className="text-sm font-medium">Автообновление</div>
              <div className="text-xs text-muted-foreground">Проверять обновления автоматически</div>
            </div>
            <div className="w-12 h-6 bg-green-500 rounded-full flex items-center px-1">
              <div className="w-4 h-4 bg-white rounded-full transition-transform duration-300 transform translate-x-6"></div>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
            <div>
              <div className="text-sm font-medium">Фоновая синхронизация</div>
              <div className="text-xs text-muted-foreground">Синхронизировать данные в фоне</div>
            </div>
            <div className="w-12 h-6 bg-green-500 rounded-full flex items-center px-1">
              <div className="w-4 h-4 bg-white rounded-full transition-transform duration-300 transform translate-x-6"></div>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
            <div>
              <div className="text-sm font-medium">Сжатие изображений</div>
              <div className="text-xs text-muted-foreground">Экономия трафика и места</div>
            </div>
            <div className="w-12 h-6 bg-gray-300 rounded-full flex items-center px-1">
              <div className="w-4 h-4 bg-white rounded-full transition-transform duration-300"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};