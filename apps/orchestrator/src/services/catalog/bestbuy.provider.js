import { BaseGiftProvider } from './base.provider.js';

/**
 * Best Buy API Provider
 * Integrates with Best Buy's public API for electronics and tech gifts
 * Following rules from rules/GiftCatalogAPIs.md
 */
export class BestBuyProvider extends BaseGiftProvider {
  constructor(config = {}) {
    super(config);
    this.name = 'BestBuy';
    this.supportedRegions = ['US', 'CA'];
    this.supportedCategories = ['Electronics', 'Home & Garden'];
    
    this.apiKey = config.apiKey || process.env.BESTBUY_API_KEY;
    this.baseUrl = 'https://api.bestbuy.com/v1';
    
    // For demo without real API key
    this.useMockData = !this.apiKey || this.apiKey.includes('your-bestbuy');
  }

  async fetchCatalog(region, category) {
    return this.withRetry(async () => {
      console.log(`BestBuy: Fetching catalog for region=${region}, category=${category}`);
      
      if (this.useMockData) {
        console.log('BestBuy: Using mock data (no API key configured)');
        return this.getMockBestBuyData(region, category);
      }
      
      try {
        // Real Best Buy API call
        const categoryId = this.getBestBuyCategoryId(category);
        const url = `${this.baseUrl}/products(categoryPath.id=${categoryId})?apiKey=${this.apiKey}&format=json&pageSize=20`;
        
        console.log(`BestBuy: Making API call to ${url}`);
        
        const response = await fetch(url);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (!data.products || !Array.isArray(data.products)) {
          console.warn('BestBuy: No products in API response');
          return this.getMockBestBuyData(region, category);
        }
        
        console.log(`BestBuy: Successfully fetched ${data.products.length} products from API`);
        
        return data.products.map(product => this.normalizeGiftData({
          id: product.sku,
          name: product.name,
          description: product.shortDescription || product.longDescription || 'No description available',
          price: product.salePrice || product.regularPrice || 0,
          currency: 'USD',
          category: 'electronics',
          images: [product.image || product.largeImage || '/placeholder-electronics.jpg'],
          deliveryRegions: ['US', 'CA'],
          bestBuyData: {
            sku: product.sku,
            modelNumber: product.modelNumber,
            manufacturer: product.manufacturer,
            customerReviewAverage: product.customerReviewAverage,
            customerReviewCount: product.customerReviewCount,
            url: product.url,
            inStoreAvailability: product.inStoreAvailability,
            onlineAvailability: product.onlineAvailability
          }
        }));
      } catch (error) {
        console.warn('Best Buy API failed, using mock data:', error.message);
        return this.getMockBestBuyData(region, category);
      }
    });
  }

  async searchGifts(query, region) {
    return this.withRetry(async () => {
      console.log(`BestBuy: Searching for "${query}" in region=${region}`);
      
      if (this.useMockData) {
        console.log('BestBuy: Using mock data for search (no API key configured)');
        const mockData = this.getMockBestBuyData(region);
        return mockData.filter(item => 
          item.name.toLowerCase().includes(query.toLowerCase()) ||
          item.description.toLowerCase().includes(query.toLowerCase())
        );
      }
      
      try {
        // Real search implementation
        const searchUrl = `${this.baseUrl}/products(search=${encodeURIComponent(query)})?apiKey=${this.apiKey}&format=json&pageSize=15`;
        
        console.log(`BestBuy: Searching with query "${query}"`);
        
        const response = await fetch(searchUrl);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (!data.products || !Array.isArray(data.products)) {
          console.warn('BestBuy: No products in search response');
          return [];
        }
        
        console.log(`BestBuy: Search returned ${data.products.length} products`);
        
        return data.products.map(product => this.normalizeGiftData({
          id: product.sku,
          name: product.name,
          description: product.shortDescription || product.longDescription || 'No description available',
          price: product.salePrice || product.regularPrice || 0,
          currency: 'USD',
          category: 'electronics',
          images: [product.image || product.largeImage || '/placeholder-electronics.jpg'],
          deliveryRegions: ['US', 'CA'],
          bestBuyData: {
            sku: product.sku,
            manufacturer: product.manufacturer,
            customerReviewAverage: product.customerReviewAverage,
            customerReviewCount: product.customerReviewCount,
            url: product.url
          }
        }));
      } catch (error) {
        console.warn('Best Buy search failed, using mock data:', error.message);
        return this.getMockBestBuyData(region).filter(item =>
          item.name.toLowerCase().includes(query.toLowerCase())
        );
      }
    });
  }

  async placeOrder(orderData) {
    // Best Buy API doesn't handle order placement
    // This would redirect to Best Buy product page
    return {
      providerId: `bestbuy_${Date.now()}`,
      status: 'redirect_required',
      redirectUrl: `https://www.bestbuy.com/site/product/${orderData.giftId}.p`,
      estimatedDelivery: this.calculateDeliveryDate()
    };
  }

