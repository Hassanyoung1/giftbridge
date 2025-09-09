import { BaseGiftProvider } from './base.provider.js';

/**
 * Mock External Gift Provider
 * Simulates external API calls for development/testing
 * Following rules from rules/GiftCatalogAPIs.md
 */
export class MockExternalProvider extends BaseGiftProvider {
  constructor(config = {}) {
    super(config);
    this.name = 'MockExternal';
    this.supportedRegions = ['US', 'UK', 'CA'];
    this.supportedCategories = ['Electronics', 'Fashion', 'Food & Hampers', 'Flowers'];
    this.apiDelay = config.apiDelay || 1000; // Simulate API delay
  }

  async fetchCatalog(region, category) {
    return this.withRetry(async () => {
      console.log(`MockExternal: Fetching catalog for region=${region}, category=${category}`);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, this.apiDelay));
      
      // Simulate occasional API failures for testing
      if (Math.random() < 0.1) {
        throw new Error('Mock API temporary failure');
      }

      const mockCatalog = this.generateMockCatalog(region, category);
      return mockCatalog.map(item => this.normalizeGiftData(item));
    });
  }

  async searchGifts(query, region) {
    return this.withRetry(async () => {
      console.log(`MockExternal: Searching gifts query="${query}", region=${region}`);
      
      await new Promise(resolve => setTimeout(resolve, this.apiDelay));
      
      const catalog = this.generateMockCatalog(region);
      const queryLower = query.toLowerCase();
      const filtered = catalog.filter(item => 
        item.name.toLowerCase().includes(queryLower) ||
        item.description.toLowerCase().includes(queryLower) ||
        item.category.toLowerCase().includes(queryLower)
      );
      
      console.log(`MockExternal: Search for "${query}" returned ${filtered.length} items`);
      return filtered.map(item => this.normalizeGiftData(item));
    });
  }

  async placeOrder(orderData) {
    return this.withRetry(async () => {
      console.log(`MockExternal: Placing order`, orderData);
      
      await new Promise(resolve => setTimeout(resolve, this.apiDelay));
      
      return {
        providerId: `mock_ext_${Date.now()}`,
        status: 'confirmed',
        trackingId: `TRACK_${Math.random().toString(36).substr(2, 9)}`,
        estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      };
    });
  }

  generateMockCatalog(region, category) {
    const baseItems = [
      {
        id: 'ext_iphone_16',
        name: 'iPhone 16 Pro Max',
        description: 'Latest iPhone with advanced camera system and titanium design',
        price: 1199,
        currency: 'USD',
        category: 'electronics',
        images: ['/placeholder-phone.jpg'],
        stock: 15,
        deliveryRegions: ['US', 'UK', 'CA']
      },
      {
        id: 'ext_macbook_air',
        name: 'MacBook Air M4',
        description: 'Ultra-thin laptop with M4 chip and exceptional battery life',
        price: 1299,
        currency: 'USD',
        category: 'electronics',
        images: ['/placeholder-laptop.jpg'],
        stock: 8,
        deliveryRegions: ['US', 'UK', 'CA']
      },
      {
        id: 'ext_roses_bouquet',
        name: 'Premium Red Roses Bouquet',
        description: 'Beautiful arrangement of 24 premium red roses',
        price: 89,
        currency: 'USD',
        category: 'flowers',
        images: ['/placeholder-flowers.jpg'],
        stock: 25,
        deliveryRegions: ['US', 'UK']
      },
      {
        id: 'ext_chocolate_basket',
        name: 'Gourmet Chocolate Gift Basket',
        description: 'Premium Belgian chocolates and gourmet treats',
        price: 125,
        currency: 'USD',
        category: 'gourmet food',
        images: ['/placeholder-basket.jpg'],
        stock: 12,
        deliveryRegions: ['US', 'UK', 'CA']
      },
      {
        id: 'ext_designer_watch',
        name: 'Designer Smart Watch',
        description: 'Luxury smartwatch with health monitoring and GPS',
        price: 399,
        currency: 'USD',
        category: 'fashion',
        images: ['/placeholder-watch.jpg'],
        stock: 6,
        deliveryRegions: ['US', 'UK']
      }
    ];

    let filtered = baseItems;

    // Filter by region
    if (region) {
      filtered = filtered.filter(item => 
        item.deliveryRegions.includes(region)
      );
    }

    // Filter by category
    if (category && category !== 'all') {
      filtered = filtered.filter(item => 
        this.normalizeCategory(item.category) === category
      );
    }

    return filtered;
  }
}
