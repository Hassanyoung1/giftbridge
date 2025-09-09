import { MockExternalProvider } from './mock-external.provider.js';
import { FakeStoreProvider } from './fakestore.provider.js';
import { DummyJSONProvider } from './dummyjson.provider.js';
import { BestBuyProvider } from './bestbuy.provider.js';
import { AmazonPAProvider } from './amazon-pa.provider.js';
import { UnsplashProvider } from './unsplash.provider.js';
import { ExchangeRateService } from './exchange-rate.service.js';

/**
 * Unified Gift Catalog Service
 * Manages multiple external providers and merges results
 * Following rules from rules/GiftCatalogAPIs.md
 */
export class GiftCatalogService {
  constructor(config = {}) {
    this.providers = new Map();
    this.cache = new Map(); // Simple in-memory cache (Redis in production)
    this.cacheTTL = {
      catalog: 24 * 60 * 60 * 1000, // 24 hours
      search: 5 * 60 * 1000 // 5 minutes
    };
    
    // Initialize exchange rate service for real currency conversion
    this.exchangeRateService = new ExchangeRateService();
    
    // Initialize image service
    this.imageService = new UnsplashProvider(config.unsplash || {});
    
    this.initializeProviders(config);
  }

  initializeProviders(config) {
    // Initialize real providers (they handle API key checks internally)
    this.providers.set('fakestore', new FakeStoreProvider(config.fakestore || {}));
    this.providers.set('dummyjson', new DummyJSONProvider(config.dummyjson || {}));
    this.providers.set('bestbuy', new BestBuyProvider(config.bestbuy || {}));
    this.providers.set('amazon-pa', new AmazonPAProvider(config.amazon || {}));
    
    // Keep mock provider for fallback
    this.providers.set('mock-external', new MockExternalProvider(config.mockExternal || {}));
    
    console.log(`GiftCatalogService: Initialized ${this.providers.size} providers`);
  }

  /**
   * Fetch catalog from all relevant providers
   * @param {string} region - Target delivery region
   * @param {string} category - Gift category filter
   * @returns {Promise<Array>} Merged and normalized results
   */
  async fetchCatalog(region, category) {
    const cacheKey = `catalog_${region}_${category}`;
    
    // Check cache first
    const cached = this.getFromCache(cacheKey, this.cacheTTL.catalog);
    if (cached) {
      console.log(`Returning cached catalog for ${region}/${category}`);
      return cached;
    }

    console.log(`Fetching fresh catalog for region=${region}, category=${category}`);
    
    // Get providers that support the region
    const relevantProviders = this.getProvidersForRegion(region);
    
    // Fetch from all relevant providers in parallel
    const providerPromises = relevantProviders.map(async ([name, provider]) => {
      try {
        const results = await provider.fetchCatalog(region, category);
        console.log(`Provider ${name} returned ${results.length} items`);
        return results;
      } catch (error) {
        console.error(`Provider ${name} failed:`, error.message);
        return []; // Graceful fallback
      }
    });

    const providerResults = await Promise.all(providerPromises);
    
    // Merge and deduplicate results
    const mergedResults = this.mergeProviderResults(providerResults);
    
    // Apply sorting and filtering
    const finalResults = this.sortAndFilter(mergedResults, { region, category });
    
    // Cache the results
    this.setCache(cacheKey, finalResults);
    
    console.log(`Final catalog contains ${finalResults.length} items`);
    return finalResults;
  }

  /**
   * Search gifts across all providers
   * @param {string} query - Search term
   * @param {string} region - Target region
   * @returns {Promise<Array>} Search results
   */
  async searchGifts(query, region) {
    const cacheKey = `search_${query}_${region}`;
    
    // Check cache first
    const cached = this.getFromCache(cacheKey, this.cacheTTL.search);
    if (cached) {
      console.log(`Returning cached search for "${query}" in ${region}`);
      return cached;
    }

    console.log(`Searching gifts: query="${query}", region=${region}`);
    
    const relevantProviders = this.getProvidersForRegion(region);
    
    const searchPromises = relevantProviders.map(async ([name, provider]) => {
      try {
        const results = await provider.searchGifts(query, region);
        console.log(`Provider ${name} search returned ${results.length} items`);
        return results;
      } catch (error) {
        console.error(`Provider ${name} search failed:`, error.message);
        return [];
      }
    });

    const searchResults = await Promise.all(searchPromises);
    const mergedResults = this.mergeProviderResults(searchResults);
    const finalResults = this.sortAndFilter(mergedResults, { query, region });
    
    this.setCache(cacheKey, finalResults);
    
    console.log(`Search returned ${finalResults.length} items`);
    return finalResults;
  }

