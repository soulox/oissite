import { Metadata } from 'next'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { UnifiedDashboard } from '@/components/features/dashboard/UnifiedDashboard'

export const metadata: Metadata = {
  title: 'Dashboard - Manage Your Services | OISSite',
  description: 'View and manage all your hosting services, domains, and email accounts in one unified dashboard.',
  keywords: ['dashboard', 'services', 'hosting management', 'account overview'],
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen">
        <section className="py-8 lg:py-12">
          <div className="container mx-auto px-4">
            <UnifiedDashboard />
          </div>
        </section>
      </div>
    </ProtectedRoute>
  )
}
