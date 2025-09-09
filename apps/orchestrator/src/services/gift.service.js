import { NotFoundError, ValidationError } from 'shared-types';
import { z } from 'zod';
import { GiftCatalogService } from './catalog/gift-catalog.service.js';

/**
 * GiftService - Handles gift catalog operations
 * Following OOP service pattern from rules/backend/services.md
 * Now integrates with external providers via GiftCatalogService
 */
export class GiftService {
  constructor(giftRepository, vendorRepository) {
    this.giftRepo = giftRepository;
    this.vendorRepo = vendorRepository;
    
    // Initialize external catalog service with real providers
    this.catalogService = new GiftCatalogService({
      fakestore: {},  // Uses real FakeStore API
      dummyjson: {},  // Uses real DummyJSON API  
      bestbuy: {
        apiKey: process.env.BESTBUY_API_KEY
      },
      amazon: {
        accessKey: process.env.AMAZON_PA_ACCESS_KEY,
        secretKey: process.env.AMAZON_PA_SECRET_KEY,
        associateTag: process.env.AMAZON_PA_ASSOCIATE_TAG
      },
      unsplash: {
        accessKey: process.env.UNSPLASH_ACCESS_KEY
      },
      mockExternal: {
        apiDelay: 500 // Faster for development
      }
    });
  }

  // Validation schemas
  static searchSchema = z.object({
    query: z.string().nullable().optional(),
    country: z.string().nullable().optional(), 
    category: z.string().nullable().optional(),
    minPrice: z.number().min(0).nullable().optional(),
    maxPrice: z.number().min(0).nullable().optional(),
    limit: z.number().min(1).max(100).optional().default(20),
    offset: z.number().min(0).optional().default(0)
  }).optional().default({});

  async getGifts(filters = {}) {
    try {
      console.log('GiftService.getGifts called with filters:', filters);
      const validatedFilters = GiftService.searchSchema.parse(filters);
      console.log('Validated filters:', validatedFilters);
      
      // Strategy: Try external APIs first, fallback to database, then mock data
      
      // 1. Try external catalog service
      try {
        let externalResults = [];
        
        if (validatedFilters.query) {
          // Search across external providers
          externalResults = await this.catalogService.searchGifts(
            validatedFilters.query,
            validatedFilters.country || 'US'
          );
        } else {
          // Fetch catalog from external providers
          externalResults = await this.catalogService.fetchCatalog(
            validatedFilters.country || 'US',
            validatedFilters.category
          );
        }
        
        // Convert to our internal format and apply filters
        const processedResults = await this.processExternalResults(externalResults, validatedFilters);
        
        if (processedResults.length > 0) {
          console.log(`Returning ${processedResults.length} gifts from external providers`);
          return processedResults;
        }
      } catch (externalError) {
        console.warn('External catalog service failed, trying database:', externalError.message);
      }
      
      // 2. Fallback to database
      try {
        if (validatedFilters.query) {
          return await this.giftRepo.searchGifts(
            validatedFilters.query,
            {
              country: validatedFilters.country,
              minPrice: validatedFilters.minPrice,
              maxPrice: validatedFilters.maxPrice
            },
            {
              limit: validatedFilters.limit,
              offset: validatedFilters.offset
            }
          );
        }

        return await this.giftRepo.findAll(
          {
            ...(validatedFilters.country && { country: validatedFilters.country }),
            ...(validatedFilters.category && { category: validatedFilters.category })
          },
          {
            limit: validatedFilters.limit,
            offset: validatedFilters.offset,
            orderBy: { field: 'created_at', ascending: false }
          }
        );
      } catch (dbError) {
        console.warn('Database operation failed, returning mock data:', dbError.message);
      }
      
      // 3. Final fallback to mock data
      console.log('Using mock data as final fallback');
      return this.getMockGifts(validatedFilters);

    } catch (error) {
      console.error('GiftService.getGifts error:', error);
      if (error instanceof z.ZodError) {
        console.error('Zod validation errors:', error.errors);
        throw new ValidationError('Invalid search parameters', error.errors);
      }
      throw error;
    }
  }

  /**
   * Process external API results and convert to our internal format
   * @param {Array} externalResults - Results from external catalog service
   * @param {Object} filters - Original filters for additional processing
   * @returns {Array} Processed results in internal format
   */
  async processExternalResults(externalResults, filters) {
    let processed = await Promise.all(externalResults.map(async item => {
      // Use real exchange rate service for accurate conversion
      const priceNGN = await this.catalogService.exchangeRateService.convertToNaira(item.price.amount);
      const priceUSD = item.price.currency === 'USD' ? item.price.amount : 
                       await this.catalogService.exchangeRateService.convertToUSD(item.price.amount);

      return {
        id: item.id,
        name: item.name,
        description: item.description,
        price_ngn: priceNGN,
        price_usd: priceUSD,
        category: item.category,
        vendor_id: `external_${item.provider.toLowerCase()}`,
        vendor_name: item.provider,
        image_url: item.images[0] || '/placeholder-gift.jpg',
        available_countries: item.deliveryRegions,
        is_active: true,
        provider: item.provider,
        external_id: item.id,
        metadata: item.metadata || {},
        created_at: new Date().toISOString()
      };
    }));

    // Apply price filters
    if (filters.minPrice) {
      processed = processed.filter(item => item.price_ngn >= filters.minPrice);
    }
    if (filters.maxPrice) {
      processed = processed.filter(item => item.price_ngn <= filters.maxPrice);
    }

    // Apply pagination
    if (filters.offset) {
      processed = processed.slice(filters.offset);
    }
    if (filters.limit) {
      processed = processed.slice(0, filters.limit);
    }

    return processed;
  }

