import { VendorBase } from './vendor.interface.js';

/**
 * Mock vendor adapter for testing and development
 * Simulates vendor API interactions
 */
export class MockVendorAdapter extends VendorBase {
  constructor(vendorConfig) {
    super(vendorConfig);
    this.vendorName = 'Mock Vendor';
    this.orders = new Map(); // In-memory order storage
  }

  async placeOrder(orderDto) {
    this.validateOrderData(orderDto);

    const vendorOrderId = `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Simulate API delay
    await this.sleep(500);

    // Simulate occasional failures (10% chance)
    if (Math.random() < 0.1) {
      throw new Error('Vendor API temporarily unavailable');
    }

    const vendorOrder = {
      id: vendorOrderId,
      external_reference: orderDto.order_id,
      status: 'accepted',
      recipient: {
        name: orderDto.recipient_name,
        address: orderDto.recipient_address,
        phone: orderDto.recipient_phone
      },
      items: [{
        sku: orderDto.gift_id,
        name: orderDto.gift_name || 'Gift Item',
        quantity: 1
      }],
      created_at: new Date().toISOString(),
      estimated_delivery: this.calculateEstimatedDelivery()
    };

    this.orders.set(vendorOrderId, vendorOrder);

    return {
      vendor_order_id: vendorOrderId,
      status: 'accepted',
      estimated_delivery: vendorOrder.estimated_delivery,
      tracking_number: null // Will be provided later
    };
  }

  async getStatus(vendorOrderId) {
    await this.sleep(200);

    const order = this.orders.get(vendorOrderId);
    if (!order) {
      throw new Error(`Order ${vendorOrderId} not found`);
    }

    // Simulate status progression over time
    const ageMinutes = (Date.now() - new Date(order.created_at)) / (1000 * 60);
    let status = 'accepted';
    let trackingNumber = null;

    if (ageMinutes > 2) {
      status = 'processing';
    }
    if (ageMinutes > 5) {
      status = 'shipped';
      trackingNumber = `TRACK_${vendorOrderId.substr(-8)}`;
    }
    if (ageMinutes > 10) {
      status = 'delivered';
    }

    // Update order
    order.status = status;
    if (trackingNumber) {
      order.tracking_number = trackingNumber;
    }

    return {
      vendor_order_id: vendorOrderId,
      status,
      tracking_number: trackingNumber,
      last_updated: new Date().toISOString()
    };
  }

  async cancelOrder(vendorOrderId, reason) {
    await this.sleep(300);

    const order = this.orders.get(vendorOrderId);
    if (!order) {
      throw new Error(`Order ${vendorOrderId} not found`);
    }

    if (['shipped', 'delivered'].includes(order.status)) {
      throw new Error(`Cannot cancel order in ${order.status} status`);
    }

    order.status = 'cancelled';
    order.cancellation_reason = reason;
    order.cancelled_at = new Date().toISOString();

    return {
      vendor_order_id: vendorOrderId,
      status: 'cancelled',
      cancelled_at: order.cancelled_at
    };
  }

  async getTrackingInfo(vendorOrderId) {
    const status = await this.getStatus(vendorOrderId);
    
    if (!status.tracking_number) {
      return null;
    }

    // Mock tracking events
    const events = [
      {
        status: 'Order Confirmed',
        location: 'Vendor Warehouse',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
      },
      {
        status: 'Picked Up',
        location: 'Local Depot',
        timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
      }
    ];

    if (status.status === 'delivered') {
      events.push({
        status: 'Delivered',
        location: 'Recipient Address',
        timestamp: new Date().toISOString()
      });
    }

    return {
      tracking_number: status.tracking_number,
      status: status.status,
      events
    };
  }

  calculateEstimatedDelivery() {
    // Mock: 3-5 business days
    const days = 3 + Math.floor(Math.random() * 3);
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + days);
    return deliveryDate.toISOString().split('T')[0];
  }
}
