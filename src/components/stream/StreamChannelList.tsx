"use client";

import { useState, useCallback } from "react";
import { ChannelList, ChannelPreviewUIComponentProps } from "stream-chat-react";
import { useStreamChat } from "../../hooks/useStreamChat";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { Plus, Hash, Users, Phone } from "lucide-react";
import toast from "react-hot-toast";

interface StreamChannelListProps {
  onSelectChannel: (channel: any) => void;
  selectedChannelId?: string;
}

var CustomChannelPreview = ({
  channel,
  setActiveChannel,
  watchers,
}: ChannelPreviewUIComponentProps) => {
  var { userId } = useCurrentUser();
  var isActive = channel?.state?.messages?.length > 0;
  var lastMessage = channel?.state?.latestMessages?.[0];

  var handleClick = () => {
    setActiveChannel?.(channel);
  };

  var otherMembers = Object.values(channel?.state?.members || {}).filter(
    (member: any) => member?.user?.id !== userId
  );
  var otherUser = otherMembers?.[0]?.user;

  return (
    <div
      onClick={handleClick}
      className="p-3 border-b border-gray-700/50 hover:bg-gray-800/50 cursor-pointer transition-colors"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center text-white font-semibold">
          {otherUser?.name?.charAt(0)?.toUpperCase() ||
            "#"}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white truncate">
              {otherUser?.name || "Канал"}
            </h3>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="text-xs text-gray-400">онлайн</span>
            </div>
          </div>
          <p className="text-sm text-gray-400 truncate">
            {lastMessage?.text || "Нет сообщений"}
          </p>
        </div>
      </div>
    </div>
  );
};

export var StreamChannelList = ({
  onSelectChannel,
  selectedChannelId,
}: StreamChannelListProps) => {
  var { chatClient } = useStreamChat();
  var { userId } = useCurrentUser();
  var { 0: isCreating, 1: setIsCreating } = useState(false);

  var filters = userId
    ? {
        type: "messaging",
        members: { $in: [userId] },
      }
    : { type: "messaging" };

  var sort = { last_message_at: -1 as const };
  var options = { limit: 10 };

  var createChannel = useCallback(async () => {
    !chatClient || !userId
      ? null
      : (() => {
          var channelName = prompt("Введите название канала:");
          !channelName?.trim()
            ? null
            : (() => {
                setIsCreating(true);
                var channelId = `channel-${Date.now()}-${Math.random()
                  .toString(36)
                  .substr(2, 9)}`;

                var channel = chatClient.channel("messaging", channelId, {
                  members: [userId],
                });

                channel
                  .create()
                  .then(() => {
                    toast.success("Канал создан!");
                    setIsCreating(false);
                    onSelectChannel(channel);
                  })
                  .catch((error) => {
                    console.error("Ошибка создания канала:", error);
                    toast.error("Ошибка создания канала");
                    setIsCreating(false);
                  });
              })();
        })();
  }, [chatClient, userId, onSelectChannel]);

  !chatClient ? (
    <div className="p-4 text-center text-gray-400">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
      <p>Загрузка каналов...</p>
    </div>
  ) : null;

  return (
    <div className="h-full flex flex-col">
      {/* Заголовок */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Hash className="w-5 h-5 text-purple-600" />
            <h2 className="font-semibold text-white">Каналы</h2>
          </div>
          <button
            onClick={createChannel}
            disabled={isCreating}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
            title="Создать канал"
          >
            <Plus className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Список каналов */}
      <div className="flex-1 overflow-y-auto ">
        <ChannelList
          filters={filters}
          sort={sort}
          options={options}
          Preview={CustomChannelPreview}
        />
      </div>

      {/* Статус */}
      <div className="p-4 border-t border-gray-700 bg-gray-900/50">
        <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span>Stream Chat активен</span>
        </div>
      </div>
    </div>
  );
};
