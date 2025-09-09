import { BaseGiftProvider } from './base.provider.js';

/**
 * DummyJSON Provider
 * Real API integration with comprehensive product catalog
 * Free API with extensive product data - excellent for development
 */
export class DummyJSONProvider extends BaseGiftProvider {
  constructor(config = {}) {
    super(config);
    this.name = 'DummyJSON';
    this.supportedRegions = ['US', 'UK', 'CA', 'Global'];
    this.supportedCategories = ['Electronics', 'Fashion & Accessories', 'Home & Garden', 'Beauty & Personal Care'];
    
    this.baseUrl = 'https://dummyjson.com';
    this.useRealAPI = true; // Always use real API (it's free)
  }

  async fetchCatalog(region, category) {
    return this.withRetry(async () => {
      console.log(`DummyJSON: Fetching catalog for region=${region}, category=${category}`);
      
      try {
        let endpoint = `${this.baseUrl}/products`;
        
        // Map category to DummyJSON categories
        const categoryMapping = {
          'Electronics': 'smartphones',
          'Fashion & Accessories': 'mens-shirts',
          'Home & Garden': 'furniture',
          'Beauty & Personal Care': 'beauty'
        };
        
        const dummyCategory = categoryMapping[category];
        if (dummyCategory) {
          endpoint += `/category/${dummyCategory}`;
        } else {
          endpoint += '?limit=20';
        }
        
        const response = await fetch(endpoint);
        const data = await response.json();
        const products = data.products || [];
        
        return products.map(product => this.normalizeGiftData({
          id: `dj_${product.id}`,
          name: product.title,
          description: product.description,
          price: product.price,
          currency: 'USD',
          category: this.mapDummyJSONCategory(product.category),
          images: product.images || [product.thumbnail],
          rating: product.rating || 4.0,
          reviewCount: Math.floor(Math.random() * 500) + 50,
          stock: product.stock || 10,
          discount: product.discountPercentage || 0,
          brand: product.brand,
          deliveryRegions: ['US', 'UK', 'CA', 'Global'],
          dummyJSONData: {
            originalCategory: product.category,
            originalId: product.id,
            sku: product.sku,
            weight: product.weight,
            dimensions: product.dimensions
          }
        }));
      } catch (error) {
        console.error('DummyJSON API failed:', error.message);
        return [];
      }
    });
  }

  async searchGifts(query, region) {
    return this.withRetry(async () => {
      console.log(`DummyJSON: Searching for "${query}" in region=${region}`);
      
      try {
        const response = await fetch(`${this.baseUrl}/products/search?q=${encodeURIComponent(query)}&limit=15`);
        const data = await response.json();
        const products = data.products || [];
        
        return products.map(product => this.normalizeGiftData({
          id: `dj_${product.id}`,
          name: product.title,
          description: product.description,
          price: product.price,
          currency: 'USD',
          category: this.mapDummyJSONCategory(product.category),
          images: product.images || [product.thumbnail],
          rating: product.rating || 4.0,
          reviewCount: Math.floor(Math.random() * 500) + 50,
          stock: product.stock || 10,
          brand: product.brand,
          deliveryRegions: ['US', 'UK', 'CA', 'Global']
        }));
      } catch (error) {
        console.error('DummyJSON search failed:', error.message);
        return [];
      }
    });
  }

  async placeOrder(orderData) {
    // DummyJSON doesn't support real orders, but we can simulate
    return {
      providerId: `dummyjson_${Date.now()}`,
      status: 'confirmed',
      orderNumber: `DJ${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      estimatedDelivery: this.calculateDeliveryDate(),
      trackingNumber: `DJ${Math.random().toString().substr(2, 10)}`,
      orderTotal: orderData.amount || 0
    };
  }

  mapDummyJSONCategory(dummyCategory) {
    const categoryMap = {
      'smartphones': 'Electronics',
      'laptops': 'Electronics',
      'fragrances': 'Beauty & Personal Care',
      'skincare': 'Beauty & Personal Care',
      'groceries': 'Food & Hampers',
      'home-decoration': 'Home & Garden',
      'furniture': 'Home & Garden',
      'tops': 'Fashion & Accessories',
      'mens-shirts': 'Fashion & Accessories',
      'mens-shoes': 'Fashion & Accessories',
      'mens-watches': 'Fashion & Accessories',
      'womens-dresses': 'Fashion & Accessories',
      'womens-shoes': 'Fashion & Accessories',
      'womens-watches': 'Fashion & Accessories',
      'womens-bags': 'Fashion & Accessories',
      'womens-jewellery': 'Jewelry',
      'sunglasses': 'Fashion & Accessories',
      'automotive': 'Electronics',
      'motorcycle': 'Electronics',
      'lighting': 'Home & Garden'
    };
    return categoryMap[dummyCategory] || 'General';
  }

  normalizeGiftData(dummyJSONData) {
    const normalized = super.normalizeGiftData(dummyJSONData);
    
    // Add DummyJSON-specific enhancements
    return {
      ...normalized,
      description: `${dummyJSONData.description}${dummyJSONData.brand ? ` • Brand: ${dummyJSONData.brand}` : ''}${dummyJSONData.rating ? ` • ${dummyJSONData.rating}⭐ (${dummyJSONData.reviewCount} reviews)` : ''}${dummyJSONData.discount > 0 ? ` • ${dummyJSONData.discount}% off!` : ''}`,
      metadata: {
        originalId: dummyJSONData.dummyJSONData?.originalId,
        originalCategory: dummyJSONData.dummyJSONData?.originalCategory,
        sku: dummyJSONData.dummyJSONData?.sku,
        brand: dummyJSONData.brand,
        rating: dummyJSONData.rating,
        reviewCount: dummyJSONData.reviewCount,
        stock: dummyJSONData.stock,
        discount: dummyJSONData.discount,
        weight: dummyJSONData.dummyJSONData?.weight,
        dimensions: dummyJSONData.dummyJSONData?.dimensions,
        source: 'DummyJSON API'
      }
    };
  }

  calculateDeliveryDate() {
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + Math.floor(Math.random() * 5) + 2); // 2-7 days
    return deliveryDate.toISOString();
  }
}
