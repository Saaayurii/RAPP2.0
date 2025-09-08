'use client'

import { useState, useEffect } from 'react'

interface AuthBackgroundProps {
  mousePos: { x: number; y: number }
  onMouseMove: (e: React.MouseEvent) => void
}

export var AuthBackground = ({ mousePos, onMouseMove }: AuthBackgroundProps) => {
  return (
    <div 
      className="min-h-screen bg-gradient-to-br from-background via-background to-purple-50/20 dark:to-purple-950/20 flex items-center justify-center p-4 relative overflow-hidden"
      onMouseMove={onMouseMove}
    >
      {/* Animated background elements */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-purple-400/20 rounded-full animate-pulse"
            style={{
              left: `${10 + i * 12}%`,
              top: `${15 + i * 10}%`,
              animationDelay: `${i * 0.3}s`,
              transform: `translate(${mousePos.x * 0.01}px, ${mousePos.y * 0.01}px)`
            }}
          />
        ))}
      </div>
    </div>
  )
}