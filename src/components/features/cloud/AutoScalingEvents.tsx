'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  RefreshCw, 
  Loader2,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  Clock
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface ScalingEvent {
  id: string
  userId: string
  action: 'scale-up' | 'scale-down'
  reason: string
  instancesBefore: number
  instancesAfter: number
  cpuUsage?: number
  memoryUsage?: number
  timestamp: string
  status: 'pending' | 'completed' | 'failed'
}

export function AutoScalingEvents() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [events, setEvents] = useState<ScalingEvent[]>([])
  const [loading, setLoading] = useState(true)

  const fetchEvents = async () => {
    if (!user?.id) return

    try {
      setLoading(true)
      const response = await fetch(`/api/cloud/auto-scaling/events?userId=${user.id}`)
      const data = await response.json()

      if (data.success) {
        setEvents(data.events || [])
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to load scaling events',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Failed to fetch scaling events:', error)
      toast({
        title: 'Error',
        description: 'Failed to connect to server',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user?.id) {
      fetchEvents()
      
      // Auto-refresh every 30 seconds
      const interval = setInterval(fetchEvents, 30000)
      return () => clearInterval(interval)
    }
  }, [user?.id])

  const getActionIcon = (action: string) => {
    return action === 'scale-up' ? (
      <TrendingUp className="h-4 w-4 text-green-600" />
    ) : (
      <TrendingDown className="h-4 w-4 text-blue-600" />
    )
  }

  const getActionColor = (action: string) => {
    return action === 'scale-up' 
      ? 'bg-green-100 text-green-800 border-green-200'
      : 'bg-blue-100 text-blue-800 border-blue-200'
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'failed':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  }

  return (
    <div className="space-y-6" data-testid="auto-scaling-events">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Scaling Events</CardTitle>
              <CardDescription>History of auto-scaling actions and decisions</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchEvents}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">Loading events...</span>
            </div>
          ) : events.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Scaling Events</h3>
              <p className="text-muted-foreground">
                Scaling events will appear here when auto-scaling is triggered.
              </p>
            </div>
          ) : (
            <div className="space-y-3" data-testid="scaling-events">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="flex items-start justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                >
                  <div className="flex items-start gap-3 flex-1">
                    {getActionIcon(event.action)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className={getActionColor(event.action)}>
                          {event.action === 'scale-up' ? 'Scale Up' : 'Scale Down'}
                        </Badge>
                        <Badge className={getStatusColor(event.status)} variant="outline">
                          {event.status}
                        </Badge>
                      </div>
                      <div className="text-sm font-medium mb-1">
                        {event.instancesBefore} → {event.instancesAfter} instances
                      </div>
                      <div className="text-sm text-muted-foreground mb-2">
                        {event.reason}
                      </div>
                      {event.cpuUsage !== undefined && event.memoryUsage !== undefined && (
                        <div className="text-xs text-muted-foreground">
                          CPU: {event.cpuUsage.toFixed(1)}% | Memory: {event.memoryUsage.toFixed(1)}%
                        </div>
                      )}
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
                        <Clock className="h-3 w-3" />
                        {formatTimestamp(event.timestamp)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
