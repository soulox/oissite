'use client'

/**
 * Order Wizard Component
 * 
 * Multi-step order form for hosting products.
 * Guides users through plan selection, customer info, and payment.
 */

import React from 'react'
import { useOrder } from '@/contexts/OrderContext'
import { Card, CardContent } from '@/components/ui/card'
import { Check } from 'lucide-react'
import { ConfigurationStep } from './steps/ConfigurationStep'
import { CustomerInfoStep } from './steps/CustomerInfoStep'
import { ReviewStep } from './steps/ReviewStep'

const steps = [
  { id: 1, name: 'Configuration', description: 'Choose your plan options' },
  { id: 2, name: 'Account Details', description: 'Enter your information' },
  { id: 3, name: 'Review & Payment', description: 'Complete your order' },
]

interface OrderWizardProps {
  planId: string
  planType: 'shared' | 'vps' | 'cloud'
}

export function OrderWizard({ planId, planType }: OrderWizardProps) {
  const { currentStep } = useOrder()

  return (
    <div className="max-w-6xl mx-auto">
      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`
                    w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors
                    ${
                      currentStep > step.id
                        ? 'bg-green-500 border-green-500 text-white'
                        : currentStep === step.id
                        ? 'bg-primary border-primary text-white'
                        : 'bg-white border-gray-300 text-gray-400'
                    }
                  `}
                >
                  {currentStep > step.id ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <span className="text-sm font-semibold">{step.id}</span>
                  )}
                </div>
                <div className="mt-2 text-center">
                  <div
                    className={`
                      text-sm font-medium
                      ${currentStep >= step.id ? 'text-gray-900' : 'text-gray-400'}
                    `}
                  >
                    {step.name}
                  </div>
                  <div className="text-xs text-gray-500 hidden sm:block">
                    {step.description}
                  </div>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`
                    h-0.5 w-full max-w-[100px] mx-4 transition-colors -mt-12
                    ${currentStep > step.id ? 'bg-green-500' : 'bg-gray-300'}
                  `}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <Card>
        <CardContent className="p-6 md:p-8">
          {currentStep === 1 && (
            <ConfigurationStep planId={planId} planType={planType} />
          )}
          {currentStep === 2 && <CustomerInfoStep />}
          {currentStep === 3 && <ReviewStep />}
        </CardContent>
      </Card>
    </div>
  )
}

