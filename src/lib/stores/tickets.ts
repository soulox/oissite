/**
 * Tickets Store
 * 
 * In-memory store for support tickets (in production, use a database)
 */

export interface TicketReply {
  id: string
  message: string
  author: string
  authorType: 'user' | 'agent'
  createdAt: string
  attachments?: string[]
}

export interface Ticket {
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
  attachments?: string[]
  slaDeadline?: string
}

export const tickets = new Map<string, Ticket>()
