import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '../../../actions/auth'
import { StreamChat } from 'stream-chat'
import { prisma } from '../../../../lib/prisma'

export async function POST(request: NextRequest) {
  try {
    var currentUser = await getCurrentUser()
    
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    var currentUserId = currentUser.id

    var { targetUserId, targetUsername } = await request.json()
    console.log('Create DM request:', { targetUserId, targetUsername, currentUserId })

    if (!targetUserId) {
      console.log('Target user ID missing')
      return NextResponse.json({ error: 'Target user ID required' }, { status: 400 })
    }

    // Initialize Stream Chat server client
    var serverClient = StreamChat.getInstance(
      process.env.NEXT_PUBLIC_STREAM_CHAT_API_KEY!,
      process.env.STREAM_CHAT_API_SECRET!
    )
    
    console.log('Stream client initialized')

    // Create users in Stream if they don't exist
    await serverClient.upsertUsers([
      { id: currentUserId, name: currentUser.username },
      { id: targetUserId, name: targetUsername }
    ])
    console.log('Users upserted to Stream')

    // Create or get existing channel between these two users
    var channelId = [currentUserId, targetUserId].sort().join('-')
    console.log('Channel ID:', channelId)
    
    var channel = serverClient.channel('messaging', channelId, {
      members: [currentUserId, targetUserId],
      created_by_id: currentUserId
    })

    await channel.create()
    console.log('Channel created successfully')

    // Return the created channel object that Stream Chat React can use
    var result = { 
      channel: channel,
      channelId: channelId
    }
    
    console.log('Returning result with channel')
    return NextResponse.json(result)

  } catch (error) {
    console.error('Create DM error:', error)
    return NextResponse.json({ error: 'Failed to create direct message' }, { status: 500 })
  }
}