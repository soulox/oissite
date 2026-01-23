'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Loader2,
  AlertCircle,
  RefreshCw,
  XCircle
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface DNSRecord {
  id: string
  type: 'A' | 'AAAA' | 'CNAME' | 'MX' | 'TXT'
  name: string
  value: string
  ttl: number
  priority?: number // For MX records
}

interface DNSManagerProps {
  domain: string
}

export function DNSManager({ domain }: DNSManagerProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [records, setRecords] = useState<DNSRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [editingRecord, setEditingRecord] = useState<DNSRecord | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<DNSRecord | null>(null)

  const [formData, setFormData] = useState({
    type: 'A' as DNSRecord['type'],
    name: '@',
    value: '',
    ttl: 3600,
    priority: 10,
  })

  const fetchRecords = async () => {
    if (!user?.id || !domain) return

    try {
      setLoading(true)
      const response = await fetch(`/api/domains/dns?domain=${encodeURIComponent(domain)}&userId=${user.id}`)
      const data = await response.json()

      if (data.success) {
        setRecords(data.records || [])
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to load DNS records',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Failed to fetch DNS records:', error)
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
    if (user?.id && domain) {
      fetchRecords()
    }
  }, [user?.id, domain])

  const handleAddRecord = async () => {
    if (!formData.value.trim()) return

    setSaving(true)
    try {
      const response = await fetch('/api/domains/dns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain,
          record: formData,
          userId: user?.id,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: 'Record added',
          description: `DNS ${formData.type} record added successfully.`,
        })
        setShowAddForm(false)
        setFormData({ type: 'A', name: '@', value: '', ttl: 3600, priority: 10 })
        await fetchRecords()
      } else {
        toast({
          title: 'Failed',
          description: data.error || 'Failed to add DNS record',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Add DNS record error:', error)
      toast({
        title: 'Failed',
        description: 'Network error. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleEditRecord = async (record: DNSRecord) => {
    setSaving(true)
    try {
      const response = await fetch('/api/domains/dns', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain,
          recordId: record.id,
          record: formData,
          userId: user?.id,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: 'Record updated',
          description: `DNS ${formData.type} record updated successfully.`,
        })
        setEditingRecord(null)
        setFormData({ type: 'A', name: '@', value: '', ttl: 3600, priority: 10 })
        await fetchRecords()
      } else {
        toast({
          title: 'Failed',
          description: data.error || 'Failed to update DNS record',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Update DNS record error:', error)
      toast({
        title: 'Failed',
        description: 'Network error. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteRecord = async () => {
    if (!deleteConfirm) return

    try {
      const response = await fetch('/api/domains/dns', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain,
          recordId: deleteConfirm.id,
          userId: user?.id,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: 'Record deleted',
          description: 'DNS record deleted successfully.',
        })
        setDeleteConfirm(null)
        await fetchRecords()
      } else {
        toast({
          title: 'Failed',
          description: data.error || 'Failed to delete DNS record',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Delete DNS record error:', error)
      toast({
        title: 'Failed',
        description: 'Network error. Please try again.',
        variant: 'destructive',
      })
    }
  }

  const startEdit = (record: DNSRecord) => {
    setEditingRecord(record)
    setFormData({
      type: record.type,
      name: record.name,
      value: record.value,
      ttl: record.ttl,
      priority: record.priority || 10,
    })
    setShowAddForm(false)
  }

  return (
    <div className="space-y-6" data-testid="dns-manager">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">DNS Management</h2>
          <p className="text-muted-foreground">Manage DNS records for {domain}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchRecords}
            data-testid="refresh-dns"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button
            onClick={() => {
              setShowAddForm(true)
              setEditingRecord(null)
              setFormData({ type: 'A', name: '@', value: '', ttl: 3600, priority: 10 })
            }}
            data-testid="add-record"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Record
          </Button>
        </div>
      </div>

      {/* Add/Edit Form */}
      {(showAddForm || editingRecord) && (
        <Card>
          <CardHeader>
            <CardTitle>{editingRecord ? 'Edit' : 'Add'} DNS Record</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="record-type">Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => setFormData({ ...formData, type: value as DNSRecord['type'] })}
                  data-testid="record-type"
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A">A</SelectItem>
                    <SelectItem value="AAAA">AAAA</SelectItem>
                    <SelectItem value="CNAME">CNAME</SelectItem>
                    <SelectItem value="MX">MX</SelectItem>
                    <SelectItem value="TXT">TXT</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="record-name">Name</Label>
                <Input
                  id="record-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="@ or subdomain"
                  data-testid="record-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="record-value">Value</Label>
                <Input
                  id="record-value"
                  value={formData.value}
                  onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                  placeholder={formData.type === 'A' ? '192.0.2.1' : formData.type === 'MX' ? 'mail.example.com' : 'value'}
                  data-testid="record-value"
                />
              </div>

              {formData.type === 'MX' && (
                <div className="space-y-2">
                  <Label htmlFor="record-priority">Priority</Label>
                  <Input
                    id="record-priority"
                    type="number"
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) || 10 })}
                    placeholder="10"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="record-ttl">TTL (seconds)</Label>
                <Input
                  id="record-ttl"
                  type="number"
                  value={formData.ttl}
                  onChange={(e) => setFormData({ ...formData, ttl: parseInt(e.target.value) || 3600 })}
                  placeholder="3600"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowAddForm(false)
                  setEditingRecord(null)
                  setFormData({ type: 'A', name: '@', value: '', ttl: 3600, priority: 10 })
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => editingRecord ? handleEditRecord(editingRecord) : handleAddRecord()}
                disabled={saving || !formData.value.trim()}
                data-testid="save-record"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* DNS Records List */}
      <Card>
        <CardHeader>
          <CardTitle>DNS Records</CardTitle>
          <CardDescription>Current DNS configuration for {domain}</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">Loading DNS records...</span>
            </div>
          ) : records.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No DNS records found. Add your first record above.</p>
            </div>
          ) : (
            <div className="space-y-2" data-testid="dns-records-list">
              {records.map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                  data-testid="dns-record"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <Badge variant="outline">{record.type}</Badge>
                    <div className="flex-1">
                      <div className="font-medium">{record.name || '@'}</div>
                      <div className="text-sm text-muted-foreground">
                        {record.value}
                        {record.priority !== undefined && ` (Priority: ${record.priority})`}
                      </div>
                      <div className="text-xs text-muted-foreground">TTL: {record.ttl}s</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => startEdit(record)}
                      data-testid="edit-record"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteConfirm(record)}
                      data-testid="delete-record"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Delete DNS Record</CardTitle>
              <CardDescription>
                Are you sure you want to delete this DNS record? This action cannot be undone.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="p-4 bg-muted rounded-lg mb-4">
                <div className="font-medium">{deleteConfirm.type} Record</div>
                <div className="text-sm text-muted-foreground">
                  {deleteConfirm.name || '@'} → {deleteConfirm.value}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
                  Cancel
                </Button>
                <Button variant="destructive" onClick={handleDeleteRecord} data-testid="confirm-delete">
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
