'use client'

/**
 * Review & Payment Step Component
 * 
 * Final step where users review their order and complete payment.
 * Integrates with WHMCS for order submission and payment processing.
 */

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useOrder } from '@/contexts/OrderContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Checkbox } from '@/components/ui/checkbox'
import { ArrowLeft, CreditCard, Check, Loader2 } from 'lucide-react'
import { paymentMethods } from '@/lib/config/products'
import { useToast } from '@/hooks/use-toast'
import { billingCycleLabels } from '@/types/order.types'

export function ReviewStep() {
  const router = useRouter()
  const { order, setCurrentStep, setOrderStatus, setWhmcsOrderId, setWhmcsInvoiceId } = useOrder()
  const { toast } = useToast()
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('authorize.net')
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmitOrder = async () => {
    if (!acceptTerms) {
      toast({
        title: 'Error',
        description: 'Please accept the Terms of Service',
        variant: 'destructive',
      })
      return
    }

    setIsSubmitting(true)
    setOrderStatus('processing')

    try {
      // Submit order to WHMCS
      const response = await fetch('/api/order/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          order,
          paymentMethod: selectedPaymentMethod,
        }),
      })

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error || 'Failed to submit order')
      }

      // Update order with WHMCS IDs
      if (result.data.orderId) {
        setWhmcsOrderId(result.data.orderId)
      }
      if (result.data.invoiceId) {
        setWhmcsInvoiceId(result.data.invoiceId)
      }

      setOrderStatus('completed')

      toast({
        title: 'Success',
        description: 'Your order has been submitted successfully!',
      })

      // Redirect to success page or WHMCS payment page
      if (result.data.paymentUrl) {
        // Redirect to WHMCS payment page for Authorize.net
        window.location.href = result.data.paymentUrl
      } else {
        // Redirect to order success page
        router.push(`/order/success?orderId=${result.data.orderId}`)
      }
    } catch (error) {
      console.error('Order submission error:', error)
      setOrderStatus('failed')
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to submit order',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Review Your Order</h2>
        <p className="text-muted-foreground">
          Please review your order details before completing your purchase
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Details - Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between items-start pb-4 border-b last:border-0">
                  <div className="flex-1">
                    <h4 className="font-semibold">{item.planName}</h4>
                    <div className="text-sm text-muted-foreground space-y-1 mt-1">
                      <div>Billing Cycle: {billingCycleLabels[item.billingCycle]}</div>
                      {item.domain && <div>Domain: {item.domain}</div>}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">${item.price.toFixed(2)}</div>
                    <div className="text-sm text-muted-foreground">
                      {item.quantity > 1 && `x ${item.quantity}`}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Customer Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Billing Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div>
                <strong>{order.customer.firstname} {order.customer.lastname}</strong>
              </div>
              {order.customer.companyname && (
                <div>{order.customer.companyname}</div>
              )}
              <div>{order.customer.email}</div>
              <div>{order.customer.phonenumber}</div>
              <div className="pt-2 border-t mt-2">
                <div>{order.customer.address1}</div>
                {order.customer.address2 && <div>{order.customer.address2}</div>}
                <div>
                  {order.customer.city}, {order.customer.state} {order.customer.postcode}
                </div>
                <div>{order.customer.country}</div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentStep(2)}
                className="mt-4"
              >
                Edit Information
              </Button>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Payment Method</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {paymentMethods.filter(pm => pm.enabled).map((method) => (
                <button
                  key={method.id}
                  onClick={() => setSelectedPaymentMethod(method.id)}
                  className={`
                    w-full p-4 rounded-lg border-2 text-left transition-all
                    ${
                      selectedPaymentMethod === method.id
                        ? 'border-primary bg-primary/5'
                        : 'border-gray-200 hover:border-gray-300'
                    }
                  `}
                >
                  <div className="flex items-start gap-3">
                    <div className="text-2xl">{method.icon}</div>
                    <div className="flex-1">
                      <div className="font-semibold">{method.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {method.description}
                      </div>
                    </div>
                    {selectedPaymentMethod === method.id && (
                      <Check className="h-5 w-5 text-primary" />
                    )}
                  </div>
                </button>
              ))}

              <Alert>
                <CreditCard className="h-4 w-4" />
                <AlertDescription>
                  You will be redirected to complete your payment securely through WHMCS
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          {/* Terms and Conditions */}
          <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
            <Checkbox
              id="terms"
              checked={acceptTerms}
              onCheckedChange={(checked) => setAcceptTerms(checked as boolean)}
            />
            <label
              htmlFor="terms"
              className="text-sm leading-relaxed cursor-pointer"
            >
              I accept the{' '}
              <a href="/terms" target="_blank" className="text-primary hover:underline">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="/privacy" target="_blank" className="text-primary hover:underline">
                Privacy Policy
              </a>
            </label>
          </div>
        </div>

        {/* Order Summary - Right Column */}
        <div className="lg:col-span-1">
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle className="text-lg">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>${order.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Tax (8%)</span>
                  <span>${order.tax.toFixed(2)}</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span>${order.total.toFixed(2)}</span>
                </div>
              </div>

              <Alert className="bg-green-50 border-green-200">
                <Check className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  30-day money-back guarantee
                </AlertDescription>
              </Alert>

              <div className="space-y-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Check className="h-3 w-3 text-green-500" />
                  <span>99.9% Uptime Guarantee</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-3 w-3 text-green-500" />
                  <span>24/7 Customer Support</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-3 w-3 text-green-500" />
                  <span>Free SSL Certificate</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-3 w-3 text-green-500" />
                  <span>Instant Activation</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between gap-3 pt-4">
        <Button
          variant="outline"
          onClick={() => setCurrentStep(2)}
          disabled={isSubmitting}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <Button
          onClick={handleSubmitOrder}
          size="lg"
          className="min-w-[200px]"
          disabled={!acceptTerms || isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              Complete Order
              <CreditCard className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  )
}

