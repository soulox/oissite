/**
 * Order Types for Hosting Products
 * 
 * Defines all types related to the ordering process including
 * plan selection, customer information, payment, and order status.
 */

import { z } from 'zod'

// Order Status
export type OrderStatus = 
  | 'draft' 
  | 'pending' 
  | 'processing' 
  | 'active' 
  | 'completed' 
  | 'cancelled' 
  | 'failed'

// Billing Cycle
export type BillingCycle = 
  | 'monthly' 
  | 'quarterly' 
  | 'semiannually' 
  | 'annually' 
  | 'biennially' 
  | 'triennially'

// Product Types
export type ProductType = 
  | 'shared-hosting' 
  | 'vps-hosting' 
  | 'cloud-hosting' 
  | 'ssl' 
  | 'email' 
  | 'backup' 
  | 'domain'

// Plan Configuration
export interface PlanConfig {
  id: string
  name: string
  type: ProductType
  whmcsProductId: string
  price: number
  originalPrice?: number
  billingCycles: BillingCycle[]
  features: string[]
  specifications?: Record<string, any>
}

// Order Item
export interface OrderItem {
  id: string
  productType: ProductType
  planId: string
  planName: string
  billingCycle: BillingCycle
  price: number
  quantity: number
  addons?: OrderAddon[]
  domain?: string
  customFields?: Record<string, string>
}

// Order Addon
export interface OrderAddon {
  id: string
  name: string
  price: number
  billingCycle: BillingCycle
}

// Customer Information
export interface CustomerInfo {
  isExistingCustomer: boolean
  clientId?: string
  email: string
  firstname: string
  lastname: string
  companyname?: string
  address1: string
  address2?: string
  city: string
  state: string
  postcode: string
  country: string
  phonenumber: string
  password?: string
}

// Payment Information
export interface PaymentInfo {
  method: 'authorize.net' | 'paypal' | 'stripe' | 'banktransfer'
  cardNumber?: string
  cardExpiry?: string
  cardCvv?: string
  billingAddress?: {
    address1: string
    address2?: string
    city: string
    state: string
    postcode: string
    country: string
  }
}

// Complete Order
export interface Order {
  id?: string
  orderNumber?: string
  status: OrderStatus
  items: OrderItem[]
  customer: CustomerInfo
  payment?: PaymentInfo
  subtotal: number
  tax: number
  total: number
  currency: string
  createdAt?: Date
  updatedAt?: Date
  whmcsOrderId?: string
  whmcsInvoiceId?: string
}

// Order Summary
export interface OrderSummary {
  items: {
    name: string
    billingCycle: string
    price: number
    quantity: number
  }[]
  subtotal: number
  tax: number
  taxRate: number
  discount?: number
  total: number
  currency: string
}

// Validation Schemas
export const customerInfoSchema = z.object({
  isExistingCustomer: z.boolean(),
  clientId: z.string().optional(),
  email: z.string().email('Please enter a valid email address'),
  firstname: z.string().min(1, 'First name is required'),
  lastname: z.string().min(1, 'Last name is required'),
  companyname: z.string().optional(),
  address1: z.string().min(1, 'Address is required'),
  address2: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  postcode: z.string().min(1, 'Postal code is required'),
  country: z.string().min(1, 'Country is required'),
  phonenumber: z.string().min(1, 'Phone number is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').optional(),
})

export const orderItemSchema = z.object({
  id: z.string(),
  productType: z.enum(['shared-hosting', 'vps-hosting', 'cloud-hosting', 'ssl', 'email', 'backup', 'domain']),
  planId: z.string(),
  planName: z.string(),
  billingCycle: z.enum(['monthly', 'quarterly', 'semiannually', 'annually', 'biennially', 'triennially']),
  price: z.number().positive(),
  quantity: z.number().positive().int(),
  domain: z.string().optional(),
})

export const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, 'At least one item is required'),
  customer: customerInfoSchema,
  paymentMethod: z.enum(['authorize.net', 'paypal', 'stripe', 'banktransfer']),
})

// Billing Cycle Display Names
export const billingCycleLabels: Record<BillingCycle, string> = {
  monthly: 'Monthly',
  quarterly: '3 Months',
  semiannually: '6 Months',
  annually: '1 Year',
  biennially: '2 Years',
  triennially: '3 Years',
}

// Billing Cycle Multipliers (for price calculation)
export const billingCycleMultipliers: Record<BillingCycle, number> = {
  monthly: 1,
  quarterly: 3,
  semiannually: 6,
  annually: 12,
  biennially: 24,
  triennially: 36,
}

// Billing Cycle Discounts (percentage off)
export const billingCycleDiscounts: Record<BillingCycle, number> = {
  monthly: 0,
  quarterly: 5,
  semiannually: 10,
  annually: 15,
  biennially: 20,
  triennially: 25,
}

