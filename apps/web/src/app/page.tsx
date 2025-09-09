import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * GiftBridge Homepage - Server Component
 * Following Next.js App Router pattern from rules/frontend/rules.md
 */
export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/" className="text-2xl font-bold text-purple-600">
                GiftBridge
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/gifts">
                <Button variant="ghost">Browse Gifts</Button>
              </Link>
              <Link href="/auth/login">
                <Button variant="outline">Sign In</Button>
              </Link>
              <Link href="/auth/register">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl sm:text-6xl font-bold text-gray-900 mb-6">
            Send Gifts
            <span className="text-purple-600"> Across Borders</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Send thoughtful gifts from Nigeria to loved ones in the US and UK. 
            Pay in Naira, delivered locally with love.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-purple-600 hover:bg-purple-700">
              <Link href="/gifts">Browse Gifts</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/auth/register">Get Started</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Why Choose GiftBridge?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  💳 Pay in Naira
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  No foreign exchange stress. Pay comfortably in Nigerian Naira 
                  using Paystack.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  🚚 Local Delivery
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Gifts are sourced and delivered locally by trusted vendors 
                  in the US and UK.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  📱 Track Orders
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Real-time order tracking from payment to delivery. 
                  Stay updated every step of the way.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Countries Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">
            We Deliver To
          </h2>
          <div className="flex justify-center gap-8">
            <div className="text-center">
              <div className="text-4xl mb-2">🇺🇸</div>
              <h3 className="font-semibold">United States</h3>
              <p className="text-gray-600">Nationwide delivery</p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-2">🇬🇧</div>
              <h3 className="font-semibold">United Kingdom</h3>
              <p className="text-gray-600">UK-wide delivery</p>
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-8">
            More countries coming soon!
          </p>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-purple-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-6">
            Ready to Send a Gift?
          </h2>
          <p className="text-purple-100 mb-8 text-lg">
            Browse our curated selection of gifts and surprise someone special today.
          </p>
          <Button asChild size="lg" variant="secondary">
            <Link href="/gifts">Start Shopping</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
