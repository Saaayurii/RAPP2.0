'use client'

interface AvatarProps {
  src?: string
  fallback: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  onClick?: () => void
}

export var Avatar = ({ 
  src, 
  fallback, 
  size = 'md', 
  className = '',
  onClick 
}: AvatarProps) => {
  var sizeClasses = size === 'sm' ? 'w-8 h-8 text-sm' :
                    size === 'lg' ? 'w-16 h-16 text-2xl' :
                    size === 'xl' ? 'w-20 h-20 text-3xl' :
                    'w-12 h-12 text-xl'

  var baseClasses = `rounded-full flex items-center justify-center flex-shrink-0 rabbit-gradient ${sizeClasses}`

  return onClick ? (
    <button 
      className={`${baseClasses} ${className} cursor-pointer hover:scale-105 transition-transform`}
      onClick={onClick}
    >
      {src ? (
        <img 
          src={src} 
          alt="Avatar" 
          className="w-full h-full rounded-full object-cover"
        />
      ) : (
        <span className="text-white font-bold">{fallback}</span>
      )}
    </button>
  ) : (
    <div className={`${baseClasses} ${className}`}>
      {src ? (
        <img 
          src={src} 
          alt="Avatar" 
          className="w-full h-full rounded-full object-cover"
        />
      ) : (
        <span className="text-white font-bold">{fallback}</span>
      )}
    </div>
  )
}