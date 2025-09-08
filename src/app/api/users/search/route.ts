import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '../../../actions/auth'
import { prisma } from '../../../../lib/prisma'

export async function POST(request: NextRequest) {
  try {
    var currentUser = await getCurrentUser()
    
    if (!currentUser) {
      console.log('No current user found')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    var currentUserId = currentUser.id

    var { query } = await request.json()
    console.log('Search query:', query, 'Current user ID:', currentUserId)

    if (!query || query.trim().length < 2) {
      console.log('Query too short or empty')
      return NextResponse.json([])
    }

    var users = await prisma.user.findMany({
      where: {
        AND: [
          {
            id: {
              not: currentUserId
            }
          },
          {
            OR: [
              {
                username: {
                  contains: query.trim(),
                  mode: 'insensitive'
                }
              },
              {
                email: {
                  contains: query.trim(),
                  mode: 'insensitive'
                }
              }
            ]
          }
        ]
      },
      select: {
        id: true,
        username: true,
        email: true,
        createdAt: true
      },
      take: 10,
      orderBy: {
        username: 'asc'
      }
    })

    console.log('Found users:', users.length, users)
    return NextResponse.json(users)

  } catch (error) {
    console.error('User search error:', error)
    return NextResponse.json({ error: 'Search failed' }, { status: 500 })
  }
}