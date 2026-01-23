/**
 * Auto-Scaling Store
 * 
 * In-memory store for auto-scaling events (in production, use a database)
 */

export interface ScalingEvent {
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
  lastScalingAction?: string // Timestamp of last scaling action (for cooldown)
}

export const scalingEvents = new Map<string, ScalingEvent>()

// Track last scaling action per user (for cooldown)
export const lastScalingActions = new Map<string, string>()
