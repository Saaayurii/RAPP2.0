import { StreamChat } from 'stream-chat';
import { NextRequest, NextResponse } from 'next/server';

// Проверка конфигурации
var apiKey = process.env.NEXT_PUBLIC_STREAM_CHAT_API_KEY;
var apiSecret = process.env.STREAM_CHAT_API_SECRET;

!apiKey ? (() => {
  console.error('Missing NEXT_PUBLIC_STREAM_CHAT_API_KEY environment variable');
})() : null;

!apiSecret ? (() => {
  console.error('Missing STREAM_CHAT_API_SECRET environment variable');  
})() : null;

var serverClient: StreamChat | null = null;

apiKey && apiSecret ? (() => {
  try {
    serverClient = StreamChat.getInstance(apiKey, apiSecret);
    console.log('Stream Chat server client initialized');
  } catch (error) {
    console.error('Failed to initialize Stream Chat client:', error);
  }
})() : null;

export async function POST(request: NextRequest) {
  try {
    console.log('POST /api/stream-token - Request received');
    
    if (!serverClient) {
      console.error('Stream Chat client not initialized');
      return NextResponse.json({ 
        error: 'Stream Chat service unavailable - missing configuration' 
      }, { status: 503 });
    }

    var body;
    try {
      body = await request.json();
      console.log('Request body parsed:', { userId: body.userId, name: body.name });
    } catch (parseError) {
      console.error('Failed to parse request body:', parseError);
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
    
    var { userId, name } = body;
    
    if (!userId) {
      console.error('Missing userId in request');
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    console.log('Creating/updating user:', { userId, name: name || userId });
    
    // Create/update user
    await serverClient!.upsertUser({
      id: userId,
      name: name || userId,
    });
    
    console.log('User upserted successfully');

    // Generate token
    var token = serverClient!.createToken(userId);
    
    console.log('Token created successfully');
    return NextResponse.json({ token });
    
  } catch (error) {
    console.error('Stream token error:', {
      name: error instanceof Error ? error.name : 'Unknown',
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack?.substring(0, 500) : undefined
    });
    
    var errorMessage = error instanceof Error && error.message.includes('network') 
      ? 'Network error connecting to Stream services'
      : 'Failed to create authentication token';
      
    return NextResponse.json({ 
      error: errorMessage,
      details: process.env.NODE_ENV === 'development' ? error instanceof Error ? error.message : 'Unknown error' : undefined
    }, { status: 500 });
  }
}