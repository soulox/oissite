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
  Loader2, 
  AlertCircle,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface TransferStatus {
  id: string
  domain: string
  status: 'pending' | 'approved' | 'failed'
  reason?: string
  startedAt: string
  completedAt?: string
}

export function DomainTransferManager() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [domain, setDomain] = useState('')
  const [authCode, setAuthCode] = useState('')
  const [transferring, setTransferring] = useState(false)
  const [transfers, setTransfers] = useState<TransferStatus[]>([])

  const fetchTransfers = async () => {
    if (!user?.id) return

    try {
      const response = await fetch(`/api/domains/transfers?userId=${user.id}`)
      const data = await response.json()

      if (data.success) {
        setTransfers(data.transfers || [])
      }
    } catch (error) {
      console.error('Failed to fetch transfers:', error)
    }
  }

  useEffect(() => {
    if (user?.id) {
      fetchTransfers()
      
      // Poll for status updates every 30 seconds
      const interval = setInterval(fetchTransfers, 30000)
      return () => clearInterval(interval)
    }
  }, [user?.id])

  const handleStartTransfer = async () => {
    if (!domain.trim() || !authCode.trim() || !user?.id) return

    setTransferring(true)
    try {
      const response = await fetch('/api/domains/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain,
          authCode,
          userId: user.id,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: 'Transfer started',
          description: `Domain transfer for "${domain}" has been initiated.`,
        })
        setDomain('')
        setAuthCode('')
        await fetchTransfers()
      } else {
        toast({
          title: 'Transfer failed',
          description: data.error || 'Failed to start domain transfer',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Transfer error:', error)
      toast({
        title: 'Transfer failed',
        description: 'Network error. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setTransferring(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'failed':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-600" />
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />
    }
  }

  return (
    <div className="space-y-6" data-testid="domain-transfer-manager">
      {/* Start Transfer Form */}
      <Card>
        <CardHeader>
          <CardTitle>Transfer Domain</CardTitle>
          <CardDescription>Transfer your domain from another registrar</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="domain-name">Domain Name</Label>
            <Input
              id="domain-name"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="example.com"
              data-testid="domain-name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="auth-code">Authorization Code (EPP Code)</Label>
            <Input
              id="auth-code"
              value={authCode}
              onChange={(e) => setAuthCode(e.target.value)}
              placeholder="Enter authorization code from your current registrar"
              data-testid="auth-code"
            />
            <p className="text-sm text-muted-foreground">
              You can get this code from your current domain registrar
            </p>
          </div>

          <Button
            onClick={handleStartTransfer}
            disabled={transferring || !domain.trim() || !authCode.trim()}
            data-testid="start-transfer"
          >
            {transferring ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Starting Transfer...
              </>
            ) : (
              'Start Transfer'
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Transfer Status List */}
      {transfers.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Transfer Status</CardTitle>
                <CardDescription>Monitor your domain transfers</CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={fetchTransfers}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {transfers.map((transfer) => (
                <div
                  key={transfer.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    {getStatusIcon(transfer.status)}
                    <div>
                      <div className="font-medium">{transfer.domain}</div>
                      <div className="text-sm text-muted-foreground">
                        Started: {new Date(transfer.startedAt).toLocaleString()}
                      </div>
                      {transfer.reason && (
                        <div className="text-sm text-muted-foreground mt-1">
                          Reason: {transfer.reason}
                        </div>
                      )}
                    </div>
                  </div>
                  <Badge
                    className={getStatusColor(transfer.status)}
                    data-testid="transfer-status"
                  >
                    {transfer.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
