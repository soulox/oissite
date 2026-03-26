import { Metadata } from 'next'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { VPSScaling } from '@/components/features/vps/VPSScaling'

export const metadata: Metadata = {
  title: 'Scale VPS - Adjust Resources | OISSite',
  description: 'Scale your VPS CPU and RAM resources up or down to match your needs.',
  keywords: ['VPS', 'scale', 'CPU', 'RAM', 'resources', 'upgrade', 'downgrade'],
}

export default function VPSScalePage() {
  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen">
        <section className="py-8 lg:py-12">
          <div className="container mx-auto px-4 max-w-4xl">
            <VPSScaling />
          </div>
        </section>
      </div>
    </ProtectedRoute>
  )
}
