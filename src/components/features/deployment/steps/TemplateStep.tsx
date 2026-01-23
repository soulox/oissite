'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check } from 'lucide-react'

interface Template {
  id: string
  name: string
  description: string
  category: string
  image?: string
  features: string[]
}

const templates: Template[] = [
  {
    id: 'wordpress',
    name: 'WordPress',
    description: 'The world\'s most popular CMS. Perfect for blogs, business sites, and e-commerce.',
    category: 'CMS',
    features: ['Pre-installed WordPress', 'WooCommerce ready', 'Popular plugins included'],
  },
  {
    id: 'static-html',
    name: 'Static HTML',
    description: 'Clean, fast static website template. Perfect for portfolios and landing pages.',
    category: 'Static',
    features: ['Lightning fast', 'SEO optimized', 'Mobile responsive'],
  },
  {
    id: 'react',
    name: 'React App',
    description: 'Modern React application template with Next.js. Perfect for web applications.',
    category: 'Framework',
    features: ['Next.js included', 'TypeScript ready', 'Modern tooling'],
  },
  {
    id: 'ecommerce',
    name: 'E-commerce',
    description: 'Full-featured online store template. Ready for selling products online.',
    category: 'E-commerce',
    features: ['Shopping cart', 'Payment integration', 'Inventory management'],
  },
  {
    id: 'blog',
    name: 'Blog',
    description: 'Beautiful blog template. Perfect for content creators and writers.',
    category: 'Content',
    features: ['Rich text editor', 'Comments system', 'Social sharing'],
  },
  {
    id: 'portfolio',
    name: 'Portfolio',
    description: 'Stunning portfolio template. Showcase your work professionally.',
    category: 'Portfolio',
    features: ['Gallery support', 'Contact forms', 'Project showcase'],
  },
]

interface TemplateStepProps {
  selectedTemplate: { id: string; name: string; description: string; category: string } | null
  onSelect: (template: { id: string; name: string; description: string; category: string }) => void
}

export function TemplateStep({ selectedTemplate, onSelect }: TemplateStepProps) {
  return (
    <div className="space-y-6" data-testid="template-step">
      <div>
        <h2 className="text-2xl font-bold mb-2">Choose a Template</h2>
        <p className="text-muted-foreground">
          Select a template to get started. You can customize it later.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="template-gallery">
        {templates.map((template) => (
          <Card
            key={template.id}
            className={`cursor-pointer transition-all hover:shadow-lg ${
              selectedTemplate?.id === template.id
                ? 'ring-2 ring-primary border-primary'
                : ''
            }`}
            onClick={() => onSelect({
              id: template.id,
              name: template.name,
              description: template.description,
              category: template.category,
            })}
            data-testid="template-card"
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{template.name}</CardTitle>
                <Badge variant="secondary">{template.category}</Badge>
              </div>
              <CardDescription>{template.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {template.features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary" />
                    {feature}
                  </li>
                ))}
              </ul>
              {selectedTemplate?.id === template.id && (
                <div className="mt-4 flex items-center gap-2 text-primary">
                  <Check className="h-5 w-5" />
                  <span className="font-medium">Selected</span>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedTemplate && (
        <div className="p-4 bg-primary/10 rounded-lg" data-testid="selected-template">
          <p className="text-sm font-medium">
            Selected: <span className="font-bold">{selectedTemplate.name}</span>
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {selectedTemplate.description}
          </p>
        </div>
      )}
    </div>
  )
}
