'use client'

/**
 * Order Summary Card Component
 * 
 * Reusable card component that displays order summary with pricing breakdown.
 */

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Check } from 'lucide-react'
import { OrderSummary } from '@/types/order.types'

interface OrderSummaryCardProps {
  summary: OrderSummary
  showGuarantees?: boolean
  className?: string
}

export function OrderSummaryCard({ 
  summary, 
  showGuarantees = true,
  className = '' 
}: OrderSummaryCardProps) {
  return (
    <Card className={`sticky top-4 ${className}`}>
      <CardHeader>
        <CardTitle className="text-lg">Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Order Items */}
        {summary.items.map((item, index) => (
          <div key={index} className="pb-3 border-b">
            <div className="flex justify-between mb-1">
              <span className="font-medium">{item.name}</span>
              <span className="font-semibold">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              {item.billingCycle}
              {item.quantity > 1 && ` x ${item.quantity}`}
            </div>
          </div>
        ))}

        {/* Pricing Breakdown */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Subtotal</span>
            <span>${summary.subtotal.toFixed(2)}</span>
          </div>
          
          {summary.discount && summary.discount > 0 && (
            <div className="flex justify-between text-sm text-green-600">
              <span>Discount</span>
              <span>-${summary.discount.toFixed(2)}</span>
            </div>
          )}
          
          <div className="flex justify-between text-sm">
            <span>Tax ({(summary.taxRate * 100).toFixed(0)}%)</span>
            <span>${summary.tax.toFixed(2)}</span>
          </div>
          
          <div className="border-t pt-2 flex justify-between font-bold text-lg">
            <span>Total</span>
            <span>${summary.total.toFixed(2)} {summary.currency}</span>
          </div>
        </div>

        {/* Guarantees */}
        {showGuarantees && (
          <div className="space-y-2 pt-4 border-t text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Check className="h-3 w-3 text-green-500 flex-shrink-0" />
              <span>99.9% Uptime Guarantee</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-3 w-3 text-green-500 flex-shrink-0" />
              <span>30-Day Money-Back Guarantee</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-3 w-3 text-green-500 flex-shrink-0" />
              <span>24/7 Customer Support</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-3 w-3 text-green-500 flex-shrink-0" />
              <span>Free SSL Certificate</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-3 w-3 text-green-500 flex-shrink-0" />
              <span>Instant Activation</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

