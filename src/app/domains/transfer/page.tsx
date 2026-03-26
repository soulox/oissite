import { Metadata } from 'next'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { DomainTransferManager } from '@/components/features/domains/DomainTransferManager'

export const metadata: Metadata = {
  title: 'Domain Transfer - Transfer Your Domain to OISSite',
  description: 'Transfer your domain to OISSite for better management, pricing, and support. Free transfer with no hidden fees.',
  keywords: ['domain transfer', 'transfer domain', 'domain migration', 'domain management'],
}

export default function DomainTransferPage() {
  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen">
        <section className="py-8 lg:py-12">
          <div className="container mx-auto px-4 max-w-6xl">
            <DomainTransferManager />
          </div>
        </section>
      </div>
    </ProtectedRoute>
  )
}
