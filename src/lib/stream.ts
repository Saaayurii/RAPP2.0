'use server'

import { StreamClient } from '@stream-io/node-sdk'

export var getStreamToken = async (userId: string): Promise<string> => {
  var streamApiKey = process.env.NEXT_PUBLIC_STREAM_VIDEO_API_KEY
  var streamApiSecret = process.env.STREAM_VIDEO_API_SECRET

  console.log('Stream API Key (first 10 chars):', streamApiKey?.substring(0, 10))
  console.log('Stream API Secret exists:', !!streamApiSecret)

  return !streamApiKey || !streamApiSecret 
    ? Promise.reject(new Error('Stream API key или secret не настроены'))
    : new Promise((resolve, reject) => {
        try {
          var streamClient = new StreamClient(streamApiKey, streamApiSecret)

          var expirationTime = Math.floor(Date.now() / 1000) + 60 * 60
          var issuedAt = Math.floor(Date.now() / 1000) - 60

          var token = streamClient.createToken(userId, expirationTime, issuedAt)

          console.log('Successfully generated token for user:', userId)
          console.log('Token first 20 chars:', token.substring(0, 20))

          resolve(token)
        } catch (error) {
          console.error('Error creating Stream token:', error)
          reject(error)
        }
      })
}