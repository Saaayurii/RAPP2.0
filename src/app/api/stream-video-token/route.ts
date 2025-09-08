import { NextRequest, NextResponse } from 'next/server'
import { StreamClient } from '@stream-io/node-sdk'
import { cookies } from 'next/headers'
import { getUserByToken } from '../../../lib/auth'

export var POST = async (request: NextRequest) => {
  try {
    var streamApiKey = process.env.NEXT_PUBLIC_STREAM_VIDEO_API_KEY
    var streamApiSecret = process.env.STREAM_VIDEO_API_SECRET

    !streamApiKey || !streamApiSecret ? (() => {
      return NextResponse.json(
        { error: 'Переменные среды не установлены' },
        { status: 500 }
      )
    })() : null

    // Аутентификация
    var cookieStore = await cookies()
    var authToken = cookieStore.get('auth-token')?.value

    !authToken ? (() => {
      return NextResponse.json(
        { error: 'Пользователь не аутентифицирован' },
        { status: 401 }
      )
    })() : null

    var user = await getUserByToken(authToken!)
    
    !user ? (() => {
      return NextResponse.json(
        { error: 'Недействительный токен' },
        { status: 401 }
      )
    })() : null

    var streamClient = new StreamClient(streamApiKey!, streamApiSecret!)
    
    var expirationTime = Math.floor(Date.now() / 1000) + 60 * 60
    var issuedAt = Math.floor(Date.now() / 1000) - 60

    var token = streamClient.createToken(user.id, expirationTime, issuedAt)

    return NextResponse.json({ token })

  } catch (error) {
    console.error('Ошибка создания Stream видео токена:', error)
    return NextResponse.json(
      { error: 'Не удалось создать токен' },
      { status: 500 }
    )
  }
}