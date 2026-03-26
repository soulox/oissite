import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { tickets } from '@/lib/stores/tickets'

const closeSchema = z.object({
  userId: z.string().min(1),
})

// POST - Close ticket
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verify authentication
    const cookieStore = await cookies()
    const sessionCookie = await cookieStore.get('auth-session')
    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = closeSchema.parse(body)

    const ticket = tickets.get(params.id)

    if (!ticket) {
      return NextResponse.json(
        { error: 'Ticket not found' },
        { status: 404 }
      )
    }

    // Verify ownership
    if (ticket.userId !== validatedData.userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    // Check if already closed
    if (ticket.status === 'closed') {
      return NextResponse.json(
        { error: 'Ticket is already closed' },
        { status: 400 }
      )
    }

    // Close ticket
    ticket.status = 'closed'
    ticket.updatedAt = new Date().toISOString()
    tickets.set(params.id, ticket)

    // In production, this would:
    // 1. Update ticket in database
    // 2. Send email notification
    // 3. Log closure event

    return NextResponse.json({
      success: true,
      message: 'Ticket closed successfully',
      ticket: {
        id: ticket.id,
        status: ticket.status,
      },
    })
  } catch (error) {
    console.error('Error closing ticket:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to close ticket' },
      { status: 500 }
    )
  }
}
