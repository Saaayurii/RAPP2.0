"use client";

import { useState, useRef, KeyboardEvent } from "react";
import { Send, Paperclip, Smile } from "lucide-react";

interface MessageInputProps {
  onSendMessage: (content: string) => Promise<void>;
  disabled?: boolean;
  placeholder?: string;
  maxLength?: number;
}

export var MessageInput = ({
  onSendMessage,
  disabled = false,
  placeholder = "Напишите сообщение...",
  maxLength = 1000,
}: MessageInputProps) => {
  var { 0: message, 1: setMessage } = useState("");
  var { 0: sending, 1: setSending } = useState(false);
  var inputRef = useRef<HTMLTextAreaElement>(null);

  var handleSend = () => {
    return new Promise<void>((resolve, reject) => {
      var trimmedMessage = message.trim();

      trimmedMessage && !sending
        ? (() => {
            setSending(true);
            onSendMessage(trimmedMessage)
              .then(() => {
                setMessage("");
                inputRef.current ? inputRef.current.focus() : null;
                resolve();
              })
              .catch((error) => {
                reject(error);
              })
              .finally(() => setSending(false));
          })()
        : resolve();
    });
  };

  var handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    e.key === "Enter" && !e.shiftKey
      ? (() => {
          e.preventDefault();
          handleSend();
        })()
      : null;
  };

  var handleInputChange = (value: string) => {
    value.length <= maxLength ? setMessage(value) : null;
  };

  var adjustTextareaHeight = () => {
    inputRef.current
      ? (() => {
          inputRef.current.style.height = "auto";
          inputRef.current.style.height = `${Math.min(
            inputRef.current.scrollHeight,
            120
          )}px`;
        })()
      : null;
  };

  return (
    <div className="p-3 sm:p-6 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-t-2 border-purple-200/30 dark:border-purple-700/30 relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-50/10 via-white/20 to-pink-50/10 dark:from-purple-950/10 dark:via-gray-900/20 dark:to-pink-950/10 pointer-events-none" />

      <div className="relative z-10">
        <div className="flex items-end gap-2 sm:gap-4">
          <button
            className="p-2 sm:p-3 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-lg sm:rounded-xl transition-all duration-300 group flex-shrink-0 hover:scale-110 active:scale-95"
            disabled={disabled || sending}
            onClick={() => {
              // TODO: implement file upload
            }}
            title="Прикрепить файл"
          >
            <Paperclip className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground group-hover:text-purple-600 transition-colors duration-300" />
          </button>

          <div className="flex-1 relative">
            <div className="relative">
              <textarea
                ref={inputRef}
                value={message}
                onChange={(e) => {
                  handleInputChange(e.target.value);
                  adjustTextareaHeight();
                }}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                disabled={disabled || sending}
                rows={1}
                className="w-full resize-none border-2 border-purple-200 dark:border-purple-700 rounded-xl sm:rounded-2xl px-3 sm:px-5 py-3 sm:py-4 text-sm
                         bg-white/90 dark:bg-gray-800/90 text-foreground placeholder:text-muted-foreground
                         focus:border-purple-500 focus:outline-none focus:shadow-lg focus:shadow-purple-500/20
                         disabled:opacity-50 disabled:cursor-not-allowed
                         min-h-[48px] sm:min-h-[52px] max-h-[120px] backdrop-blur-sm
                         transition-all duration-300 hover:border-purple-400"
                style={{ scrollbarWidth: "thin" }}
              />

              <div className="absolute bottom-2 sm:bottom-3 right-2 sm:right-3 flex items-center gap-1 sm:gap-2">
                <span className="hidden sm:inline text-xs text-muted-foreground px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-lg">
                  {message.length}/{maxLength}
                </span>

                <button
                  className="p-1.5 sm:p-2 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-md sm:rounded-lg transition-all duration-300 group hover:scale-110 active:scale-95"
                  disabled={disabled || sending}
                  onClick={() => {
                    // TODO: implement emoji picker
                  }}
                  title="Эмоджи"
                >
                  <Smile className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-muted-foreground group-hover:text-yellow-500 transition-colors duration-300" />
                </button>
              </div>
            </div>
          </div>

          <button
            className={`px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl flex-shrink-0 font-semibold transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg ${
              message.trim() && !sending
                ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-purple-500/50 hover:shadow-xl"
                : "bg-gray-200 dark:bg-gray-700 text-muted-foreground cursor-not-allowed"
            }`}
            disabled={!message.trim() || disabled || sending}
            onClick={handleSend}
            title={message.trim() ? "Отправить" : "Введите сообщение"}
          >
            {sending ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                <span className="text-sm hidden sm:inline">Отправляем...</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Send className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="text-sm font-medium hidden sm:inline">
                  Отправить
                </span>
              </div>
            )}
          </button>
        </div>

        {message.length > maxLength * 0.8 ? (
          <div className="mt-2 sm:mt-3 flex items-center gap-2 text-xs animate-in slide-in-from-bottom duration-300">
            <div
              className={`w-2 h-2 rounded-full ${
                message.length >= maxLength
                  ? "bg-red-500 animate-pulse"
                  : "bg-amber-500"
              }`}
            />
            <span
              className={
                message.length >= maxLength
                  ? "text-red-500"
                  : "text-amber-500 dark:text-amber-400"
              }
            >
              {maxLength - message.length > 0
                ? `Осталось символов: ${maxLength - message.length}`
                : "Превышен лимит символов"}
            </span>
          </div>
        ) : null}

        {/* Mobile character count */}
        <div className="sm:hidden mt-2 text-right">
          <span className="text-xs text-muted-foreground">
            {message.length}/{maxLength}
          </span>
        </div>

        {/* Typing indicator placeholder */}
        <div className="mt-3 text-xs text-muted-foreground flex items-center gap-2 opacity-0">
          <div className="flex gap-1">
            <div
              className="w-1 h-1 bg-purple-400 rounded-full animate-bounce"
              style={{ animationDelay: "0s" }}
            />
            <div
              className="w-1 h-1 bg-purple-400 rounded-full animate-bounce"
              style={{ animationDelay: "0.1s" }}
            />
            <div
              className="w-1 h-1 bg-purple-400 rounded-full animate-bounce"
              style={{ animationDelay: "0.2s" }}
            />
          </div>
          <span>Пользователь пишет...</span>
        </div>
      </div>
    </div>
  );
};
