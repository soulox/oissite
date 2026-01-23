import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { z } from 'zod'

const checkQuerySchema = z.object({
  domain: z.string().min(1),
})

export async function GET(request: NextRequest) {
  try {
    // Domain search is public - no authentication required
    const { searchParams } = new URL(request.url)
    const domain = searchParams.get('domain')

    if (!domain) {
      return NextResponse.json(
        { error: 'Domain is required' },
        { status: 400 }
      )
    }

    const validatedData = checkQuerySchema.parse({ domain })

    // Extract base domain and check multiple TLDs
    const baseDomain = validatedData.domain.replace(/\.(com|net|org|io|co|app|dev|tech|info|biz)$/i, '')
    const tlds = ['.com', '.net', '.org', '.io', '.co', '.app', '.dev', '.tech']
    
    // Simulate domain availability check
    // In production, this would call a real domain registrar API
    const availability = tlds.map(tld => {
      const fullDomain = baseDomain + tld
      // Mock: domains ending in .test are unavailable
      const available = !fullDomain.endsWith('.test')
      return {
        domain: fullDomain,
        available,
        price: Math.floor(Math.random() * 50) + 10,
        reason: available ? undefined : 'Domain is already registered',
      }
    })

    return NextResponse.json({
      success: true,
      availability,
    })
  } catch (error) {
    console.error('Error checking domain availability:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to check domain availability' },
      { status: 500 }
    )
  }
}
