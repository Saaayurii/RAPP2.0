'use client'

import { Search } from 'lucide-react'

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  autoFocus?: boolean
  onClear?: () => void
}

export var SearchInput = ({ 
  value, 
  onChange, 
  placeholder = 'Поиск...', 
  className = '',
  autoFocus = false,
  onClear
}: SearchInputProps) => {
  return (
    <div className={`relative ${className}`}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="w-full pl-9 pr-4 py-2 text-sm border-2 border-border rounded-lg
                 bg-background text-foreground placeholder:text-muted-foreground
                 focus:border-accent focus:outline-none pixel-focus"
      />
      {value && onClear ? (
        <button
          onClick={onClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground
                   hover:text-foreground transition-colors"
        >
          ✕
        </button>
      ) : null}
    </div>
  )
}