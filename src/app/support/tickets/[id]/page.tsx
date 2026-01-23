import { Metadata } from 'next'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { TicketDetail } from '@/components/features/support/TicketDetail'

export const metadata: Metadata = {
  title: 'Ticket Details - Support Ticket | OISSite',
  description: 'View and manage your support ticket details.',
  keywords: ['support ticket', 'ticket details', 'help desk'],
}

interface TicketDetailPageProps {
  params: {
    id: string
  }
}

export default function TicketDetailPage({ params }: TicketDetailPageProps) {
  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen">
        <section className="py-8 lg:py-12">
          <div className="container mx-auto px-4 max-w-4xl">
            <TicketDetail ticketId={params.id} />
          </div>
        </section>
      </div>
    </ProtectedRoute>
  )
}
