import { BaseGiftProvider } from './base.provider.js';

/**
 * Unsplash Provider for High-Quality Gift Images
 * Uses Unsplash API to provide beautiful product images
 * Free tier: 50 requests/hour
 */
export class UnsplashProvider extends BaseGiftProvider {
  constructor(config = {}) {
    super(config);
    this.name = 'Unsplash';
    this.supportedRegions = ['Global']; // Image service is global
    this.supportedCategories = ['All'];
    
    this.accessKey = config.accessKey || process.env.UNSPLASH_ACCESS_KEY;
    this.baseUrl = 'https://api.unsplash.com';
    
    // Use real API if key is available
    this.useRealAPI = this.accessKey && !this.accessKey.includes('your-unsplash');
  }

  async getGiftImages(query, count = 10) {
    if (!this.useRealAPI) {
      return this.getMockImages(query, count);
    }

    return this.withRetry(async () => {
      try {
        const response = await fetch(`${this.baseUrl}/search/photos?query=${encodeURIComponent(query)}&per_page=${count}&client_id=${this.accessKey}`);
        const data = await response.json();
        
        return data.results.map(photo => ({
          id: photo.id,
          url: photo.urls.regular,
          thumb: photo.urls.thumb,
          alt: photo.alt_description || query,
          photographer: photo.user.name,
          downloadUrl: photo.links.download
        }));
      } catch (error) {
        console.warn('Unsplash API failed, using mock images:', error.message);
        return this.getMockImages(query, count);
      }
    });
  }

  getMockImages(query, count) {
    // Return placeholder images with consistent structure
    const mockImages = [];
    for (let i = 0; i < count; i++) {
      mockImages.push({
        id: `mock_${query}_${i}`,
        url: `https://via.placeholder.com/400x400/1f2937/ffffff?text=${encodeURIComponent(query)}`,
        thumb: `https://via.placeholder.com/200x200/1f2937/ffffff?text=${encodeURIComponent(query)}`,
        alt: `${query} gift image ${i + 1}`,
        photographer: 'Mock Photographer',
        downloadUrl: '#'
      });
    }
    return mockImages;
  }

  // Override base methods (not used for image service)
  async fetchCatalog() { return []; }
  async searchGifts() { return []; }
  async placeOrder() { throw new Error('Image service cannot place orders'); }
}
