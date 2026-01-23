/**
 * VPS Store
 * 
 * In-memory store for VPS instances (in production, use a database)
 */

export interface VPSInstance {
  id: string
  userId: string
  osImage: string
  sshPublicKey: string
  ip: string
  status: 'provisioning' | 'active' | 'scaling' | 'suspended'
  cpu: number
  ram: number
  createdAt: string
  provisionedAt?: string
}

export const vpsInstances = new Map<string, VPSInstance>()
