import { Metadata } from 'next'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { AutoScalingConfig } from '@/components/features/cloud/AutoScalingConfig'
import { AutoScalingEvents } from '@/components/features/cloud/AutoScalingEvents'

export const metadata: Metadata = {
  title: 'Auto-Scaling - Configure Cloud Auto-Scaling | OISSite',
  description: 'Configure automatic scaling for your cloud workloads based on CPU and memory usage.',
  keywords: ['auto-scaling', 'cloud scaling', 'auto-scale', 'scaling', 'cloud management'],
}

export default function AutoScalingPage() {
  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen">
        <section className="py-8 lg:py-12">
          <div className="container mx-auto px-4 max-w-6xl space-y-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Cloud Auto-Scaling</h1>
              <p className="text-muted-foreground">
                Automatically scale your cloud instances based on resource usage
              </p>
            </div>
            <AutoScalingConfig />
            <AutoScalingEvents />
          </div>
        </section>
      </div>
    </ProtectedRoute>
  )
}
