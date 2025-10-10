'use client'

/**
 * Configuration Step Component
 * 
 * First step of the order process where users select:
 * - Billing cycle
 * - Domain (optional)
 * - Add-ons (optional)
 */

import React, { useState, useEffect } from 'react'
import { useOrder } from '@/contexts/OrderContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Check, ArrowRight } from 'lucide-react'
import { 
  getPlanById, 
  calculatePriceForBillingCycle 
} from '@/lib/config/products'
import { 
  BillingCycle, 
  billingCycleLabels,
  OrderItem,
} from '@/types/order.types'

interface ConfigurationStepProps {
  planId: string
  planType: 'shared' | 'vps' | 'cloud'
}

export function ConfigurationStep({ planId, planType }: ConfigurationStepProps) {
  const { addItem, setCurrentStep, order } = useOrder()
  const [selectedCycle, setSelectedCycle] = useState<BillingCycle>('annually')
  const [domain, setDomain] = useState('')

  const plan = getPlanById(planId, planType)

  useEffect(() => {
    // If coming back to this step and there's already an item, use its values
    if (order.items.length > 0) {
      const existingItem = order.items[0]
      setSelectedCycle(existingItem.billingCycle)
      setDomain(existingItem.domain || '')
    }
  }, [order.items])

  if (!plan) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500">Plan not found</p>
      </div>
    )
  }

  const pricing = calculatePriceForBillingCycle(plan.price, selectedCycle)

  const handleContinue = () => {
    // Create order item
    const orderItem: OrderItem = {
      id: `${plan.id}-${Date.now()}`,
      productType: plan.type,
      planId: plan.id,
      planName: plan.name,
      billingCycle: selectedCycle,
      price: pricing.total,
      quantity: 1,
      domain: domain || undefined,
    }

    // Clear existing items and add new one
    if (order.items.length === 0) {
      addItem(orderItem)
    }

    setCurrentStep(2)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Configure Your {plan.name}</h2>
        <p className="text-muted-foreground">
          Select your billing cycle and customize your hosting package
        </p>
      </div>

      {/* Plan Summary */}
      <Card className="bg-gray-50">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <p className="text-sm text-muted-foreground">
                {plan.type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">${plan.price}</div>
              <div className="text-sm text-muted-foreground">/month</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {plan.features.slice(0, 6).map((feature, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Billing Cycle Selection */}
      <div>
        <Label className="text-base font-semibold mb-3 block">
          Choose Billing Cycle
        </Label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {plan.billingCycles.map((cycle) => {
            const cyclePrice = calculatePriceForBillingCycle(plan.price, cycle)
            const isSelected = selectedCycle === cycle
            const savingsPercent = Math.round((cyclePrice.discount / (cyclePrice.total + cyclePrice.discount)) * 100)

            return (
              <button
                key={cycle}
                onClick={() => setSelectedCycle(cycle)}
                className={`
                  relative p-4 rounded-lg border-2 text-left transition-all
                  ${
                    isSelected
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                {savingsPercent > 0 && (
                  <Badge className="absolute -top-2 -right-2 bg-green-500">
                    Save {savingsPercent}%
                  </Badge>
                )}
                <div className="font-semibold mb-1">{billingCycleLabels[cycle]}</div>
                <div className="text-2xl font-bold mb-1">
                  ${cyclePrice.total.toFixed(2)}
                </div>
                {cyclePrice.discount > 0 && (
                  <div className="text-xs text-muted-foreground line-through">
                    ${(cyclePrice.total + cyclePrice.discount).toFixed(2)}
                  </div>
                )}
                <div className="text-xs text-muted-foreground mt-1">
                  ${(cyclePrice.total / (cycle === 'monthly' ? 1 : cycle === 'quarterly' ? 3 : cycle === 'semiannually' ? 6 : cycle === 'annually' ? 12 : cycle === 'biennially' ? 24 : 36)).toFixed(2)}/month
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Domain Input */}
      {plan.type === 'shared-hosting' && (
        <div>
          <Label htmlFor="domain" className="text-base font-semibold mb-3 block">
            Domain Name (Optional)
          </Label>
          <div className="space-y-2">
            <Input
              id="domain"
              type="text"
              placeholder="example.com"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="max-w-md"
            />
            <p className="text-sm text-muted-foreground">
              You can register a new domain or use an existing one later
            </p>
          </div>
        </div>
      )}

      {/* Order Summary */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-6">
          <h3 className="font-semibold mb-4">Order Summary</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>{plan.name}</span>
              <span className="font-semibold">${pricing.total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Billing Cycle</span>
              <span>{billingCycleLabels[selectedCycle]}</span>
            </div>
            {pricing.discount > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Discount</span>
                <span>-${pricing.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="border-t pt-2 flex justify-between text-lg font-bold">
              <span>Total Today</span>
              <span>${pricing.total.toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Continue Button */}
      <div className="flex justify-end gap-3">
        <Button onClick={handleContinue} size="lg" className="min-w-[200px]">
          Continue to Account Details
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

