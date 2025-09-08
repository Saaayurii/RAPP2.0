'use client'

import { useState } from 'react'
import { Heart, Shield, Globe, Code2, Users, MessageCircle, Star, Github, Mail, MapPin, Coffee, Zap, Lock, Wifi } from 'lucide-react'

export var Footer = () => {
  var {0: hoveredSection, 1: setHoveredSection} = useState('')
  var {0: showFlag, 1: setShowFlag} = useState(false)

  var dnrColors = {
    black: '#000000',
    blue: '#0057B7',
    red: '#FFD700'
  }

  return (
    <footer className="relative bg-gradient-to-br from-gray-50 via-purple-50/30 to-pink-50/20 dark:from-gray-900 dark:via-purple-900/20 dark:to-pink-900/10 border-t-2 border-purple-200/50 dark:border-purple-700/50 overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-purple-400/20 rounded-full animate-pulse"
            style={{
              left: `${5 + i * 8}%`,
              top: `${10 + (i % 3) * 30}%`,
              animationDelay: `${i * 0.4}s`,
              animationDuration: `${2 + i * 0.3}s`
            }}
          />
        ))}
      </div>

      <div className="relative max-w-7xl mx-auto px-6 py-16">
        {/* Main footer content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 mb-12">
          
          {/* Brand section */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-4 mb-6">
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-600 via-pink-500 to-purple-600 rounded-2xl flex items-center justify-center text-2xl shadow-lg hover:shadow-purple-500/30 transition-all duration-300 hover:scale-110 cursor-pointer group">
                  <span className="group-hover:scale-110 transition-transform duration-300">🐰</span>
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full animate-ping"></div>
              </div>
              <div>
                <h3 className="text-2xl font-black text-transparent bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 bg-clip-text">
                  RAPP
                </h3>
                <p className="text-sm text-muted-foreground font-medium">
                  Rabbit Messenger
                </p>
              </div>
            </div>
            
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              Современный мессенджер для жителей Донецкой Народной Республики. Безопасное общение, 
              офлайн-режим и поддержка местной инфраструктуры.
            </p>

            {/* DNR Flag */}
            <div 
              className="inline-flex items-center gap-3 p-3 bg-gradient-to-r from-white/80 to-gray-50/80 dark:from-gray-800/80 dark:to-gray-700/80 rounded-xl border-2 border-gray-200/50 dark:border-gray-600/50 hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer group"
              onMouseEnter={() => setShowFlag(true)}
              onMouseLeave={() => setShowFlag(false)}
            >
              <div className="relative">
                <div className="w-12 h-8 rounded border border-gray-300 dark:border-gray-600 overflow-hidden shadow-sm">
                  <div className="h-1/3 bg-black"></div>
                  <div className="h-1/3 bg-blue-600"></div>
                  <div className="h-1/3 bg-red-600"></div>
                </div>
                {showFlag && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full animate-pulse"></div>
                )}
              </div>
              <div className="text-sm">
                <div className="font-semibold text-foreground group-hover:text-purple-600 transition-colors duration-300">
                  ДНР
                </div>
                <div className="text-xs text-muted-foreground">
                  Сделано в Донецке
                </div>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-1">
            <h4 className="font-bold text-foreground mb-6 flex items-center gap-2">
              <Zap className="w-4 h-4 text-purple-600" />
              Быстрые ссылки
            </h4>
            <nav className="space-y-3">
              {[
                { name: 'Главная', href: '/', icon: '🏠' },
                { name: 'Чаты', href: '/chat', icon: '💬' },
                { name: 'Звонки', href: '/calls', icon: '📹' },
                { name: 'Настройки', href: '/settings', icon: '⚙️' },
                { name: 'Помощь', href: '/help', icon: '❓' },
                { name: 'О проекте', href: '/about', icon: '📖' }
              ].map((link, index) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="flex items-center gap-3 text-muted-foreground hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-300 hover:translate-x-2 group"
                  onMouseEnter={() => setHoveredSection(link.name)}
                  onMouseLeave={() => setHoveredSection('')}
                >
                  <span className="text-sm group-hover:scale-110 transition-transform duration-300">
                    {link.icon}
                  </span>
                  <span className="text-sm font-medium">{link.name}</span>
                  {hoveredSection === link.name && (
                    <div className="w-1 h-1 bg-purple-600 rounded-full animate-ping"></div>
                  )}
                </a>
              ))}
            </nav>
          </div>

          {/* Features */}
          <div className="lg:col-span-1">
            <h4 className="font-bold text-foreground mb-6 flex items-center gap-2">
              <Shield className="w-4 h-4 text-green-600" />
              Возможности
            </h4>
            <div className="space-y-4">
              {[
                { 
                  name: 'End-to-End шифрование', 
                  icon: <Lock className="w-4 h-4 text-green-600" />,
                  desc: 'Ваши сообщения защищены'
                },
                { 
                  name: 'Офлайн режим', 
                  icon: <Wifi className="w-4 h-4 text-blue-600" />,
                  desc: 'Работает без интернета'
                },
                { 
                  name: 'P2P звонки', 
                  icon: <Users className="w-4 h-4 text-purple-600" />,
                  desc: 'Прямое соединение'
                },
                { 
                  name: 'Локальное хранение', 
                  icon: <Globe className="w-4 h-4 text-orange-600" />,
                  desc: 'Данные остаются у вас'
                }
              ].map((feature, index) => (
                <div 
                  key={feature.name}
                  className="group p-3 rounded-xl hover:bg-gradient-to-r hover:from-purple-50/50 hover:to-pink-50/50 dark:hover:from-purple-900/20 dark:hover:to-pink-900/20 transition-all duration-300 hover:scale-105 cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                      {feature.icon}
                    </div>
                    <div>
                      <h5 className="text-sm font-semibold text-foreground group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors duration-300">
                        {feature.name}
                      </h5>
                      <p className="text-xs text-muted-foreground mt-1">
                        {feature.desc}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contact & Community */}
          <div className="lg:col-span-1">
            <h4 className="font-bold text-foreground mb-6 flex items-center gap-2">
              <Heart className="w-4 h-4 text-red-500 animate-pulse" />
              Сообщество
            </h4>
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 rounded-xl border border-purple-200/50 dark:border-purple-700/50">
                <div className="flex items-center gap-3 mb-3">
                  <MapPin className="w-4 h-4 text-purple-600" />
                  <span className="text-sm font-semibold text-foreground">Донецк, ДНР</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Создано с любовью для жителей Донбасса. Поддерживаем местную IT-индустрию 
                  и развиваем технологии на родной земле.
                </p>
              </div>

              <div className="flex gap-3">
                <a 
                  href="mailto:support@rapp.donetsk"
                  className="flex-1 flex items-center justify-center gap-2 p-3 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/30 dark:to-cyan-900/30 rounded-xl border border-blue-200/50 dark:border-blue-700/50 hover:shadow-lg hover:scale-105 transition-all duration-300 group"
                >
                  <Mail className="w-4 h-4 text-blue-600 group-hover:animate-bounce" />
                  <span className="text-xs font-medium text-blue-700 dark:text-blue-300">Email</span>
                </a>
                <a 
                  href="https://github.com/rapp-messenger"
                  className="flex-1 flex items-center justify-center gap-2 p-3 bg-gradient-to-r from-gray-50 to-slate-50 dark:from-gray-800/50 dark:to-slate-800/50 rounded-xl border border-gray-200/50 dark:border-gray-600/50 hover:shadow-lg hover:scale-105 transition-all duration-300 group"
                >
                  <Github className="w-4 h-4 text-gray-600 dark:text-gray-400 group-hover:animate-spin" />
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">GitHub</span>
                </a>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 mt-6">
                {[
                  { label: 'Пользователи', value: '50K+', icon: '👥', color: 'text-purple-600' },
                  { label: 'Сообщений', value: '1M+', icon: '💬', color: 'text-green-600' },
                  { label: 'Звонков', value: '100K+', icon: '📹', color: 'text-blue-600' },
                  { label: 'Uptime', value: '99.9%', icon: '⚡', color: 'text-orange-600' }
                ].map((stat, index) => (
                  <div 
                    key={stat.label}
                    className="text-center p-3 rounded-lg hover:bg-white/50 dark:hover:bg-gray-800/50 transition-all duration-300 hover:scale-105 cursor-pointer group"
                  >
                    <div className="text-lg group-hover:scale-110 transition-transform duration-300">
                      {stat.icon}
                    </div>
                    <div className={`text-sm font-bold ${stat.color} group-hover:animate-pulse`}>
                      {stat.value}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom section */}
        <div className="pt-8 border-t border-purple-200/30 dark:border-purple-700/30">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Copyright */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Coffee className="w-4 h-4 animate-pulse" />
                <span>© 2025 RAPP Messenger</span>
              </div>
              <div className="hidden md:block w-1 h-1 bg-muted-foreground rounded-full"></div>
              <div className="text-sm text-muted-foreground">
                Сделано в ДНР с 
                <Heart className="inline w-3 h-3 text-red-500 animate-pulse mx-1" />
                для Донбасса
              </div>
            </div>

            {/* Tech stack */}
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground">Технологии:</span>
              <div className="flex gap-2">
                {[
                  { name: 'Next.js', color: 'bg-black text-white' },
                  { name: 'WebRTC', color: 'bg-blue-600 text-white' },
                  { name: 'PWA', color: 'bg-purple-600 text-white' },
                  { name: 'E2E', color: 'bg-green-600 text-white' }
                ].map((tech) => (
                  <span 
                    key={tech.name}
                    className={`px-2 py-1 rounded text-xs font-medium ${tech.color} hover:scale-110 transition-transform duration-300`}
                  >
                    {tech.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Decorative bottom line */}
          <div className="mt-8 h-1 bg-gradient-to-r from-transparent via-purple-500/50 to-transparent rounded-full"></div>
        </div>
      </div>

      {/* Floating rabbit */}
      <div className="absolute bottom-4 right-4 opacity-10 text-6xl animate-bounce pointer-events-none">
        🐰
      </div>
    </footer>
  )
}