import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { randomUUID } from 'crypto'
import { vpsInstances, type VPSInstance } from '@/lib/stores/vps'

const provisionSchema = z.object({
  osImage: z.string().min(1),
  sshPublicKey: z.string().min(1),
  userId: z.string().min(1),
})

// Valid OS images
const validOSImages = [
  'ubuntu-22.04',
  'ubuntu-20.04',
  'centos-9',
  'centos-8',
  'debian-12',
  'debian-11',
]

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
    const validatedData = provisionSchema.parse(body)

    // Validate OS image
    if (!validOSImages.includes(validatedData.osImage)) {
      return NextResponse.json(
        { error: 'Invalid OS image' },
        { status: 400 }
      )
    }

    // Validate SSH key format (basic check)
    if (!validatedData.sshPublicKey.trim().startsWith('ssh-rsa ') &&
        !validatedData.sshPublicKey.trim().startsWith('ssh-ed25519 ') &&
        !validatedData.sshPublicKey.trim().startsWith('ecdsa-sha2-')) {
      return NextResponse.json(
        { error: 'Invalid SSH public key format' },
        { status: 400 }
      )
    }

    // Create VPS instance
    const vpsId = randomUUID()
    const now = new Date().toISOString()
    
    // Generate a mock IP address
    const ip = `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`

    vpsInstances.set(vpsId, {
      id: vpsId,
      userId: validatedData.userId,
      osImage: validatedData.osImage,
      sshPublicKey: validatedData.sshPublicKey,
      ip,
      status: 'provisioning',
      cpu: 2, // Default
      ram: 4, // Default
      createdAt: now,
    })

    // In production, this would:
    // 1. Call VPS provider API to create instance
    // 2. Install OS image
    // 3. Configure SSH key
    // 4. Set up networking
    // 5. Return instance details

    // Simulate provisioning completion after 30 seconds (for demo)
    // In production, this would be handled by a background job
    setTimeout(() => {
      const vps = vpsInstances.get(vpsId)
      if (vps && vps.status === 'provisioning') {
        vps.status = 'active'
        vps.provisionedAt = new Date().toISOString()
        vpsInstances.set(vpsId, vps)
      }
    }, 30000) // 30 seconds for demo (15 minutes in production)

    return NextResponse.json({
      success: true,
      message: 'VPS provisioning started',
      vps: {
        id: vpsId,
        ip,
        status: 'provisioning',
      },
    })
  } catch (error) {
    console.error('Error provisioning VPS:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to provision VPS' },
      { status: 500 }
    )
  }
}
