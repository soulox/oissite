'use client'

/**
 * Customer Information Step Component
 * 
 * Second step where users enter their account and billing information.
 * Supports both new customers and existing customer login.
 */

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useOrder } from '@/contexts/OrderContext'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, ArrowRight, AlertCircle } from 'lucide-react'
import { CustomerInfo, customerInfoSchema } from '@/types/order.types'
import { countries } from '@/lib/config/products'
import { useToast } from '@/hooks/use-toast'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function CustomerInfoStep() {
  const { setCustomer, setCurrentStep, order } = useOrder()
  const { user, login } = useAuth()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState<'new' | 'existing'>(user ? 'existing' : 'new')
  const [isLoading, setIsLoading] = useState(false)

  // Login form
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  // Customer info form
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<CustomerInfo>({
    resolver: zodResolver(customerInfoSchema),
    defaultValues: order.customer,
  })

  const selectedCountry = watch('country')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      await login(loginEmail, loginPassword)
      toast({
        title: 'Success',
        description: 'Logged in successfully',
      })
      setActiveTab('existing')
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Invalid email or password',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const onSubmit = (data: CustomerInfo) => {
    const customerData: CustomerInfo = {
      ...data,
      isExistingCustomer: activeTab === 'existing' && !!user,
      clientId: user?.id,
    }

    setCustomer(customerData)
    setCurrentStep(3)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Account Information</h2>
        <p className="text-muted-foreground">
          Enter your details to create an account or login to continue
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'new' | 'existing')}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="new">Create Account</TabsTrigger>
          <TabsTrigger value="existing">Existing Customer</TabsTrigger>
        </TabsList>

        {/* Existing Customer Login */}
        <TabsContent value="existing">
          {user ? (
            <Card>
              <CardHeader>
                <CardTitle>Welcome Back, {user.name}!</CardTitle>
              <CardDescription>
                You&apos;re logged in as {user.email}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Your account information will be used for this order.
                </p>
                <Button onClick={() => setCurrentStep(3)} size="lg" className="w-full">
                  Continue to Review
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Login to Your Account</CardTitle>
                <CardDescription>
                  Enter your credentials to continue
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <Label htmlFor="login-email">Email Address</Label>
                    <Input
                      id="login-email"
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="your@email.com"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="login-password">Password</Label>
                    <Input
                      id="login-password"
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? 'Logging in...' : 'Login'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* New Customer Form */}
        <TabsContent value="new">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                A new account will be created for you with your order
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* First Name */}
              <div>
                <Label htmlFor="firstname">
                  First Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="firstname"
                  {...register('firstname')}
                  placeholder="John"
                />
                {errors.firstname && (
                  <p className="text-sm text-red-500 mt-1">{errors.firstname.message}</p>
                )}
              </div>

              {/* Last Name */}
              <div>
                <Label htmlFor="lastname">
                  Last Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="lastname"
                  {...register('lastname')}
                  placeholder="Doe"
                />
                {errors.lastname && (
                  <p className="text-sm text-red-500 mt-1">{errors.lastname.message}</p>
                )}
              </div>
            </div>

            {/* Email */}
            <div>
              <Label htmlFor="email">
                Email Address <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                {...register('email')}
                placeholder="your@email.com"
              />
              {errors.email && (
                <p className="text-sm text-red-500 mt-1">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <Label htmlFor="password">
                Password <span className="text-red-500">*</span>
              </Label>
              <Input
                id="password"
                type="password"
                {...register('password')}
                placeholder="Minimum 8 characters"
              />
              {errors.password && (
                <p className="text-sm text-red-500 mt-1">{errors.password.message}</p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Must be at least 8 characters long
              </p>
            </div>

            {/* Company Name */}
            <div>
              <Label htmlFor="companyname">Company Name (Optional)</Label>
              <Input
                id="companyname"
                {...register('companyname')}
                placeholder="Your Company Ltd."
              />
            </div>

            {/* Address */}
            <div>
              <Label htmlFor="address1">
                Street Address <span className="text-red-500">*</span>
              </Label>
              <Input
                id="address1"
                {...register('address1')}
                placeholder="123 Main Street"
              />
              {errors.address1 && (
                <p className="text-sm text-red-500 mt-1">{errors.address1.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="address2">Address Line 2 (Optional)</Label>
              <Input
                id="address2"
                {...register('address2')}
                placeholder="Apartment, suite, etc."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* City */}
              <div>
                <Label htmlFor="city">
                  City <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="city"
                  {...register('city')}
                  placeholder="New York"
                />
                {errors.city && (
                  <p className="text-sm text-red-500 mt-1">{errors.city.message}</p>
                )}
              </div>

              {/* State */}
              <div>
                <Label htmlFor="state">
                  State/Province <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="state"
                  {...register('state')}
                  placeholder="NY"
                />
                {errors.state && (
                  <p className="text-sm text-red-500 mt-1">{errors.state.message}</p>
                )}
              </div>

              {/* Postal Code */}
              <div>
                <Label htmlFor="postcode">
                  Postal Code <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="postcode"
                  {...register('postcode')}
                  placeholder="10001"
                />
                {errors.postcode && (
                  <p className="text-sm text-red-500 mt-1">{errors.postcode.message}</p>
                )}
              </div>
            </div>

            {/* Country */}
            <div>
              <Label htmlFor="country">
                Country <span className="text-red-500">*</span>
              </Label>
              <Select
                value={selectedCountry}
                onValueChange={(value) => setValue('country', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem key={country.code} value={country.code}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.country && (
                <p className="text-sm text-red-500 mt-1">{errors.country.message}</p>
              )}
            </div>

            {/* Phone Number */}
            <div>
              <Label htmlFor="phonenumber">
                Phone Number <span className="text-red-500">*</span>
              </Label>
              <Input
                id="phonenumber"
                type="tel"
                {...register('phonenumber')}
                placeholder="+1 (555) 123-4567"
              />
              {errors.phonenumber && (
                <p className="text-sm text-red-500 mt-1">{errors.phonenumber.message}</p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCurrentStep(1)}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <Button type="submit" size="lg" className="min-w-[200px]">
                Continue to Review
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  )
}

