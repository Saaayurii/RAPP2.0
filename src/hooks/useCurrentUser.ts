'use client'

import { useContext } from 'react'
import { AuthContext } from '../components/auth/AuthContextProvider'

export var useCurrentUser = () => {
  try {
    var context = useContext(AuthContext)
    
    if (!context) {
      console.warn('useCurrentUser must be used within AuthContextProvider')
      return { 
        user: null, 
        loading: false, 
        userId: null 
      }
    }

    return {
      user: context.user,
      loading: context.loading,
      userId: context.user?.id || null
    }
  } catch (err) {
    console.warn('useCurrentUser error:', err)
    return { 
      user: null, 
      loading: false, 
      userId: null 
    }
  }
}