import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { randomUUID } from 'crypto'

const registerSchema = z.object({
  domain: z.string().min(1),
  whoisPrivacy: z.boolean().default(true),
  userId: z.string().min(1),
})

// In-memory domain store (in production, use a database)
const registeredDomains = new Map<string, {
  id: string
  domain: string
  userId: string
  whoisPrivacy: boolean
  registeredAt: string
  status: 'active' | 'pending'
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
    const validatedData = registerSchema.parse(body)

    // Check if domain is already registered
    const existingDomain = Array.from(registeredDomains.values()).find(
      d => d.domain.toLowerCase() === validatedData.domain.toLowerCase()
    )

    if (existingDomain) {
      return NextResponse.json(
        { error: 'Domain is already registered' },
        { status: 409 }
      )
    }

    // Register domain
    const domainId = randomUUID()
    registeredDomains.set(domainId, {
      id: domainId,
      domain: validatedData.domain,
      userId: validatedData.userId,
      whoisPrivacy: validatedData.whoisPrivacy,
      registeredAt: new Date().toISOString(),
      status: 'active',
    })

    // In production, this would:
    // 1. Call domain registrar API to register the domain
    // 2. Set up DNS records
    // 3. Configure WHOIS privacy if requested
    // 4. Create billing entry

    return NextResponse.json({
      success: true,
      message: 'Domain registered successfully',
      domain: {
        id: domainId,
        domain: validatedData.domain,
        whoisPrivacy: validatedData.whoisPrivacy,
        status: 'active',
      },
    })
  } catch (error) {
    console.error('Error registering domain:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to register domain' },
      { status: 500 }
    )
  }
}

// Export for use in other routes
export { registeredDomains }
