'use client'

/**
 * Order Context
 * 
 * Manages the order state throughout the multi-step ordering process.
 * Provides functions to update order items, customer info, and payment details.
 */

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import { 
  Order, 
  OrderItem, 
  CustomerInfo, 
  PaymentInfo, 
  OrderStatus,
  OrderSummary,
} from '@/types/order.types'

interface OrderContextType {
  order: Order
  currentStep: number
  setCurrentStep: (step: number) => void
  addItem: (item: OrderItem) => void
  updateItem: (itemId: string, updates: Partial<OrderItem>) => void
  removeItem: (itemId: string) => void
  setCustomer: (customer: CustomerInfo) => void
  setPayment: (payment: PaymentInfo) => void
  getOrderSummary: () => OrderSummary
  clearOrder: () => void
  setOrderStatus: (status: OrderStatus) => void
  setWhmcsOrderId: (orderId: string) => void
  setWhmcsInvoiceId: (invoiceId: string) => void
}

const OrderContext = createContext<OrderContextType | undefined>(undefined)

const defaultOrder: Order = {
  status: 'draft',
  items: [],
  customer: {
    isExistingCustomer: false,
    email: '',
    firstname: '',
    lastname: '',
    address1: '',
    city: '',
    state: '',
    postcode: '',
    country: 'US',
    phonenumber: '',
  },
  subtotal: 0,
  tax: 0,
  total: 0,
  currency: 'USD',
}

export function OrderProvider({ children }: { children: ReactNode }) {
  const [order, setOrder] = useState<Order>(defaultOrder)
  const [currentStep, setCurrentStep] = useState(1)

  const addItem = useCallback((item: OrderItem) => {
    setOrder((prev) => {
      const newItems = [...prev.items, item]
      const subtotal = newItems.reduce((sum, i) => sum + i.price * i.quantity, 0)
      const tax = subtotal * 0.08 // 8% tax (adjust based on location)
      const total = subtotal + tax

      return {
        ...prev,
        items: newItems,
        subtotal,
        tax,
        total,
      }
    })
  }, [])

  const updateItem = useCallback((itemId: string, updates: Partial<OrderItem>) => {
    setOrder((prev) => {
      const newItems = prev.items.map((item) =>
        item.id === itemId ? { ...item, ...updates } : item
      )
      const subtotal = newItems.reduce((sum, i) => sum + i.price * i.quantity, 0)
      const tax = subtotal * 0.08
      const total = subtotal + tax

      return {
        ...prev,
        items: newItems,
        subtotal,
        tax,
        total,
      }
    })
  }, [])

  const removeItem = useCallback((itemId: string) => {
    setOrder((prev) => {
      const newItems = prev.items.filter((item) => item.id !== itemId)
      const subtotal = newItems.reduce((sum, i) => sum + i.price * i.quantity, 0)
      const tax = subtotal * 0.08
      const total = subtotal + tax

      return {
        ...prev,
        items: newItems,
        subtotal,
        tax,
        total,
      }
    })
  }, [])

  const setCustomer = useCallback((customer: CustomerInfo) => {
    setOrder((prev) => ({
      ...prev,
      customer,
    }))
  }, [])

  const setPayment = useCallback((payment: PaymentInfo) => {
    setOrder((prev) => ({
      ...prev,
      payment,
    }))
  }, [])

  const getOrderSummary = useCallback((): OrderSummary => {
    const items = order.items.map((item) => {
      const billingCycleLabels = {
        monthly: 'Monthly',
        quarterly: '3 Months',
        semiannually: '6 Months',
        annually: '1 Year',
        biennially: '2 Years',
        triennially: '3 Years',
      }

      return {
        name: item.planName,
        billingCycle: billingCycleLabels[item.billingCycle],
        price: item.price,
        quantity: item.quantity,
      }
    })

    return {
      items,
      subtotal: order.subtotal,
      tax: order.tax,
      taxRate: 0.08,
      total: order.total,
      currency: order.currency,
    }
  }, [order])

  const clearOrder = useCallback(() => {
    setOrder(defaultOrder)
    setCurrentStep(1)
  }, [])

  const setOrderStatus = useCallback((status: OrderStatus) => {
    setOrder((prev) => ({
      ...prev,
      status,
    }))
  }, [])

  const setWhmcsOrderId = useCallback((orderId: string) => {
    setOrder((prev) => ({
      ...prev,
      whmcsOrderId: orderId,
    }))
  }, [])

  const setWhmcsInvoiceId = useCallback((invoiceId: string) => {
    setOrder((prev) => ({
      ...prev,
      whmcsInvoiceId: invoiceId,
    }))
  }, [])

  const value: OrderContextType = {
    order,
    currentStep,
    setCurrentStep,
    addItem,
    updateItem,
    removeItem,
    setCustomer,
    setPayment,
    getOrderSummary,
    clearOrder,
    setOrderStatus,
    setWhmcsOrderId,
    setWhmcsInvoiceId,
  }

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  )
}

export function useOrder() {
  const context = useContext(OrderContext)
  if (!context) {
    throw new Error('useOrder must be used within an OrderProvider')
  }
  return context
}

