'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { 
  Loader2,
  Send,
  X,
  CheckCircle,
  AlertCircle,
  Clock,
  MessageSquare,
  User,
  Mail
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import Link from 'next/link'

interface TicketReply {
  id: string
  message: string
  author: string
  authorType: 'user' | 'agent'
  createdAt: string
  attachments?: string[]
}

interface Ticket {
  id: string
  subject: string
  description: string
  category: string
  severity: string
  status: 'open' | 'in-progress' | 'resolved' | 'closed'
  createdAt: string
  updatedAt: string
  userId: string
  replies: TicketReply[]
  slaDeadline?: string
}

interface TicketDetailProps {
  ticketId: string
}

const SLA_TIMES: Record<string, number> = {
  critical: 1 * 60 * 60 * 1000, // 1 hour
  high: 4 * 60 * 60 * 1000, // 4 hours
  medium: 24 * 60 * 60 * 1000, // 24 hours
  low: 72 * 60 * 60 * 1000, // 72 hours
}

export function TicketDetail({ ticketId }: TicketDetailProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [loading, setLoading] = useState(true)
  const [replyMessage, setReplyMessage] = useState('')
  const [replying, setReplying] = useState(false)
  const [closing, setClosing] = useState(false)
  const [showCloseConfirm, setShowCloseConfirm] = useState(false)

  useEffect(() => {
    if (user?.id) {
      fetchTicket()
    }
  }, [ticketId, user?.id])

  const fetchTicket = async () => {
    if (!user?.id) return

    try {
      setLoading(true)
      const response = await fetch(`/api/support/tickets/${ticketId}?userId=${user.id}`)
      const data = await response.json()

      if (data.success) {
        setTicket(data.ticket)
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to load ticket',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Failed to fetch ticket:', error)
      toast({
        title: 'Error',
        description: 'Failed to connect to server',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleReply = async () => {
    if (!replyMessage.trim() || !user?.id) return

    setReplying(true)
    try {
      const response = await fetch(`/api/support/tickets/${ticketId}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: replyMessage.trim(),
          userId: user.id,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setReplyMessage('')
        toast({
          title: 'Reply sent',
          description: 'Your reply has been sent. Email notification has been sent to the support team.',
        })
        await fetchTicket()
      } else {
        toast({
          title: 'Failed to send reply',
          description: data.error || 'An error occurred',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Error sending reply:', error)
      toast({
        title: 'Failed to send reply',
        description: 'Network error. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setReplying(false)
    }
  }

  const handleClose = async () => {
    if (!user?.id) return

    setClosing(true)
    try {
      const response = await fetch(`/api/support/tickets/${ticketId}/close`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: 'Ticket closed',
          description: 'The ticket has been closed successfully.',
        })
        setShowCloseConfirm(false)
        await fetchTicket()
      } else {
        toast({
          title: 'Failed to close ticket',
          description: data.error || 'An error occurred',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Error closing ticket:', error)
      toast({
        title: 'Failed to close ticket',
        description: 'Network error. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setClosing(false)
    }
  }

  const calculateSLATime = () => {
    if (!ticket) return null

    const slaTime = SLA_TIMES[ticket.severity] || SLA_TIMES.medium
    const deadline = new Date(new Date(ticket.createdAt).getTime() + slaTime)
    const now = new Date()
    const remaining = deadline.getTime() - now.getTime()

    return {
      deadline,
      remaining,
      isOverdue: remaining < 0,
    }
  }

  const formatSLATime = (ms: number) => {
    const abs = Math.abs(ms)
    const hours = Math.floor(abs / (60 * 60 * 1000))
    const minutes = Math.floor((abs % (60 * 60 * 1000)) / (60 * 1000))
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading ticket...</span>
      </div>
    )
  }

  if (!ticket) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>Ticket not found</AlertDescription>
      </Alert>
    )
  }

  const sla = calculateSLATime()
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'resolved':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'closed':
        return 'bg-gray-100 text-gray-800 border-gray-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  return (
    <div className="space-y-6" data-testid="ticket-detail">
      {/* Ticket Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <CardTitle>{ticket.subject}</CardTitle>
                <Badge className={getStatusColor(ticket.status)} variant="outline" data-testid="ticket-status">
                  {ticket.status}
                </Badge>
                <Badge className={getSeverityColor(ticket.severity)} variant="outline">
                  {ticket.severity}
                </Badge>
              </div>
              <CardDescription>
                Ticket #{ticket.id} • {ticket.category}
              </CardDescription>
            </div>
            {ticket.status !== 'closed' && (
              <Button
                variant="outline"
                onClick={() => setShowCloseConfirm(true)}
                data-testid="close-ticket"
              >
                <X className="h-4 w-4 mr-2" />
                Close Ticket
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* SLA Timer */}
          {sla && (
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">SLA Deadline</span>
                </div>
                <Badge
                  variant={sla.isOverdue ? 'destructive' : 'outline'}
                  data-testid="sla-timer"
                >
                  {sla.isOverdue ? 'Overdue' : 'Remaining'}: {formatSLATime(sla.remaining)}
                </Badge>
              </div>
            </div>
          )}

          {/* Ticket Description */}
          <div>
            <div className="text-sm font-medium mb-2">Description</div>
            <div className="text-sm text-muted-foreground whitespace-pre-wrap">
              {ticket.description}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Replies */}
      <Card>
        <CardHeader>
          <CardTitle>Conversation</CardTitle>
          <CardDescription>{ticket.replies.length} {ticket.replies.length === 1 ? 'reply' : 'replies'}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {ticket.replies.map((reply) => (
            <div
              key={reply.id}
              className={`p-4 rounded-lg border ${
                reply.authorType === 'agent' ? 'bg-blue-50 border-blue-200' : 'bg-muted'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  {reply.authorType === 'agent' ? (
                    <Mail className="h-4 w-4 text-blue-600" />
                  ) : (
                    <User className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span className="font-medium">{reply.author}</span>
                  <Badge variant="outline" className="text-xs">
                    {reply.authorType}
                  </Badge>
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(reply.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="text-sm whitespace-pre-wrap">{reply.message}</div>
            </div>
          ))}

          {/* Reply Form */}
          {ticket.status !== 'closed' && (
            <div className="space-y-2 pt-4 border-t">
              <Label htmlFor="reply-message">Add Reply</Label>
              <Textarea
                id="reply-message"
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                placeholder="Type your reply here..."
                rows={4}
                data-testid="reply-message"
              />
              <Button
                onClick={handleReply}
                disabled={replying || !replyMessage.trim()}
                data-testid="send-reply"
              >
                {replying ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Send Reply
                  </>
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Close Confirmation Dialog */}
      {showCloseConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Close Ticket</CardTitle>
              <CardDescription>
                Are you sure you want to close this ticket? This action cannot be undone.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowCloseConfirm(false)}>
                  Cancel
                </Button>
                <Button variant="destructive" onClick={handleClose} disabled={closing} data-testid="confirm-close">
                  {closing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Closing...
                    </>
                  ) : (
                    'Close Ticket'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Close Confirmation Indicator */}
      <div className="hidden" data-testid="close-confirmation"></div>
    </div>
  )
}
