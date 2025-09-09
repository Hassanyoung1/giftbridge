
import { container } from '../../../config/container.js';

/**
 * Main router for API v1 endpoints
 * Following API versioning pattern from rules/backend/rules.md
 */
export function router(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const path = url.pathname;
  const method = req.method;

  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-paystack-signature');

  // Handle preflight requests
  if (method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Add API version header
  res.setHeader('X-API-Version', 'v1');

  try {
    // Route matching
    if (path.startsWith('/api/v1/')) {
      routeApiV1(req, res, path, method);
    } else {
      notFound(res);
    }
  } catch (error) {
    console.error('Router error:', error);
    internalServerError(res);
  }
}

function routeApiV1(req, res, path, method) {
  // Get controllers from DI container
  const orderController = container.getController('order');
  const giftController = container.getController('gift');
  const paymentController = container.getController('payment');

  // If controllers aren't ready yet, return service unavailable
  if (!orderController || !giftController || !paymentController) {
    res.writeHead(503, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      success: false, 
      error: 'Service temporarily unavailable - controllers not initialized' 
    }));
    return;
  }

  // Orders routes
  if (path === '/api/v1/orders') {
    switch (method) {
      case 'GET':
        return orderController.getAll(req, res);
      case 'POST':
        return orderController.create(req, res);
      default:
        return methodNotAllowed(res);
    }
  }

  // Individual order routes
  const orderMatch = path.match(/^\/api\/v1\/orders\/([a-zA-Z0-9-]+)$/);
  if (orderMatch) {
    const orderId = orderMatch[1];
    switch (method) {
      case 'GET':
        return orderController.getById(req, res, orderId);
      case 'PUT':
        return orderController.updateStatus(req, res, orderId);
      case 'DELETE':
        return orderController.cancel(req, res, orderId);
      default:
        return methodNotAllowed(res);
    }
  }

  // Gifts routes
  if (path === '/api/v1/gifts') {
    switch (method) {
      case 'GET':
        return giftController.getAll(req, res);
      default:
        return methodNotAllowed(res);
    }
  }

  // Provider statistics
  if (path === '/api/v1/gifts/providers/stats') {
    switch (method) {
      case 'GET':
        return giftController.getProviderStats(req, res);
      default:
        return methodNotAllowed(res);
    }
  }

  // Featured gifts
  if (path === '/api/v1/gifts/featured') {
    switch (method) {
      case 'GET':
        return giftController.getFeatured(req, res);
      default:
        return methodNotAllowed(res);
    }
  }

  // Gift categories
  if (path === '/api/v1/gifts/categories') {
    switch (method) {
      case 'GET':
        return giftController.getCategories(req, res);
      default:
        return methodNotAllowed(res);
    }
  }

  // Individual gift routes
  const giftMatch = path.match(/^\/api\/v1\/gifts\/([a-zA-Z0-9-]+)$/);
  if (giftMatch) {
    const giftId = giftMatch[1];
    switch (method) {
      case 'GET':
        return giftController.getById(req, res, giftId);
      default:
        return methodNotAllowed(res);
    }
  }

  // Gift availability check
  const availabilityMatch = path.match(/^\/api\/v1\/gifts\/([a-zA-Z0-9-]+)\/availability$/);
  if (availabilityMatch) {
    const giftId = availabilityMatch[1];
    switch (method) {
      case 'GET':
        return giftController.checkAvailability(req, res, giftId);
      default:
        return methodNotAllowed(res);
    }
  }

  // Payment routes
  if (path === '/api/v1/payments/initialize') {
    switch (method) {
      case 'POST':
        return paymentController.initializePayment(req, res);
      default:
        return methodNotAllowed(res);
    }
  }

  if (path === '/api/v1/payments/verify') {
    switch (method) {
      case 'POST':
        return paymentController.verifyPayment(req, res);
      default:
        return methodNotAllowed(res);
    }
  }

  if (path === '/api/v1/payments/webhook') {
    switch (method) {
      case 'POST':
        return paymentController.handleWebhook(req, res);
      default:
        return methodNotAllowed(res);
    }
  }

  // Individual payment routes
  const paymentMatch = path.match(/^\/api\/v1\/payments\/([a-zA-Z0-9-]+)$/);
  if (paymentMatch) {
    const paymentId = paymentMatch[1];
    switch (method) {
      case 'GET':
        return paymentController.getPaymentStatus(req, res, paymentId);
      default:
        return methodNotAllowed(res);
    }
  }

  // Health check
  if (path === '/api/v1/health') {
    return healthCheck(res);
  }

  // API documentation
  if (path === '/api/v1/docs') {
    return apiDocs(res);
  }

  // Not found
  return notFound(res);
}

// Helper functions
function healthCheck(res) {
  const response = {
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: 'v1'
    }
  };

  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(response));
}

function apiDocs(res) {
  const docs = {
    success: true,
    data: {
      title: 'GiftBridge API v1',
      version: '1.0.0',
      endpoints: {
        orders: {
          'GET /api/v1/orders': 'List orders',
          'POST /api/v1/orders': 'Create order',
          'GET /api/v1/orders/:id': 'Get order details',
          'PUT /api/v1/orders/:id': 'Update order status',
          'DELETE /api/v1/orders/:id': 'Cancel order'
        },
        gifts: {
          'GET /api/v1/gifts': 'List gifts',
          'GET /api/v1/gifts/providers/stats': 'Get provider statistics',
          'GET /api/v1/gifts/featured': 'Get featured gifts',
          'GET /api/v1/gifts/categories': 'Get gift categories',
          'GET /api/v1/gifts/:id': 'Get gift details',
          'GET /api/v1/gifts/:id/availability': 'Check gift availability'
        },
        payments: {
          'POST /api/v1/payments/initialize': 'Initialize payment',
          'POST /api/v1/payments/verify': 'Verify payment',
          'POST /api/v1/payments/webhook': 'Payment webhook',
          'GET /api/v1/payments/:id': 'Get payment status'
        }
      }
    }
  };

  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(docs, null, 2));
}

function notFound(res) {
  const response = {
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Endpoint not found'
    }
  };

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(response));
}

function methodNotAllowed(res) {
  const response = {
    success: false,
    error: {
      code: 'METHOD_NOT_ALLOWED',
      message: 'HTTP method not allowed for this endpoint'
    }
  };

  res.writeHead(405, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(response));
}

function internalServerError(res) {
  const response = {
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An internal server error occurred'
    }
  };

  res.writeHead(500, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(response));
}
