'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { 
  FileText, 
  Loader2, 
  CheckCircle,
  AlertCircle,
  Upload,
  X,
  Paperclip
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Attachment {
  file: File
  name: string
  size: number
}

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB in bytes

export function TicketForm() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<string>('')
  const [severity, setSeverity] = useState<string>('')
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [ticketId, setTicketId] = useState<string | null>(null)
  const [attachmentError, setAttachmentError] = useState<string | null>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    setAttachmentError(null)

    Array.from(files).forEach((file) => {
      if (file.size > MAX_FILE_SIZE) {
        setAttachmentError(`File "${file.name}" exceeds 10MB limit. Maximum file size is 10MB.`)
        return
      }

      setAttachments((prev) => [
        ...prev,
        {
          file,
          name: file.name,
          size: file.size,
        },
      ])
    })

    // Reset input
    e.target.value = ''
  }

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index))
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  }

  const handleSubmit = async () => {
    if (!subject.trim() || !description.trim() || !category || !severity || !user?.id) {
      toast({
        title: 'Missing information',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      })
      return
    }

    setSubmitting(true)

    try {
      const formData = new FormData()
      formData.append('subject', subject)
      formData.append('description', description)
      formData.append('category', category)
      formData.append('severity', severity)
      formData.append('userId', user.id)

      // Add attachments
      attachments.forEach((attachment) => {
        formData.append('attachments', attachment.file)
      })

      const response = await fetch('/api/support/tickets', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (data.success) {
        setTicketId(data.ticket.id)
        toast({
          title: 'Ticket created',
          description: `Support ticket ${data.ticket.id} has been created successfully.`,
        })
        
        // Reset form
        setSubject('')
        setDescription('')
        setCategory('')
        setSeverity('')
        setAttachments([])
      } else {
        toast({
          title: 'Failed to create ticket',
          description: data.error || 'An error occurred while creating the ticket',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Error creating ticket:', error)
      toast({
        title: 'Failed to create ticket',
        description: 'Network error. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (ticketId) {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            Ticket Created Successfully
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Your support ticket has been created. You will receive email notifications when there are updates.
            </AlertDescription>
          </Alert>
          <div className="p-4 bg-white rounded-lg border">
            <div className="text-sm text-muted-foreground mb-1">Ticket ID</div>
            <div className="text-2xl font-bold" data-testid="ticket-id">{ticketId}</div>
          </div>
          <Button
            onClick={() => setTicketId(null)}
            variant="outline"
            className="w-full"
          >
            Create Another Ticket
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card data-testid="ticket-form">
      <CardHeader>
        <CardTitle>Create Support Ticket</CardTitle>
        <CardDescription>Submit a support request with details and attachments</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Subject */}
        <div className="space-y-2">
          <Label htmlFor="ticket-subject">Subject *</Label>
          <Input
            id="ticket-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief description of your issue"
            data-testid="ticket-subject"
          />
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label htmlFor="ticket-description">Description *</Label>
          <Textarea
            id="ticket-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide detailed information about your issue..."
            rows={6}
            data-testid="ticket-description"
          />
        </div>

        {/* Category and Severity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="ticket-category">Category *</Label>
            <Select value={category} onValueChange={setCategory} data-testid="ticket-category">
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="technical">Technical Issue</SelectItem>
                <SelectItem value="billing">Billing Question</SelectItem>
                <SelectItem value="account">Account Issue</SelectItem>
                <SelectItem value="feature">Feature Request</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="severity">Severity *</Label>
            <Select value={severity} onValueChange={setSeverity} data-testid="severity">
              <SelectTrigger>
                <SelectValue placeholder="Select severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Attachments */}
        <div className="space-y-2">
          <Label htmlFor="attachments">Attachments (Optional)</Label>
          <div className="flex items-center gap-2">
            <input
              id="attachments"
              type="file"
              multiple
              onChange={handleFileSelect}
              className="hidden"
              aria-label="Upload attachments"
              title="Upload attachments"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                const input = document.getElementById('attachments') as HTMLInputElement
                input?.click()
              }}
              className="flex-1"
            >
              <Upload className="h-4 w-4 mr-2" />
              Add Files
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Maximum file size: 10MB per file
          </p>

          {attachmentError && (
            <Alert variant="destructive" data-testid="attachment-error">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{attachmentError}</AlertDescription>
            </Alert>
          )}

          {attachments.length > 0 && (
            <div className="space-y-2 mt-2">
              {attachments.map((attachment, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 bg-muted rounded-lg"
                >
                  <div className="flex items-center gap-2">
                    <Paperclip className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="text-sm font-medium">{attachment.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {formatFileSize(attachment.size)}
                      </div>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeAttachment(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Button */}
        <Button
          onClick={handleSubmit}
          disabled={submitting || !subject.trim() || !description.trim() || !category || !severity}
          className="w-full"
          size="lg"
          data-testid="submit-ticket"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Creating Ticket...
            </>
          ) : (
            <>
              <FileText className="h-4 w-4 mr-2" />
              Create Ticket
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
