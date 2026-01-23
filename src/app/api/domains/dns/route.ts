import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { randomUUID } from 'crypto'

const dnsQuerySchema = z.object({
  domain: z.string().min(1),
  userId: z.string().min(1),
})

const dnsRecordSchema = z.object({
  type: z.enum(['A', 'AAAA', 'CNAME', 'MX', 'TXT']),
  name: z.string(),
  value: z.string().min(1),
  ttl: z.number().int().min(60).max(86400),
  priority: z.number().int().optional(),
})

// In-memory DNS store (in production, use a database)
const dnsRecords = new Map<string, {
  id: string
  domain: string
  userId: string
  type: 'A' | 'AAAA' | 'CNAME' | 'MX' | 'TXT'
  name: string
  value: string
  ttl: number
  priority?: number
  createdAt: string
  updatedAt: string
}>()

// GET - List DNS records
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const domain = searchParams.get('domain')
    const userId = searchParams.get('userId')

    if (!domain || !userId) {
      return NextResponse.json(
        { error: 'Domain and user ID are required' },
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

    const validatedData = dnsQuerySchema.parse({ domain, userId })

    // Get DNS records for this domain and user
    const records = Array.from(dnsRecords.values())
      .filter(r => r.domain.toLowerCase() === validatedData.domain.toLowerCase() && 
                   r.userId === validatedData.userId)
      .map(r => ({
        id: r.id,
        type: r.type,
        name: r.name,
        value: r.value,
        ttl: r.ttl,
        priority: r.priority,
      }))

    return NextResponse.json({
      success: true,
      records,
    })
  } catch (error) {
    console.error('Error fetching DNS records:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to fetch DNS records' },
      { status: 500 }
    )
  }
}

// POST - Add DNS record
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
    const { domain, record, userId } = body

    if (!domain || !record || !userId) {
      return NextResponse.json(
        { error: 'Domain, record, and user ID are required' },
        { status: 400 }
      )
    }

    const validatedRecord = dnsRecordSchema.parse(record)

    // Create DNS record
    const recordId = randomUUID()
    const now = new Date().toISOString()
    
    dnsRecords.set(recordId, {
      id: recordId,
      domain: domain.toLowerCase(),
      userId,
      type: validatedRecord.type,
      name: validatedRecord.name,
      value: validatedRecord.value,
      ttl: validatedRecord.ttl,
      priority: validatedRecord.priority,
      createdAt: now,
      updatedAt: now,
    })

    // In production, this would:
    // 1. Validate DNS record format
    // 2. Update DNS provider via API
    // 3. Wait for propagation
    // 4. Return updated records

    return NextResponse.json({
      success: true,
      message: 'DNS record added successfully',
      record: {
        id: recordId,
        type: validatedRecord.type,
        name: validatedRecord.name,
        value: validatedRecord.value,
        ttl: validatedRecord.ttl,
        priority: validatedRecord.priority,
      },
    })
  } catch (error) {
    console.error('Error adding DNS record:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to add DNS record' },
      { status: 500 }
    )
  }
}

// PUT - Update DNS record
export async function PUT(request: NextRequest) {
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
    const { domain, recordId, record, userId } = body

    if (!domain || !recordId || !record || !userId) {
      return NextResponse.json(
        { error: 'Domain, record ID, record, and user ID are required' },
        { status: 400 }
      )
    }

    const existingRecord = dnsRecords.get(recordId)

    if (!existingRecord) {
      return NextResponse.json(
        { error: 'DNS record not found' },
        { status: 404 }
      )
    }

    // Verify ownership
    if (existingRecord.userId !== userId || 
        existingRecord.domain.toLowerCase() !== domain.toLowerCase()) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const validatedRecord = dnsRecordSchema.parse(record)

    // Update DNS record
    dnsRecords.set(recordId, {
      ...existingRecord,
      type: validatedRecord.type,
      name: validatedRecord.name,
      value: validatedRecord.value,
      ttl: validatedRecord.ttl,
      priority: validatedRecord.priority,
      updatedAt: new Date().toISOString(),
    })

    return NextResponse.json({
      success: true,
      message: 'DNS record updated successfully',
    })
  } catch (error) {
    console.error('Error updating DNS record:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to update DNS record' },
      { status: 500 }
    )
  }
}

// DELETE - Delete DNS record
export async function DELETE(request: NextRequest) {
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
    const { domain, recordId, userId } = body

    if (!domain || !recordId || !userId) {
      return NextResponse.json(
        { error: 'Domain, record ID, and user ID are required' },
        { status: 400 }
      )
    }

    const existingRecord = dnsRecords.get(recordId)

    if (!existingRecord) {
      return NextResponse.json(
        { error: 'DNS record not found' },
        { status: 404 }
      )
    }

    // Verify ownership
    if (existingRecord.userId !== userId || 
        existingRecord.domain.toLowerCase() !== domain.toLowerCase()) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    // Delete DNS record
    dnsRecords.delete(recordId)

    return NextResponse.json({
      success: true,
      message: 'DNS record deleted successfully',
    })
  } catch (error) {
    console.error('Error deleting DNS record:', error)
    return NextResponse.json(
      { error: 'Failed to delete DNS record' },
      { status: 500 }
    )
  }
}
