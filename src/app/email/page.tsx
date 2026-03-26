import { Metadata } from 'next'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { EmailManagement } from '@/components/features/email/EmailManagement'

export const metadata: Metadata = {
  title: 'Email Management - Manage Your Email Accounts | OISSite',
  description: 'Create, manage, and delete email accounts for your domains.',
  keywords: ['email management', 'mailbox', 'email accounts', 'email hosting'],
}

export default function EmailPage() {
  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen">
        <section className="py-8 lg:py-12">
          <div className="container mx-auto px-4 max-w-6xl">
            <EmailManagement />
          </div>
        </section>
      </div>
    </ProtectedRoute>
  )
}
