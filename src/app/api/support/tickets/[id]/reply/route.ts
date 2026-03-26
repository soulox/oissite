import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { randomUUID } from 'crypto'
import { tickets } from '@/lib/stores/tickets'

const replySchema = z.object({
  message: z.string().min(1),
  userId: z.string().min(1),
  authorType: z.enum(['user', 'agent']).optional().default('user'),
})

// POST - Add reply to ticket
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
    const validatedData = replySchema.parse(body)

    const ticket = tickets.get(params.id)

    if (!ticket) {
      return NextResponse.json(
        { error: 'Ticket not found' },
        { status: 404 }
      )
    }

    // Verify ownership (for user replies)
    if (validatedData.authorType === 'user' && ticket.userId !== validatedData.userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    // Check if ticket is closed
    if (ticket.status === 'closed') {
      return NextResponse.json(
        { error: 'Cannot reply to closed ticket' },
        { status: 400 }
      )
    }

    // Add reply
    const reply = {
      id: randomUUID(),
      message: validatedData.message,
      author: validatedData.authorType === 'agent' ? 'Support Agent' : 'You',
      authorType: validatedData.authorType,
      createdAt: new Date().toISOString(),
    }

    ticket.replies.push(reply)
    ticket.updatedAt = new Date().toISOString()
    
    // Update status if first agent reply
    if (validatedData.authorType === 'agent' && ticket.status === 'open') {
      ticket.status = 'in-progress'
    }

    tickets.set(params.id, ticket)

    // In production, this would:
    // 1. Save reply to database
    // 2. Send email notification to user/agent
    // 3. Update ticket status if needed

    return NextResponse.json({
      success: true,
      message: 'Reply added successfully',
      reply,
    })
  } catch (error) {
    console.error('Error adding reply:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to add reply' },
      { status: 500 }
    )
  }
}
