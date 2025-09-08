'use client'

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  text?: string
  className?: string
}

export var LoadingSpinner = ({ 
  size = 'md', 
  text, 
  className = '' 
}: LoadingSpinnerProps) => {
  var sizeClasses = size === 'sm' ? 'w-4 h-4' :
                    size === 'lg' ? 'w-8 h-8' :
                    'w-6 h-6'

  return (
    <div className={`flex items-center gap-2 text-muted-foreground ${className}`}>
      <div className={`${sizeClasses} border-2 border-current border-t-transparent rounded-full animate-spin`} />
      {text ? <span className="text-sm">{text}</span> : null}
    </div>
  )
}