  /**
   * Convert price to Nigerian Naira
   * @param {number} amount 
   * @param {string} currency 
   * @returns {number} Amount in NGN
   */
  convertToNaira(amount, currency) {
    const exchangeRates = {
      'USD': 1650, // Approximate NGN/USD rate
      'GBP': 2100, // Approximate NGN/GBP rate
      'EUR': 1800, // Approximate NGN/EUR rate
      'NGN': 1
    };

    return Math.round(amount * (exchangeRates[currency] || exchangeRates.USD));
  }

  /**
   * Convert price to USD
   * @param {number} amount 
   * @param {string} currency 
   * @returns {number} Amount in USD
   */
  convertToUSD(amount, currency) {
    const exchangeRates = {
      'NGN': 0.00061, // Approximate USD/NGN rate
      'GBP': 1.27,    // Approximate USD/GBP rate
      'EUR': 1.09,    // Approximate USD/EUR rate
      'USD': 1
    };

    return Math.round(amount * (exchangeRates[currency] || 1) * 100) / 100;
  }

  // Mock data for development when database is not available
  getMockGifts(filters) {
    const mockGifts = [
      {
        id: '1',
        name: 'iPhone 15 Pro',
        description: 'Latest iPhone with advanced camera system and titanium design',
        price_ngn: 2500000,
        category: 'Electronics',
        vendor_id: 'apple-us',
        country: 'US',
        stock: 10,
        created_at: new Date().toISOString()
      },
      {
        id: '2',
        name: 'MacBook Air M3',
        description: 'Ultra-thin laptop with M3 chip and all-day battery life',
        price_ngn: 3200000,
        category: 'Electronics',
        vendor_id: 'apple-us',
        country: 'US',
        stock: 5,
        created_at: new Date().toISOString()
      },
      {
        id: '3',
        name: 'Nike Air Jordan 1',
        description: 'Classic basketball sneakers in premium leather',
        price_ngn: 450000,
        category: 'Fashion',
        vendor_id: 'nike-us',
        country: 'US',
        stock: 20,
        created_at: new Date().toISOString()
      },
      {
        id: '4',
        name: 'Samsung Galaxy Watch',
        description: 'Advanced smartwatch with health monitoring',
        price_ngn: 650000,
        category: 'Electronics',
        vendor_id: 'samsung-us',
        country: 'US',
        stock: 8,
        created_at: new Date().toISOString()
      }
    ];

    // Apply filters to mock data
    let filtered = mockGifts;
    
    if (filters.category) {
      filtered = filtered.filter(gift => gift.category.toLowerCase() === filters.category.toLowerCase());
    }
    
    if (filters.country) {
      filtered = filtered.filter(gift => gift.country === filters.country);
    }
    
    if (filters.query) {
      const queryLower = filters.query.toLowerCase();
      filtered = filtered.filter(gift => 
        gift.name.toLowerCase().includes(queryLower) ||
        gift.description.toLowerCase().includes(queryLower)
      );
    }

    // Apply pagination
    const start = filters.offset || 0;
    const end = start + (filters.limit || 20);
    
    return filtered.slice(start, end);
  }

  async getGift(giftId) {
    const gift = await this.giftRepo.findById(giftId);
    
    if (!gift) {
      throw new NotFoundError('Gift', giftId);
    }

    return gift;
  }

  async getGiftsByCountry(country, options = {}) {
    const gifts = await this.giftRepo.findByCountry(country, {
      limit: options.limit || 50,
      orderBy: { field: 'name', ascending: true }
    });

    return gifts;
  }

  async getAvailableGifts(options = {}) {
    return this.giftRepo.findInStock({
      limit: options.limit || 50
    });
  }

  async checkGiftAvailability(giftId) {
    const gift = await this.getGift(giftId);
    
    return {
      available: gift.stock > 0,
      stock: gift.stock,
      gift
    };
  }

  async getGiftsByVendor(vendorId, options = {}) {
    // Verify vendor exists
    const vendor = await this.vendorRepo.findById(vendorId);
    if (!vendor) {
      throw new NotFoundError('Vendor', vendorId);
    }

    return this.giftRepo.findByVendor(vendorId, {
      limit: options.limit || 50,
      orderBy: { field: 'name', ascending: true }
    });
  }

  async getFeaturedGifts(country = null, limit = 10) {
    const filters = {};
    if (country) {
      filters.country = country;
    }

    // For now, return recent gifts with stock
    // TODO: Implement proper featured gift logic based on sales, ratings, etc.
    const gifts = await this.giftRepo.findAll(filters, {
      limit,
      orderBy: { field: 'created_at', ascending: false }
    });

    return gifts.filter(gift => gift.stock > 0);
  }

  async getGiftCategories(country = null) {
    // TODO: Implement category aggregation
    // For now, return hardcoded categories
    const categories = [
      'Flowers & Plants',
      'Food & Beverages',
      'Electronics',
      'Fashion & Beauty',
      'Home & Garden',
      'Books & Media',
      'Toys & Games',
      'Health & Wellness'
    ];

    return categories;
  }

  async validateGiftForOrder(giftId, quantity = 1) {
    const gift = await this.getGift(giftId);

    if (gift.stock < quantity) {
      throw new ValidationError(`Insufficient stock. Available: ${gift.stock}, Requested: ${quantity}`);
    }

    if (!gift.vendor_id) {
      throw new ValidationError('Gift has no assigned vendor');
    }

    // Check if vendor is active
    const vendor = await this.vendorRepo.findById(gift.vendor_id);
    if (!vendor || !vendor.is_active) {
      throw new ValidationError('Gift vendor is not available');
    }

    return {
      valid: true,
      gift,
      vendor
    };
  }
}
