import { Metadata } from 'next'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { FileManager } from '@/components/features/file-manager/FileManager'

export const metadata: Metadata = {
  title: 'File Manager - Manage Your Website Files | OISSite',
  description: 'Upload, download, rename, and delete website files through a secure web interface.',
  keywords: ['file manager', 'file upload', 'file management', 'website files'],
}

export default function FileManagerPage() {
  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen">
        <section className="py-8 lg:py-12">
          <div className="container mx-auto px-4 max-w-6xl">
            <FileManager />
          </div>
        </section>
      </div>
    </ProtectedRoute>
  )
}
