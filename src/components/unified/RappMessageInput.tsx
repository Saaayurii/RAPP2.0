'use client'

import { useState, useRef } from 'react'
import { useChannelStateContext } from 'stream-chat-react'
import { 
  Send, 
  Plus, 
  Smile, 
  Mic, 
  Image, 
  Paperclip, 
  X,
  Sparkles,
  Hash
} from 'lucide-react'
import toast from 'react-hot-toast'

interface RappMessageInputProps {
  rabbit: any
  isMobile: boolean
}

export var RappMessageInput = ({ rabbit, isMobile }: RappMessageInputProps) => {
  var {0: message, 1: setMessage} = useState('')
  var {0: isTyping, 1: setIsTyping} = useState(false)
  var {0: showAttachments, 1: setShowAttachments} = useState(false)
  var {0: isRecording, 1: setIsRecording} = useState(false)
  var textareaRef = useRef<HTMLTextAreaElement>(null)
  
  var { channel } = useChannelStateContext()

  var handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    message.trim() && channel ? (
      channel.sendMessage({
        text: message.trim()
      }).then(() => {
        setMessage('')
        textareaRef.current ? (textareaRef.current.style.height = 'auto') : null
        toast.success(
          rabbit.isDark ? 'Послание отправлено в бездну! 👹' : 'Сообщение отправлено! 🐰',
          { position: 'bottom-right', duration: 1000 }
        )
      }).catch(() => {
        toast.error('Ошибка отправки', { position: 'bottom-right' })
      })
    ) : null
  }

  var handleKeyDown = (e: React.KeyboardEvent) => {
    e.key === 'Enter' && !e.shiftKey ? (
      e.preventDefault(),
      handleSubmit(e as any)
    ) : null
  }

  var handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    var value = e.target.value
    setMessage(value)
    
    // Автоизменение высоты
    var textarea = textareaRef.current
    textarea ? (
      textarea.style.height = 'auto',
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px'
    ) : null

    // Индикатор печати
    value.length > 0 && !isTyping ? (
      setIsTyping(true),
      channel?.keystroke().catch(() => {})
    ) : value.length === 0 && isTyping ? (
      setIsTyping(false),
      channel?.stopTyping().catch(() => {})
    ) : null
  }

  var handleAttachment = (type: string) => {
    setShowAttachments(false)
    toast.success(
      rabbit.isDark ? `${type} - скоро в аду! 🔥` : `${type} - скоро добавим! ✨`,
      { position: 'bottom-right' }
    )
  }

  var handleVoiceRecord = () => {
    setIsRecording(!isRecording)
    toast.success(
      isRecording 
        ? (rabbit.isDark ? 'Запись остановлена 👹' : 'Запись остановлена 🐰')
        : (rabbit.isDark ? 'Записываю голос дьявола! 🎤' : 'Записываю голос кролика! 🎤'),
      { position: 'bottom-right' }
    )
  }

  return (
    <div className={`relative ${isMobile ? 'p-3' : 'p-4'} border-t-2 ${rabbit.isDark 
      ? 'border-red-700/30 bg-gradient-to-r from-gray-900/90 via-red-900/20 to-black/80' 
      : 'border-purple-200/30 bg-gradient-to-r from-white/90 via-purple-50/40 to-pink-50/60'
    } backdrop-blur-xl`}>
      
      {/* Attachments Panel */}
      {showAttachments ? (
        <div className={`absolute bottom-full left-0 right-0 mb-2 p-3 rounded-2xl border ${rabbit.isDark 
          ? 'bg-gray-900/95 border-red-700/30 backdrop-blur-xl' 
          : 'bg-white/95 border-purple-200/30 backdrop-blur-xl'
        } shadow-2xl`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Hash className={`w-4 h-4 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`} />
              <span className="text-sm font-medium">Прикрепить</span>
              <Sparkles className={`w-3 h-3 ${rabbit.isDark ? 'text-red-400 animate-pulse' : 'text-purple-500 animate-spin'}`} style={{ animationDuration: '2s' }} />
            </div>
            <button
              onClick={() => setShowAttachments(false)}
              className={`p-1 rounded-lg ${rabbit.isDark ? 'hover:bg-red-800/30 text-red-400' : 'hover:bg-purple-100 text-purple-600'} transition-colors`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className={`grid ${isMobile ? 'grid-cols-2' : 'grid-cols-4'} gap-3`}>
            {[
              { icon: Image, label: 'Фото', color: 'text-blue-500' },
              { icon: Paperclip, label: 'Файл', color: 'text-green-500' },
              { icon: Smile, label: 'GIF', color: 'text-yellow-500' },
              { icon: Mic, label: 'Голос', color: 'text-red-500' }
            ].map(({ icon: Icon, label, color }) => (
              <button
                key={label}
                onClick={() => handleAttachment(label)}
                className={`p-3 rounded-xl text-center transition-all duration-200 ${rabbit.isDark 
                  ? 'bg-red-800/20 hover:bg-red-800/40 border border-red-700/30' 
                  : 'bg-purple-50/50 hover:bg-purple-100/60 border border-purple-200/30'
                } hover:scale-105`}
              >
                <Icon className={`w-5 h-5 mx-auto mb-1 ${color}`} />
                <div className="text-xs font-medium">{label}</div>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="flex items-end gap-3">
        {/* Attachments Button */}
        <button
          type="button"
          onClick={() => setShowAttachments(!showAttachments)}
          className={`flex-shrink-0 p-2 rounded-xl transition-all duration-200 ${rabbit.isDark 
            ? 'bg-red-800/30 hover:bg-red-700/40 text-red-400 hover:text-red-300 border border-red-700/30' 
            : 'bg-purple-100/60 hover:bg-purple-200/60 text-purple-600 hover:text-purple-700 border border-purple-200/30'
          } hover:scale-110 group`}
        >
          <Plus className={`w-5 h-5 transition-transform duration-200 ${showAttachments ? 'rotate-45' : 'rotate-0'} ${rabbit.isDark ? 'group-hover:animate-pulse' : 'group-hover:animate-bounce'}`} />
        </button>

        {/* Message Input Container */}
        <div className={`flex-1 relative rounded-2xl border-2 transition-all duration-300 ${rabbit.isDark 
          ? 'bg-black/40 border-red-700/40 focus-within:border-red-500/60 focus-within:bg-black/60' 
          : 'bg-white/60 border-purple-200/40 focus-within:border-purple-500/60 focus-within:bg-white/80'
        } backdrop-blur-sm shadow-lg focus-within:shadow-xl`}>
          

          <textarea
            ref={textareaRef}
            value={message}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={rabbit.isDark ? 'Напиши что-то дьявольское...' : 'Напиши что-то милое...'}
            className={`w-full px-2 py-1 bg-transparent resize-none outline-none ${rabbit.isDark 
              ? 'text-red-100 placeholder-red-400/60' 
              : 'text-purple-900 placeholder-purple-400/60'
            } ${isMobile ? 'text-base' : 'text-sm'} leading-relaxed sm:px-4 py-2`}
            rows={1}
            style={{ maxHeight: '120px', overflowY: 'auto' }}
          />
        </div>

        {/* Voice Recording Button */}
        {message.trim().length === 0 ? (
          <button
            type="button"
            onClick={handleVoiceRecord}
            className={`flex-shrink-0 p-3 rounded-xl transition-all duration-200 ${isRecording 
              ? (rabbit.isDark ? 'bg-red-600 text-white animate-pulse' : 'bg-red-500 text-white animate-pulse')
              : (rabbit.isDark 
                ? 'bg-red-800/30 hover:bg-red-700/40 text-red-400 hover:text-red-300 border border-red-700/30' 
                : 'bg-purple-100/60 hover:bg-purple-200/60 text-purple-600 hover:text-purple-700 border border-purple-200/30'
              )
            } hover:scale-110 shadow-lg hover:shadow-xl group`}
          >
            <Mic className={`w-5 h-5 ${rabbit.isDark && !isRecording ? 'group-hover:animate-pulse' : !rabbit.isDark && !isRecording ? 'group-hover:animate-bounce' : ''}`} />
          </button>
        ) : (
          /* Send Button */
          <button
            type="submit"
            disabled={!message.trim()}
            className={`flex-shrink-0 p-3 rounded-xl transition-all duration-200 ${message.trim() 
              ? (rabbit.isDark 
                ? 'bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white shadow-lg shadow-red-900/30' 
                : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-lg shadow-purple-500/30'
              )
              : (rabbit.isDark 
                ? 'bg-red-800/20 text-red-600/50 cursor-not-allowed' 
                : 'bg-purple-100/40 text-purple-400/50 cursor-not-allowed'
              )
            } hover:scale-110 hover:shadow-xl group disabled:hover:scale-100`}
          >
            <Send className={`w-5 h-5 transition-transform duration-200 ${message.trim() ? (rabbit.isDark ? 'group-hover:animate-pulse' : 'group-hover:animate-bounce') : ''}`} />
          </button>
        )}
      </form>

      {/* Recording Visualization */}
      {isRecording ? (
        <div className={`absolute inset-x-0 bottom-0 h-1 ${rabbit.isDark ? 'bg-red-600' : 'bg-purple-600'} animate-pulse rounded-full`}>
          <div className={`h-full w-full ${rabbit.isDark ? 'bg-red-400' : 'bg-purple-400'} rounded-full animate-ping`} />
        </div>
      ) : null}
    </div>
  )
}