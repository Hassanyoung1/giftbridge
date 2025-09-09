import { MockVendorAdapter } from './vendor/mock.vendor.js';
import { VendorError, NotFoundError } from 'shared-types';

/**
 * VendorService - Factory and orchestration for vendor operations
 * Following factory pattern from rules/backend/services.md
 */
export class VendorService {
  constructor(vendorRepository) {
    this.vendorRepo = vendorRepository;
    this.adapters = new Map();
    this.initializeAdapters();
  }

  initializeAdapters() {
    // Register vendor adapters
    this.adapters.set('mock', MockVendorAdapter);
    // Additional adapters would be registered here:
    // this.adapters.set('interflora', InterfloraAdapter);
    // this.adapters.set('amazon', AmazonAdapter);
  }

  async getVendorAdapter(vendorId) {
    const vendor = await this.vendorRepo.findById(vendorId);
    if (!vendor) {
      throw new NotFoundError('Vendor', vendorId);
    }

    if (!vendor.is_active) {
      throw new VendorError('Vendor is not active');
    }

    // Determine adapter type based on vendor configuration
    const adapterType = vendor.adapter_type || 'mock';
    const AdapterClass = this.adapters.get(adapterType);
    
    if (!AdapterClass) {
      throw new VendorError(`Vendor adapter '${adapterType}' not found`);
    }

    return new AdapterClass(vendor.config || {});
  }

  async notifyOrderPaid(order) {
    try {
      const vendor = await this.vendorRepo.findById(order.vendor_id);
      if (!vendor) {
        throw new NotFoundError('Vendor', order.vendor_id);
      }

      const adapter = await this.getVendorAdapter(vendor.id);
      
      const orderDto = {
        order_id: order.id,
        gift_id: order.gift_id,
        gift_name: order.gifts?.name,
        recipient_name: order.recipient_name,
        recipient_address: order.recipient_address,
        recipient_phone: order.recipient_phone,
        sender_message: order.sender_message
      };

      const result = await adapter.placeOrder(orderDto);

      // Store vendor order reference
      await this.updateOrderVendorInfo(order.id, {
        vendor_order_id: result.vendor_order_id,
        vendor_status: result.status,
        estimated_delivery: result.estimated_delivery
      });

      return result;

    } catch (error) {
      console.error('Failed to notify vendor:', error);
      throw new VendorError(`Vendor notification failed: ${error.message}`);
    }
  }

  async getOrderStatus(orderId, vendorOrderId) {
    try {
      const order = await this.getOrderWithVendor(orderId);
      const adapter = await this.getVendorAdapter(order.vendor_id);
      
      const status = await adapter.getStatus(vendorOrderId);
      
      // Update our records
      await this.updateOrderVendorInfo(orderId, {
        vendor_status: status.status,
        tracking_number: status.tracking_number,
        last_status_check: new Date().toISOString()
      });

      return status;

    } catch (error) {
      throw new VendorError(`Status check failed: ${error.message}`);
    }
  }

  async cancelVendorOrder(orderId, vendorOrderId, reason) {
    try {
      const order = await this.getOrderWithVendor(orderId);
      const adapter = await this.getVendorAdapter(order.vendor_id);
      
      const result = await adapter.cancelOrder(vendorOrderId, reason);
      
      await this.updateOrderVendorInfo(orderId, {
        vendor_status: 'cancelled',
        cancellation_reason: reason,
        cancelled_at: new Date().toISOString()
      });

      return result;

    } catch (error) {
      throw new VendorError(`Cancellation failed: ${error.message}`);
    }
  }

  async getTrackingInfo(orderId, vendorOrderId) {
    try {
      const order = await this.getOrderWithVendor(orderId);
      const adapter = await this.getVendorAdapter(order.vendor_id);
      
      return await adapter.getTrackingInfo(vendorOrderId);

    } catch (error) {
      throw new VendorError(`Tracking info failed: ${error.message}`);
    }
  }

  async syncVendorCatalog(vendorId) {
    // TODO: Implement catalog synchronization
    // This would fetch products from vendor API and update our catalog
    try {
      const vendor = await this.vendorRepo.findById(vendorId);
      if (!vendor) {
        throw new NotFoundError('Vendor', vendorId);
      }

      // For now, just log
      console.log(`Syncing catalog for vendor: ${vendor.name}`);
      
      return { success: true, message: 'Catalog sync initiated' };

    } catch (error) {
      throw new VendorError(`Catalog sync failed: ${error.message}`);
    }
  }

  // Helper methods
  async getOrderWithVendor(orderId) {
    // TODO: Implement method to get order with vendor info
    // For now, return mock data
    return {
      id: orderId,
      vendor_id: 'mock-vendor-id'
    };
  }

  async updateOrderVendorInfo(orderId, vendorData) {
    // TODO: Implement method to update order with vendor information
    // This would update fields like vendor_order_id, vendor_status, etc.
    console.log(`Updating order ${orderId} with vendor data:`, vendorData);
    return true;
  }

  getAvailableVendors() {
    return Array.from(this.adapters.keys());
  }

  async testVendorConnection(vendorId) {
    try {
      const adapter = await this.getVendorAdapter(vendorId);
      
      // Test with mock order
      const testOrder = {
        order_id: 'test-order',
        gift_id: 'test-gift',
        recipient_name: 'Test Recipient',
        recipient_address: '123 Test St, Test City'
      };

      await adapter.placeOrder(testOrder);
      return { success: true, message: 'Vendor connection successful' };

    } catch (error) {
      return { success: false, message: error.message };
    }
  }
}
