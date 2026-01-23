import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { readdir, stat } from 'fs/promises'
import { join } from 'path'
import { z } from 'zod'

const listQuerySchema = z.object({
  path: z.string().default('/'),
  userId: z.string().min(1),
})

// For demo purposes, using a base directory
// In production, this would be per-user directories or service-specific paths
const BASE_DIR = process.env.FILE_MANAGER_BASE_DIR || './uploads'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const path = searchParams.get('path') || '/'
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

    const validatedData = listQuerySchema.parse({ path, userId })

    // Sanitize path to prevent directory traversal
    const sanitizedPath = validatedData.path.replace(/\.\./g, '').replace(/^\//, '')
    const fullPath = join(BASE_DIR, userId, sanitizedPath)

    try {
      const entries = await readdir(fullPath, { withFileTypes: true })
      const files = await Promise.all(
        entries.map(async (entry) => {
          const entryPath = join(fullPath, entry.name)
          const stats = await stat(entryPath)
          return {
            name: entry.name,
            path: join(validatedData.path, entry.name).replace(/\\/g, '/'),
            size: stats.size,
            type: entry.isDirectory() ? 'directory' as const : 'file' as const,
            modified: stats.mtime.toISOString(),
          }
        })
      )

      return NextResponse.json({
        success: true,
        files: files.sort((a, b) => {
          // Directories first, then files, both alphabetically
          if (a.type !== b.type) {
            return a.type === 'directory' ? -1 : 1
          }
          return a.name.localeCompare(b.name)
        }),
      })
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        // Directory doesn't exist, return empty list
        return NextResponse.json({
          success: true,
          files: [],
        })
      }
      throw error
    }
  } catch (error) {
    console.error('Error listing files:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to list files' },
      { status: 500 }
    )
  }
}
