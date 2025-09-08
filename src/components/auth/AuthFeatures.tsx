'use client'

import { Shield, Zap, MessageCircle } from 'lucide-react'

export var AuthFeatures = () => {
  var features = [
    {
      icon: <Shield className="w-5 h-5 text-green-600 dark:text-green-400 animate-pulse" />,
      label: 'E2E Шифрование',
      bgColor: 'bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20',
      borderColor: 'border-green-200/50 dark:border-green-700/50',
      shadowColor: 'hover:shadow-green-500/20'
    },
    {
      icon: <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400 animate-bounce" />,
      label: 'Офлайн режим',
      bgColor: 'bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20',
      borderColor: 'border-blue-200/50 dark:border-blue-700/50',
      shadowColor: 'hover:shadow-blue-500/20'
    },
    {
      icon: <MessageCircle className="w-5 h-5 text-purple-600 dark:text-purple-400 animate-pulse" style={{ animationDelay: '0.5s' }} />,
      label: 'P2P Звонки',
      bgColor: 'bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20',
      borderColor: 'border-purple-200/50 dark:border-purple-700/50',
      shadowColor: 'hover:shadow-purple-500/20'
    }
  ]

  var stats = [
    { label: 'пользователей', value: '50K+', icon: '👥', color: 'text-purple-400' },
    { label: 'сообщений', value: '1M+', icon: '💬', color: 'text-pink-400' },
    { label: 'uptime', value: '99.9%', icon: '⚡', color: 'text-green-400' }
  ]

  return (
    <div className="mt-12 text-center">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {features.map((feature, index) => (
          <div 
            key={index}
            className={`flex items-center justify-center gap-3 p-4 ${feature.bgColor} rounded-2xl border-2 ${feature.borderColor} hover:shadow-lg ${feature.shadowColor} transition-all duration-300 hover:scale-105 ${
              index === 2 ? 'sm:col-span-2 lg:col-span-1' : ''
            }`}
          >
            {feature.icon}
            <span className="text-sm font-medium">{feature.label}</span>
          </div>
        ))}
      </div>
      
      <div className="mt-8 flex justify-center gap-8 text-xs text-muted-foreground">
        {stats.map((stat, index) => (
          <div key={index} className="flex items-center gap-2">
            <div className={`w-2 h-2 ${stat.color} rounded-full ${
              index === 0 ? 'animate-pulse' : index === 1 ? 'animate-bounce' : 'animate-ping'
            }`}></div>
            <span>{stat.value} {stat.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}