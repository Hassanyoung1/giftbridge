'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { authHelpers } from '@/lib/supabase'

// Mock order data structure
interface Order {
  id: string
  gift_name: string
  quantity: number
  total_amount_ngn: number
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  recipient_name: string
  delivery_country: string
  created_at: string
  estimated_delivery: string
}

/**
 * Orders page for viewing user's order history
 * Following Next.js App Router pattern and authentication requirements
 */
export default function OrdersPage() {
  const [user, setUser] = useState<any>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const router = useRouter()

  // Mock orders data
  const mockOrders: Order[] = [
    {
      id: 'ord_001',
      gift_name: 'iPhone 15 Pro',
      quantity: 1,
      total_amount_ngn: 2500000,
      status: 'shipped',
      recipient_name: 'John Doe',
      delivery_country: 'US',
      created_at: '2025-01-15',
      estimated_delivery: '2025-01-20'
    },
    {
      id: 'ord_002',
      gift_name: 'Samsung Galaxy Watch 6',
      quantity: 2,
      total_amount_ngn: 1300000,
      status: 'processing',
      recipient_name: 'Jane Smith',
      delivery_country: 'UK',
      created_at: '2025-01-10',
      estimated_delivery: '2025-01-18'
    }
  ]

  useEffect(() => {
    const loadData = async () => {
      try {
        // Check if user is authenticated
        const { user: currentUser, error: userError } = await authHelpers.getCurrentUser()
        
        if (userError || !currentUser) {
          router.push('/auth/login?redirectTo=/orders')
          return
        }

        setUser(currentUser)

        // TODO: Replace with actual API call
        // const response = await fetch(`/api/v1/orders?user_id=${currentUser.id}`)
        // const data = await response.json()
        
        setOrders(mockOrders)
      } catch (err) {
        console.error('Error loading orders:', err)
        setError('Failed to load orders')
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [router])

  const formatPrice = (priceNgn: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(priceNgn)
  }

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100'
      case 'confirmed': return 'text-blue-600 bg-blue-100'
      case 'processing': return 'text-purple-600 bg-purple-100'
      case 'shipped': return 'text-green-600 bg-green-100'
      case 'delivered': return 'text-green-800 bg-green-200'
      case 'cancelled': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading your orders...</p>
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
              <Link href="/gifts">
                <Button variant="ghost">Browse Gifts</Button>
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
          <h1 className="text-3xl font-bold text-gray-900">My Orders</h1>
          <p className="mt-2 text-gray-600">
            Track your gift orders and delivery status
          </p>
        </div>

        {orders.length > 0 ? (
          <div className="space-y-6">
            {orders.map((order) => (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl">{order.gift_name}</CardTitle>
                      <CardDescription>
                        Order #{order.id} • Placed on {formatDate(order.created_at)}
                      </CardDescription>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Order Details</h4>
                      <div className="text-sm space-y-1">
                        <p>Quantity: {order.quantity}</p>
                        <p className="font-medium">Total: {formatPrice(order.total_amount_ngn)}</p>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Delivery Information</h4>
                      <div className="text-sm space-y-1">
                        <p>Recipient: {order.recipient_name}</p>
                        <p>Country: {order.delivery_country}</p>
                        <p>Est. Delivery: {formatDate(order.estimated_delivery)}</p>
                      </div>
                    </div>
                    <div className="flex flex-col justify-between">
                      <Button variant="outline" size="sm" className="mb-2">
                        Track Order
                      </Button>
                      {order.status === 'pending' && (
                        <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                          Cancel Order
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-6xl mb-4">📦</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No orders yet</h3>
              <p className="text-gray-600 mb-6">
                You haven't placed any orders yet. Start browsing our gift catalog!
              </p>
              <Link href="/gifts">
                <Button>Browse Gifts</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="mt-8 flex justify-center">
          <Link href="/gifts">
            <Button size="lg">Continue Shopping</Button>
          </Link>
        </div>
      </main>
    </div>
  )
}
