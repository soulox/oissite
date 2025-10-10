/**
 * Product Configuration
 * 
 * Central configuration for all products including hosting plans, domains, and services.
 * Maps frontend plans to WHMCS product IDs.
 */

import { PlanConfig, BillingCycle } from '@/types/order.types'

// Shared Hosting Plans
export const sharedHostingPlans: PlanConfig[] = [
  {
    id: 'basic',
    name: 'Basic Shared Hosting',
    type: 'shared-hosting',
    whmcsProductId: process.env.NEXT_PUBLIC_WHMCS_SHARED_BASIC_PID || '1',
    price: 4.99,
    originalPrice: 9.99,
    billingCycles: ['monthly', 'quarterly', 'semiannually', 'annually'],
    features: [
      '1 Website',
      '10 GB SSD Storage',
      'Unlimited Bandwidth',
      'Free SSL Certificate',
      '24/7 Support',
      '99.9% Uptime',
      'cPanel Control Panel',
      '1-Click WordPress Install',
    ],
    specifications: {
      storage: '10 GB',
      bandwidth: 'Unlimited',
      websites: 1,
      databases: 1,
      emailAccounts: 5,
    },
  },
  {
    id: 'professional',
    name: 'Professional Shared Hosting',
    type: 'shared-hosting',
    whmcsProductId: process.env.NEXT_PUBLIC_WHMCS_SHARED_PRO_PID || '2',
    price: 9.99,
    originalPrice: 19.99,
    billingCycles: ['monthly', 'quarterly', 'semiannually', 'annually', 'biennially'],
    features: [
      '5 Websites',
      '50 GB SSD Storage',
      'Unlimited Bandwidth',
      'Free SSL Certificate',
      'Free Domain (1 year)',
      '24/7 Priority Support',
      '99.9% Uptime',
      'Daily Backups',
      'cPanel Control Panel',
      '1-Click WordPress Install',
      'Advanced Security',
    ],
    specifications: {
      storage: '50 GB',
      bandwidth: 'Unlimited',
      websites: 5,
      databases: 5,
      emailAccounts: 25,
    },
  },
  {
    id: 'business',
    name: 'Business Shared Hosting',
    type: 'shared-hosting',
    whmcsProductId: process.env.NEXT_PUBLIC_WHMCS_SHARED_BUSINESS_PID || '3',
    price: 19.99,
    originalPrice: 39.99,
    billingCycles: ['monthly', 'quarterly', 'semiannually', 'annually', 'biennially', 'triennially'],
    features: [
      'Unlimited Websites',
      '100 GB SSD Storage',
      'Unlimited Bandwidth',
      'Free SSL Certificate',
      'Free Domain (1 year)',
      '24/7 Priority Support',
      '99.9% Uptime',
      'Daily Backups',
      'Advanced Security',
      'Performance Optimization',
      'cPanel Control Panel',
      '1-Click WordPress Install',
      'Free CDN',
    ],
    specifications: {
      storage: '100 GB',
      bandwidth: 'Unlimited',
      websites: -1,
      databases: 10,
      emailAccounts: 100,
    },
  },
]

// VPS Hosting Plans
export const vpsHostingPlans: PlanConfig[] = [
  {
    id: 'starter',
    name: 'VPS Starter',
    type: 'vps-hosting',
    whmcsProductId: process.env.NEXT_PUBLIC_WHMCS_VPS_STARTER_PID || '4',
    price: 29.99,
    originalPrice: 59.99,
    billingCycles: ['monthly', 'quarterly', 'semiannually', 'annually'],
    features: [
      '1 vCPU',
      '2 GB RAM',
      '40 GB SSD Storage',
      '1 TB Bandwidth',
      'Full Root Access',
      'Free SSL Certificate',
      '24/7 Support',
      '99.9% Uptime',
      'OS Choice',
    ],
    specifications: {
      cpu: '1 vCPU',
      ram: '2 GB',
      storage: '40 GB SSD',
      bandwidth: '1 TB',
    },
  },
  {
    id: 'professional',
    name: 'VPS Professional',
    type: 'vps-hosting',
    whmcsProductId: process.env.NEXT_PUBLIC_WHMCS_VPS_PRO_PID || '5',
    price: 59.99,
    originalPrice: 119.99,
    billingCycles: ['monthly', 'quarterly', 'semiannually', 'annually', 'biennially'],
    features: [
      '2 vCPU',
      '4 GB RAM',
      '80 GB SSD Storage',
      '2 TB Bandwidth',
      'Full Root Access',
      'Free SSL Certificate',
      '24/7 Priority Support',
      '99.9% Uptime',
      'OS Choice',
      'Daily Backups',
    ],
    specifications: {
      cpu: '2 vCPU',
      ram: '4 GB',
      storage: '80 GB SSD',
      bandwidth: '2 TB',
    },
  },
  {
    id: 'business',
    name: 'VPS Business',
    type: 'vps-hosting',
    whmcsProductId: process.env.NEXT_PUBLIC_WHMCS_VPS_BUSINESS_PID || '6',
    price: 119.99,
    originalPrice: 239.99,
    billingCycles: ['monthly', 'quarterly', 'semiannually', 'annually', 'biennially', 'triennially'],
    features: [
      '4 vCPU',
      '8 GB RAM',
      '160 GB SSD Storage',
      '4 TB Bandwidth',
      'Full Root Access',
      'Free SSL Certificate',
      '24/7 Priority Support',
      '99.9% Uptime',
      'OS Choice',
      'Daily Backups',
      'Advanced Security',
    ],
    specifications: {
      cpu: '4 vCPU',
      ram: '8 GB',
      storage: '160 GB SSD',
      bandwidth: '4 TB',
    },
  },
]

