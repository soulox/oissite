import { Metadata } from 'next'
import { DomainSearchManager } from '@/components/features/domains/DomainSearchManager'

export const metadata: Metadata = {
  title: 'Domain Search - Find Your Perfect Domain | OISSite',
  description: 'Search and register your perfect domain name. Check availability instantly and secure your online identity with our domain registration services.',
  keywords: ['domain search', 'domain registration', 'domain names', 'buy domain', 'domain availability'],
}

export default function DomainSearchPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <section className="py-8 lg:py-12">
        <div className="container mx-auto px-4 max-w-6xl">
          <DomainSearchManager />
        </div>
      </section>
    </div>
  )
}
