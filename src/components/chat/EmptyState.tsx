'use client'

import { MessageCircle, Search } from 'lucide-react'

interface EmptyStateProps {
  type: 'no-messages' | 'no-chats' | 'no-search-results'
  searchQuery?: string
  onCreateChat?: () => void
}

export var EmptyState = ({ type, searchQuery, onCreateChat }: EmptyStateProps) => {
  return type === 'no-messages' ? (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rabbit-gradient rounded-full flex items-center justify-center text-2xl mb-4">
        🐰
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">
        Начните общение
      </h3>
      <p className="text-muted-foreground max-w-sm">
        Отправьте первое сообщение и начните диалог с милыми кроликами
      </p>
    </div>
  ) : type === 'no-search-results' ? (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <Search className="w-12 h-12 text-muted-foreground mb-4" />
      <h3 className="text-lg font-semibold text-foreground mb-2">
        Ничего не найдено
      </h3>
      <p className="text-muted-foreground text-sm">
        По запросу "{searchQuery}" чаты не найдены
      </p>
    </div>
  ) : (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <MessageCircle className="w-12 h-12 text-muted-foreground mb-4" />
      <h3 className="text-lg font-semibold text-foreground mb-2">
        Пока нет чатов
      </h3>
      <p className="text-muted-foreground text-sm mb-4">
        Создайте первый чат и начните общение
      </p>
      <button
        className="btn-pixel rabbit-gradient text-white px-6 py-2"
        onClick={onCreateChat}
      >
        Создать чат
      </button>
    </div>
  )
}