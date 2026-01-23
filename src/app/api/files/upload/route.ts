import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

const MAX_FILE_SIZE = 100 * 1024 * 1024 // 100MB

// For demo purposes
const BASE_DIR = process.env.FILE_MANAGER_BASE_DIR || './uploads'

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

    const formData = await request.formData()
    const file = formData.get('file') as File
    const path = (formData.get('path') as string) || '/'
    const userId = formData.get('userId') as string

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Server-side size validation
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { 
          error: `File size exceeds 100MB limit. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB.`,
          maxSize: MAX_FILE_SIZE,
          fileSize: file.size
        },
        { status: 400 }
      )
    }

    // Sanitize path and filename
    const sanitizedPath = path.replace(/\.\./g, '').replace(/^\//, '')
    const sanitizedFilename = file.name.replace(/\.\./g, '').replace(/\//g, '_')
    
    const userDir = join(BASE_DIR, userId)
    const targetDir = sanitizedPath ? join(userDir, sanitizedPath) : userDir
    const targetPath = join(targetDir, sanitizedFilename)

    // Create directory if it doesn't exist
    if (!existsSync(targetDir)) {
      await mkdir(targetDir, { recursive: true })
    }

    // Check if file already exists
    if (existsSync(targetPath)) {
      return NextResponse.json(
        { error: 'A file with this name already exists' },
        { status: 409 }
      )
    }

    // Write file
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(targetPath, buffer)

    // Log audit trail
    try {
      await fetch(`${request.nextUrl.origin}/api/files/audit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          action: 'upload',
          path: join(sanitizedPath, sanitizedFilename).replace(/\\/g, '/'),
          timestamp: new Date().toISOString(),
        }),
      }).catch(() => {
        // Audit logging is non-blocking
        console.warn('Failed to log audit trail')
      })
    } catch (e) {
      // Ignore audit errors
    }

    return NextResponse.json({
      success: true,
      message: 'File uploaded successfully',
      path: join(sanitizedPath, sanitizedFilename).replace(/\\/g, '/'),
    })
  } catch (error) {
    console.error('Error uploading file:', error)
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    )
  }
}
