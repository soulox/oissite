'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Check, Loader2 } from 'lucide-react'
import { TemplateStep } from './steps/TemplateStep'
import { DomainStep } from './steps/DomainStep'
import { PlanStep } from './steps/PlanStep'
import { ReviewStep } from './steps/ReviewStep'
import { DeployStep } from './steps/DeployStep'

export interface DeploymentConfig {
  template: {
    id: string
    name: string
    description: string
    category: string
  } | null
  domain: string
  plan: {
    id: string
    name: string
    price: number
    type: string
  } | null
}

const steps = [
  { id: 1, name: 'Template', description: 'Choose a template' },
  { id: 2, name: 'Domain', description: 'Select domain' },
  { id: 3, name: 'Plan', description: 'Choose hosting plan' },
  { id: 4, name: 'Review', description: 'Review & confirm' },
  { id: 5, name: 'Deploy', description: 'Deploying...' },
]

export function DeploymentWizard() {
  const [currentStep, setCurrentStep] = useState(1)
  const [config, setConfig] = useState<DeploymentConfig>({
    template: null,
    domain: '',
    plan: null,
  })
  const [deploymentId, setDeploymentId] = useState<string | null>(null)

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleTemplateSelect = (template: DeploymentConfig['template']) => {
    setConfig({ ...config, template })
  }

  const handleDomainChange = (domain: string) => {
    setConfig({ ...config, domain })
  }

  const handlePlanSelect = (plan: DeploymentConfig['plan']) => {
    setConfig({ ...config, plan })
  }

  const handleDeploy = async () => {
    try {
      const response = await fetch('/api/deployment/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      })

      const data = await response.json()

      if (data.success) {
        setDeploymentId(data.deploymentId)
        setCurrentStep(5)
      } else {
        // Handle error
        console.error('Deployment failed:', data.error)
      }
    } catch (error) {
      console.error('Deployment error:', error)
    }
  }

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return config.template !== null
      case 2:
        return config.domain.trim().length > 0
      case 3:
        return config.plan !== null
      case 4:
        return true
      default:
        return false
    }
  }

  return (
    <div className="space-y-6" data-testid="deployment-wizard">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Deploy Your Website</h1>
        <p className="text-muted-foreground">
          Follow our guided 5-step process to deploy your website in minutes
        </p>
      </div>

      {/* Progress Steps */}
      <div className="mb-8" data-testid="deployment-steps">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center flex-1">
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
                  data-testid={`step-${step.id}`}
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
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <Card>
        <CardContent className="p-6 md:p-8">
          {currentStep === 1 && (
            <TemplateStep
              selectedTemplate={config.template}
              onSelect={handleTemplateSelect}
            />
          )}
          {currentStep === 2 && (
            <DomainStep
              domain={config.domain}
              onChange={handleDomainChange}
            />
          )}
          {currentStep === 3 && (
            <PlanStep
              selectedPlan={config.plan}
              onSelect={handlePlanSelect}
            />
          )}
          {currentStep === 4 && (
            <ReviewStep
              config={config}
              onDeploy={handleDeploy}
            />
          )}
          {currentStep === 5 && (
            <DeployStep
              deploymentId={deploymentId}
              config={config}
            />
          )}
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      {currentStep < 5 && (
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 1}
          >
            Back
          </Button>
          <Button
            onClick={handleNext}
            disabled={!canProceed()}
            data-testid="next-step"
          >
            {currentStep === 4 ? 'Deploy' : 'Next'}
          </Button>
        </div>
      )}
    </div>
  )
}