  /**
   * Place order with specific provider
   * @param {string} providerId - Provider identifier
   * @param {string} giftId - Gift ID from provider
   * @param {Object} orderData - Order details
   * @returns {Promise<Object>} Order result
   */
  async placeOrder(providerId, giftId, orderData) {
    const provider = this.providers.get(providerId);
    if (!provider) {
      throw new Error(`Provider ${providerId} not found`);
    }

    console.log(`Placing order with provider ${providerId} for gift ${giftId}`);
    
    return await provider.placeOrder({
      giftId,
      ...orderData
    });
  }

  /**
   * Get providers that support a specific region
   * @param {string} region 
   * @returns {Array} Array of [name, provider] pairs
   */
  getProvidersForRegion(region) {
    const relevant = [];
    
    for (const [name, provider] of this.providers) {
      if (!region || provider.supportsRegion(region)) {
        relevant.push([name, provider]);
      }
    }
    
    return relevant;
  }

  /**
   * Merge results from multiple providers
   * @param {Array} providerResults 
   * @returns {Array} Merged and deduplicated results
   */
  mergeProviderResults(providerResults) {
    const merged = [];
    const seenIds = new Set();
    
    for (const results of providerResults) {
      for (const item of results) {
        // Simple deduplication by name (more sophisticated logic could be added)
        const dedupeKey = `${item.name.toLowerCase()}_${item.price.amount}`;
        if (!seenIds.has(dedupeKey)) {
          seenIds.add(dedupeKey);
          merged.push(item);
        }
      }
    }
    
    return merged;
  }

  /**
   * Sort and filter final results
   * @param {Array} results 
   * @param {Object} criteria 
   * @returns {Array} Filtered results
   */
  sortAndFilter(results, criteria) {
    let filtered = [...results];
    
    // Apply additional filters here if needed
    
    // Sort by relevance/price/popularity
    filtered.sort((a, b) => {
      // Prioritize items that match search query better
      if (criteria.query) {
        const aScore = this.calculateRelevanceScore(a, criteria.query);
        const bScore = this.calculateRelevanceScore(b, criteria.query);
        if (aScore !== bScore) return bScore - aScore;
      }
      
      // Secondary sort by price
      return a.price.amount - b.price.amount;
    });
    
    return filtered;
  }

  /**
   * Calculate relevance score for search results
   * @param {Object} item 
   * @param {string} query 
   * @returns {number} Relevance score
   */
  calculateRelevanceScore(item, query) {
    if (!query) return 0;
    
    const queryLower = query.toLowerCase();
    let score = 0;
    
    // Exact name match gets highest score
    if (item.name.toLowerCase().includes(queryLower)) {
      score += 10;
    }
    
    // Description match gets medium score
    if (item.description.toLowerCase().includes(queryLower)) {
      score += 5;
    }
    
    // Category match gets low score
    if (item.category.toLowerCase().includes(queryLower)) {
      score += 2;
    }
    
    return score;
  }

  /**
   * Simple cache implementation (Redis in production)
   * @param {string} key 
   * @param {number} maxAge 
   * @returns {any} Cached value or null
   */
  getFromCache(key, maxAge) {
    const cached = this.cache.get(key);
    if (!cached) return null;
    
    if (Date.now() - cached.timestamp > maxAge) {
      this.cache.delete(key);
      return null;
    }
    
    return cached.data;
  }

  /**
   * Set cache value
   * @param {string} key 
   * @param {any} data 
   */
  setCache(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  /**
   * Clear cache (useful for testing)
   */
  clearCache() {
    this.cache.clear();
  }

  /**
   * Get provider statistics
   * @returns {Object} Provider performance stats
   */
  getProviderStats() {
    const stats = {};
    for (const [name, provider] of this.providers) {
      stats[name] = {
        name: provider.name,
        supportedRegions: provider.supportedRegions,
        supportedCategories: provider.supportedCategories
      };
    }
    return stats;
  }
}
