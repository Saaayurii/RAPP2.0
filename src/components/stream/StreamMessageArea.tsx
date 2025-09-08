'use client'

import { useState } from 'react'
import {
  Channel,
  ChannelHeader,
  MessageInput,
  MessageList,
  Thread,
  Window
} from 'stream-chat-react'
import { Video, Phone, Users } from 'lucide-react'
// // import { CallInviteManager } from './CallInviteManager'

interface StreamMessageAreaProps {
  channel: any
  onStartCall?: () => void
}

export var StreamMessageArea = ({ channel, onStartCall }: StreamMessageAreaProps) => {
  var {0: showCallManager, 1: setShowCallManager} = useState(false)

  !channel ? (
    <div className="flex items-center justify-center h-full text-gray-400">
      <div className="text-center space-y-4">
        <Users className="w-16 h-16 mx-auto opacity-50" />
        <div>
          <h3 className="text-lg font-semibold mb-2">Выберите канал</h3>
          <p>Выберите канал из списка слева для начала общения</p>
        </div>
      </div>
    </div>
  ) : null

  return (
    <div className="flex-1 flex flex-col relative">
      <Channel channel={channel}>
        <Window>
          {/* Кастомный заголовок с кнопками звонков */}
          <div className="flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700">
            <ChannelHeader />
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowCallManager(true)}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-green-500"
                title="Видеозвонок"
              >
                <Video className="w-5 h-5" />
              </button>
              <button
                onClick={() => setShowCallManager(true)}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-blue-500"
                title="Аудиозвонок"
              >
                <Phone className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          <MessageList />
          <MessageInput />
        </Window>
        <Thread />
      </Channel>

      {/* Call Manager */}
      {/*{showCallManager ? (
        <CallInviteManager />
      ) : null}*/}
    </div>
  )
}