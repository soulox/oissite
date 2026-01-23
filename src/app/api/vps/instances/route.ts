import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { vpsInstances } from '@/lib/stores/vps'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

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

    // Get VPS instances for this user
    const instances = Array.from(vpsInstances.values())
      .filter(vps => vps.userId === userId)
      .map(vps => ({
        id: vps.id,
        name: `VPS-${vps.id.slice(0, 8)}`,
        osImage: vps.osImage,
        ip: vps.ip,
        status: vps.status,
        cpu: vps.cpu,
        ram: vps.ram,
        createdAt: vps.createdAt,
        provisionedAt: vps.provisionedAt,
      }))

    return NextResponse.json({
      success: true,
      instances,
    })
  } catch (error) {
    console.error('Error fetching VPS instances:', error)
    return NextResponse.json(
      { error: 'Failed to fetch VPS instances' },
      { status: 500 }
    )
  }
}
