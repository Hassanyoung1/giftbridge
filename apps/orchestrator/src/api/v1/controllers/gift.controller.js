import { ApiResponse, ValidationError, NotFoundError } from 'shared-types';

/**
 * GiftController - Handles HTTP requests for gift catalog operations
 * Following thin controller pattern from rules/backend/rules.md
 */
export class GiftController {
  constructor(giftService) {
    this.giftService = giftService;
  }

  async getAll(req, res) {
    try {
  async getAll(req, res) {
    try {
      const url = new URL(req.url, 'http://localhost');
      const filters = {
        query: url.searchParams.get('query') || url.searchParams.get('q'),
        country: url.searchParams.get('country'),
        category: url.searchParams.get('category'),
        minPrice: url.searchParams.get('minPrice') ? parseFloat(url.searchParams.get('minPrice')) : undefined,
        maxPrice: url.searchParams.get('maxPrice') ? parseFloat(url.searchParams.get('maxPrice')) : undefined,
        limit: parseInt(url.searchParams.get('limit')) || 20,
        offset: parseInt(url.searchParams.get('offset')) || 0
      };
        offset: parseInt(url.searchParams.get('offset')) || 0
      };
        offset: parseInt(url.searchParams.get('offset')) || 0
      };
        offset: parseInt(url.searchParams.get('offset')) || 0
      };
        offset: parseInt(url.searchParams.get('offset')) || 0
      };
        offset: parseInt(url.searchParams.get('offset')) || 0
      };
        offset: parseInt(url.searchParams.get('offset')) || 0
      };

      console.log('Gift filters:', filters);
      const gifts = await this.giftService.getGifts(filters);

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(ApiResponse.success(gifts)));

    } catch (error) {
      this.handleError(res, error);
    }
  }

  async getById(req, res, giftId) {
    try {
      const gift = await this.giftService.getGift(giftId);

      const response = new ApiResponse();
      response.success = true;
      response.data = gift;

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(response));

    } catch (error) {
      this.handleError(res, error);
    }
  }

  async getFeatured(req, res) {
    try {
      const url = new URL(req.url, `http://${req.headers.host}`);
      const country = url.searchParams.get('country');
      const limit = parseInt(url.searchParams.get('limit')) || 10;

      const gifts = await this.giftService.getFeaturedGifts(country, limit);

      const response = new ApiResponse();
      response.success = true;
      response.data = gifts;

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(response));

    } catch (error) {
      this.handleError(res, error);
    }
  }

  async getCategories(req, res) {
    try {
      const url = new URL(req.url, `http://${req.headers.host}`);
      const country = url.searchParams.get('country');

      const categories = await this.giftService.getGiftCategories(country);

      const response = new ApiResponse();
      response.success = true;
      response.data = categories;

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(response));

    } catch (error) {
      this.handleError(res, error);
    }
  }

  async checkAvailability(req, res, giftId) {
    try {
      const availability = await this.giftService.checkGiftAvailability(giftId);

      const response = new ApiResponse();
      response.success = true;
      response.data = availability;

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(response));

    } catch (error) {
      this.handleError(res, error);
    }
  }

  async getProviderStats(req, res) {
    try {
      const stats = this.giftService.catalogService.getProviderStats();
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(ApiResponse.success(stats)));
    } catch (error) {
      this.handleError(res, error);
    }
  }

  // Helper methods
  handleError(res, error) {
    let statusCode = 500;
    let errorResponse = {
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An internal server error occurred'
      }
    };

    if (error instanceof ValidationError) {
      statusCode = 400;
      errorResponse.error = {
        code: error.code,
        message: error.message,
        details: error.details
      };
    } else if (error instanceof NotFoundError) {
      statusCode = 404;
      errorResponse.error = {
        code: error.code,
        message: error.message
      };
    } else {
      console.error('Unexpected error:', error);
    }

    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(errorResponse));
  }
}

export let giftController;
export let giftController;
