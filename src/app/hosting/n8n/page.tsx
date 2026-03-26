import { Metadata } from 'next'
import { N8nHostingHero } from '@/components/features/hosting/N8nHostingHero'
import { N8nHostingPlans } from '@/components/features/hosting/N8nHostingPlans'
import { N8nHostingFeatures } from '@/components/features/hosting/N8nHostingFeatures'
import { N8nHostingFAQ } from '@/components/features/hosting/N8nHostingFAQ'

export const metadata: Metadata = {
  title: 'n8n Hosting - Workflow Automation Platform | OISSite',
  description: 'Deploy and manage your n8n workflows with our dedicated hosting solution. Unlimited workflows, secure hosting, and reliable automation infrastructure.',
  keywords: ['n8n hosting', 'workflow automation', 'automation hosting', 'n8n cloud', 'workflow platform'],
}

export default function N8nHostingPage() {
  return (
    <div className="flex flex-col">
      <N8nHostingHero />
      <N8nHostingPlans />
      <N8nHostingFeatures />
      <N8nHostingFAQ />
    </div>
  )
}

