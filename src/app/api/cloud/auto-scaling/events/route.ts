import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { scalingEvents } from '@/lib/stores/auto-scaling'

// GET - Get scaling events
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const limit = parseInt(searchParams.get('limit') || '50')

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Verify authentication
    const cookieStore = await cookies()
    const sessionCookie = await cookieStore.get('auth-session')
    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get events for this user, sorted by timestamp (newest first)
    const userEvents = Array.from(scalingEvents.values())
      .filter(e => e.userId === userId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit)
      .map(e => ({
        id: e.id,
        action: e.action,
        reason: e.reason,
        instancesBefore: e.instancesBefore,
        instancesAfter: e.instancesAfter,
        cpuUsage: e.cpuUsage,
        memoryUsage: e.memoryUsage,
        timestamp: e.timestamp,
        status: e.status,
      }))

    return NextResponse.json({
      success: true,
      events: userEvents,
    })
  } catch (error) {
    console.error('Error fetching scaling events:', error)
    return NextResponse.json(
      { error: 'Failed to fetch scaling events' },
      { status: 500 }
    )
  }
}