  getMockBestBuyData(region, category) {
    const bestBuyProducts = [
      {
        id: '6418599',
        name: 'Apple - AirPods Pro (2nd generation) with MagSafe Case',
        description: 'Personalized Spatial Audio with dynamic head tracking places sound all around you',
        price: 249.99,
        currency: 'USD',
        category: 'electronics',
        images: ['https://pisces.bbystatic.com/image2/BestBuy_US/images/products/6418/6418599_sd.jpg'],
        deliveryRegions: ['US', 'CA'],
        bestBuyData: {
          sku: '6418599',
          manufacturer: 'Apple',
          customerReviewAverage: 4.5,
          customerReviewCount: 892
        }
      },
      {
        id: '6461411',
        name: 'Samsung - 55" Class The Frame QLED 4K UHD Smart Tizen TV',
        description: 'The Frame transforms into a beautiful work of art when you\'re not watching',
        price: 1299.99,
        currency: 'USD',
        category: 'electronics',
        images: ['https://pisces.bbystatic.com/image2/BestBuy_US/images/products/6461/6461411_sd.jpg'],
        deliveryRegions: ['US'],
        bestBuyData: {
          sku: '6461411',
          manufacturer: 'Samsung',
          customerReviewAverage: 4.7,
          customerReviewCount: 234
        }
      },
      {
        id: '6418084',
        name: 'Dyson - V15 Detect Cordless Vacuum',
        description: 'Reveals invisible dust with laser detection and scientific proof of a deep clean',
        price: 649.99,
        currency: 'USD',
        category: 'home',
        images: ['https://pisces.bbystatic.com/image2/BestBuy_US/images/products/6418/6418084_sd.jpg'],
        deliveryRegions: ['US', 'CA'],
        bestBuyData: {
          sku: '6418084',
          manufacturer: 'Dyson',
          customerReviewAverage: 4.6,
          customerReviewCount: 567
        }
      },
      {
        id: '6450279',
        name: 'Sony - WH-1000XM4 Wireless Noise Canceling Headphones',
        description: 'Industry-leading noise canceling with Dual Noise Sensor technology',
        price: 279.99,
        currency: 'USD',
        category: 'electronics',
        images: ['https://pisces.bbystatic.com/image2/BestBuy_US/images/products/6450/6450279_sd.jpg'],
        deliveryRegions: ['US', 'CA'],
        bestBuyData: {
          sku: '6450279',
          manufacturer: 'Sony',
          customerReviewAverage: 4.8,
          customerReviewCount: 1245
        }
      },
      {
        id: '6432945',
        name: 'Nintendo Switch OLED Model',
        description: 'Features a vibrant 7-inch OLED screen for handheld gaming',
        price: 349.99,
        currency: 'USD',
        category: 'electronics',
        images: ['https://pisces.bbystatic.com/image2/BestBuy_US/images/products/6432/6432945_sd.jpg'],
        deliveryRegions: ['US', 'CA'],
        bestBuyData: {
          sku: '6432945',
          manufacturer: 'Nintendo',
          customerReviewAverage: 4.9,
          customerReviewCount: 789
        }
      }
    ];

    let filtered = bestBuyProducts.filter(item => 
      !region || item.deliveryRegions.includes(region)
    );

    if (category && category !== 'all') {
      filtered = filtered.filter(item => 
        this.normalizeCategory(item.category) === category
      );
    }

    return filtered.map(item => this.normalizeGiftData(item));
  }

  normalizeGiftData(bestBuyData) {
    const normalized = super.normalizeGiftData(bestBuyData);
    
    // Add Best Buy-specific enhancements
    return {
      ...normalized,
      description: `${bestBuyData.description}${bestBuyData.bestBuyData?.customerReviewAverage ? ` • ${bestBuyData.bestBuyData.customerReviewAverage}⭐ (${bestBuyData.bestBuyData.customerReviewCount} reviews)` : ''}`,
      metadata: {
        sku: bestBuyData.bestBuyData?.sku,
        manufacturer: bestBuyData.bestBuyData?.manufacturer,
        rating: bestBuyData.bestBuyData?.customerReviewAverage,
        reviewCount: bestBuyData.bestBuyData?.customerReviewCount,
        productUrl: `https://www.bestbuy.com/site/product/${bestBuyData.id}.p`
      }
    };
  }

  getBestBuyCategoryId(category) {
    const categoryMap = {
      'Electronics': 'abcat0400000', // Electronics category
      'Home & Garden': 'abcat0912345'  // Home category
    };
    return categoryMap[category] || 'abcat0400000';
  }

  calculateDeliveryDate() {
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 3); // Standard 3-day delivery
    return deliveryDate.toISOString();
  }
}
