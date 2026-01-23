import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { readFile, stat } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

const BASE_DIR = process.env.FILE_MANAGER_BASE_DIR || './uploads'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const path = searchParams.get('path')
    const userId = searchParams.get('userId')

    if (!path || !userId) {
      return NextResponse.json(
        { error: 'Path and user ID are required' },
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

    // Sanitize path
    const sanitizedPath = path.replace(/\.\./g, '').replace(/^\//, '')
    const fullPath = join(BASE_DIR, userId, sanitizedPath)

    // Verify file exists and is within user directory
    if (!existsSync(fullPath)) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      )
    }

    const fileStats = await stat(fullPath)
    if (fileStats.isDirectory()) {
      return NextResponse.json(
        { error: 'Cannot download a directory' },
        { status: 400 }
      )
    }

    // Read file
    const fileBuffer = await readFile(fullPath)
    const filename = sanitizedPath.split('/').pop() || 'file'

    // Log audit trail
    try {
      await fetch(`${request.nextUrl.origin}/api/files/audit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          action: 'download',
          path: sanitizedPath,
          timestamp: new Date().toISOString(),
        }),
      }).catch(() => {
        // Audit logging is non-blocking
      })
    } catch (e) {
      // Ignore audit errors
    }

    // Return file with appropriate headers
    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(filename)}"`,
        'Content-Length': fileStats.size.toString(),
      },
    })
  } catch (error) {
    console.error('Error downloading file:', error)
    return NextResponse.json(
      { error: 'Failed to download file' },
      { status: 500 }
    )
  }
}
