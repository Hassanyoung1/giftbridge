/**
 * IVendorService interface for vendor adapters
 * Following OOP interface pattern from rules/backend/rules.md
 */
export class IVendorService {
  async placeOrder(orderDto) {
    throw new Error('Method placeOrder must be implemented');
  }

  async getStatus(vendorOrderId) {
    throw new Error('Method getStatus must be implemented');
  }

  async cancelOrder(vendorOrderId, reason) {
    throw new Error('Method cancelOrder must be implemented');
  }

  async getTrackingInfo(vendorOrderId) {
    throw new Error('Method getTrackingInfo must be implemented');
  }
}

/**
 * Base vendor adapter with common functionality
 */
export class VendorBase extends IVendorService {
  constructor(vendorConfig, logger = console) {
    super();
    this.config = vendorConfig;
    this.logger = logger;
    this.retryAttempts = 3;
    this.retryDelayMs = 1000;
  }

  async withRetry(operation, context = '') {
    let lastError;
    
    for (let attempt = 1; attempt <= this.retryAttempts; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        this.logger.warn(`${context} attempt ${attempt} failed:`, error.message);
        
        if (attempt < this.retryAttempts) {
          const delay = this.retryDelayMs * Math.pow(2, attempt - 1);
          await this.sleep(delay);
        }
      }
    }
    
    throw lastError;
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  validateOrderData(orderDto) {
    const required = ['gift_id', 'recipient_name', 'recipient_address'];
    const missing = required.filter(field => !orderDto[field]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required fields: ${missing.join(', ')}`);
    }
  }

  generateIdempotencyKey(orderDto) {
    return `${orderDto.order_id}_${Date.now()}`;
  }
}
