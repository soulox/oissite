'use client'

/**
 * Cloud Hosting Order Page
 * 
 * Order page for cloud hosting plans with multi-step wizard.
 */

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { OrderProvider } from '@/contexts/OrderContext'
import { OrderWizard } from '@/components/order/OrderWizard'
import { Loader2 } from 'lucide-react'

function OrderPageContent() {
  const searchParams = useSearchParams()
  const planId = searchParams.get('plan') || 'starter'

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Order Cloud Hosting</h1>
            <p className="text-muted-foreground">
              Complete your order in just a few simple steps
            </p>
          </div>

          {/* Order Wizard */}
          <OrderWizard planId={planId} planType="cloud" />
        </div>
      </div>
    </div>
  )
}

export default function CloudHostingOrderPage() {
  return (
    <OrderProvider>
      <Suspense
        fallback={
          <div className="flex items-center justify-center min-h-screen">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        }
      >
        <OrderPageContent />
      </Suspense>
    </OrderProvider>
  )
}

