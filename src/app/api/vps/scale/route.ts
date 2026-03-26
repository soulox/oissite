import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { vpsInstances } from '@/lib/stores/vps'

const scaleSchema = z.object({
  vpsId: z.string().min(1),
  cpu: z.number().int().min(1).max(8),
  ram: z.number().int().min(2).max(32),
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
    const validatedData = scaleSchema.parse(body)

    // Find VPS instance
    const vps = vpsInstances.get(validatedData.vpsId)

    if (!vps) {
      return NextResponse.json(
        { error: 'VPS instance not found' },
        { status: 404 }
      )
    }

    // Verify ownership
    if (vps.userId !== validatedData.userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    // Check if VPS is in a valid state for scaling
    if (vps.status === 'provisioning') {
      return NextResponse.json(
        { error: 'VPS is still provisioning. Please wait for it to complete.' },
        { status: 400 }
      )
    }

    if (vps.status === 'scaling') {
      return NextResponse.json(
        { error: 'VPS is already being scaled. Please wait for the current operation to complete.' },
        { status: 400 }
      )
    }

    // Update VPS status to scaling
    vps.status = 'scaling'
    vpsInstances.set(validatedData.vpsId, vps)

    // In production, this would:
    // 1. Call VPS provider API to scale resources
    // 2. Handle downtime gracefully (live migration if possible)
    // 3. Update billing
    // 4. Notify user of completion

    // Simulate scaling completion after 10 seconds (for demo)
    // In production, this would be handled by a background job
    setTimeout(() => {
      const updatedVps = vpsInstances.get(validatedData.vpsId)
      if (updatedVps && updatedVps.status === 'scaling') {
        updatedVps.cpu = validatedData.cpu
        updatedVps.ram = validatedData.ram
        updatedVps.status = 'active'
        vpsInstances.set(validatedData.vpsId, updatedVps)
      }
    }, 10000) // 10 seconds for demo (actual scaling may take longer)

    return NextResponse.json({
      success: true,
      message: 'VPS scaling started',
      vps: {
        id: vps.id,
        cpu: validatedData.cpu,
        ram: validatedData.ram,
        status: 'scaling',
      },
    })
  } catch (error) {
    console.error('Error scaling VPS:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to scale VPS' },
      { status: 500 }
    )
  }
}
