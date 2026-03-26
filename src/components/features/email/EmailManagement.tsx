'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Mail, 
  Plus, 
  Trash2, 
  Loader2,
  AlertCircle,
  CheckCircle,
  HardDrive,
  RefreshCw
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Mailbox {
  id: string
  email: string
  domain: string
  quota: number // in MB
  used: number // in MB
  status: 'active' | 'suspended'
  createdAt: string
}

interface PasswordPolicy {
  minLength: number
  requireUppercase: boolean
  requireLowercase: boolean
  requireNumbers: boolean
  requireSpecialChars: boolean
}

const DEFAULT_PASSWORD_POLICY: PasswordPolicy = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
}

export function EmailManagement() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [mailboxes, setMailboxes] = useState<Mailbox[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<Mailbox | null>(null)
  const [createdMailbox, setCreatedMailbox] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    domain: '',
  })
  
  const [passwordErrors, setPasswordErrors] = useState<string[]>([])

  const fetchMailboxes = async () => {
    if (!user?.id) return

    try {
      setLoading(true)
      const response = await fetch(`/api/email/mailboxes?userId=${user.id}`)
      const data = await response.json()

      if (data.success) {
        setMailboxes(data.mailboxes || [])
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to load mailboxes',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Failed to fetch mailboxes:', error)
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
      fetchMailboxes()
    }
  }, [user?.id])

  const validatePassword = (password: string): string[] => {
    const errors: string[] = []
    const policy = DEFAULT_PASSWORD_POLICY

    if (password.length < policy.minLength) {
      errors.push(`Password must be at least ${policy.minLength} characters long`)
    }
    if (policy.requireUppercase && !/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter')
    }
    if (policy.requireLowercase && !/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter')
    }
    if (policy.requireNumbers && !/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number')
    }
    if (policy.requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character')
    }

    return errors
  }

  const handlePasswordChange = (password: string) => {
    setFormData({ ...formData, password })
    const errors = validatePassword(password)
    setPasswordErrors(errors)
  }

  const handleCreateMailbox = async () => {
    // Validate email format
    if (!formData.email.includes('@')) {
      toast({
        title: 'Invalid email',
        description: 'Please enter a valid email address',
        variant: 'destructive',
      })
      return
    }

    // Validate password
    const errors = validatePassword(formData.password)
    if (errors.length > 0) {
      setPasswordErrors(errors)
      toast({
        title: 'Password policy violation',
        description: errors[0],
        variant: 'destructive',
      })
      return
    }

    // Validate password match
    if (formData.password !== formData.confirmPassword) {
      toast({
        title: 'Password mismatch',
        description: 'Passwords do not match',
        variant: 'destructive',
      })
      return
    }

    setCreating(true)
    try {
      const response = await fetch('/api/email/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          userId: user?.id,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setCreatedMailbox(formData.email)
        toast({
          title: 'Mailbox created',
          description: `Email account "${formData.email}" created successfully.`,
        })
        setShowCreateForm(false)
        setFormData({ email: '', password: '', confirmPassword: '', domain: '' })
        setPasswordErrors([])
        await fetchMailboxes()
        // Clear success message after 3 seconds
        setTimeout(() => setCreatedMailbox(null), 3000)
      } else {
        toast({
          title: 'Creation failed',
          description: data.error || 'Failed to create mailbox',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Create mailbox error:', error)
      toast({
        title: 'Creation failed',
        description: 'Network error. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setCreating(false)
    }
  }

  const handleDeleteMailbox = async () => {
    if (!deleteConfirm) return

    try {
      const response = await fetch('/api/email/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mailboxId: deleteConfirm.id,
          userId: user?.id,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: 'Mailbox deleted',
          description: `Email account "${deleteConfirm.email}" has been deleted.`,
        })
        setDeleteConfirm(null)
        await fetchMailboxes()
      } else {
        toast({
          title: 'Delete failed',
          description: data.error || 'Failed to delete mailbox',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Delete mailbox error:', error)
      toast({
        title: 'Delete failed',
        description: 'Network error. Please try again.',
        variant: 'destructive',
      })
    }
  }

  const formatQuota = (used: number, quota: number) => {
    const usedGB = (used / 1024).toFixed(2)
    const quotaGB = (quota / 1024).toFixed(2)
    const percent = quota > 0 ? ((used / quota) * 100).toFixed(1) : 0
    return `${usedGB} GB / ${quotaGB} GB (${percent}%)`
  }

  return (
    <div className="space-y-6" data-testid="email-management">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Email Management</h1>
          <p className="text-muted-foreground">
            Create and manage email accounts for your domains
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            onClick={fetchMailboxes} 
            variant="outline" 
            size="sm"
            data-testid="refresh-mailboxes"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button 
            onClick={() => setShowCreateForm(true)}
            data-testid="create-mailbox"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Mailbox
          </Button>
        </div>
      </div>

      {/* Create Mailbox Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Mailbox</CardTitle>
            <CardDescription>Create a new email account for your domain</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email-address">Email Address</Label>
              <Input
                id="email-address"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="user@example.com"
                data-testid="email-address"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => handlePasswordChange(e.target.value)}
                placeholder="Enter password"
                data-testid="password"
              />
              {passwordErrors.length > 0 && (
                <Alert variant="destructive" data-testid="password-error">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <ul className="list-disc list-inside space-y-1">
                      {passwordErrors.map((error, index) => (
                        <li key={index} className="text-sm">{error}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm Password</Label>
              <Input
                id="confirm-password"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                placeholder="Confirm password"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowCreateForm(false)
                  setFormData({ email: '', password: '', confirmPassword: '', domain: '' })
                  setPasswordErrors([])
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateMailbox}
                disabled={creating || passwordErrors.length > 0}
                data-testid="submit"
              >
                {creating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Mailbox'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Success Message */}
      {createdMailbox && (
        <Alert className="bg-green-50 border-green-200" data-testid="mailbox-created">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            Mailbox <strong>{createdMailbox}</strong> created successfully!
          </AlertDescription>
        </Alert>
      )}

      {/* Mailboxes List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Mailboxes</CardTitle>
          <CardDescription>Manage your email accounts</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12" data-testid="mailboxes-loading">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">Loading mailboxes...</span>
            </div>
          ) : mailboxes.length === 0 ? (
            <div className="text-center py-12" data-testid="no-mailboxes">
              <Mail className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Mailboxes Found</h3>
              <p className="text-muted-foreground mb-4">
                Create your first email account to get started.
              </p>
              <Button onClick={() => setShowCreateForm(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Mailbox
              </Button>
            </div>
          ) : (
            <div className="space-y-4" data-testid="mailbox-list">
              {mailboxes.map((mailbox) => (
                <div
                  key={mailbox.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                  data-testid="mailbox-item"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <Mail className="h-5 w-5 text-primary" />
                    <div className="flex-1">
                      <div className="font-medium">{mailbox.email}</div>
                      <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2" data-testid="quota-usage">
                          <HardDrive className="h-4 w-4" />
                          <span>{formatQuota(mailbox.used, mailbox.quota)}</span>
                        </div>
                        <span className="capitalize">{mailbox.status}</span>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteConfirm(mailbox)}
                    data-testid="delete-mailbox"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" data-testid="delete-confirmation">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Delete Mailbox</CardTitle>
              <CardDescription>
                Are you sure you want to delete "{deleteConfirm.email}"? This action cannot be undone.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
                  Cancel
                </Button>
                <Button variant="destructive" onClick={handleDeleteMailbox} data-testid="confirm-delete">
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
