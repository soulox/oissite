import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { mailboxes } from '@/lib/stores/mailboxes'

const mailboxesQuerySchema = z.object({
  userId: z.string().min(1),
})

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

    const validatedData = mailboxesQuerySchema.parse({ userId })

    // Get mailboxes for this user
    const userMailboxes = Array.from(mailboxes.values())
      .filter(m => m.userId === validatedData.userId)
      .map(m => ({
        id: m.id,
        email: m.email,
        domain: m.domain,
        quota: m.quota,
        used: m.used,
        status: m.status,
        createdAt: m.createdAt,
      }))

    return NextResponse.json({
      success: true,
      mailboxes: userMailboxes,
    })
  } catch (error) {
    console.error('Error fetching mailboxes:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to fetch mailboxes' },
      { status: 500 }
    )
  }
}

// Export mailboxes map for use in other routes
export { mailboxes }
