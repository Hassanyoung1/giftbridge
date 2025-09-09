import { ApiResponse, ValidationError, PaymentError } from 'shared-types';

/**
 * PaymentController - Handles HTTP requests for payment operations
 * Following thin controller pattern from rules/backend/rules.md
 */
export class PaymentController {
  constructor(paymentService, orderService) {
    this.paymentService = paymentService;
    this.orderService = orderService;
  }

  async initializePayment(req, res) {
    try {
      const body = await this.parseBody(req);
      const { order_id } = body;

      if (!order_id) {
        throw new ValidationError('order_id is required');
      }

      // Get order details
      const order = await this.orderService.getOrder(order_id);
      
      // Initialize payment
      const payment = await this.paymentService.initializePayment(order);

      const response = new ApiResponse();
      response.success = true;
      response.data = payment;

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(response));

    } catch (error) {
      this.handleError(res, error);
    }
  }

  async verifyPayment(req, res) {
    try {
      const body = await this.parseBody(req);
      const { reference } = body;

      if (!reference) {
        throw new ValidationError('reference is required');
      }

      const verification = await this.paymentService.verifyPayment(reference);

      // If payment is successful, update order status
      if (verification.success) {
        await this.orderService.updateOrderStatus(
          verification.payment.order_id,
          'paid',
          { payment_verified_at: new Date().toISOString() }
        );
      }

      const response = new ApiResponse();
      response.success = true;
      response.data = verification;

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(response));

    } catch (error) {
      this.handleError(res, error);
    }
  }

  async handleWebhook(req, res) {
    try {
      const signature = req.headers['x-paystack-signature'];
      const body = await this.parseRawBody(req);

      if (!signature) {
        throw new ValidationError('Missing webhook signature');
      }

      const result = await this.paymentService.handleWebhook(body, signature);

      const response = new ApiResponse();
      response.success = true;
      response.data = result;

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(response));

    } catch (error) {
      this.handleError(res, error);
    }
  }

  async getPaymentStatus(req, res, paymentId) {
    try {
      // TODO: Implement payment status lookup
      const response = new ApiResponse();
      response.success = true;
      response.data = { message: 'Payment status endpoint - to be implemented' };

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

  async parseRawBody(req) {
    return new Promise((resolve, reject) => {
      let body = '';
      req.on('data', chunk => {
        body += chunk.toString();
      });
      req.on('end', () => resolve(body));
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
    } else if (error instanceof PaymentError) {
      statusCode = 402;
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

export let paymentController;
