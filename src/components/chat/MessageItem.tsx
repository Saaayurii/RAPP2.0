"use client";

import { memo, useMemo, useCallback } from "react";
import { formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";
import {
  Check,
  CheckCheck,
  Clock,
  AlertCircle,
  MoreVertical,
} from "lucide-react";
import type { Message } from "../../lib/db/messages";

interface MessageItemProps {
  message: Message;
  isOwn: boolean;
  showAvatar: boolean;
  showTime: boolean;
  currentUserId: string;
  onDeleteMessage?: (messageId: string) => Promise<void>;
  onEditMessage?: (messageId: string, content: string) => Promise<void>;
  onMarkAsRead?: (messageId: string) => Promise<void>;
}

var MessageItemComponent = ({
  message,
  isOwn,
  showAvatar,
  showTime,
  onDeleteMessage,
  onEditMessage,
  onMarkAsRead,
}: MessageItemProps) => {
  var getMessageStatusIcon = useMemo(
    () => (status: Message["status"]) => {
      return status === "sending" ? (
        <Clock className="w-3 h-3 text-white/70 animate-pulse" />
      ) : status === "sent" ? (
        <Check className="w-3 h-3 text-white/60" />
      ) : status === "delivered" ? (
        <CheckCheck className="w-3 h-3 text-white/70" />
      ) : status === "read" ? (
        <CheckCheck className="w-3 h-3 text-white/90" />
      ) : status === "failed" ? (
        <AlertCircle className="w-3 h-3 text-red-300" />
      ) : null;
    },
    []
  );

  var formatMessageTime = useMemo(
    () =>
      formatDistanceToNow(new Date(message.timestamp), {
        addSuffix: true,
        locale: ru,
      }),
    [message.timestamp]
  );

  var handleActionClick = useCallback(() => {
    // TODO: implement message actions menu
  }, []);

  return (
    <div
      className={`flex gap-2 sm:gap-3 mb-3 sm:mb-4 group ${
        isOwn ? "flex-row-reverse" : ""
      }`}
    >
      {/* Avatar */}
      {showAvatar && !isOwn ? (
        <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-xs sm:text-sm flex-shrink-0 shadow-lg">
          {(message.metadata?.senderAvatar as string) || "🐰"}
        </div>
      ) : !isOwn ? (
        <div className="w-6 h-6 sm:w-8 sm:h-8 flex-shrink-0" />
      ) : null}

      {/* Message Card */}
      <div
        className={`max-w-[85%] sm:max-w-[70%] ${isOwn ? "text-right" : ""}`}
      >
        <div
          className={`inline-block px-3 sm:px-4 py-2 rounded-lg sm:rounded-2xl shadow-md border-2 ${
            isOwn
              ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white border-blue-400 rounded-br-md shadow-blue-200/50"
              : "bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 rounded-bl-md shadow-gray-200/50 dark:shadow-gray-800/50"
          } ${
            message.status === "failed"
              ? "opacity-60 border-red-400 bg-red-50 dark:bg-red-900/20"
              : ""
          } ${message.status === "sending" ? "animate-pulse opacity-70" : ""}`}
        >
          <div className="flex items-end justify-between gap-2">
            <div className="flex-1">
              {message.type === "text" ? (
                <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                  {message.content}
                </p>
              ) : message.type === "system" ? (
                <p className="text-xs text-center italic opacity-70 bg-gray-100/50 dark:bg-gray-700/50 rounded px-2 py-1">
                  {message.content}
                </p>
              ) : (
                <div className="text-sm">
                  <p className="opacity-70 mb-1 text-xs font-medium">
                    {message.type.toUpperCase()}
                  </p>
                  <p>{message.content}</p>
                </div>
              )}
            </div>
            
            {isOwn && message.type !== "system" ? (
              <div className="flex items-center ml-2 flex-shrink-0">
                {getMessageStatusIcon(message.status)}
              </div>
            ) : null}
          </div>
        </div>

        {/* Message Time */}
        {showTime ? (
          <div
            className={`flex items-center gap-1 mt-1 ${
              isOwn ? "justify-end" : "justify-start"
            }`}
          >
            <span className="text-xs text-muted-foreground">
              {formatMessageTime}
            </span>
          </div>
        ) : null}
      </div>

      {/* Message Actions */}
      {message.type !== "system" ? (
        <div
          className={`flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${
            isOwn ? "order-first" : ""
          }`}
        >
          <button
            className="p-1 hover:bg-gray-100/50 dark:hover:bg-gray-800/50 rounded-full transition-colors duration-200 backdrop-blur-sm"
            onClick={handleActionClick}
          >
            <MoreVertical className="w-3 h-3 sm:w-4 sm:h-4 text-muted-foreground" />
          </button>
        </div>
      ) : null}
    </div>
  );
};

export var MessageItem = memo(MessageItemComponent, (prevProps, nextProps) => {
  return (
    prevProps.message.id === nextProps.message.id &&
    prevProps.message.content === nextProps.message.content &&
    prevProps.message.status === nextProps.message.status &&
    prevProps.message.timestamp === nextProps.message.timestamp &&
    prevProps.isOwn === nextProps.isOwn &&
    prevProps.showAvatar === nextProps.showAvatar &&
    prevProps.showTime === nextProps.showTime &&
    prevProps.currentUserId === nextProps.currentUserId
  );
});
