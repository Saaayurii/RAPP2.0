import { NextRequest, NextResponse } from 'next/server'
import { StreamClient } from '@stream-io/node-sdk'
import { cookies } from 'next/headers'
import jwt from 'jsonwebtoken'

export var POST = async (request: NextRequest) => {
  try {
    var streamApiKey = process.env.NEXT_PUBLIC_STREAM_VIDEO_API_KEY
    var streamApiSecret = process.env.STREAM_CHAT_API_SECRET
    var jwtSecret = process.env.JWT_SECRET

    !streamApiKey || !streamApiSecret || !jwtSecret ? (
      console.error('Отсутствуют необходимые переменные среды для Stream Video')
    ) : null

    !streamApiKey || !streamApiSecret ? (
      NextResponse.json(
        { error: 'Stream API key или secret не установлены' },
        { status: 500 }
      )
    ) : null

    !jwtSecret ? (
      NextResponse.json(
        { error: 'JWT_SECRET не установлен' },
        { status: 500 }
      )
    ) : null

    // Получение токена из cookies
    var cookieStore = await cookies()
    var authToken = cookieStore.get('authToken')?.value

    !authToken ? (
      NextResponse.json(
        { error: 'Пользователь не аутентифицирован' },
        { status: 401 }
      )
    ) : null

    // Декодирование JWT токена для получения user ID
    var decoded = jwt.verify(authToken!, jwtSecret!) as { userId: string }

    !decoded.userId ? (
      NextResponse.json(
        { error: 'Некорректный токен аутентификации' },
        { status: 401 }
      )
    ) : null

    console.log('Генерирую Stream Video токен для пользователя:', decoded.userId)

    var streamClient = new StreamClient(streamApiKey!, streamApiSecret!)
    
    // Время истечения токена (1 час)
    var expirationTime = Math.floor(Date.now() / 1000) + 60 * 60
    var issuedAt = Math.floor(Date.now() / 1000) - 60

    var token = streamClient.createToken(decoded.userId, expirationTime, issuedAt)

    console.log('Stream Video токен успешно сгенерирован')

    return NextResponse.json({ 
      token,
      user_id: decoded.userId 
    })

  } catch (error) {
    console.error('Ошибка генерации Stream Video токена:', error)
    return NextResponse.json(
      { error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    )
  }
}