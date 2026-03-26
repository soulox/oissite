import { Metadata } from 'next'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { DeploymentWizard } from '@/components/features/deployment/DeploymentWizard'

export const metadata: Metadata = {
  title: 'Deploy Website - Quick Website Deployment | OISSite',
  description: 'Deploy your website in minutes using our guided deployment flow with templates.',
  keywords: ['website deployment', 'template', 'quick deploy', 'website setup'],
}

export default function DeployPage() {
  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen">
        <section className="py-8 lg:py-12">
          <div className="container mx-auto px-4 max-w-6xl">
            <DeploymentWizard />
          </div>
        </section>
      </div>
    </ProtectedRoute>
  )
}