// Cloud Hosting Plans
export const cloudHostingPlans: PlanConfig[] = [
  {
    id: 'starter',
    name: 'Cloud Starter',
    type: 'cloud-hosting',
    whmcsProductId: process.env.NEXT_PUBLIC_WHMCS_CLOUD_STARTER_PID || '7',
    price: 99.99,
    originalPrice: 199.99,
    billingCycles: ['monthly', 'quarterly', 'semiannually', 'annually'],
    features: [
      'Auto-scaling',
      'Load Balancing',
      'Global CDN',
      '2 vCPU',
      '4 GB RAM',
      '50 GB SSD Storage',
      'Unlimited Bandwidth',
      '99.99% Uptime',
      '24/7 Support',
    ],
    specifications: {
      cpu: '2 vCPU',
      ram: '4 GB',
      storage: '50 GB SSD',
      bandwidth: 'Unlimited',
    },
  },
  {
    id: 'professional',
    name: 'Cloud Professional',
    type: 'cloud-hosting',
    whmcsProductId: process.env.NEXT_PUBLIC_WHMCS_CLOUD_PRO_PID || '8',
    price: 199.99,
    originalPrice: 399.99,
    billingCycles: ['monthly', 'quarterly', 'semiannually', 'annually', 'biennially'],
    features: [
      'Auto-scaling',
      'Load Balancing',
      'Global CDN',
      '4 vCPU',
      '8 GB RAM',
      '100 GB SSD Storage',
      'Unlimited Bandwidth',
      '99.99% Uptime',
      '24/7 Priority Support',
      'Advanced Monitoring',
    ],
    specifications: {
      cpu: '4 vCPU',
      ram: '8 GB',
      storage: '100 GB SSD',
      bandwidth: 'Unlimited',
    },
  },
  {
    id: 'enterprise',
    name: 'Cloud Enterprise',
    type: 'cloud-hosting',
    whmcsProductId: process.env.NEXT_PUBLIC_WHMCS_CLOUD_ENTERPRISE_PID || '9',
    price: 399.99,
    originalPrice: 799.99,
    billingCycles: ['monthly', 'quarterly', 'semiannually', 'annually', 'biennially', 'triennially'],
    features: [
      'Auto-scaling',
      'Load Balancing',
      'Global CDN',
      '8 vCPU',
      '16 GB RAM',
      '200 GB SSD Storage',
      'Unlimited Bandwidth',
      '99.99% Uptime',
      '24/7 Priority Support',
      'Advanced Monitoring',
      'Dedicated Support',
    ],
    specifications: {
      cpu: '8 vCPU',
      ram: '16 GB',
      storage: '200 GB SSD',
      bandwidth: 'Unlimited',
    },
  },
]

// Get all plans
export const getAllPlans = (): PlanConfig[] => {
  return [...sharedHostingPlans, ...vpsHostingPlans, ...cloudHostingPlans]
}

// Get plan by ID and type
export const getPlanById = (planId: string, type: 'shared' | 'vps' | 'cloud'): PlanConfig | undefined => {
  const plans = {
    shared: sharedHostingPlans,
    vps: vpsHostingPlans,
    cloud: cloudHostingPlans,
  }
  
  return plans[type]?.find(plan => plan.id === planId)
}

// Calculate price for billing cycle with discounts
export const calculatePriceForBillingCycle = (
  basePrice: number,
  billingCycle: BillingCycle
): { price: number; discount: number; total: number } => {
  const multipliers: Record<BillingCycle, number> = {
    monthly: 1,
    quarterly: 3,
    semiannually: 6,
    annually: 12,
    biennially: 24,
    triennially: 36,
  }
  
  const discounts: Record<BillingCycle, number> = {
    monthly: 0,
    quarterly: 5,
    semiannually: 10,
    annually: 15,
    biennially: 20,
    triennially: 25,
  }
  
  const multiplier = multipliers[billingCycle]
  const discountPercent = discounts[billingCycle]
  const subtotal = basePrice * multiplier
  const discount = subtotal * (discountPercent / 100)
  const total = subtotal - discount
  
  return {
    price: basePrice,
    discount: discount,
    total: total,
  }
}

// Payment Methods
export const paymentMethods = [
  {
    id: 'authorize.net',
    name: 'Credit Card (Authorize.net)',
    description: 'Pay securely with your credit or debit card',
    icon: '💳',
    enabled: true,
  },
  {
    id: 'paypal',
    name: 'PayPal',
    description: 'Pay with your PayPal account',
    icon: '🅿️',
    enabled: true,
  },
  {
    id: 'stripe',
    name: 'Credit Card (Stripe)',
    description: 'Pay with credit card via Stripe',
    icon: '💳',
    enabled: false,
  },
  {
    id: 'banktransfer',
    name: 'Bank Transfer',
    description: 'Direct bank transfer (manual verification)',
    icon: '🏦',
    enabled: true,
  },
] as const

// Countries list (common ones)
export const countries = [
  { code: 'US', name: 'United States' },
  { code: 'CA', name: 'Canada' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'AU', name: 'Australia' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'ES', name: 'Spain' },
  { code: 'IT', name: 'Italy' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'SE', name: 'Sweden' },
  { code: 'NO', name: 'Norway' },
  { code: 'DK', name: 'Denmark' },
  { code: 'FI', name: 'Finland' },
  { code: 'JP', name: 'Japan' },
  { code: 'CN', name: 'China' },
  { code: 'IN', name: 'India' },
  { code: 'BR', name: 'Brazil' },
  { code: 'MX', name: 'Mexico' },
  { code: 'AR', name: 'Argentina' },
  { code: 'ZA', name: 'South Africa' },
] as const

