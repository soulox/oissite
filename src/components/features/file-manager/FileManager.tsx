'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Upload, 
  Download, 
  Trash2, 
  Edit2, 
  FolderOpen,
  File,
  Loader2,
  AlertCircle,
  CheckCircle,
  X,
  RefreshCw
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface FileItem {
  name: string
  path: string
  size: number
  type: 'file' | 'directory'
  modified: string
}

interface RenameDialogState {
  isOpen: boolean
  file: FileItem | null
  newName: string
  error: string | null
}

const MAX_FILE_SIZE = 100 * 1024 * 1024 // 100MB in bytes

export function FileManager() {
  const { user } = useAuth()
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<FileItem[]>([])
  const [currentPath, setCurrentPath] = useState<string>('/')
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [renameDialog, setRenameDialog] = useState<RenameDialogState>({
    isOpen: false,
    file: null,
    newName: '',
    error: null
  })
  const [deleteConfirm, setDeleteConfirm] = useState<FileItem | null>(null)
  const [uploadStatus, setUploadStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const fetchFiles = async (path: string = currentPath) => {
    if (!user?.id) return

    try {
      setLoading(true)
      setError(null)
      const response = await fetch(`/api/files/list?path=${encodeURIComponent(path)}&userId=${user.id}`)
      const data = await response.json()

      if (data.success) {
        setFiles(data.files || [])
        setCurrentPath(path)
      } else {
        setError(data.error || 'Failed to load files')
      }
    } catch (error) {
      console.error('Failed to fetch files:', error)
      setError('Failed to connect to server')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user?.id) {
      fetchFiles()
    }
  }, [user?.id])

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files
    if (!selectedFiles || selectedFiles.length === 0) return

    const file = selectedFiles[0]
    
    // Client-side size validation
    if (file.size > MAX_FILE_SIZE) {
      toast({
        title: 'File too large',
        description: `File size must be less than 100MB. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB.`,
        variant: 'destructive',
      })
      return
    }

    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    formData.append('path', currentPath)
    formData.append('userId', user?.id || '')

    try {
      const response = await fetch('/api/files/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (data.success) {
        setUploadStatus({ type: 'success', message: `File "${file.name}" uploaded successfully.` })
        toast({
          title: 'Upload successful',
          description: `File "${file.name}" uploaded successfully.`,
        })
        await fetchFiles(currentPath)
        // Clear status after 3 seconds
        setTimeout(() => setUploadStatus(null), 3000)
      } else {
        setUploadStatus({ type: 'error', message: data.error || 'Failed to upload file' })
        toast({
          title: 'Upload failed',
          description: data.error || 'Failed to upload file',
          variant: 'destructive',
        })
        // Clear status after 5 seconds
        setTimeout(() => setUploadStatus(null), 5000)
      }
    } catch (error) {
      console.error('Upload error:', error)
      setUploadStatus({ type: 'error', message: 'Network error. Please try again.' })
      toast({
        title: 'Upload failed',
        description: 'Network error. Please try again.',
        variant: 'destructive',
      })
      setTimeout(() => setUploadStatus(null), 5000)
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleDownload = async (file: FileItem) => {
    try {
      const response = await fetch(`/api/files/download?path=${encodeURIComponent(file.path)}&userId=${user?.id}`)
      
      if (!response.ok) {
        throw new Error('Download failed')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = file.name
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast({
        title: 'Download started',
        description: `Downloading "${file.name}"...`,
      })
    } catch (error) {
      console.error('Download error:', error)
      toast({
        title: 'Download failed',
        description: 'Failed to download file',
        variant: 'destructive',
      })
    }
  }

  const handleRename = async () => {
    if (!renameDialog.file || !renameDialog.newName.trim()) {
      setRenameDialog({ ...renameDialog, error: 'File name is required' })
      return
    }

    // Check for collision
    const existingFile = files.find(
      f => f.name === renameDialog.newName && f.path === renameDialog.file?.path && f !== renameDialog.file
    )

    if (existingFile) {
      setRenameDialog({ ...renameDialog, error: 'A file with this name already exists' })
      return
    }

    try {
      const response = await fetch('/api/files/rename', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oldPath: renameDialog.file.path,
          newName: renameDialog.newName.trim(),
          userId: user?.id,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: 'File renamed',
          description: `File renamed to "${renameDialog.newName}"`,
        })
        setRenameDialog({ isOpen: false, file: null, newName: '', error: null })
        await fetchFiles(currentPath)
      } else {
        setRenameDialog({ ...renameDialog, error: data.error || 'Failed to rename file' })
      }
    } catch (error) {
      console.error('Rename error:', error)
      setRenameDialog({ ...renameDialog, error: 'Network error. Please try again.' })
    }
  }

  const handleDelete = async () => {
    if (!deleteConfirm) return

    try {
      const response = await fetch('/api/files/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: deleteConfirm.path,
          userId: user?.id,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: 'File deleted',
          description: `"${deleteConfirm.name}" has been deleted.`,
        })
        setDeleteConfirm(null)
        await fetchFiles(currentPath)
      } else {
        toast({
          title: 'Delete failed',
          description: data.error || 'Failed to delete file',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Delete error:', error)
      toast({
        title: 'Delete failed',
        description: 'Network error. Please try again.',
        variant: 'destructive',
      })
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="space-y-6" data-testid="file-manager">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">File Manager</h1>
          <p className="text-muted-foreground">
            Manage your website files: upload, download, rename, and delete
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            onClick={() => fetchFiles(currentPath)} 
            variant="outline" 
            size="sm"
            data-testid="refresh-files"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button 
            onClick={() => fileInputRef.current?.click()} 
            disabled={uploading}
            data-testid="upload-button"
          >
            <Upload className="h-4 w-4 mr-2" />
            {uploading ? 'Uploading...' : 'Upload File'}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileSelect}
            data-testid="file-input"
          />
        </div>
      </div>

      {/* Current Path */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <FolderOpen className="h-4 w-4" />
        <span data-testid="current-path">{currentPath}</span>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive" data-testid="file-manager-error">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Files List */}
      <Card>
        <CardHeader>
          <CardTitle>Files</CardTitle>
          <CardDescription>Click on a directory to navigate, or use actions to manage files</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12" data-testid="files-loading">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">Loading files...</span>
            </div>
          ) : files.length === 0 ? (
            <div className="text-center py-12" data-testid="no-files">
              <FolderOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Files Found</h3>
              <p className="text-muted-foreground mb-4">
                This directory is empty. Upload a file to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-2" data-testid="files-list">
              {files.map((file) => (
                <div
                  key={file.path}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                  data-testid="file-item"
                >
                  <div className="flex items-center gap-3 flex-1">
                    {file.type === 'directory' ? (
                      <FolderOpen className="h-5 w-5 text-blue-600" />
                    ) : (
                      <File className="h-5 w-5 text-gray-600" />
                    )}
                    <div className="flex-1">
                      <div className="font-medium">{file.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {file.type === 'file' && formatFileSize(file.size)} • {formatDate(file.modified)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {file.type === 'file' && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDownload(file)}
                          data-testid="download-button"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setRenameDialog({ isOpen: true, file, newName: file.name, error: null })}
                          data-testid="rename-button"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteConfirm(file)}
                          data-testid="delete-button"
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </>
                    )}
                    {file.type === 'directory' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => fetchFiles(file.path)}
                        data-testid="navigate-directory"
                      >
                        Open
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rename Dialog */}
      {renameDialog.isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" data-testid="rename-dialog">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Rename File</CardTitle>
              <CardDescription>Enter a new name for "{renameDialog.file?.name}"</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                value={renameDialog.newName}
                onChange={(e) => setRenameDialog({ ...renameDialog, newName: e.target.value, error: null })}
                placeholder="Enter new file name"
                data-testid="new-filename"
              />
              {renameDialog.error && (
                <Alert variant="destructive" data-testid="collision-warning">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{renameDialog.error}</AlertDescription>
                </Alert>
              )}
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setRenameDialog({ isOpen: false, file: null, newName: '', error: null })}
                >
                  Cancel
                </Button>
                <Button onClick={handleRename} data-testid="confirm-rename">
                  Rename
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" data-testid="delete-confirmation">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Delete File</CardTitle>
              <CardDescription>
                Are you sure you want to delete "{deleteConfirm.name}"? This action cannot be undone.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
                  Cancel
                </Button>
                <Button variant="destructive" onClick={handleDelete} data-testid="confirm-delete">
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Upload Success/Error Messages */}
      {uploadStatus && (
        <Alert 
          variant={uploadStatus.type === 'success' ? 'default' : 'destructive'}
          data-testid={uploadStatus.type === 'success' ? 'upload-success' : 'upload-error'}
        >
          {uploadStatus.type === 'success' ? (
            <CheckCircle className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <AlertDescription>{uploadStatus.message}</AlertDescription>
        </Alert>
      )}
    </div>
  )
}
