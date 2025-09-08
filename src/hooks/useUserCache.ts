'use client'

import { useState, useCallback, useRef } from 'react'

interface CacheEntry<T> {
  data: T
  timestamp: number
  expiry: number
}

export var useCache = <T>(defaultExpiry = 30000) => {
  var cacheRef = useRef<Map<string, CacheEntry<T>>>(new Map())

  var get = useCallback((key: string): T | null => {
    var entry = cacheRef.current.get(key)
    return !entry || Date.now() > entry.timestamp + entry.expiry 
      ? null 
      : entry.data
  }, [])

  var set = useCallback((key: string, data: T, customExpiry?: number) => {
    cacheRef.current.set(key, {
      data,
      timestamp: Date.now(),
      expiry: customExpiry || defaultExpiry
    })
  }, [defaultExpiry])

  var clear = useCallback((key?: string) => {
    key ? cacheRef.current.delete(key) : cacheRef.current.clear()
  }, [])

  var has = useCallback((key: string): boolean => {
    var entry = cacheRef.current.get(key)
    return !!entry && Date.now() <= entry.timestamp + entry.expiry
  }, [])

  return { get, set, clear, has }
}

export var useUserCache = () => {
  return useCache(45000)
}