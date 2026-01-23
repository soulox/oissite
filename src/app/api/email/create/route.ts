import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { randomUUID } from 'crypto'
import { mailboxes } from '@/lib/stores/mailboxes'

const createMailboxSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  userId: z.string().min(1),
})

// Password policy validation
function validatePasswordPolicy(password: string): { valid: boolean; error?: string } {
  if (password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters long' }
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one uppercase letter' }
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one lowercase letter' }
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one number' }
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one special character' }
  }
  return { valid: true }
}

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
    const validatedData = createMailboxSchema.parse(body)

    // Validate password policy
    const passwordValidation = validatePasswordPolicy(validatedData.password)
    if (!passwordValidation.valid) {
      return NextResponse.json(
        { error: passwordValidation.error || 'Password does not meet policy requirements' },
        { status: 400 }
      )
    }

    // Check if email already exists
    const existingMailbox = Array.from(mailboxes.values()).find(
      m => m.email.toLowerCase() === validatedData.email.toLowerCase()
    )

    if (existingMailbox) {
      return NextResponse.json(
        { error: 'A mailbox with this email address already exists' },
        { status: 409 }
      )
    }

    // Extract domain from email
    const domain = validatedData.email.split('@')[1] || ''

    // In production, validate domain ownership here
    // For now, we'll allow any domain

    // Create mailbox
    const mailboxId = randomUUID()
    const mailbox = {
      id: mailboxId,
      email: validatedData.email,
      domain,
      quota: 5000, // 5GB default quota in MB
      used: 0,
      status: 'active' as const,
      createdAt: new Date().toISOString(),
      userId: validatedData.userId,
    }

    mailboxes.set(mailboxId, mailbox)

    return NextResponse.json({
      success: true,
      message: 'Mailbox created successfully',
      mailbox: {
        id: mailbox.id,
        email: mailbox.email,
        domain: mailbox.domain,
        quota: mailbox.quota,
        used: mailbox.used,
        status: mailbox.status,
      },
    })
  } catch (error) {
    console.error('Error creating mailbox:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create mailbox' },
      { status: 500 }
    )
  }
}
