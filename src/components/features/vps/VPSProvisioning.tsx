'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { 
  Server, 
  Loader2, 
  CheckCircle,
  AlertCircle,
  Key,
  Upload
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface OSImage {
  id: string
  name: string
  version: string
  description: string
}

const osImages: OSImage[] = [
  { id: 'ubuntu-22.04', name: 'Ubuntu', version: '22.04 LTS', description: 'Latest LTS release' },
  { id: 'ubuntu-20.04', name: 'Ubuntu', version: '20.04 LTS', description: 'Previous LTS release' },
  { id: 'centos-9', name: 'CentOS', version: '9 Stream', description: 'Enterprise Linux' },
  { id: 'centos-8', name: 'CentOS', version: '8 Stream', description: 'Previous version' },
  { id: 'debian-12', name: 'Debian', version: '12 (Bookworm)', description: 'Stable release' },
  { id: 'debian-11', name: 'Debian', version: '11 (Bullseye)', description: 'Previous stable' },
]

export function VPSProvisioning() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [selectedImage, setSelectedImage] = useState<string>('')
  const [sshKey, setSshKey] = useState('')
  const [provisioning, setProvisioning] = useState(false)
  const [provisionStatus, setProvisionStatus] = useState<'idle' | 'provisioning' | 'complete' | 'failed'>('idle')
  const [vpsDetails, setVpsDetails] = useState<{
    id: string
    ip: string
    status: string
  } | null>(null)

  // Poll for provisioning status
  useEffect(() => {
    if (provisionStatus === 'provisioning' && vpsDetails?.id && user?.id) {
      const interval = setInterval(async () => {
        try {
          const response = await fetch(`/api/vps/instances?userId=${user.id}`)
          const data = await response.json()
          
          if (data.success) {
            const vps = data.instances.find((v: any) => v.id === vpsDetails.id)
            if (vps && vps.status === 'active') {
              setProvisionStatus('complete')
              setVpsDetails({
                id: vps.id,
                ip: vps.ip,
                status: vps.status,
              })
              clearInterval(interval)
            }
          }
        } catch (error) {
          console.error('Failed to check VPS status:', error)
        }
      }, 5000) // Poll every 5 seconds

      return () => clearInterval(interval)
    }
  }, [provisionStatus, vpsDetails?.id, user?.id])

  const handleProvision = async () => {
    if (!selectedImage || !sshKey.trim() || !user?.id) return

    // Validate SSH key format (basic check)
    if (!sshKey.trim().startsWith('ssh-rsa ') && 
        !sshKey.trim().startsWith('ssh-ed25519 ') &&
        !sshKey.trim().startsWith('ecdsa-sha2-')) {
      toast({
        title: 'Invalid SSH key',
        description: 'Please provide a valid SSH public key (ssh-rsa, ssh-ed25519, or ecdsa-sha2)',
        variant: 'destructive',
      })
      return
    }

    setProvisioning(true)
    setProvisionStatus('provisioning')

    try {
      const response = await fetch('/api/vps/provision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          osImage: selectedImage,
          sshPublicKey: sshKey.trim(),
          userId: user.id,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setProvisionStatus('complete')
        setVpsDetails({
          id: data.vps.id,
          ip: data.vps.ip,
          status: data.vps.status,
        })
        toast({
          title: 'VPS Provisioning Started',
          description: 'Your VPS is being provisioned. This may take up to 15 minutes.',
        })
      } else {
        setProvisionStatus('failed')
        toast({
          title: 'Provisioning failed',
          description: data.error || 'Failed to provision VPS',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Provisioning error:', error)
      setProvisionStatus('failed')
      toast({
        title: 'Provisioning failed',
        description: 'Network error. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setProvisioning(false)
    }
  }

  return (
    <div className="space-y-6" data-testid="vps-provisioning">
      <Card>
        <CardHeader>
          <CardTitle>Provision VPS</CardTitle>
          <CardDescription>Create a new VPS instance with your preferred OS and SSH key</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* OS Image Selection */}
          <div className="space-y-2">
            <Label htmlFor="os-image">Operating System</Label>
            <Select
              value={selectedImage}
              onValueChange={setSelectedImage}
              data-testid="os-image"
            >
              <SelectTrigger>
                <SelectValue placeholder="Select an OS image" />
              </SelectTrigger>
              <SelectContent>
                {osImages.map((image) => (
                  <SelectItem key={image.id} value={image.id}>
                    <div className="flex flex-col">
                      <span className="font-medium">{image.name} {image.version}</span>
                      <span className="text-xs text-muted-foreground">{image.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              Choose the operating system for your VPS instance
            </p>
          </div>

          {/* SSH Key Input */}
          <div className="space-y-2">
            <Label htmlFor="ssh-public-key">SSH Public Key</Label>
            <Textarea
              id="ssh-public-key"
              value={sshKey}
              onChange={(e) => setSshKey(e.target.value)}
              placeholder="ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAACAQ..."
              rows={6}
              className="font-mono text-sm"
              data-testid="ssh-public-key"
            />
            <p className="text-sm text-muted-foreground">
              Paste your SSH public key here. This will be used for secure access to your VPS.
            </p>
          </div>

          {/* Provision Button */}
          <Button
            onClick={handleProvision}
            disabled={provisioning || !selectedImage || !sshKey.trim()}
            className="w-full"
            size="lg"
            data-testid="provision-vps"
          >
            {provisioning ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Provisioning...
              </>
            ) : (
              <>
                <Server className="h-4 w-4 mr-2" />
                Provision VPS
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Provisioning Status */}
      {provisionStatus === 'provisioning' && (
        <Card>
          <CardHeader>
            <CardTitle>Provisioning in Progress</CardTitle>
            <CardDescription>Your VPS is being created. This may take up to 15 minutes.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <div>
                <div className="font-medium">Setting up your VPS...</div>
                <div className="text-sm text-muted-foreground">
                  Installing OS, configuring network, and setting up SSH access
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Provision Complete */}
      {provisionStatus === 'complete' && vpsDetails && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              VPS Provisioned Successfully
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Your VPS is ready! You can now connect via SSH using your provided key.
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <span className="font-medium">VPS ID:</span>
                <Badge variant="outline">{vpsDetails.id}</Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <span className="font-medium">IP Address:</span>
                <code className="font-mono text-sm" data-testid="vps-ip">{vpsDetails.ip}</code>
              </div>
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <span className="font-medium">Status:</span>
                <Badge 
                  variant="default" 
                  className="bg-green-500"
                  data-testid="provision-status"
                >
                  {vpsDetails.status}
                </Badge>
              </div>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="font-medium mb-2">SSH Connection:</div>
              <code className="text-sm block bg-white p-2 rounded border">
                ssh root@{vpsDetails.ip}
              </code>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Provision Failed */}
      {provisionStatus === 'failed' && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            VPS provisioning failed. Please check your SSH key and try again.
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
