import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { randomUUID } from 'crypto'
import { tickets, type Ticket } from '@/lib/stores/tickets'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

// POST - Create ticket
export async function POST(request: NextRequest) {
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

    const formData = await request.formData()
    const subject = formData.get('subject') as string
    const description = formData.get('description') as string
    const category = formData.get('category') as string
    const severity = formData.get('severity') as string
    const userId = formData.get('userId') as string

    // Validation
    if (!subject || !description || !category || !severity || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Validate file sizes
    const attachmentFiles = formData.getAll('attachments') as File[]
    const attachments: string[] = []

    for (const file of attachmentFiles) {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: `File "${file.name}" exceeds 10MB limit` },
          { status: 400 }
        )
      }
      // In production, save file to storage and store path
      attachments.push(file.name)
    }

    // Create ticket
    const ticketId = `TICKET-${randomUUID().slice(0, 8).toUpperCase()}`
    const now = new Date().toISOString()

    const ticket: Ticket = {
      id: ticketId,
      subject,
      description,
      category,
      severity,
      status: 'open',
      createdAt: now,
      updatedAt: now,
      userId,
      replies: [],
      attachments,
    }

    tickets.set(ticketId, ticket)

    // In production, this would:
    // 1. Save ticket to database
    // 2. Save attachments to storage
    // 3. Send email notification to support team
    // 4. Create SLA deadline based on severity

    return NextResponse.json({
      success: true,
      message: 'Ticket created successfully',
      ticket: {
        id: ticket.id,
        subject: ticket.subject,
        status: ticket.status,
      },
    })
  } catch (error) {
    console.error('Error creating ticket:', error)
    return NextResponse.json(
      { error: 'Failed to create ticket' },
      { status: 500 }
    )
  }
}

// GET - List tickets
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

    // Get tickets for this user
    const userTickets = Array.from(tickets.values())
      .filter(t => t.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map(t => ({
        id: t.id,
        subject: t.subject,
        category: t.category,
        severity: t.severity,
        status: t.status,
        createdAt: t.createdAt,
        updatedAt: t.updatedAt,
        replyCount: t.replies.length,
      }))

    return NextResponse.json({
      success: true,
      tickets: userTickets,
    })
  } catch (error) {
    console.error('Error fetching tickets:', error)
    return NextResponse.json(
      { error: 'Failed to fetch tickets' },
      { status: 500 }
    )
  }
}
