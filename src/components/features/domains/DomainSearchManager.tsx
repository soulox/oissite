'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { 
  Search, 
  Loader2, 
  CheckCircle, 
  XCircle, 
  Lock,
  ShoppingCart,
  Globe
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface DomainAvailability {
  domain: string
  available: boolean
  price: number
  reason?: string
}

export function DomainSearchManager() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState('')
  const [searching, setSearching] = useState(false)
  const [results, setResults] = useState<DomainAvailability[]>([])
  const [selectedDomain, setSelectedDomain] = useState<DomainAvailability | null>(null)
  const [registering, setRegistering] = useState(false)
  const [whoisPrivacy, setWhoisPrivacy] = useState(true)
  const [registeredDomain, setRegisteredDomain] = useState<string | null>(null)

  const handleSearch = async () => {
    if (!searchTerm.trim()) return

    setSearching(true)
    setResults([])
    setSelectedDomain(null)

    try {
      const response = await fetch(`/api/domains/check?domain=${encodeURIComponent(searchTerm)}`)
      const data = await response.json()

      if (data.success) {
        setResults(data.availability || [])
      } else {
        toast({
          title: 'Search failed',
          description: data.error || 'Failed to check domain availability',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Domain search error:', error)
      toast({
        title: 'Search failed',
        description: 'Network error. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setSearching(false)
    }
  }

  const handleRegister = async () => {
    if (!selectedDomain) return

    // Check if user is logged in
    if (!user?.id) {
      toast({
        title: 'Login required',
        description: 'Please log in to register a domain.',
        variant: 'destructive',
      })
      // Redirect to login page
      window.location.href = '/login?redirect=/domains/search'
      return
    }

    setRegistering(true)
    try {
      const response = await fetch('/api/domains/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain: selectedDomain.domain,
          whoisPrivacy,
          userId: user.id,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setRegisteredDomain(selectedDomain.domain)
        toast({
          title: 'Registration successful',
          description: `Domain "${selectedDomain.domain}" registered successfully!`,
        })
        setSelectedDomain(null)
        setResults([])
        setSearchTerm('')
        setTimeout(() => setRegisteredDomain(null), 5000)
      } else {
        toast({
          title: 'Registration failed',
          description: data.error || 'Failed to register domain',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Registration error:', error)
      toast({
        title: 'Registration failed',
        description: 'Network error. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setRegistering(false)
    }
  }

  return (
    <div className="space-y-6" data-testid="domain-search-manager">
      <Card>
        <CardHeader>
          <CardTitle>Search Domain</CardTitle>
          <CardDescription>Check domain availability in real-time</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="example.com"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSearch()
                }
              }}
              data-testid="domain-search"
            />
            <Button
              onClick={handleSearch}
              disabled={searching || !searchTerm.trim()}
              data-testid="search-button"
            >
              {searching ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Search Results */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Search Results</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {results.map((result) => (
                <div
                  key={result.domain}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5 text-primary" />
                    <span className="font-medium">{result.domain}</span>
                    <Badge
                      variant={result.available ? 'default' : 'destructive'}
                      data-testid="availability-status"
                    >
                      {result.available ? 'Available' : 'Unavailable'}
                    </Badge>
                  </div>
                  {result.available && (
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="font-semibold">${result.price}/year</div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => setSelectedDomain(result)}
                        data-testid="register-button"
                      >
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        Register
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Registration Form */}
      {selectedDomain && (
        <Card data-testid="registration-form">
          <CardHeader>
            <CardTitle>Register Domain</CardTitle>
            <CardDescription>Complete registration for {selectedDomain.domain}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">Domain:</span>
                <span>{selectedDomain.domain}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium">Price:</span>
                <span className="font-semibold">${selectedDomain.price}/year</span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="whois-privacy"
                checked={whoisPrivacy}
                onCheckedChange={(checked) => setWhoisPrivacy(checked === true)}
                data-testid="whois-privacy"
              />
              <Label htmlFor="whois-privacy" className="cursor-pointer">
                Enable WHOIS Privacy Protection (Recommended)
              </Label>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setSelectedDomain(null)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleRegister}
                disabled={registering}
                data-testid="complete-registration"
              >
                {registering ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Registering...
                  </>
                ) : (
                  'Complete Registration'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Success Message */}
      {registeredDomain && (
        <Alert className="bg-green-50 border-green-200" data-testid="registration-success">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            Domain <strong>{registeredDomain}</strong> registered successfully!
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
