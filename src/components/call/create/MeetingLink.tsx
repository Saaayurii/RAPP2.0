'use client'

import { Call } from "@stream-io/video-react-sdk"
import { 
  Copy, 
  Link as LinkIcon, 
  Mail, 
  Sparkles, 
  Share2,
  MessageCircle,
  Send,
  QrCode,
  ExternalLink
} from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { useThemeRabbit } from "../../../hooks/useThemeRabbit"
import toast from 'react-hot-toast'

interface MeetingLinkProps {
  call: Call
}

var getMailToLink = (
  meetingLink: string,
  startsAt?: Date,
  description?: string,
) => {
  var startDateFormatted = startsAt
    ? startsAt.toLocaleString("ru-RU", {
        dateStyle: "full",
        timeStyle: "short",
      })
    : undefined

  var subject =
    "Присоединяйтесь к моей встрече" + (startDateFormatted ? ` в ${startDateFormatted}` : "")

  var body =
    `Присоединяйтесь к моей встрече по ссылке: ${meetingLink}.` +
    (startDateFormatted ? `\n\nВстреча начнется в ${startDateFormatted}.` : "") +
    (description ? `\n\nОписание: ${description}` : "")

  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

var MeetingLink = ({ call }: MeetingLinkProps) => {
  var meetingLink = `${process.env.NEXT_PUBLIC_APP_URL || window.location.origin}/call/${call.id}`
  var startsAt = call.state?.startsAt
  var description = call.state?.custom?.description
  var rabbit = useThemeRabbit()
  var {0: showShareOptions, 1: setShowShareOptions} = useState(false)

  var copyToClipboard = () => {
    navigator.clipboard.writeText(meetingLink)
    toast.success('🔗 Ссылка скопирована!')
  }

  var shareViaWebAPI = () => {
    if (navigator.share) {
      navigator.share({
        title: rabbit.isDark ? 'Портал в преисподнюю' : 'Приглашение на встречу',
        text: rabbit.isDark ? 'Присоединяйтесь к адскому порталу!' : 'Присоединяйтесь к нашей встрече!',
        url: meetingLink,
      }).catch(() => {
        // Fallback to clipboard
        copyToClipboard()
      })
    } else {
      copyToClipboard()
    }
  }

  var shareViaWhatsApp = () => {
    var message = encodeURIComponent(
      rabbit.isDark 
        ? `🔥 Портал в преисподнюю открыт! 👹\n${meetingLink}` 
        : `🐰 Приглашаю на встречу! ${meetingLink}`
    )
    window.open(`https://wa.me/?text=${message}`, '_blank')
  }

  var shareViaTelegram = () => {
    var message = encodeURIComponent(
      rabbit.isDark 
        ? `🔥 Портал в преисподнюю открыт! 👹\n${meetingLink}` 
        : `🐰 Приглашаю на встречу! ${meetingLink}`
    )
    window.open(`https://t.me/share/url?url=${encodeURIComponent(meetingLink)}&text=${message}`, '_blank')
  }

  var generateQRCode = () => {
    var qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(meetingLink)}`
    window.open(qrCodeUrl, '_blank')
    toast.success('📱 QR-код открыт в новой вкладке')
  }

  return (
    <div className={`rounded-3xl p-6 backdrop-blur-sm border-2 ${rabbit.isDark 
      ? 'bg-black/30 border-red-700/30' 
      : 'bg-white/50 border-purple-200/30'
    }`}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <LinkIcon className={`w-6 h-6 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`} />
        <h3 className="text-xl font-bold">
          {rabbit.isDark ? 'Портал готов!' : 'Встреча создана!'}
        </h3>
        <Sparkles className={`w-5 h-5 ${rabbit.isDark ? 'text-red-400 animate-pulse' : 'text-purple-500 animate-spin'}`} />
      </div>

      {/* Link Display */}
      <div className={`rounded-2xl p-4 mb-4 ${rabbit.isDark 
        ? 'bg-red-900/20 border border-red-700/30' 
        : 'bg-purple-50/50 border border-purple-200/30'
      }`}>
        <p className={`text-sm mb-2 ${rabbit.isDark ? 'text-red-300/70' : 'text-purple-700/70'}`}>
          Ссылка для приглашения:
        </p>
        <div className="flex items-center gap-2">
          <Link 
            href={meetingLink} 
            className={`flex-1 font-mono text-sm break-all p-2 rounded-lg transition-colors ${rabbit.isDark ? 'text-red-200 hover:bg-red-800/10' : 'text-purple-800 hover:bg-purple-50'}`}
          >
            {meetingLink}
          </Link>
          <button
            title="Копировать ссылку"
            onClick={copyToClipboard}
            className={`p-2 rounded-lg transition-colors ${rabbit.isDark 
              ? 'hover:bg-red-800/30 text-red-400 hover:text-red-300' 
              : 'hover:bg-purple-100 text-purple-600 hover:text-purple-700'
            }`}
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            title="Открыть ссылку"
            onClick={() => window.open(meetingLink, '_blank')}
            className={`p-2 rounded-lg transition-colors ${rabbit.isDark 
              ? 'hover:bg-red-800/30 text-red-400 hover:text-red-300' 
              : 'hover:bg-purple-100 text-purple-600 hover:text-purple-700'
            }`}
          >
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Share Options */}
      <div className="space-y-3">
        {/* Primary Share Button */}
        <button
          onClick={shareViaWebAPI}
          className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium transition-all duration-300 transform hover:scale-105 ${rabbit.isDark 
            ? 'bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white shadow-lg shadow-red-900/30' 
            : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-lg shadow-purple-500/30'
          }`}
        >
          <Share2 className="w-4 h-4" />
          {rabbit.isDark ? 'Распространить портал' : 'Поделиться встречей'}
        </button>

        {/* Additional Share Options Toggle */}
        <button
          onClick={() => setShowShareOptions(!showShareOptions)}
          className={`w-full text-sm ${rabbit.isDark ? 'text-red-400 hover:text-red-300' : 'text-purple-600 hover:text-purple-700'} transition-colors`}
        >
          {showShareOptions ? 'Скрыть опции' : 'Больше способов поделиться'}
        </button>

        {/* Extended Share Options */}
        {showShareOptions ? (
          <div className={`grid grid-cols-2 gap-3 p-4 rounded-xl ${rabbit.isDark 
            ? 'bg-red-900/10 border border-red-800/20' 
            : 'bg-purple-50/50 border border-purple-200/30'
          }`}>
            {/* WhatsApp */}
            <button
              onClick={shareViaWhatsApp}
              className={`flex items-center gap-2 p-3 rounded-lg transition-colors ${rabbit.isDark 
                ? 'hover:bg-green-800/20 text-green-400' 
                : 'hover:bg-green-100 text-green-600'
              }`}
            >
              <MessageCircle className="w-4 h-4" />
              <span className="text-sm font-medium">WhatsApp</span>
            </button>

            {/* Telegram */}
            <button
              onClick={shareViaTelegram}
              className={`flex items-center gap-2 p-3 rounded-lg transition-colors ${rabbit.isDark 
                ? 'hover:bg-blue-800/20 text-blue-400' 
                : 'hover:bg-blue-100 text-blue-600'
              }`}
            >
              <Send className="w-4 h-4" />
              <span className="text-sm font-medium">Telegram</span>
            </button>

            {/* Email */}
            <a
              href={getMailToLink(meetingLink, startsAt, description)}
              target="_blank"
              className={`flex items-center gap-2 p-3 rounded-lg transition-colors ${rabbit.isDark 
                ? 'hover:bg-orange-800/20 text-orange-400' 
                : 'hover:bg-orange-100 text-orange-600'
              }`}
            >
              <Mail className="w-4 h-4" />
              <span className="text-sm font-medium">Email</span>
            </a>

            {/* QR Code */}
            <button
              onClick={generateQRCode}
              className={`flex items-center gap-2 p-3 rounded-lg transition-colors ${rabbit.isDark 
                ? 'hover:bg-purple-800/20 text-purple-400' 
                : 'hover:bg-purple-100 text-purple-600'
              }`}
            >
              <QrCode className="w-4 h-4" />
              <span className="text-sm font-medium">QR-код</span>
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default MeetingLink
