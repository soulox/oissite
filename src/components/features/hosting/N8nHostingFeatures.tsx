import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Workflow, Zap, Shield, Globe, Headphones, Database, Lock, GitBranch } from 'lucide-react'

const features = [
  {
    icon: Workflow,
    title: 'Unlimited Workflows',
    description: 'Create and manage unlimited automation workflows without restrictions.',
  },
  {
    icon: Zap,
    title: 'Fast Execution',
    description: 'Lightning-fast workflow execution with optimized infrastructure for speed.',
  },
  {
    icon: Shield,
    title: 'Secure Hosting',
    description: 'Enterprise-grade security with encrypted connections and secure data handling.',
  },
  {
    icon: Globe,
    title: 'Global Availability',
    description: 'Deploy your workflows on our global infrastructure for low latency worldwide.',
  },
  {
    icon: Headphones,
    title: 'Expert Support',
    description: 'Dedicated support team available to help with your automation needs.',
  },
  {
    icon: Database,
    title: 'Automated Backups',
    description: 'Regular automated backups to protect your workflows and data.',
  },
  {
    icon: Lock,
    title: 'Data Privacy',
    description: 'Complete control over your data with privacy-first hosting policies.',
  },
  {
    icon: GitBranch,
    title: 'Easy Integration',
    description: 'Connect with 150+ services and APIs for seamless automation.',
  },
]

export function N8nHostingFeatures() {
  return (
    <section className="py-20 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold">
            n8n Hosting Features
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Everything you need to run your automation workflows reliably and securely.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

