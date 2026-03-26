'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Server, 
  Loader2, 
  AlertCircle,
  CheckCircle,
  Clock,
  Database,
  Mail,
  FolderOpen,
  Activity,
  Cpu,
  HardDrive,
  Wifi,
  RefreshCw,
  FileText,
  Globe,
  Mail as MailIcon
} from 'lucide-react'
import Link from 'next/link'

interface Service {
  id: string
  pid: string
  domain: string
  status: string
  username: string
  productname: string
  producttype: string
  regdate: string
  nextduedate: string
  amount: string
  lastUpdated?: string
}

interface Domain {
  id: string
  domain: string
  status: string
  expirydate: string
  lastUpdated?: string
}

interface EmailAccount {
  id: string
  email: string
  domain: string
  quota: number
  used: number
  lastUpdated?: string
}

interface Metrics {
  uptime: number
  cpu: number
  ram: number
  bandwidth: number
  timestamp: string
}

export function UnifiedDashboard() {
  const { user, loading: authLoading } = useAuth()
  const [services, setServices] = useState<Service[]>([])
  const [domains, setDomains] = useState<Domain[]>([])
  const [emails, setEmails] = useState<EmailAccount[]>([])
  const [metrics, setMetrics] = useState<Metrics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date())

  const fetchDashboardData = async () => {
    if (!user?.id) return

    try {
      setError(null)
      
      // Fetch services
      const servicesRes = await fetch(`/api/whmcs/services?clientId=${user.id}`)
      const servicesData = await servicesRes.json()
      
      if (servicesData.success) {
        const servicesList = servicesData.data?.products?.product || []
        const servicesWithTimestamp = servicesList.map((s: Service) => ({
          ...s,
          lastUpdated: new Date().toISOString()
        }))
        setServices(servicesWithTimestamp)
      }

      // Fetch domains (if API exists)
      try {
        const domainsRes = await fetch(`/api/whmcs/domains?clientId=${user.id}`)
        const domainsData = await domainsRes.json()
        if (domainsData.success) {
          const domainsList = domainsData.data?.domains?.domain || []
          const domainsWithTimestamp = domainsList.map((d: Domain) => ({
            ...d,
            lastUpdated: new Date().toISOString()
          }))
          setDomains(domainsWithTimestamp)
        }
      } catch (e) {
        // Domains API might not be fully implemented yet
        console.log('Domains fetch failed:', e)
      }

      // Fetch metrics (mock for now, replace with actual API)
      const mockMetrics: Metrics = {
        uptime: 99.9,
        cpu: Math.random() * 30 + 20, // 20-50%
        ram: Math.random() * 40 + 30, // 30-70%
        bandwidth: Math.random() * 50 + 10, // 10-60%
        timestamp: new Date().toISOString()
      }
      setMetrics(mockMetrics)
      setLastRefresh(new Date())
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
      setError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!authLoading && user?.id) {
      fetchDashboardData()
      
      // Auto-refresh metrics every 60 seconds
      const metricsInterval = setInterval(() => {
        if (metrics) {
          const mockMetrics: Metrics = {
            uptime: 99.9,
            cpu: Math.random() * 30 + 20,
            ram: Math.random() * 40 + 30,
            bandwidth: Math.random() * 50 + 10,
            timestamp: new Date().toISOString()
          }
          setMetrics(mockMetrics)
          setLastRefresh(new Date())
        }
      }, 60000)

      return () => clearInterval(metricsInterval)
    }
  }, [user?.id, authLoading])

  const handleRefresh = () => {
    setLoading(true)
    fetchDashboardData()
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'suspended':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'terminated':
        return 'bg-gray-100 text-gray-800 border-gray-200'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default:
        return 'bg-blue-100 text-blue-800 border-blue-200'
    }
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center py-12" data-testid="dashboard-loading">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading dashboard...</span>
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive" data-testid="dashboard-error">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  const allServices = [
    ...services.map(s => ({ ...s, type: 'hosting' as const })),
    ...domains.map(d => ({ ...d, type: 'domain' as const, id: d.id || d.domain, productname: d.domain, status: d.status })),
    ...emails.map(e => ({ ...e, type: 'email' as const, id: e.id || e.email, productname: e.email, status: 'active' }))
  ]

  return (
    <div className="space-y-6" data-testid="dashboard">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.firstname} {user?.lastname}
          </p>
        </div>
        <Button 
          onClick={handleRefresh} 
          variant="outline" 
          size="sm"
          data-testid="refresh-button"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Quick Actions */}
      <Card data-testid="quick-actions">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Access frequently used features in 2 clicks or less</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              asChild 
              variant="outline" 
              className="h-auto py-4 flex-col"
              data-testid="quick-action-file-manager"
            >
              <Link href="/file-manager">
                <FolderOpen className="h-6 w-6 mb-2" />
                <span>File Manager</span>
              </Link>
            </Button>
            <Button 
              asChild 
              variant="outline" 
              className="h-auto py-4 flex-col"
              data-testid="quick-action-database"
            >
              <Link href="/services">
                <Database className="h-6 w-6 mb-2" />
                <span>Database</span>
              </Link>
            </Button>
            <Button 
              asChild 
              variant="outline" 
              className="h-auto py-4 flex-col"
              data-testid="quick-action-email"
            >
              <Link href="/email">
                <MailIcon className="h-6 w-6 mb-2" />
                <span>Email</span>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Performance Metrics */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4" data-testid="metrics-section">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Uptime</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="uptime-metric">
                {metrics.uptime.toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground">System availability</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">CPU Usage</CardTitle>
              <Cpu className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="cpu-metric">
                {metrics.cpu.toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground">Current load</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">RAM Usage</CardTitle>
              <HardDrive className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="ram-metric">
                {metrics.ram.toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground">Memory usage</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bandwidth</CardTitle>
              <Wifi className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="bandwidth-metric">
                {metrics.bandwidth.toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground">Network usage</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Metrics Timestamp */}
      {metrics && (
        <div className="text-sm text-muted-foreground text-right" data-testid="metrics-timestamp">
          Last updated: {formatDate(metrics.timestamp)}
        </div>
      )}

      {/* Services List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Services</CardTitle>
          <CardDescription>All your active hosting, domain, and email services</CardDescription>
        </CardHeader>
        <CardContent>
          {allServices.length === 0 ? (
            <div className="text-center py-12">
              <Server className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Services Found</h3>
              <p className="text-muted-foreground mb-4">
                You don't have any services yet.
              </p>
              <Button asChild>
                <Link href="/hosting">Browse Hosting Plans</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4" data-testid="services-list">
              {allServices.map((service) => (
                <div 
                  key={service.id} 
                  className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                  data-testid="service-item"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {service.type === 'hosting' && <Server className="h-5 w-5 text-blue-600" />}
                      {service.type === 'domain' && <Globe className="h-5 w-5 text-green-600" />}
                      {service.type === 'email' && <Mail className="h-5 w-5 text-purple-600" />}
                      <div>
                        <h4 className="font-semibold">{service.productname || service.domain || service.email}</h4>
                        <p className="text-sm text-muted-foreground">
                          {service.type === 'hosting' && service.domain}
                          {service.type === 'domain' && 'Domain registration'}
                          {service.type === 'email' && 'Email account'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <Badge 
                          className={getStatusColor(service.status)}
                          data-testid="service-status"
                        >
                          {service.status}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1" data-testid="last-updated">
                          Updated: {formatDate(service.lastUpdated || service.regdate)}
                        </p>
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
