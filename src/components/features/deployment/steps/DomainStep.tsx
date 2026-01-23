'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, CheckCircle, AlertCircle, Globe } from 'lucide-react'

interface DomainStepProps {
  domain: string
  onChange: (domain: string) => void
}

export function DomainStep({ domain, onChange }: DomainStepProps) {
  const [checking, setChecking] = useState(false)
  const [availability, setAvailability] = useState<'available' | 'unavailable' | 'invalid' | null>(null)

  const handleDomainChange = (value: string) => {
    onChange(value)
    setAvailability(null)
  }

  const checkAvailability = async () => {
    if (!domain.trim()) return

    setChecking(true)
    setAvailability(null)

    // Basic domain validation
    const domainRegex = /^[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/
    
    if (!domainRegex.test(domain)) {
      setAvailability('invalid')
      setChecking(false)
      return
    }

    // Simulate domain availability check
    // In production, this would call a real domain API
    setTimeout(() => {
      // Mock: domains ending in .test are unavailable
      const isAvailable = !domain.endsWith('.test')
      setAvailability(isAvailable ? 'available' : 'unavailable')
      setChecking(false)
    }, 1000)
  }

  return (
    <div className="space-y-6" data-testid="domain-step">
      <div>
        <h2 className="text-2xl font-bold mb-2">Choose Your Domain</h2>
        <p className="text-muted-foreground">
          Enter the domain name for your website. You can use an existing domain or register a new one.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Domain Name</CardTitle>
          <CardDescription>Enter your domain (e.g., example.com)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                value={domain}
                onChange={(e) => handleDomainChange(e.target.value)}
                placeholder="example.com"
                data-testid="domain-input"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    checkAvailability()
                  }
                }}
              />
            </div>
            <Button
              onClick={checkAvailability}
              disabled={checking || !domain.trim()}
              data-testid="check-domain-button"
            >
              {checking ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Checking...
                </>
              ) : (
                <>
                  <Globe className="h-4 w-4 mr-2" />
                  Check
                </>
              )}
            </Button>
          </div>

          {availability === 'available' && (
            <Alert data-testid="domain-available">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>{domain}</strong> is available! You can proceed with this domain.
              </AlertDescription>
            </Alert>
          )}

          {availability === 'unavailable' && (
            <Alert variant="destructive" data-testid="domain-unavailable">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>{domain}</strong> is not available. Please try a different domain.
              </AlertDescription>
            </Alert>
          )}

          {availability === 'invalid' && (
            <Alert variant="destructive" data-testid="domain-invalid">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Please enter a valid domain name (e.g., example.com).
              </AlertDescription>
            </Alert>
          )}

          {domain && !availability && (
            <p className="text-sm text-muted-foreground">
              Click "Check" to verify domain availability, or continue if you already own this domain.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
