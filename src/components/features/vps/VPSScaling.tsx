'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowUp, 
  ArrowDown,
  Loader2, 
  CheckCircle,
  AlertCircle,
  Server,
  Cpu,
  MemoryStick
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface VPSInstance {
  id: string
  name: string
  cpu: number
  ram: number
  status: string
  ip: string
}

interface ScalingOptions {
  cpu: number[]
  ram: number[]
}

export function VPSScaling() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [vpsInstances, setVpsInstances] = useState<VPSInstance[]>([])
  const [selectedVps, setSelectedVps] = useState<string>('')
  const [newCpu, setNewCpu] = useState<string>('')
  const [newRam, setNewRam] = useState<string>('')
  const [scaling, setScaling] = useState(false)
  const [scaleStatus, setScaleStatus] = useState<'idle' | 'scaling' | 'complete' | 'failed'>('idle')
  const [loading, setLoading] = useState(true)

  const currentVps = vpsInstances.find(v => v.id === selectedVps)

  const scalingOptions: ScalingOptions = {
    cpu: [1, 2, 4, 6, 8],
    ram: [2, 4, 8, 16, 32],
  }

  useEffect(() => {
    if (user?.id) {
      fetchVPSInstances()
    }
  }, [user?.id])

  const fetchVPSInstances = async () => {
    if (!user?.id) return

    try {
      setLoading(true)
      const response = await fetch(`/api/vps/instances?userId=${user.id}`)
      const data = await response.json()

      if (data.success) {
        setVpsInstances(data.instances || [])
        if (data.instances?.length > 0 && !selectedVps) {
          setSelectedVps(data.instances[0].id)
          setNewCpu(data.instances[0].cpu.toString())
          setNewRam(data.instances[0].ram.toString())
        }
      }
    } catch (error) {
      console.error('Failed to fetch VPS instances:', error)
      toast({
        title: 'Error',
        description: 'Failed to load VPS instances',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleScale = async (direction: 'up' | 'down') => {
    if (!selectedVps || !newCpu || !newRam || !user?.id) return

    const cpuValue = parseInt(newCpu)
    const ramValue = parseInt(newRam)

    if (!currentVps) return

    // Validate scaling direction
    if (direction === 'up' && (cpuValue <= currentVps.cpu && ramValue <= currentVps.ram)) {
      toast({
        title: 'Invalid scaling',
        description: 'To scale up, you must increase CPU or RAM',
        variant: 'destructive',
      })
      return
    }

    if (direction === 'down' && (cpuValue >= currentVps.cpu && ramValue >= currentVps.ram)) {
      toast({
        title: 'Invalid scaling',
        description: 'To scale down, you must decrease CPU or RAM',
        variant: 'destructive',
      })
      return
    }

    setScaling(true)
    setScaleStatus('scaling')

    try {
      const response = await fetch('/api/vps/scale', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vpsId: selectedVps,
          cpu: cpuValue,
          ram: ramValue,
          userId: user.id,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setScaleStatus('complete')
        toast({
          title: 'Scaling started',
          description: `VPS resources are being ${direction === 'up' ? 'increased' : 'decreased'}. This may cause brief downtime.`,
        })
        
        // Refresh instances after a delay
        setTimeout(() => {
          fetchVPSInstances()
          setScaleStatus('idle')
        }, 2000)
      } else {
        setScaleStatus('failed')
        toast({
          title: 'Scaling failed',
          description: data.error || 'Failed to scale VPS',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Scaling error:', error)
      setScaleStatus('failed')
      toast({
        title: 'Scaling failed',
        description: 'Network error. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setScaling(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading VPS instances...</span>
      </div>
    )
  }

  if (vpsInstances.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No VPS Instances</CardTitle>
          <CardDescription>You don't have any VPS instances to scale</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Please provision a VPS first before scaling resources.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6" data-testid="vps-scaling">
      <Card>
        <CardHeader>
          <CardTitle>Scale VPS Resources</CardTitle>
          <CardDescription>Adjust CPU and RAM for your VPS instance</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* VPS Selection */}
          <div className="space-y-2">
            <Label htmlFor="vps-select">Select VPS Instance</Label>
            <Select
              value={selectedVps}
              onValueChange={(value) => {
                setSelectedVps(value)
                const vps = vpsInstances.find(v => v.id === value)
                if (vps) {
                  setNewCpu(vps.cpu.toString())
                  setNewRam(vps.ram.toString())
                }
              }}
              data-testid="vps-select"
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {vpsInstances.map((vps) => (
                  <SelectItem key={vps.id} value={vps.id}>
                    {vps.name || vps.id} - {vps.cpu} vCPU, {vps.ram}GB RAM
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Current Resources */}
          {currentVps && (
            <div className="p-4 bg-muted rounded-lg space-y-3">
              <div className="font-medium mb-2">Current Resources</div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="text-sm text-muted-foreground">CPU</div>
                    <div className="font-semibold" data-testid="current-cpu">{currentVps.cpu} vCPU</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <MemoryStick className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="text-sm text-muted-foreground">RAM</div>
                    <div className="font-semibold" data-testid="current-ram">{currentVps.ram} GB</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* New Resources */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="new-cpu">New CPU (vCPU)</Label>
              <Select
                value={newCpu}
                onValueChange={setNewCpu}
                data-testid="new-cpu"
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {scalingOptions.cpu.map((cpu) => (
                    <SelectItem key={cpu} value={cpu.toString()}>
                      {cpu} vCPU
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-ram">New RAM (GB)</Label>
              <Select
                value={newRam}
                onValueChange={setNewRam}
                data-testid="new-ram"
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {scalingOptions.ram.map((ram) => (
                    <SelectItem key={ram} value={ram.toString()}>
                      {ram} GB
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Scale Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={() => handleScale('up')}
              disabled={scaling || !selectedVps || !newCpu || !newRam}
              variant="default"
              className="flex-1"
              data-testid="scale-up"
            >
              {scaling ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Scaling...
                </>
              ) : (
                <>
                  <ArrowUp className="h-4 w-4 mr-2" />
                  Scale Up
                </>
              )}
            </Button>
            <Button
              onClick={() => handleScale('down')}
              disabled={scaling || !selectedVps || !newCpu || !newRam}
              variant="outline"
              className="flex-1"
              data-testid="scale-down"
            >
              {scaling ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Scaling...
                </>
              ) : (
                <>
                  <ArrowDown className="h-4 w-4 mr-2" />
                  Scale Down
                </>
              )}
            </Button>
          </div>

          {/* Scaling Status */}
          {scaleStatus === 'scaling' && (
            <Alert>
              <Loader2 className="h-4 w-4 animate-spin" />
              <AlertDescription>
                Scaling in progress. Your VPS may experience brief downtime during this process.
              </AlertDescription>
            </Alert>
          )}

          {scaleStatus === 'complete' && (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Scaling completed successfully! Resources have been updated.
              </AlertDescription>
            </Alert>
          )}

          {scaleStatus === 'failed' && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Scaling failed. Please try again or contact support.
              </AlertDescription>
            </Alert>
          )}

          {/* Status Badge */}
          {currentVps && (
            <div className="flex items-center justify-center">
              <Badge 
                variant="outline"
                data-testid="scale-status"
                className={scaleStatus === 'complete' ? 'bg-green-100 text-green-800' : ''}
              >
                {scaleStatus === 'idle' ? 'Ready' : 
                 scaleStatus === 'scaling' ? 'Scaling...' : 
                 scaleStatus === 'complete' ? 'Complete' : 'Failed'}
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
