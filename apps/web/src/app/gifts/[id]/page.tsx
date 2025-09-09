'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'

// Mock gift data - same structure as gifts page
interface Gift {
  id: string
  name: string
  description: string
  price_ngn: number
  price_usd: number
  category: string
  vendor_id: string
  vendor_name: string
  available_countries: string[]
  image_url?: string
  is_active: boolean
  specifications?: string[]
  delivery_time_days?: number
}

interface OrderForm {
  quantity: number
  recipient_name: string
  recipient_email: string
  recipient_phone: string
  delivery_address: {
    street: string
    city: string
    state: string
    postal_code: string
    country: string
  }
  special_instructions: string
}

/**
 * Gift Detail page with order form
 * Following Next.js App Router pattern and form handling
 */
export default function GiftDetailPage() {
  const params = useParams()
  const router = useRouter()
  const giftId = params.id as string

  const [gift, setGift] = useState<Gift | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [orderForm, setOrderForm] = useState<OrderForm>({
    quantity: 1,
    recipient_name: '',
    recipient_email: '',
    recipient_phone: '',
    delivery_address: {
      street: '',
      city: '',
      state: '',
      postal_code: '',
      country: 'US'
    },
    special_instructions: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Mock gift data
  const mockGifts: Gift[] = [
    {
      id: '1',
      name: 'iPhone 15 Pro',
      description: 'Latest iPhone with advanced camera system and titanium design. Features the powerful A17 Pro chip, enhanced camera capabilities, and premium build quality.',
      price_ngn: 2500000,
      price_usd: 1199,
      category: 'Electronics',
      vendor_id: 'apple-us',
      vendor_name: 'Apple Store US',
      available_countries: ['US', 'UK'],
      specifications: [
        '6.1-inch Super Retina XDR display',
        'A17 Pro chip with 6-core GPU',
        'Pro camera system with 48MP main camera',
        'Titanium design with Ceramic Shield front',
        'Up to 23 hours video playback'
      ],
      delivery_time_days: 3,
      is_active: true
    },
    {
      id: '2',
      name: 'Samsung Galaxy Watch 6',
      description: 'Advanced smartwatch with health monitoring and GPS',
      price_ngn: 650000,
      price_usd: 299,
      category: 'Electronics',
      vendor_id: 'samsung-us',
      vendor_name: 'Samsung US',
      available_countries: ['US', 'UK'],
      specifications: [
        '44mm aluminum case',
        'Super AMOLED display',
        'GPS + Cellular connectivity',
        'Advanced health monitoring',
        'Up to 40 hours battery life'
      ],
      delivery_time_days: 2,
      is_active: true
    }
  ]

  useEffect(() => {
    const loadGift = async () => {
      try {
        setIsLoading(true)
        // TODO: Replace with actual API call
        // const response = await fetch(`/api/v1/gifts/${giftId}`)
        // const data = await response.json()
        
        const foundGift = mockGifts.find(g => g.id === giftId)
        if (!foundGift) {
          setError('Gift not found')
          return
        }
        
        setGift(foundGift)
      } catch (err) {
        console.error('Error loading gift:', err)
        setError('Failed to load gift details')
      } finally {
        setIsLoading(false)
      }
    }

    if (giftId) {
      loadGift()
    }
  }, [giftId])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.')
      setOrderForm(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent as keyof OrderForm] as any,
          [child]: value
        }
      }))
    } else {
      setOrderForm(prev => ({
        ...prev,
        [name]: name === 'quantity' ? parseInt(value) || 1 : value
      }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // TODO: Implement actual order creation
      console.log('Order data:', {
        gift_id: giftId,
        ...orderForm,
        total_amount_ngn: gift!.price_ngn * orderForm.quantity
      })
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Redirect to checkout/payment
      router.push(`/gifts/checkout?gift=${giftId}&quantity=${orderForm.quantity}`)
    } catch (err) {
      console.error('Error creating order:', err)
      setError('Failed to create order. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatPrice = (priceNgn: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(priceNgn)
  }

  const calculateTotal = () => {
    if (!gift) return 0
    return gift.price_ngn * orderForm.quantity
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading gift details...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !gift) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <Alert variant="destructive">
            <AlertDescription>{error || 'Gift not found'}</AlertDescription>
          </Alert>
          <div className="mt-4">
            <Link href="/gifts">
              <Button>← Back to Gifts</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/" className="text-xl font-bold text-purple-600">
                GiftBridge
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/gifts">
                <Button variant="outline">← Back to Gifts</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Gift Details */}
          <div>
            <Card>
              <div className="aspect-square bg-gray-200 relative rounded-t-lg">
                <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                  <span className="text-8xl">📦</span>
                </div>
                <div className="absolute top-4 right-4 bg-purple-600 text-white px-3 py-1 rounded">
                  {gift.category}
                </div>
              </div>
              <CardHeader>
                <CardTitle className="text-2xl">{gift.name}</CardTitle>
                <CardDescription>{gift.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-3xl font-bold text-purple-600">
                    {formatPrice(gift.price_ngn)}
                  </span>
                  <span className="text-lg text-gray-500">
                    ~${gift.price_usd} USD
                  </span>
                </div>
                
                {gift.specifications && (
                  <div>
                    <h4 className="font-medium mb-2">Specifications:</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {gift.specifications.map((spec, index) => (
                        <li key={index}>• {spec}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                <div className="flex justify-between text-sm">
                  <span>Vendor: {gift.vendor_name}</span>
                  <span>Delivery: {gift.delivery_time_days} days</span>
                </div>
                
                <div className="text-sm text-gray-600">
                  Available in: {gift.available_countries.join(', ')}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Form */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Order Details</CardTitle>
                <CardDescription>
                  Fill in the recipient information and delivery details
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input
                      id="quantity"
                      name="quantity"
                      type="number"
                      min="1"
                      max="10"
                      value={orderForm.quantity}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="recipient_name">Recipient Name</Label>
                      <Input
                        id="recipient_name"
                        name="recipient_name"
                        value={orderForm.recipient_name}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="recipient_email">Recipient Email</Label>
                      <Input
                        id="recipient_email"
                        name="recipient_email"
                        type="email"
                        value={orderForm.recipient_email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="recipient_phone">Recipient Phone</Label>
                    <Input
                      id="recipient_phone"
                      name="recipient_phone"
                      type="tel"
                      value={orderForm.recipient_phone}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="delivery_address.country">Delivery Country</Label>
                    <select
                      id="delivery_address.country"
                      name="delivery_address.country"
                      value={orderForm.delivery_address.country}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      required
                    >
                      {gift.available_countries.map(country => (
                        <option key={country} value={country}>
                          {country === 'US' ? 'United States' : country === 'UK' ? 'United Kingdom' : country}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="delivery_address.street">Street Address</Label>
                    <Input
                      id="delivery_address.street"
                      name="delivery_address.street"
                      value={orderForm.delivery_address.street}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="delivery_address.city">City</Label>
                      <Input
                        id="delivery_address.city"
                        name="delivery_address.city"
                        value={orderForm.delivery_address.city}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="delivery_address.state">State/Province</Label>
                      <Input
                        id="delivery_address.state"
                        name="delivery_address.state"
                        value={orderForm.delivery_address.state}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="delivery_address.postal_code">Postal Code</Label>
                    <Input
                      id="delivery_address.postal_code"
                      name="delivery_address.postal_code"
                      value={orderForm.delivery_address.postal_code}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="special_instructions">Special Instructions (Optional)</Label>
                    <textarea
                      id="special_instructions"
                      name="special_instructions"
                      value={orderForm.special_instructions}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      rows={3}
                      placeholder="Any special delivery instructions..."
                    />
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center text-lg font-semibold">
                      <span>Total:</span>
                      <span className="text-purple-600">
                        {formatPrice(calculateTotal())}
                      </span>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Processing...' : 'Proceed to Payment'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
