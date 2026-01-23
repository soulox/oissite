'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { DeploymentConfig } from '../DeploymentWizard'
import { Check, Globe, Server, FileText } from 'lucide-react'

interface ReviewStepProps {
  config: DeploymentConfig
  onDeploy: () => void
}

export function ReviewStep({ config, onDeploy }: ReviewStepProps) {
  return (
    <div className="space-y-6" data-testid="review-step">
      <div>
        <h2 className="text-2xl font-bold mb-2">Review Your Deployment</h2>
        <p className="text-muted-foreground">
          Please review your selections before deploying. You can go back to make changes.
        </p>
      </div>

      <Card data-testid="review-summary">
        <CardHeader>
          <CardTitle>Deployment Summary</CardTitle>
          <CardDescription>Review your configuration</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Template */}
          {config.template && (
            <div className="flex items-start gap-4 p-4 border rounded-lg">
              <FileText className="h-5 w-5 text-primary mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold">Template</h3>
                <p className="text-sm text-muted-foreground">{config.template.name}</p>
                <p className="text-xs text-muted-foreground mt-1">{config.template.description}</p>
              </div>
              <Check className="h-5 w-5 text-green-500" />
            </div>
          )}

          {/* Domain */}
          {config.domain && (
            <div className="flex items-start gap-4 p-4 border rounded-lg">
              <Globe className="h-5 w-5 text-primary mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold">Domain</h3>
                <p className="text-sm text-muted-foreground">{config.domain}</p>
              </div>
              <Check className="h-5 w-5 text-green-500" />
            </div>
          )}

          {/* Plan */}
          {config.plan && (
            <div className="flex items-start gap-4 p-4 border rounded-lg">
              <Server className="h-5 w-5 text-primary mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold">Hosting Plan</h3>
                <p className="text-sm text-muted-foreground">
                  {config.plan.name} - ${config.plan.price}/month
                </p>
              </div>
              <Check className="h-5 w-5 text-green-500" />
            </div>
          )}

          {/* Estimated Time */}
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm">
              <strong>Estimated deployment time:</strong> 5-10 minutes for baseline plans
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Your website will be live once deployment completes.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button
          size="lg"
          onClick={onDeploy}
          data-testid="confirm-deploy"
        >
          Deploy Website
        </Button>
      </div>
    </div>
  )
}
