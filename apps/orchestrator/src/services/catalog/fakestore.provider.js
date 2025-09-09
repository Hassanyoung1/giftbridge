import { BaseGiftProvider } from './base.provider.js';

/**
 * FakeStore API Provider
 * Real API integration with fake store for testing and development
 * Free API with no rate limits - perfect for development
 */
export class FakeStoreProvider extends BaseGiftProvider {
  constructor(config = {}) {
    super(config);
    this.name = 'FakeStore';
    this.supportedRegions = ['US', 'UK', 'CA', 'Global'];
    this.supportedCategories = ['Electronics', 'Fashion & Accessories', 'Jewelry'];
    
    this.baseUrl = 'https://fakestoreapi.com';
    this.useRealAPI = true; // Always use real API (it's free)
  }

  async fetchCatalog(region, category) {
    return this.withRetry(async () => {
      console.log(`FakeStore: Fetching catalog for region=${region}, category=${category}`);
      
      try {
        let endpoint = `${this.baseUrl}/products`;
        
        // Map category to FakeStore categories
        const categoryMapping = {
          'Electronics': 'electronics',
          'Fashion & Accessories': "men's clothing",
          'Jewelry': 'jewelery'
        };
        
        const fakeStoreCategory = categoryMapping[category];
        if (fakeStoreCategory) {
          endpoint += `/category/${fakeStoreCategory}`;
        }
        
        const response = await fetch(endpoint);
        const products = await response.json();
        
        return products.map(product => this.normalizeGiftData({
          id: `fs_${product.id}`,
          name: product.title,
          description: product.description,
          price: product.price,
          currency: 'USD',
          category: this.mapFakeStoreCategory(product.category),
          images: [product.image],
          rating: product.rating?.rate || 4.0,
          reviewCount: product.rating?.count || 100,
          deliveryRegions: ['US', 'UK', 'CA', 'Global'],
          fakeStoreData: {
            originalCategory: product.category,
            originalId: product.id
          }
        }));
      } catch (error) {
        console.error('FakeStore API failed:', error.message);
        return [];
      }
    });
  }

  async searchGifts(query, region) {
    return this.withRetry(async () => {
      console.log(`FakeStore: Searching for "${query}" in region=${region}`);
      
      try {
        // Get all products and filter by query
        const response = await fetch(`${this.baseUrl}/products`);
        const products = await response.json();
        
        const filtered = products.filter(product =>
          product.title.toLowerCase().includes(query.toLowerCase()) ||
          product.description.toLowerCase().includes(query.toLowerCase()) ||
          product.category.toLowerCase().includes(query.toLowerCase())
        );
        
        return filtered.map(product => this.normalizeGiftData({
          id: `fs_${product.id}`,
          name: product.title,
          description: product.description,
          price: product.price,
          currency: 'USD',
          category: this.mapFakeStoreCategory(product.category),
          images: [product.image],
          rating: product.rating?.rate || 4.0,
          reviewCount: product.rating?.count || 100,
          deliveryRegions: ['US', 'UK', 'CA', 'Global']
        }));
      } catch (error) {
        console.error('FakeStore search failed:', error.message);
        return [];
      }
    });
  }

  async placeOrder(orderData) {
    // FakeStore API doesn't support real orders, but we can simulate
    return {
      providerId: `fakestore_${Date.now()}`,
      status: 'confirmed',
      orderNumber: `FS${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      estimatedDelivery: this.calculateDeliveryDate(),
      trackingNumber: `FS${Math.random().toString().substr(2, 10)}`
    };
  }

  mapFakeStoreCategory(fakeStoreCategory) {
    const categoryMap = {
      'electronics': 'Electronics',
      "men's clothing": 'Fashion & Accessories',
      "women's clothing": 'Fashion & Accessories',
      'jewelery': 'Jewelry'
    };
    return categoryMap[fakeStoreCategory] || 'General';
  }

  normalizeGiftData(fakeStoreData) {
    const normalized = super.normalizeGiftData(fakeStoreData);
    
    // Add FakeStore-specific enhancements
    return {
      ...normalized,
      description: `${fakeStoreData.description}${fakeStoreData.rating ? ` • ${fakeStoreData.rating}⭐ (${fakeStoreData.reviewCount} reviews)` : ''}`,
      metadata: {
        originalId: fakeStoreData.fakeStoreData?.originalId,
        originalCategory: fakeStoreData.fakeStoreData?.originalCategory,
        rating: fakeStoreData.rating,
        reviewCount: fakeStoreData.reviewCount,
        source: 'FakeStore API'
      }
    };
  }

  calculateDeliveryDate() {
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + Math.floor(Math.random() * 7) + 3); // 3-10 days
    return deliveryDate.toISOString();
  }
}
