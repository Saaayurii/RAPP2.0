import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getUserByToken } from '../../../../lib/auth'

export async function GET(request: NextRequest) {
  try {
    var cookieStore = await cookies()
    var token = cookieStore.get('auth-token')?.value
    
    if (!token) {
      return NextResponse.json(null, { status: 401 })
    }
    
    var user = await getUserByToken(token)
    
    if (!user) {
      return NextResponse.json(null, { status: 401 })
    }
    
    return NextResponse.json(user)
  } catch (error) {
    console.error('Auth check error:', error)
    return NextResponse.json(null, { status: 500 })
  }
}