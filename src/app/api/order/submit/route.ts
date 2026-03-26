import { NextRequest, NextResponse } from 'next/server'
import { whmcsClient } from '@/lib/whmcs/client'
import { getPlanById } from '@/lib/config/products'

/**
 * Order Submission API Endpoint
 * 
 * Handles order submission to WHMCS including:
 * - Client creation (for new customers)
 * - Order creation
 * - Invoice generation
 * - Payment redirect URL
 */

// POST /api/order/submit - Submit order to WHMCS
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { order, paymentMethod } = body

    // Validate order data
    if (!order || !order.items || order.items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid order data' },
        { status: 400 }
      )
    }

    let clientId = order.customer.clientId

    // Create new client if needed
    if (!order.customer.isExistingCustomer || !clientId) {
      console.log('Creating new WHMCS client...')
      
      try {
        const clientData = {
          firstname: order.customer.firstname,
          lastname: order.customer.lastname,
          email: order.customer.email,
          password2: order.customer.password || `TempPass${Date.now()}!`,
          companyname: order.customer.companyname || '',
          address1: order.customer.address1,
          address2: order.customer.address2 || '',
          city: order.customer.city,
          state: order.customer.state,
          postcode: order.customer.postcode,
          country: order.customer.country,
          phonenumber: order.customer.phonenumber,
          currency: 'USD',
        }

        const clientResult = await whmcsClient.createClient(clientData)
        clientId = clientResult.clientid
        console.log('Client created successfully:', clientId)
      } catch (error) {
        console.error('Error creating client:', error)
        
        // If client already exists, try to find them
        if (error instanceof Error && error.message.includes('Duplicate Email Address')) {
          console.log('Client already exists, attempting to find...')
          try {
            // Search for client by email
            const clients = await whmcsClient.getClients()
            const existingClient = clients.find(
              (c) => c.email?.toLowerCase() === order.customer.email.toLowerCase()
            )
            
            if (existingClient) {
              clientId = existingClient.id
              console.log('Found existing client:', clientId)
            } else {
              throw new Error('Client exists but could not be found')
            }
          } catch (searchError) {
            console.error('Error finding existing client:', searchError)
            throw new Error('Failed to create or find client account')
          }
        } else {
          throw error
        }
      }
    }

    if (!clientId) {
      throw new Error('Failed to obtain client ID')
    }

    // Create orders in WHMCS for each item
    const orderResults = []
    
    for (const item of order.items) {
      console.log('Creating WHMCS order for item:', item.planName)
      
      // Get the plan configuration to find WHMCS product ID
      const planType = item.productType.includes('shared') 
        ? 'shared' 
        : item.productType.includes('vps') 
        ? 'vps' 
        : 'cloud'
      
      const plan = getPlanById(item.planId, planType as 'shared' | 'vps' | 'cloud')
      
      if (!plan) {
        console.error('Plan not found:', item.planId)
        continue
      }

      try {
        // Map our payment method to WHMCS payment method
        const whmcsPaymentMethod = paymentMethod === 'authorize.net' 
          ? 'authorizenet' 
          : paymentMethod

        const orderData = {
          clientid: clientId,
          pid: plan.whmcsProductId,
          billingcycle: item.billingCycle,
          domain: item.domain || '',
          paymentmethod: whmcsPaymentMethod,
          // Additional fields can be added here
        }

        console.log('Submitting order to WHMCS:', orderData)
        const orderResult = await whmcsClient.createOrder(orderData)
        console.log('Order created successfully:', orderResult)
        
        orderResults.push(orderResult)
      } catch (error) {
        console.error('Error creating WHMCS order:', error)
        throw new Error(`Failed to create order: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    }

    if (orderResults.length === 0) {
      throw new Error('No orders were created')
    }

    // Get the first order ID and invoice ID
    const primaryOrder = orderResults[0]
    const orderId = primaryOrder.orderid

    // Try to get the invoice for this order
    let invoiceId = null
    try {
      const invoices = await whmcsClient.getInvoices(clientId)
      if (invoices && invoices.length > 0) {
        // Get the most recent invoice
        const sortedInvoices = invoices.sort((a, b) => {
          const dateA = new Date(a.date)
          const dateB = new Date(b.date)
          return dateB.getTime() - dateA.getTime()
        })
        invoiceId = sortedInvoices[0].id
      }
    } catch (error) {
      console.error('Error fetching invoice:', error)
    }

    // Generate payment URL for WHMCS
    const whmcsUrl = process.env.WHMCS_URL || 'https://secure.outsourceis.com'
    const paymentUrl = invoiceId 
      ? `${whmcsUrl}/viewinvoice.php?id=${invoiceId}`
      : `${whmcsUrl}/clientarea.php`

    return NextResponse.json({
      success: true,
      data: {
        orderId: orderId,
        invoiceId: invoiceId,
        clientId: clientId,
        paymentUrl: paymentUrl,
        message: 'Order created successfully',
      },
    })
  } catch (error) {
    console.error('Order submission error:', error)
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to submit order',
      },
      { status: 500 }
    )
  }
}

