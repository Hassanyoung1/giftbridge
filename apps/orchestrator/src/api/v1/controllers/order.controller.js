
import { ApiResponse, ValidationError, NotFoundError, DomainError } from 'shared-types';

/**
 * OrderController - Handles HTTP requests for order operations
 * Following thin controller pattern from rules/backend/rules.md
 */
export class OrderController {
  constructor(orderService) {
    this.orderService = orderService;
  }

  async getAll(req, res) {
    try {
      const url = new URL(req.url, `http://${req.headers.host}`);
      const userId = url.searchParams.get('user_id');
      const limit = parseInt(url.searchParams.get('limit')) || 20;
      const offset = parseInt(url.searchParams.get('offset')) || 0;

      let orders;
      if (userId) {
        orders = await this.orderService.getUserOrders(userId, { limit, offset });
      } else {
        // Admin endpoint - would need proper authorization
        orders = await this.orderService.getAllOrders({ limit, offset });
      }

      const response = new ApiResponse();
      response.success = true;
      response.data = orders;

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(response));

    } catch (error) {
      this.handleError(res, error);
    }
  }

  async getById(req, res, orderId) {
    try {
      const url = new URL(req.url, `http://${req.headers.host}`);
      const userId = url.searchParams.get('user_id');

      const order = await this.orderService.getOrder(orderId, userId);

      const response = new ApiResponse();
      response.success = true;
      response.data = order;

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(response));

    } catch (error) {
      this.handleError(res, error);
    }
  }

  async create(req, res) {
    try {
      const body = await this.parseBody(req);
      const { user_id, ...orderData } = body;

      if (!user_id) {
        throw new ValidationError('user_id is required');
      }

      const result = await this.orderService.createOrder(user_id, orderData);

      const response = new ApiResponse();
      response.success = true;
      response.data = result;

      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(response));

    } catch (error) {
      this.handleError(res, error);
    }
  }

  async updateStatus(req, res, orderId) {
    try {
      const body = await this.parseBody(req);
      const { status, metadata = {} } = body;

      if (!status) {
        throw new ValidationError('status is required');
      }

      const updatedOrder = await this.orderService.updateOrderStatus(orderId, status, metadata);

      const response = new ApiResponse();
      response.success = true;
      response.data = updatedOrder;

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(response));

    } catch (error) {
      this.handleError(res, error);
    }
  }

  async cancel(req, res, orderId) {
    try {
      const body = await this.parseBody(req);
      const { user_id, reason = '' } = body;

      if (!user_id) {
        throw new ValidationError('user_id is required');
      }

      const result = await this.orderService.cancelOrder(orderId, user_id, reason);

      const response = new ApiResponse();
      response.success = true;
      response.data = result;

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(response));

    } catch (error) {
      this.handleError(res, error);
    }
  }

  // Helper methods
  async parseBody(req) {
    return new Promise((resolve, reject) => {
      let body = '';
      req.on('data', chunk => {
        body += chunk.toString();
      });
      req.on('end', () => {
        try {
          resolve(body ? JSON.parse(body) : {});
        } catch (error) {
          reject(new ValidationError('Invalid JSON in request body'));
        }
      });
      req.on('error', reject);
    });
  }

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
    } else if (error instanceof DomainError) {
      statusCode = error.code === 'UNAUTHORIZED' ? 403 : 400;
      errorResponse.error = {
        code: error.code,
        message: error.message,
        details: error.details
      };
    } else {
      console.error('Unexpected error:', error);
    }

    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(errorResponse));
  }
}

// Export singleton instance - will be initialized with dependencies in main
export let orderController;
