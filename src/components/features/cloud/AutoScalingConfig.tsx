'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { 
  Settings, 
  Loader2, 
  CheckCircle,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Activity
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface AutoScalingConfig {
  id: string
  userId: string
  minInstances: number
  maxInstances: number
  cpuThreshold: number
  memoryThreshold: number
  cooldownPeriod: number // in seconds
  enabled: boolean
  createdAt: string
  updatedAt: string
}

export function AutoScalingConfig() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [config, setConfig] = useState<AutoScalingConfig | null>(null)
  
  const [formData, setFormData] = useState({
    minInstances: 2,
    maxInstances: 10,
    cpuThreshold: 75,
    memoryThreshold: 80,
    cooldownPeriod: 300, // 5 minutes
    enabled: true,
  })

  useEffect(() => {
    if (user?.id) {
      fetchConfig()
    }
  }, [user?.id])

  const fetchConfig = async () => {
    if (!user?.id) return

    try {
      setLoading(true)
      const response = await fetch(`/api/cloud/auto-scaling/config?userId=${user.id}`)
      const data = await response.json()

      if (data.success && data.config) {
        setConfig(data.config)
        setFormData({
          minInstances: data.config.minInstances,
          maxInstances: data.config.maxInstances,
          cpuThreshold: data.config.cpuThreshold,
          memoryThreshold: data.config.memoryThreshold,
          cooldownPeriod: data.config.cooldownPeriod,
          enabled: data.config.enabled,
        })
      }
    } catch (error) {
      console.error('Failed to fetch auto-scaling config:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!user?.id) return

    // Validation
    if (formData.minInstances < 1) {
      toast({
        title: 'Invalid configuration',
        description: 'Minimum instances must be at least 1',
        variant: 'destructive',
      })
      return
    }

    if (formData.maxInstances < formData.minInstances) {
      toast({
        title: 'Invalid configuration',
        description: 'Maximum instances must be greater than or equal to minimum instances',
        variant: 'destructive',
      })
      return
    }

    if (formData.cpuThreshold < 1 || formData.cpuThreshold > 100) {
      toast({
        title: 'Invalid configuration',
        description: 'CPU threshold must be between 1 and 100',
        variant: 'destructive',
      })
      return
    }

    if (formData.memoryThreshold < 1 || formData.memoryThreshold > 100) {
      toast({
        title: 'Invalid configuration',
        description: 'Memory threshold must be between 1 and 100',
        variant: 'destructive',
      })
      return
    }

    if (formData.cooldownPeriod < 60) {
      toast({
        title: 'Invalid configuration',
        description: 'Cooldown period must be at least 60 seconds',
        variant: 'destructive',
      })
      return
    }

    setSaving(true)
    try {
      const response = await fetch('/api/cloud/auto-scaling/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          userId: user.id,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setConfig(data.config)
        toast({
          title: 'Configuration saved',
          description: 'Auto-scaling configuration has been updated successfully.',
        })
      } else {
        toast({
          title: 'Save failed',
          description: data.error || 'Failed to save auto-scaling configuration',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Save error:', error)
      toast({
        title: 'Save failed',
        description: 'Network error. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading configuration...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6" data-testid="auto-scaling-config">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Auto-Scaling Configuration
          </CardTitle>
          <CardDescription>
            Configure automatic scaling based on CPU and memory usage
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Enable/Disable Toggle */}
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div>
              <div className="font-medium">Auto-Scaling</div>
              <div className="text-sm text-muted-foreground">
                Automatically scale instances based on resource usage
              </div>
            </div>
            <Badge variant={formData.enabled ? 'default' : 'secondary'}>
              {formData.enabled ? 'Enabled' : 'Disabled'}
            </Badge>
          </div>

          {/* Instance Limits */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="min-instances">Minimum Instances</Label>
              <Input
                id="min-instances"
                type="number"
                min="1"
                max="100"
                value={formData.minInstances}
                onChange={(e) => setFormData({ ...formData, minInstances: parseInt(e.target.value) || 1 })}
                data-testid="min-instances"
              />
              <p className="text-xs text-muted-foreground">
                Minimum number of instances to maintain
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="max-instances">Maximum Instances</Label>
              <Input
                id="max-instances"
                type="number"
                min="1"
                max="100"
                value={formData.maxInstances}
                onChange={(e) => setFormData({ ...formData, maxInstances: parseInt(e.target.value) || 10 })}
                data-testid="max-instances"
              />
              <p className="text-xs text-muted-foreground">
                Maximum number of instances allowed
              </p>
            </div>
          </div>

          {/* Thresholds */}
          <div className="space-y-4">
            <div className="font-medium">Scaling Thresholds</div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cpu-threshold" className="flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  CPU Threshold (%)
                </Label>
                <Input
                  id="cpu-threshold"
                  type="number"
                  min="1"
                  max="100"
                  value={formData.cpuThreshold}
                  onChange={(e) => setFormData({ ...formData, cpuThreshold: parseInt(e.target.value) || 75 })}
                  data-testid="cpu-threshold"
                />
                <p className="text-xs text-muted-foreground">
                  Scale up when CPU usage exceeds this percentage
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="memory-threshold" className="flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  Memory Threshold (%)
                </Label>
                <Input
                  id="memory-threshold"
                  type="number"
                  min="1"
                  max="100"
                  value={formData.memoryThreshold}
                  onChange={(e) => setFormData({ ...formData, memoryThreshold: parseInt(e.target.value) || 80 })}
                  data-testid="memory-threshold"
                />
                <p className="text-xs text-muted-foreground">
                  Scale up when memory usage exceeds this percentage
                </p>
              </div>
            </div>
          </div>

          {/* Cooldown Period */}
          <div className="space-y-2">
            <Label htmlFor="cooldown-period">Cooldown Period (seconds)</Label>
            <Input
              id="cooldown-period"
              type="number"
              min="60"
              max="3600"
              value={formData.cooldownPeriod}
              onChange={(e) => setFormData({ ...formData, cooldownPeriod: parseInt(e.target.value) || 300 })}
              data-testid="cooldown-period"
            />
            <p className="text-xs text-muted-foreground">
              Minimum time between scaling actions to prevent rapid oscillations (minimum 60 seconds)
            </p>
          </div>

          {/* Info Alert */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Auto-scaling will monitor your instances and automatically adjust capacity based on the thresholds you set. 
              The cooldown period prevents rapid scaling oscillations.
            </AlertDescription>
          </Alert>

          {/* Save Button */}
          <Button
            onClick={handleSave}
            disabled={saving}
            className="w-full"
            size="lg"
            data-testid="save-config"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Save Configuration
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Current Status */}
      {config && (
        <Card>
          <CardHeader>
            <CardTitle>Current Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="text-sm text-muted-foreground">Min Instances</div>
                <div className="text-lg font-semibold">{config.minInstances}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Max Instances</div>
                <div className="text-lg font-semibold">{config.maxInstances}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">CPU Threshold</div>
                <div className="text-lg font-semibold">{config.cpuThreshold}%</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Cooldown</div>
                <div className="text-lg font-semibold">{config.cooldownPeriod}s</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
