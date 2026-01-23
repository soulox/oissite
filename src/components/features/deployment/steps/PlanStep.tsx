'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check } from 'lucide-react'
import { sharedHostingPlans } from '@/lib/config/products'

interface PlanStepProps {
  selectedPlan: { id: string; name: string; price: number; type: string } | null
  onSelect: (plan: { id: string; name: string; price: number; type: string }) => void
}

export function PlanStep({ selectedPlan, onSelect }: PlanStepProps) {
  // Use basic plan for deployment flow
  const basicPlan = sharedHostingPlans.find(p => p.id === 'basic')
  const professionalPlan = sharedHostingPlans.find(p => p.id === 'professional')
  const businessPlan = sharedHostingPlans.find(p => p.id === 'business')

  const plans = [basicPlan, professionalPlan, businessPlan].filter(Boolean)

  return (
    <div className="space-y-6" data-testid="plan-step">
      <div>
        <h2 className="text-2xl font-bold mb-2">Choose Your Hosting Plan</h2>
        <p className="text-muted-foreground">
          Select a hosting plan that fits your needs. You can upgrade later.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          if (!plan) return null
          
          const isSelected = selectedPlan?.id === plan.id
          
          return (
            <Card
              key={plan.id}
              className={`relative transition-all hover:shadow-lg ${
                isSelected
                  ? 'ring-2 ring-primary border-primary'
                  : ''
              }`}
              data-testid={`plan-${plan.id}`}
            >
              {plan.id === 'professional' && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground">Popular</Badge>
                </div>
              )}
              <CardHeader>
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <div className="mt-2">
                  <span className="text-3xl font-bold">${plan.price}</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
                {plan.originalPrice && (
                  <p className="text-sm text-muted-foreground line-through">
                    ${plan.originalPrice}/month
                  </p>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  {plan.features.slice(0, 6).map((feature, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-primary flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full"
                  variant={isSelected ? 'default' : 'outline'}
                  onClick={() => onSelect({
                    id: plan.id,
                    name: plan.name,
                    price: plan.price,
                    type: plan.type,
                  })}
                >
                  {isSelected ? (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      Selected
                    </>
                  ) : (
                    'Select Plan'
                  )}
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {selectedPlan && (
        <div className="p-4 bg-primary/10 rounded-lg" data-testid="selected-plan">
          <p className="text-sm font-medium">
            Selected: <span className="font-bold">{selectedPlan.name}</span> - ${selectedPlan.price}/month
          </p>
        </div>
      )}
    </div>
  )
}
