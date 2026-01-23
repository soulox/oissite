import { Metadata } from 'next'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { VPSProvisioning } from '@/components/features/vps/VPSProvisioning'

export const metadata: Metadata = {
  title: 'Provision VPS - Create VPS Instance | OISSite',
  description: 'Provision a new VPS instance with your preferred operating system and SSH key.',
  keywords: ['VPS', 'provision', 'virtual server', 'SSH key', 'cloud server'],
}

export default function VPSProvisionPage() {
  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen">
        <section className="py-8 lg:py-12">
          <div className="container mx-auto px-4 max-w-4xl">
            <VPSProvisioning />
          </div>
        </section>
      </div>
    </ProtectedRoute>
  )
}
