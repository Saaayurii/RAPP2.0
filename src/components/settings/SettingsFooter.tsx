'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, Github, Mail, Coffee, Star, Zap, Shield, Globe, Code, Sparkles } from 'lucide-react';

export var SettingsFooter = () => {
  var {0: stats, 1: setStats} = useState({
    users: '50K+',
    messages: '1M+',
    uptime: '99.9%',
    version: '1.0.0-alpha'
  });
  var {0: showHeartAnimation, 1: setShowHeartAnimation} = useState(false);
  var router = useRouter();

  var features = [
    { icon: Shield, text: 'E2E шифрование', color: 'text-green-500' },
    { icon: Zap, text: 'Офлайн режим', color: 'text-blue-500' },
    { icon: Globe, text: 'P2P звонки', color: 'text-purple-500' },
    { icon: Code, text: 'Open Source', color: 'text-orange-500' }
  ];

  var quickActions = [
    { name: 'Главная', path: '/', icon: '🏠', color: 'from-blue-500 to-cyan-500' },
    { name: 'Чаты', path: '/chat', icon: '💬', color: 'from-green-500 to-emerald-500' },
    { name: 'Звонки', path: '/call/create', icon: '📞', color: 'from-purple-500 to-pink-500' },
    { name: 'Помощь', path: '/help', icon: '❓', color: 'from-orange-500 to-red-500' }
  ];

  useEffect(() => {
    // Initialize stats only on client side to avoid hydration mismatch
    var interval = setInterval(() => {
      setStats(prev => ({
        ...prev,
        users: `${Math.floor(Math.random() * 3) + 49}K+`,
        messages: `${Math.floor(Math.random() * 100) + 950}K+`
      }));
    }, 5000);
    
    // Set initial random values on client mount
    setTimeout(() => {
      setStats(prev => ({
        ...prev,
        users: `${Math.floor(Math.random() * 3) + 49}K+`,
        messages: `${Math.floor(Math.random() * 100) + 950}K+`
      }));
    }, 100);
    
    return () => clearInterval(interval);
  }, []);

  var handleHeartClick = () => {
    setShowHeartAnimation(true);
    setTimeout(() => setShowHeartAnimation(false), 1000);
  };

  return (
    <footer className="bg-gradient-to-br from-gray-50 via-purple-50/30 to-pink-50/20 dark:from-gray-900 dark:via-purple-900/20 dark:to-pink-900/10 border-t-2 border-purple-200/50 dark:border-purple-700/50">
      <div className="max-w-6xl mx-auto px-6 py-12">
        
        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {quickActions.map((action, index) => (
            <button
              key={action.name}
              onClick={() => router.push(action.path)}
              className={`p-4 rounded-2xl bg-gradient-to-r ${action.color} text-white hover:scale-105 transform transition-all duration-300 shadow-lg hover:shadow-xl group`}
            >
              <div className="text-2xl mb-2 group-hover:scale-110 transition-transform duration-300">
                {action.icon}
              </div>
              <div className="font-semibold text-sm">{action.name}</div>
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-12 mb-12">
          
          {/* Brand Section */}
          <div>
            <div className="flex items-center gap-4 mb-6">
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-600 via-pink-500 to-purple-600 rounded-2xl flex items-center justify-center text-2xl shadow-xl hover:shadow-purple-500/30 transition-all duration-300 hover:scale-110 cursor-pointer group">
                  <span className="group-hover:rotate-12 transition-transform duration-300">🐰</span>
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full animate-ping"></div>
                <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-green-400 rounded-full animate-bounce"></div>
              </div>
              <div>
                <h3 className="text-2xl font-black text-transparent bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 bg-clip-text">
                  RAPP Settings
                </h3>
                <p className="text-sm text-muted-foreground font-medium">
                  Rabbit Advanced Protocol Platform
                </p>
              </div>
            </div>
            
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              Настройки для самого безопасного мессенджера с кроликами. Созданного в ДНР 
              для быстрого и приватного общения в любых условиях.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Пользователи', value: stats.users, icon: '👥', color: 'text-purple-600' },
                { label: 'Сообщений', value: stats.messages, icon: '💬', color: 'text-green-600' },
                { label: 'Uptime', value: stats.uptime, icon: '⚡', color: 'text-orange-600' },
                { label: 'Версия', value: stats.version, icon: '🔖', color: 'text-blue-600' }
              ].map((stat, index) => (
                <div 
                  key={stat.label}
                  className="text-center p-4 rounded-xl hover:bg-white/50 dark:hover:bg-gray-800/50 transition-all duration-300 hover:scale-105 cursor-pointer group border border-purple-200/30 dark:border-purple-700/30"
                >
                  <div className="text-2xl group-hover:scale-110 transition-transform duration-300">
                    {stat.icon}
                  </div>
                  <div className={`text-lg font-bold ${stat.color} group-hover:animate-pulse`}>
                    {stat.value}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Features */}
          <div>
            <h4 className="font-bold text-foreground mb-6 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              Возможности RAPP
            </h4>
            <div className="space-y-4">
              {features.map((feature, index) => {
                var Icon = feature.icon;
                return (
                  <div 
                    key={feature.text}
                    className="group p-4 rounded-xl hover:bg-gradient-to-r hover:from-purple-50/50 hover:to-pink-50/50 dark:hover:from-purple-900/20 dark:hover:to-pink-900/20 transition-all duration-300 hover:scale-105 cursor-pointer border border-purple-200/20 dark:border-purple-700/20"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                        <Icon className={`w-6 h-6 ${feature.color}`} />
                      </div>
                      <div>
                        <h5 className="font-semibold text-foreground group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors duration-300">
                          {feature.text}
                        </h5>
                        <p className="text-xs text-muted-foreground mt-1">
                          {feature.text === 'E2E шифрование' ? 'Полная защита ваших данных' :
                           feature.text === 'Офлайн режим' ? 'Работает без интернета' :
                           feature.text === 'P2P звонки' ? 'Прямое соединение' : 'Открытый исходный код'}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Contact & Community */}
          <div>
            <h4 className="font-bold text-foreground mb-6 flex items-center gap-2">
              <Heart className={`w-5 h-5 text-red-500 ${showHeartAnimation ? 'animate-ping' : 'animate-pulse'}`} />
              Сообщество ДНР
            </h4>
            
            <div className="space-y-4">
              <div className="p-5 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 rounded-xl border border-purple-200/50 dark:border-purple-700/50 shadow-lg">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-black via-blue-600 to-red-600 flex items-center justify-center">
                    <span className="text-white text-xs font-bold">ДНР</span>
                  </div>
                  <span className="font-semibold text-foreground">Донецк, ДНР</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Разработано с любовью для жителей Донбасса. Поддерживаем развитие 
                  IT-технологий на родной земле 🐰
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <a 
                  href="mailto:support@rapp.donetsk"
                  className="flex items-center justify-center gap-2 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/30 dark:to-cyan-900/30 rounded-xl border border-blue-200/50 dark:border-blue-700/50 hover:shadow-lg hover:scale-105 transition-all duration-300 group"
                >
                  <Mail className="w-4 h-4 text-blue-600 group-hover:animate-bounce" />
                  <span className="text-xs font-medium text-blue-700 dark:text-blue-300">Поддержка</span>
                </a>
                <a 
                  href="https://github.com/rapp-messenger"
                  className="flex items-center justify-center gap-2 p-4 bg-gradient-to-r from-gray-50 to-slate-50 dark:from-gray-800/50 dark:to-slate-800/50 rounded-xl border border-gray-200/50 dark:border-gray-600/50 hover:shadow-lg hover:scale-105 transition-all duration-300 group"
                >
                  <Github className="w-4 h-4 text-gray-600 dark:text-gray-400 group-hover:animate-spin" />
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">GitHub</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="pt-8 border-t border-purple-200/30 dark:border-purple-700/30">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Coffee className="w-4 h-4 animate-pulse" />
                <span>© 2025 RAPP Messenger Settings</span>
              </div>
              <div className="hidden md:block w-1 h-1 bg-muted-foreground rounded-full"></div>
              <button
                onClick={handleHeartClick}
                className="text-sm text-muted-foreground hover:text-purple-600 transition-colors duration-300 flex items-center gap-1"
              >
                Сделано в ДНР с 
                <Heart className={`w-3 h-3 text-red-500 mx-1 ${showHeartAnimation ? 'animate-ping' : 'animate-pulse'}`} />
                для Донбасса
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground">Powered by:</span>
              <div className="flex gap-2">
                {[
                  { name: 'React', color: 'bg-blue-600' },
                  { name: 'Next.js', color: 'bg-black' },
                  { name: 'PWA', color: 'bg-purple-600' },
                  { name: 'WebRTC', color: 'bg-green-600' }
                ].map((tech) => (
                  <span 
                    key={tech.name}
                    className={`px-2 py-1 rounded text-xs font-medium ${tech.color} text-white hover:scale-110 transition-transform duration-300`}
                  >
                    {tech.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 h-1 bg-gradient-to-r from-transparent via-purple-500/50 to-transparent rounded-full"></div>
        </div>
      </div>

      {/* Floating elements */}
      <div className="absolute bottom-4 right-4 opacity-10 text-6xl animate-bounce pointer-events-none">
        🐰
      </div>
      <div className="absolute top-4 left-4 opacity-5 text-4xl animate-pulse pointer-events-none">
        ⚙️
      </div>
    </footer>
  );
};