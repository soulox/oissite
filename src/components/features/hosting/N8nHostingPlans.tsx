import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, Star } from 'lucide-react'
import Link from 'next/link'

const n8nPlans = [
  {
    id: 'starter',
    name: 'n8n Starter',
    price: 19.99,
    originalPrice: 39.99,
    description: 'Perfect for small teams and personal projects',
    isPopular: false,
    features: [
      'Unlimited Workflows',
      '1,000 Executions/month',
      '5 GB Storage',
      '50+ Integrations',
      'Community Support',
      '99.9% Uptime',
      'SSL Certificate',
      'Daily Backups',
      'Basic Monitoring',
    ],
  },
  {
    id: 'professional',
    name: 'n8n Professional',
    price: 49.99,
    originalPrice: 99.99,
    description: 'Ideal for growing businesses and teams',
    isPopular: true,
    features: [
      'Unlimited Workflows',
      '10,000 Executions/month',
      '50 GB Storage',
      '150+ Integrations',
      'Priority Support',
      '99.9% Uptime',
      'SSL Certificate',
      'Daily Backups',
      'Advanced Monitoring',
      'Webhook Support',
      'Custom Domains',
    ],
  },
  {
    id: 'business',
    name: 'n8n Business',
    price: 99.99,
    originalPrice: 199.99,
    description: 'Perfect for enterprise automation needs',
    isPopular: false,
    features: [
      'Unlimited Workflows',
      'Unlimited Executions',
      '200 GB Storage',
      'All Integrations',
      '24/7 Priority Support',
      '99.9% Uptime SLA',
      'SSL Certificate',
      'Hourly Backups',
      'Advanced Monitoring',
      'Webhook Support',
      'Custom Domains',
      'Dedicated Resources',
      'API Access',
    ],
  },
]

export function N8nHostingPlans() {
  return (
    <section id="plans" className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold">
            Choose Your n8n Plan
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            All n8n plans include unlimited workflows, secure hosting, and reliable automation infrastructure.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {n8nPlans.map((plan) => (
            <Card key={plan.id} className={`relative ${plan.isPopular ? 'border-primary shadow-lg scale-105' : ''}`}>
              {plan.isPopular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground">
                    <Star className="h-3 w-3 mr-1" />
                    Most Popular
                  </Badge>
                </div>
              )}
              
              <CardHeader className="text-center pb-4">
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription className="text-base">
                  {plan.description}
                </CardDescription>
                <div className="pt-4">
                  <div className="flex items-baseline justify-center gap-2">
                    <span className="text-4xl font-bold">${plan.price}</span>
                    <span className="text-lg text-muted-foreground">/month</span>
                  </div>
                  {plan.originalPrice > plan.price && (
                    <div className="text-sm text-muted-foreground line-through">
                      ${plan.originalPrice}/month
                    </div>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <div className="text-sm font-medium">Features:</div>
                  <ul className="space-y-2">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>

              <CardFooter>
                <Button 
                  className="w-full" 
                  variant={plan.isPopular ? 'default' : 'outline'}
                  size="lg"
                  asChild
                >
                  <Link href={`/hosting/n8n/order?plan=${plan.id}`}>
                    Get Started
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

