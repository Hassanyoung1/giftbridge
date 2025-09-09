/**
 * Base Provider Interface for Gift Catalog APIs
 * Following rules from rules/GiftCatalogAPIs.md
 */
export class BaseGiftProvider {
  constructor(config = {}) {
    this.config = config;
    this.name = 'base';
    this.supportedRegions = [];
    this.supportedCategories = [];
  }

  /**
   * Fetch catalog from provider
   * @param {string} region - Target delivery region (US, UK, NG, etc.)
   * @param {string} category - Gift category filter
   * @returns {Promise<Array>} Normalized gift objects
   */
  async fetchCatalog(region, category) {
    throw new Error('fetchCatalog must be implemented by provider');
  }

  /**
   * Search gifts by query
   * @param {string} query - Search term
   * @param {string} region - Target region
   * @returns {Promise<Array>} Normalized gift objects
   */
  async searchGifts(query, region) {
    throw new Error('searchGifts must be implemented by provider');
  }

  /**
   * Place order with provider
   * @param {Object} orderData - Order information
   * @returns {Promise<Object>} Provider order response
   */
  async placeOrder(orderData) {
    throw new Error('placeOrder must be implemented by provider');
  }

  /**
   * Normalize provider response to standard schema
   * @param {Object} providerData - Raw provider response
   * @returns {Object} Normalized gift object
   */
  normalizeGiftData(providerData) {
    return {
      id: providerData.id || `${this.name}_${Date.now()}`,
      name: providerData.name || 'Unknown Gift',
      description: providerData.description || '',
      price: {
        amount: providerData.price || 0,
        currency: providerData.currency || 'USD'
      },
      category: this.normalizeCategory(providerData.category),
      images: Array.isArray(providerData.images) ? providerData.images : [],
      deliveryRegions: providerData.deliveryRegions || this.supportedRegions,
      provider: this.name,
      originalData: providerData // Store original for debugging
    };
  }

  /**
   * Normalize category names to standard categories
   * @param {string} providerCategory 
   * @returns {string}
   */
  normalizeCategory(providerCategory) {
    const categoryMap = {
      'flowers': 'Flowers',
      'food': 'Food & Hampers',
      'gourmet food': 'Food & Hampers',
      'electronics': 'Electronics',
      'toys': 'Toys & Games',
      'books': 'Books & Media',
      'home': 'Home & Garden',
      'fashion': 'Fashion & Accessories',
      'jewelry': 'Jewelry',
      'gift baskets': 'Food & Hampers'
    };

    return categoryMap[providerCategory?.toLowerCase()] || 'Other';
  }

  /**
   * Check if provider supports region
   * @param {string} region 
   * @returns {boolean}
   */
  supportsRegion(region) {
    return this.supportedRegions.includes(region);
  }

  /**
   * Implement retry logic with exponential backoff
   * @param {Function} apiCall 
   * @param {number} maxRetries 
   * @returns {Promise}
   */
  async withRetry(apiCall, maxRetries = 3) {
    let lastError;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await apiCall();
      } catch (error) {
        lastError = error;
        console.error(`${this.name} API attempt ${attempt} failed:`, error.message);
        
        if (attempt < maxRetries) {
          const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    throw lastError;
  }
}
