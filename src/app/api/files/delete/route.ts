import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { unlink, rmdir, stat } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'
import { z } from 'zod'

const BASE_DIR = process.env.FILE_MANAGER_BASE_DIR || './uploads'

const deleteSchema = z.object({
  path: z.string().min(1),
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
    const validatedData = deleteSchema.parse(body)

    // Sanitize path
    const sanitizedPath = validatedData.path.replace(/\.\./g, '').replace(/^\//, '')
    const fullPath = join(BASE_DIR, validatedData.userId, sanitizedPath)

    // Check if file/directory exists
    if (!existsSync(fullPath)) {
      return NextResponse.json(
        { error: 'File or directory not found' },
        { status: 404 }
      )
    }

    const fileStats = await stat(fullPath)
    const isDirectory = fileStats.isDirectory()

    // Delete file or directory
    if (isDirectory) {
      await rmdir(fullPath, { recursive: true })
    } else {
      await unlink(fullPath)
    }

    // Log audit trail
    try {
      await fetch(`${request.nextUrl.origin}/api/files/audit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: validatedData.userId,
          action: 'delete',
          path: sanitizedPath,
          timestamp: new Date().toISOString(),
        }),
      }).catch(() => {
        // Audit logging is non-blocking
      })
    } catch (e) {
      // Ignore audit errors
    }

    return NextResponse.json({
      success: true,
      message: `${isDirectory ? 'Directory' : 'File'} deleted successfully`,
    })
  } catch (error) {
    console.error('Error deleting file:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to delete file' },
      { status: 500 }
    )
  }
}
