import { Metadata } from 'next'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { DNSManager } from '@/components/features/domains/DNSManager'

export const metadata: Metadata = {
  title: 'DNS Management - Manage DNS Records | OISSite',
  description: 'Manage DNS records for your domain including A, AAAA, CNAME, MX, and TXT records.',
  keywords: ['DNS management', 'DNS records', 'domain DNS', 'DNS configuration'],
}

interface DNSManagementPageProps {
  params: {
    domain: string
  }
}

export default function DNSManagementPage({ params }: DNSManagementPageProps) {
  const domain = decodeURIComponent(params.domain)

  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen">
        <section className="py-8 lg:py-12">
          <div className="container mx-auto px-4 max-w-6xl">
            <DNSManager domain={domain} />
          </div>
        </section>
      </div>
    </ProtectedRoute>
  )
}
