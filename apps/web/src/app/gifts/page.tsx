'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { apiClient } from '@/lib/api-client'

// Gift data structure based on our backend schema
interface Gift {
  id: string
  name: string
  description: string
  price_ngn: number
  category: string
  vendor_id: string
  image_url?: string
  stock?: number
  country?: string
}

/**
 * Gift Catalog page for browsing available gifts
 * Following Next.js App Router pattern and API integration
 */
export default function GiftsPage() {
  const [gifts, setGifts] = useState<Gift[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  // Mock data for development - fallback when API is not ready
  const mockGifts: Gift[] = [
    {
      id: '1',
      name: 'iPhone 15 Pro',
      description: 'Latest iPhone with advanced camera system and titanium design',
      price_ngn: 2500000,
      category: 'Electronics',
      vendor_id: 'apple-us',
      image_url: '/placeholder-phone.jpg',
      stock: 10,
      country: 'US'
    },
    {
      id: '2', 
      name: 'MacBook Air M3',
      description: 'Ultra-thin laptop with M3 chip and all-day battery life',
      price_ngn: 3200000,
      category: 'Electronics',
      vendor_id: 'apple-us',
      image_url: '/placeholder-laptop.jpg',
      stock: 5,
      country: 'US'
    },
    {
      id: '3',
      name: 'Nike Air Jordan 1',
      description: 'Classic basketball sneakers in premium leather',
      price_ngn: 450000,
      category: 'Fashion',
      vendor_id: 'nike-us',
      image_url: '/placeholder-shoes.jpg', 
      stock: 20,
      country: 'US'
    },
    {
      id: '4',
      name: 'Samsung Galaxy Watch',
      description: 'Advanced smartwatch with health monitoring',
      price_ngn: 650000,
      category: 'Electronics',
      vendor_id: 'samsung-us',
      image_url: '/placeholder-watch.jpg',
      stock: 8,
      country: 'US'
    }
  ]

  useEffect(() => {
    // Load gifts from backend API
    const loadGifts = async () => {
      try {
        setIsLoading(true)
        setError('')
        
        // Call backend API with search parameters
        const params: any = {}
        if (searchTerm) params.search = searchTerm
        if (selectedCategory !== 'all') params.category = selectedCategory
        
        const response = await apiClient.getGifts(params)
        
        if (response.success) {
          setGifts(response.data || [])
        } else {
          // If API fails, fall back to mock data for development
          console.warn('API call failed, using mock data:', response.error)
          setGifts(mockGifts)
        }
      } catch (err) {
        console.error('Error loading gifts:', err)
        // Fall back to mock data on error
        setGifts(mockGifts)
        setError('Could not connect to backend. Showing sample data.')
      } finally {
        setIsLoading(false)
      }
    }

    loadGifts()
  }, [searchTerm, selectedCategory])

  // Filter gifts based on search and category
  const filteredGifts = gifts.filter(gift => {
    const matchesSearch = gift.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         gift.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || gift.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  // Get unique categories
  const categories = ['all', ...Array.from(new Set(gifts.map(gift => gift.category)))]

  const formatPrice = (priceNgn: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(priceNgn)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading gifts...</p>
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
              <Link href="/dashboard">
                <Button variant="outline">Dashboard</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Gift Catalog</h1>
          <p className="mt-2 text-gray-600">
            Browse gifts available for international delivery to US and UK
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 space-y-4 lg:flex lg:space-y-0 lg:space-x-4">
          <div className="flex-1">
            <Input
              type="text"
              placeholder="Search gifts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
            />
          </div>
          <div className="w-full lg:w-auto">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full lg:w-auto px-3 py-2 border border-gray-300 rounded-md bg-white text-sm"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? 'All Categories' : category}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Gift Grid */}
        {filteredGifts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredGifts.map((gift) => (
              <Card key={gift.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-square bg-gray-200 relative">
                  {/* Placeholder for gift image */}
                  <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                    <span className="text-4xl">📦</span>
                  </div>
                  <div className="absolute top-2 right-2 bg-purple-600 text-white px-2 py-1 rounded text-xs">
                    {gift.category}
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="text-lg">{gift.name}</CardTitle>
                  <CardDescription className="text-sm line-clamp-2">
                    {gift.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-2xl font-bold text-purple-600">
                        {formatPrice(gift.price_ngn)}
                      </span>
                    </div>
                    {gift.country && (
                      <div className="text-xs text-gray-500">
                        Available in: {gift.country}
                      </div>
                    )}
                    {gift.stock && (
                      <div className="text-xs text-gray-500">
                        Stock: {gift.stock} items
                      </div>
                    )}
                    <Link href={`/gifts/${gift.id}`}>
                      <Button className="w-full" size="sm">
                        View Details
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No gifts found</h3>
            <p className="text-gray-600">
              Try adjusting your search terms or category filter
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
