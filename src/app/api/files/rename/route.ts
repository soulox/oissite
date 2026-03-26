import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { rename, existsSync } from 'fs/promises'
import { join, dirname, basename } from 'path'
import { z } from 'zod'

const BASE_DIR = process.env.FILE_MANAGER_BASE_DIR || './uploads'

const renameSchema = z.object({
  oldPath: z.string().min(1),
  newName: z.string().min(1),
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
    const validatedData = renameSchema.parse(body)

    // Sanitize paths
    const sanitizedOldPath = validatedData.oldPath.replace(/\.\./g, '').replace(/^\//, '')
    const sanitizedNewName = validatedData.newName.replace(/\.\./g, '').replace(/\//g, '_')

    const oldFullPath = join(BASE_DIR, validatedData.userId, sanitizedOldPath)
    const newFullPath = join(dirname(oldFullPath), sanitizedNewName)

    // Check if old file exists
    if (!existsSync(oldFullPath)) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      )
    }

    // Check if new name already exists (collision detection)
    if (existsSync(newFullPath)) {
      return NextResponse.json(
        { 
          error: 'A file with this name already exists',
          suggestion: `${basename(sanitizedNewName, '.' + sanitizedNewName.split('.').pop())}_${Date.now()}.${sanitizedNewName.split('.').pop()}`
        },
        { status: 409 }
      )
    }

    // Rename file
    await rename(oldFullPath, newFullPath)

    const newPath = join(dirname(sanitizedOldPath), sanitizedNewName).replace(/\\/g, '/')

    // Log audit trail
    try {
      await fetch(`${request.nextUrl.origin}/api/files/audit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: validatedData.userId,
          action: 'rename',
          path: sanitizedOldPath,
          newPath: newPath,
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
      message: 'File renamed successfully',
      newPath,
    })
  } catch (error) {
    console.error('Error renaming file:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to rename file' },
      { status: 500 }
    )
  }
}
