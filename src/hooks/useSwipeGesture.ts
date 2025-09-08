'use client'

import { useEffect, useRef, TouchEvent } from 'react'

interface SwipeGestureConfig {
  onSwipeLeft?: () => void
  onSwipeRight?: () => void
  onSwipeUp?: () => void
  onSwipeDown?: () => void
  minSwipeDistance?: number
  enabled?: boolean
}

export function useSwipeGesture({
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  minSwipeDistance = 50,
  enabled = true
}: SwipeGestureConfig) {
  var touchStart = useRef({ x: 0, y: 0 })
  var touchEnd = useRef({ x: 0, y: 0 })

  var handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (!enabled) return
    touchStart.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY
    }
  }

  var handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (!enabled) return
    touchEnd.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY
    }
  }

  var handleTouchEnd = () => {
    if (!enabled) return
    
    var deltaX = touchStart.current.x - touchEnd.current.x
    var deltaY = touchStart.current.y - touchEnd.current.y
    var absX = Math.abs(deltaX)
    var absY = Math.abs(deltaY)

    // Horizontal swipes (prioritize horizontal over vertical)
    if (absX > absY && absX > minSwipeDistance) {
      if (deltaX > 0 && onSwipeLeft) {
        onSwipeLeft()
      } else if (deltaX < 0 && onSwipeRight) {
        onSwipeRight()
      }
    }
    // Vertical swipes
    else if (absY > minSwipeDistance) {
      if (deltaY > 0 && onSwipeUp) {
        onSwipeUp()
      } else if (deltaY < 0 && onSwipeDown) {
        onSwipeDown()
      }
    }
  }

  return {
    onTouchStart: handleTouchStart,
    onTouchMove: handleTouchMove,
    onTouchEnd: handleTouchEnd
  }
}