'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, CheckCircle, AlertCircle, Globe, Server, FileText } from 'lucide-react'
import { DeploymentConfig } from '../DeploymentWizard'

interface DeployStepProps {
  deploymentId: string | null
  config: DeploymentConfig
}

type DeploymentStatus = 'pending' | 'in-progress' | 'completed' | 'failed'

export function DeployStep({ deploymentId, config }: DeployStepProps) {
  const [status, setStatus] = useState<DeploymentStatus>('pending')
  const [progress, setProgress] = useState(0)
  const [message, setMessage] = useState('Initializing deployment...')

  useEffect(() => {
    if (!deploymentId) {
      setStatus('failed')
      setMessage('Deployment ID not found')
      return
    }

    // Simulate deployment progress
    setStatus('in-progress')
    
    const steps = [
      { progress: 20, message: 'Setting up hosting environment...' },
      { progress: 40, message: 'Installing template...' },
      { progress: 60, message: 'Configuring domain...' },
      { progress: 80, message: 'Finalizing setup...' },
      { progress: 100, message: 'Deployment complete!' },
    ]

    let currentStep = 0
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        const step = steps[currentStep]
        setProgress(step.progress)
        setMessage(step.message)
        
        if (step.progress === 100) {
          setStatus('completed')
          clearInterval(interval)
        }
        
        currentStep++
      }
    }, 2000) // Update every 2 seconds

    return () => clearInterval(interval)
  }, [deploymentId])

  return (
    <div className="space-y-6" data-testid="deploy-step">
      <div>
        <h2 className="text-2xl font-bold mb-2">Deploying Your Website</h2>
        <p className="text-muted-foreground">
          Please wait while we set up your website. This usually takes 5-10 minutes.
        </p>
      </div>

      <Card data-testid="deployment-progress">
        <CardHeader>
          <CardTitle>Deployment Progress</CardTitle>
          <CardDescription>Deployment ID: {deploymentId || 'N/A'}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>{message}</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className={`h-2.5 rounded-full transition-all duration-500 ${
                  status === 'completed'
                    ? 'bg-green-500'
                    : status === 'failed'
                    ? 'bg-red-500'
                    : 'bg-primary'
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Status Messages */}
          {status === 'in-progress' && (
            <Alert>
              <Loader2 className="h-4 w-4 animate-spin" />
              <AlertDescription>
                {message}
              </AlertDescription>
            </Alert>
          )}

          {status === 'completed' && (
            <Alert className="bg-green-50 border-green-200" data-testid="deployment-complete">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                <strong>Deployment successful!</strong> Your website is now live at{' '}
                <a
                  href={`https://${config.domain}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-medium"
                >
                  {config.domain}
                </a>
              </AlertDescription>
            </Alert>
          )}

          {status === 'failed' && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Deployment failed: {message}. Please contact support or try again.
              </AlertDescription>
            </Alert>
          )}

          {/* Deployment Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium">Template</p>
                <p className="text-xs text-muted-foreground">{config.template?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Globe className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium">Domain</p>
                <p className="text-xs text-muted-foreground">{config.domain}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Server className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium">Plan</p>
                <p className="text-xs text-muted-foreground">{config.plan?.name}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
