import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { randomUUID } from 'crypto'

const configSchema = z.object({
  minInstances: z.number().int().min(1).max(100),
  maxInstances: z.number().int().min(1).max(100),
  cpuThreshold: z.number().int().min(1).max(100),
  memoryThreshold: z.number().int().min(1).max(100),
  cooldownPeriod: z.number().int().min(60).max(3600),
  enabled: z.boolean(),
  userId: z.string().min(1),
})

// In-memory auto-scaling config store (in production, use a database)
const autoScalingConfigs = new Map<string, {
  id: string
  userId: string
  minInstances: number
  maxInstances: number
  cpuThreshold: number
  memoryThreshold: number
  cooldownPeriod: number
  enabled: boolean
  createdAt: string
  updatedAt: string
}>()

// GET - Get auto-scaling configuration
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

    // Find config for this user
    const config = Array.from(autoScalingConfigs.values())
      .find(c => c.userId === userId)

    return NextResponse.json({
      success: true,
      config: config || null,
    })
  } catch (error) {
    console.error('Error fetching auto-scaling config:', error)
    return NextResponse.json(
      { error: 'Failed to fetch auto-scaling configuration' },
      { status: 500 }
    )
  }
}

// POST - Create or update auto-scaling configuration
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
    const validatedData = configSchema.parse(body)

    // Validate min <= max
    if (validatedData.maxInstances < validatedData.minInstances) {
      return NextResponse.json(
        { error: 'Maximum instances must be greater than or equal to minimum instances' },
        { status: 400 }
      )
    }

    // Find existing config
    const existingConfig = Array.from(autoScalingConfigs.values())
      .find(c => c.userId === validatedData.userId)

    const now = new Date().toISOString()

    if (existingConfig) {
      // Update existing config
      existingConfig.minInstances = validatedData.minInstances
      existingConfig.maxInstances = validatedData.maxInstances
      existingConfig.cpuThreshold = validatedData.cpuThreshold
      existingConfig.memoryThreshold = validatedData.memoryThreshold
      existingConfig.cooldownPeriod = validatedData.cooldownPeriod
      existingConfig.enabled = validatedData.enabled
      existingConfig.updatedAt = now
      autoScalingConfigs.set(existingConfig.id, existingConfig)

      return NextResponse.json({
        success: true,
        message: 'Auto-scaling configuration updated',
        config: existingConfig,
      })
    } else {
      // Create new config
      const configId = randomUUID()
      const newConfig = {
        id: configId,
        userId: validatedData.userId,
        minInstances: validatedData.minInstances,
        maxInstances: validatedData.maxInstances,
        cpuThreshold: validatedData.cpuThreshold,
        memoryThreshold: validatedData.memoryThreshold,
        cooldownPeriod: validatedData.cooldownPeriod,
        enabled: validatedData.enabled,
        createdAt: now,
        updatedAt: now,
      }
      autoScalingConfigs.set(configId, newConfig)

      return NextResponse.json({
        success: true,
        message: 'Auto-scaling configuration created',
        config: newConfig,
      })
    }
  } catch (error) {
    console.error('Error saving auto-scaling config:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to save auto-scaling configuration' },
      { status: 500 }
    )
  }
}

// Export for use in other routes
export { autoScalingConfigs }
