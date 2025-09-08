import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { logoutUser } from '../../../../lib/auth'

export async function POST(request: NextRequest) {
  try {
    var cookieStore = await cookies()
    var token = cookieStore.get('auth-token')?.value
    
    if (token) {
      await logoutUser(token)
    }
    
    cookieStore.delete('auth-token')
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}