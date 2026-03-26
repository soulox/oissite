import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { writeFile, readFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'
import { z } from 'zod'

const BASE_DIR = process.env.FILE_MANAGER_BASE_DIR || './uploads'
const AUDIT_LOG_DIR = join(BASE_DIR, '.audit')

const auditSchema = z.object({
  userId: z.string().min(1),
  action: z.enum(['upload', 'download', 'rename', 'delete']),
  path: z.string(),
  newPath: z.string().optional(),
  timestamp: z.string(),
})

interface AuditLogEntry {
  userId: string
  action: 'upload' | 'download' | 'rename' | 'delete'
  path: string
  newPath?: string
  timestamp: string
}

// POST - Log an audit entry
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = auditSchema.parse(body)

    // Ensure audit log directory exists
    if (!existsSync(AUDIT_LOG_DIR)) {
      await mkdir(AUDIT_LOG_DIR, { recursive: true })
    }

    const auditLogPath = join(AUDIT_LOG_DIR, `${validatedData.userId}.json`)
    
    // Read existing logs
    let logs: AuditLogEntry[] = []
    if (existsSync(auditLogPath)) {
      try {
        const existingData = await readFile(auditLogPath, 'utf-8')
        logs = JSON.parse(existingData)
      } catch (e) {
        // If file is corrupted, start fresh
        logs = []
      }
    }

    // Add new log entry
    logs.push({
      userId: validatedData.userId,
      action: validatedData.action,
      path: validatedData.path,
      newPath: validatedData.newPath,
      timestamp: validatedData.timestamp,
    })

    // Keep only last 1000 entries per user
    if (logs.length > 1000) {
      logs = logs.slice(-1000)
    }

    // Write back to file
    await writeFile(auditLogPath, JSON.stringify(logs, null, 2))

    return NextResponse.json({
      success: true,
      message: 'Audit log entry created',
    })
  } catch (error) {
    console.error('Error logging audit:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    // Don't fail the request if audit logging fails
    return NextResponse.json({
      success: false,
      error: 'Failed to log audit entry',
    }, { status: 500 })
  }
}

// GET - Retrieve audit logs (admin only in production)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    // Verify authentication
    const cookieStore = await cookies()
    const sessionCookie = await cookieStore.get('auth-session')
    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    const auditLogPath = join(AUDIT_LOG_DIR, `${userId}.json`)

    if (!existsSync(auditLogPath)) {
      return NextResponse.json({
        success: true,
        logs: [],
      })
    }

    const logsData = await readFile(auditLogPath, 'utf-8')
    const logs: AuditLogEntry[] = JSON.parse(logsData)

    return NextResponse.json({
      success: true,
      logs: logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()),
    })
  } catch (error) {
    console.error('Error retrieving audit logs:', error)
    return NextResponse.json(
      { error: 'Failed to retrieve audit logs' },
      { status: 500 }
    )
  }
}
