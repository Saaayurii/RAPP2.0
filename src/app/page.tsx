'use client'

import { useState, useEffect } from 'react'
import { MessageCircle, Video, Shield, Zap, Users, Globe, Star, Play, Sparkles, Rocket, Heart } from 'lucide-react'
import { SimpleThemeToggle } from '../components/ui/theme-toggle'
import { useAuth } from '../components/auth/AuthContextProvider'
import { Footer } from '../components/ui/Footer'
import { useThemeRabbit } from '../hooks/useThemeRabbit'

var HomePage = () => {
  var {0: currentFeature, 1: setCurrentFeature} = useState(0)
  var {0: isVisible, 1: setIsVisible} = useState(false)
  var {0: mousePos, 1: setMousePos} = useState({ x: 0, y: 0 })
  var { user } = useAuth()
  var rabbit = useThemeRabbit()

  var features = [
    {
      icon: MessageCircle,
      title: 'Мгновенные чаты',
      description: 'Отправляйте сообщения со скоростью света. Даже без интернета!',
      color: 'from-blue-500 to-cyan-500',
      emoji: '💬'
    },
    {
      icon: Video,
      title: 'HD видеозвонки',
      description: 'Кристально чистое качество связи с P2P технологией',
      color: 'from-green-500 to-emerald-500',
      emoji: '📹'
    },
    {
      icon: Shield,
      title: 'Полная приватность',
      description: 'Ваши данные остаются только у вас. Никаких серверов!',
      color: 'from-purple-500 to-pink-500',
      emoji: '🔐'
    },
    {
      icon: Zap,
      title: 'Сверхбыстрый',
      description: 'Молниеносная работа на любых устройствах',
      color: 'from-yellow-500 to-orange-500',
      emoji: '⚡'
    },
    {
      icon: Users,
      title: 'Групповые чаты',
      description: 'Общайтесь в группах до 1000 участников',
      color: 'from-indigo-500 to-purple-500',
      emoji: '👥'
    },
    {
      icon: Globe,
      title: 'Везде с вами',
      description: 'Одинаково хорошо работает на всех платформах',
      color: 'from-teal-500 to-blue-500',
      emoji: '🌍'
    }
  ]
              
  var testimonials = [
    {
      name: 'Анна К.',
      role: 'UI/UX Дизайнер',
      avatar: '👩‍🎨',
      text: 'Наконец-то мессенджер, который понимает приватность! Кролики знают толк в дизайне 🐰',
      rating: 5
    },
    {
      name: 'Максим Р.',
      role: 'Разработчик',
      avatar: '👨‍💻',
      text: 'Офлайн режим спас меня в поездке. Технологии будущего уже здесь!',
      rating: 5
    },
    {
      name: 'Елена В.',
      role: 'Менеджер проектов',
      avatar: '👩‍💼',
      text: 'Идеально для команды! Быстро, надёжно и очень мило с этими кроликами',
      rating: 5
    }
  ]

  var stats = [
    { label: 'Активных пользователей', value: '50K+', emoji: '👥' },
    { label: 'Сообщений отправлено', value: '1M+', emoji: '💬' },
    { label: 'Видеозвонков', value: '100K+', emoji: '📹' },
    { label: 'Стран', value: '25+', emoji: '🌍' }
  ]

  useEffect(() => {
    setIsVisible(true)
    var interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  var handleMouseMove = (e: React.MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY })
  }

  return (
    <main 
      className="min-h-screen bg-gradient-to-br from-background via-background to-purple-50/20 dark:to-purple-950/20 transition-all duration-1000 overflow-x-hidden"
      onMouseMove={handleMouseMove}
    >
      {/* Floating particles */}
      <div className="fixed inset-0 pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-purple-400/20 rounded-full animate-pulse"
            style={{
              left: `${20 + i * 15}%`,
              top: `${10 + i * 12}%`,
              animationDelay: `${i * 0.5}s`,
              transform: `translate(${mousePos.x * 0.01}px, ${mousePos.y * 0.01}px)`
            }}
          />
        ))}
      </div>

      {/* Theme Toggle */}
      <div className="absolute top-6 right-6 z-20">
        <SimpleThemeToggle />
      </div>

      {/* Hero Section */}
      <section className={`min-h-screen flex items-center justify-center px-4 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        <div className="max-w-6xl mx-auto text-center">
          <div className="mb-8">
            <div className={`inline-block p-4 rounded-full bg-gradient-to-r ${rabbit.isDark ? 'from-red-500/20 to-black/30' : 'from-purple-500/20 to-pink-500/20'} mb-6 animate-bounce ${rabbit.isDark ? 'animate-pulse' : ''}`}>
              <span className="text-6xl">{rabbit.mounted ? rabbit.emoji : '😊🐰'}</span>
            </div>
            <h1 className="text-5xl md:text-8xl font-black mb-6">
              <span className={`bg-gradient-to-r ${rabbit.isDark ? 'from-red-600 via-purple-600 to-black' : 'from-purple-600 via-pink-600 to-purple-600'} bg-clip-text text-transparent animate-pulse`}>
                RAPP
              </span>
            </h1>
            <p className="text-2xl md:text-4xl font-bold mb-4 text-foreground">
              {rabbit.isDark ? 'Темный мессенджер дьявола' : 'Мессенджер нового поколения'}
            </p>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-8">
              {rabbit.isDark 
                ? 'Проклятое приложение для темного общения с силами зла, черной магией видеозвонков и абсолютной тьмой 👹'
                : 'Революционное приложение для общения с поддержкой офлайн режима, кристально чистыми видеозвонками и полной приватностью данных 🚀'
              }
            </p>
          </div>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-6 mb-12">
            <button 
              className="group relative px-10 py-5 bg-gradient-to-r from-purple-600 via-purple-500 to-pink-500 text-white rounded-2xl font-bold text-xl shadow-2xl hover:shadow-purple-500/50 transform hover:-translate-y-2 hover:scale-105 transition-all duration-300 overflow-hidden border-2 border-white/20"
              onClick={() => window.location.href = user ? '/chat' : '/auth'}
            >
              <span className="absolute inset-0 bg-gradient-to-r from-pink-500 via-pink-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
              <span className="relative flex items-center gap-3 drop-shadow-lg">
                <Rocket className="w-6 h-6 group-hover:animate-pulse" />
                {user ? 'Открыть чаты' : 'Начать общение'}
              </span>
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-white/10 via-transparent to-white/10 opacity-50"></div>
            </button>
            
            {!user ? (
              <button 
                className="group px-10 py-5 border-3 border-purple-600 bg-white/90 dark:bg-gray-800/90 text-purple-700 dark:text-purple-400 rounded-2xl font-bold text-xl hover:bg-purple-600 hover:text-white hover:border-purple-400 transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 shadow-xl hover:shadow-purple-500/30"
                onClick={() => window.location.href = '/auth'}
              >
                <span className="flex items-center gap-3 drop-shadow-sm">
                  <Play className="w-6 h-6 group-hover:animate-bounce" />
                  Войти в аккаунт
                </span>
              </button>
            ) : (
              <div className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/50 dark:to-emerald-900/50 text-green-800 dark:text-green-300 rounded-2xl border-2 border-green-200 dark:border-green-700 shadow-lg backdrop-blur-sm">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                Добро пожаловать, {user.username}!
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
            {stats.map((stat, index) => (
              <div key={index} className="text-center group p-4 rounded-2xl hover:bg-gradient-to-br hover:from-purple-50 hover:to-pink-50 dark:hover:from-purple-950/30 dark:hover:to-pink-950/30 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:scale-105 cursor-pointer">
                <div className="text-4xl mb-3 group-hover:animate-bounce group-hover:scale-110 transition-transform duration-300">{stat.emoji}</div>
                <div className="text-3xl font-black text-purple-600 dark:text-purple-400 group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors duration-300">{stat.value}</div>
                <div className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors duration-300">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Showcase */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              <span className="flex items-center justify-center gap-3">
                <Sparkles className="text-purple-600" />
                Возможности
                <Sparkles className="text-purple-600" />
              </span>
            </h2>
            <p className="text-xl text-muted-foreground">Всё, что нужно для идеального общения</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1">
              <div className="space-y-6">
                {features.map((feature, index) => {
                  var Icon = feature.icon
                  var isActive = index === currentFeature
                  
                  return (
                    <div
                      key={index}
                      className={`p-6 rounded-2xl border-2 cursor-pointer transition-all duration-500 hover:shadow-xl ${
                        isActive 
                          ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/50 dark:to-pink-950/50 scale-105 shadow-2xl shadow-purple-500/25' 
                          : 'border-gray-200 dark:border-gray-800 hover:border-purple-400 hover:bg-purple-50/50 dark:hover:bg-purple-950/20 hover:scale-102'
                      }`}
                      onClick={() => setCurrentFeature(index)}
                    >
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-xl bg-gradient-to-r ${feature.color} text-white flex-shrink-0 ${isActive ? 'animate-pulse' : ''}`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                            {feature.title}
                            <span className="text-2xl">{feature.emoji}</span>
                          </h3>
                          <p className="text-muted-foreground">
                            {feature.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <div className="relative">
                <div className="w-80 h-80 mx-auto bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl flex items-center justify-center text-white shadow-2xl transform hover:rotate-3 transition-transform duration-300">
                  <div className="text-center">
                    <div className="text-6xl mb-4">{features[currentFeature].emoji}</div>
                    <h3 className="text-2xl font-bold">{features[currentFeature].title}</h3>
                  </div>
                </div>
                <div className="absolute -top-4 -right-4 w-8 h-8 bg-yellow-400 rounded-full animate-ping"></div>
                <div className="absolute -bottom-4 -left-4 w-6 h-6 bg-green-400 rounded-full animate-bounce"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 bg-gradient-to-r from-purple-50/50 to-pink-50/50 dark:from-purple-950/20 dark:to-pink-950/20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 flex items-center justify-center gap-3">
              <Heart className="text-red-500 animate-pulse" />
              Отзывы пользователей
            </h2>
            <p className="text-xl text-muted-foreground">Что говорят о нас</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-gradient-to-br from-white/90 to-purple-50/80 dark:from-gray-800/90 dark:to-purple-950/50 backdrop-blur-sm p-6 rounded-2xl shadow-xl border-2 border-purple-200/50 dark:border-purple-700/50 hover:shadow-2xl hover:shadow-purple-500/20 hover:-translate-y-2 hover:scale-105 transition-all duration-300">
                <div className="flex items-center gap-3 mb-4">
                  <div className="text-3xl">{testimonial.avatar}</div>
                  <div>
                    <h4 className="font-bold">{testimonial.name}</h4>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-muted-foreground mb-4">{testimonial.text}</p>
                <div className="flex gap-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl p-12 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600/50 to-pink-600/50"></div>
            <div className="relative z-10">
              <h2 className="text-4xl font-bold mb-4">
                {rabbit.isDark ? 'Готовы продать душу дьяволу? 👹' : 'Готовы к революции в общении? 🚀'}
              </h2>
              <p className="text-xl mb-8 opacity-90">
                {rabbit.isDark 
                  ? 'Присоединяйтесь к легионам проклятых душ, которые уже погрузились в бездну темного общения'
                  : 'Присоединяйтесь к тысячам пользователей, которые уже открыли для себя будущее мессенджеров'
                }
              </p>
              <button 
                className={`group bg-white px-10 py-5 rounded-2xl font-black text-xl transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 shadow-2xl border-2 border-white/50 backdrop-blur-sm ${
                  rabbit.isDark 
                    ? 'text-red-700 hover:bg-red-100 hover:text-red-800 hover:shadow-red-500/50' 
                    : 'text-purple-700 hover:bg-yellow-100 hover:text-purple-800 hover:shadow-white/50'
                }`}
                onClick={() => window.location.href = user ? '/chat' : '/auth'}
              >
                <span className="flex items-center gap-3 drop-shadow-lg">
                  <span className={`text-2xl group-hover:animate-bounce ${rabbit.isDark ? 'animate-pulse' : ''}`}>
                    {rabbit.mounted ? rabbit.face : '🐰'}
                  </span>
                  {user 
                    ? (rabbit.isDark ? 'Войти в бездну' : 'Открыть чаты')
                    : (rabbit.isDark ? 'Присоединиться к тьме' : 'Начать сейчас')
                  }
                </span>
              </button>
            </div>
            <div className={`absolute top-4 right-4 text-6xl opacity-20 ${rabbit.isDark ? 'animate-pulse' : 'animate-bounce'}`}>
              {rabbit.mounted ? rabbit.emoji : '🐰'}
            </div>
            <div className="absolute bottom-4 left-4 text-4xl opacity-20 animate-pulse">💬</div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}

export default HomePage