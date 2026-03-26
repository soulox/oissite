import { Metadata } from 'next'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { TicketForm } from '@/components/features/support/TicketForm'
import { TicketList } from '@/components/features/support/TicketList'

export const metadata: Metadata = {
  title: 'Support Tickets - Create & Manage Tickets | OISSite',
  description: 'Create and manage your support tickets. Get help with technical issues, billing questions, and more.',
  keywords: ['support tickets', 'help desk', 'customer support', 'ticket system'],
}

export default function SupportTicketsPage() {
  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen">
        <section className="py-8 lg:py-12">
          <div className="container mx-auto px-4 max-w-6xl space-y-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Support Tickets</h1>
              <p className="text-muted-foreground">
                Create a new ticket or view your existing support requests
              </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <TicketForm />
              <TicketList />
            </div>
          </div>
        </section>
      </div>
    </ProtectedRoute>
  )
}
