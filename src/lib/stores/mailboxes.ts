/**
 * Mailbox Store
 * 
 * In-memory store for mailboxes (in production, use a database)
 */

export interface Mailbox {
  id: string
  email: string
  domain: string
  quota: number // in MB
  used: number // in MB
  status: 'active' | 'suspended'
  createdAt: string
  userId: string
}

export const mailboxes = new Map<string, Mailbox>()
