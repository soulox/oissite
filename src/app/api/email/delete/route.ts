import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { mailboxes } from '@/lib/stores/mailboxes'

const deleteMailboxSchema = z.object({
  mailboxId: z.string().min(1),
  userId: z.string().min(1),
})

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

    const body = await request.json()
    const validatedData = deleteMailboxSchema.parse(body)

    // Find mailbox
    const mailbox = mailboxes.get(validatedData.mailboxId)

    if (!mailbox) {
      return NextResponse.json(
        { error: 'Mailbox not found' },
        { status: 404 }
      )
    }

    // Verify ownership
    if (mailbox.userId !== validatedData.userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    // Delete mailbox
    mailboxes.delete(validatedData.mailboxId)

    return NextResponse.json({
      success: true,
      message: 'Mailbox deleted successfully',
    })
  } catch (error) {
    console.error('Error deleting mailbox:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to delete mailbox' },
      { status: 500 }
    )
  }
}
