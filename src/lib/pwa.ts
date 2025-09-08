var isClient = typeof window !== 'undefined';

export var isPWA = (): boolean => {
  return isClient 
    ? window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true
    : false;
};

export var canInstallPWA = (): boolean => {
  return isClient ? 'serviceWorker' in navigator && 'BeforeInstallPromptEvent' in window : false;
};

export var installPWA = (): Promise<boolean> => {
  return !isClient 
    ? Promise.resolve(false)
    : new Promise((resolve) => {
        var deferredPrompt: any = null;
        
        var handleBeforeInstallPrompt = (e: Event) => {
          e.preventDefault();
          deferredPrompt = e;
        };
        
        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        
        deferredPrompt
          ? deferredPrompt.prompt()
              .then(() => deferredPrompt.userChoice)
              .then((result: { outcome: string }) => {
                resolve(result.outcome === 'accepted');
                deferredPrompt = null;
                window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
              })
          : resolve(false);
      });
};

export var registerSW = (): Promise<ServiceWorkerRegistration | null> => {
  return !isClient || !('serviceWorker' in navigator)
    ? Promise.resolve(null)
    : navigator.serviceWorker.register('/sw.js')
        .then(registration => {
          console.log('SW registered:', registration);
          return registration;
        })
        .catch(error => {
          console.error('SW registration failed:', error);
          return null;
        });
};

export var requestNotificationPermission = (): Promise<NotificationPermission> => {
  return !isClient || !('Notification' in window)
    ? Promise.resolve('denied')
    : Notification.permission === 'default'
      ? Notification.requestPermission()
      : Promise.resolve(Notification.permission);
};

export var showNotification = (title: string, options?: NotificationOptions): Promise<void> => {
  return !isClient || !('serviceWorker' in navigator)
    ? Promise.resolve()
    : navigator.serviceWorker.ready
        .then(registration => {
          return registration.showNotification(title, {
            icon: '/icons/icon-192x192.png',
            badge: '/icons/icon-72x72.png',
            ...options,
          });
        })
        .catch(() => {});
};

export var syncOfflineData = (): Promise<void> => {
  return !isClient || !('serviceWorker' in navigator)
    ? Promise.resolve()
    : navigator.serviceWorker.ready
        .then(registration => {
          return 'sync' in registration
            ? (registration as any).sync.register('background-sync')
            : Promise.resolve();
        })
        .catch(() => {});
};