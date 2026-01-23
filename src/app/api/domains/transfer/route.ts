import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { randomUUID } from 'crypto'

const transferSchema = z.object({
  domain: z.string().min(1),
  authCode: z.string().min(1),
  userId: z.string().min(1),
})

// In-memory transfer store (in production, use a database)
const transfers = new Map<string, {
  id: string
  domain: string
  userId: string
  status: 'pending' | 'approved' | 'failed'
  reason?: string
  startedAt: string
  completedAt?: string
}>()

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
    const validatedData = transferSchema.parse(body)

    // Check if transfer already exists
    const existingTransfer = Array.from(transfers.values()).find(
      t => t.domain.toLowerCase() === validatedData.domain.toLowerCase() && 
           t.userId === validatedData.userId &&
           t.status === 'pending'
    )

    if (existingTransfer) {
      return NextResponse.json(
        { error: 'A transfer for this domain is already in progress' },
        { status: 409 }
      )
    }

    // Start transfer
    const transferId = randomUUID()
    transfers.set(transferId, {
      id: transferId,
      domain: validatedData.domain,
      userId: validatedData.userId,
      status: 'pending',
      startedAt: new Date().toISOString(),
    })

    // In production, this would:
    // 1. Validate authorization code with current registrar
    // 2. Initiate transfer via registrar API
    // 3. Set up polling for status updates
    // 4. Send email notifications

    // Simulate transfer completion after 2 minutes (for demo)
    setTimeout(() => {
      const transfer = transfers.get(transferId)
      if (transfer && transfer.status === 'pending') {
        // Simulate: 80% success rate
        const success = Math.random() > 0.2
        transfer.status = success ? 'approved' : 'failed'
        transfer.completedAt = new Date().toISOString()
        if (!success) {
          transfer.reason = 'Authorization code invalid or domain locked'
        }
        transfers.set(transferId, transfer)
      }
    }, 120000) // 2 minutes

    return NextResponse.json({
      success: true,
      message: 'Domain transfer started',
      transfer: {
        id: transferId,
        domain: validatedData.domain,
        status: 'pending',
      },
    })
  } catch (error) {
    console.error('Error starting domain transfer:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to start domain transfer' },
      { status: 500 }
    )
  }
}

// GET - List transfers for user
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

    const userTransfers = Array.from(transfers.values())
      .filter(t => t.userId === userId)
      .map(t => ({
        id: t.id,
        domain: t.domain,
        status: t.status,
        reason: t.reason,
        startedAt: t.startedAt,
        completedAt: t.completedAt,
      }))

    return NextResponse.json({
      success: true,
      transfers: userTransfers,
    })
  } catch (error) {
    console.error('Error fetching transfers:', error)
    return NextResponse.json(
      { error: 'Failed to fetch transfers' },
      { status: 500 }
    )
  }
}

// Export for use in other routes
export { transfers }
