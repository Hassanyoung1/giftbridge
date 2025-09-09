import { ValidationError, NotFoundError, DomainError } from 'shared-types';
import { z } from 'zod';

/**
 * OrderService - Contains business logic for order lifecycle
 * Following OOP service pattern from rules/backend/services.md
 */
export class OrderService {
  constructor(orderRepository, giftRepository, paymentService, vendorService) {
    this.orderRepo = orderRepository;
    this.giftRepo = giftRepository;
    this.paymentService = paymentService;
    this.vendorService = vendorService;
  }

  // Input validation schema
  static createOrderSchema = z.object({
    gift_id: z.string().uuid(),
    recipient_name: z.string().min(2).max(100),
    recipient_address: z.string().min(10).max(500),
    recipient_phone: z.string().optional(),
    sender_message: z.string().max(500).optional()
  });

  async createOrder(userId, orderData) {
    try {
      // Validate input
      const validatedData = OrderService.createOrderSchema.parse(orderData);

      // Check if gift exists and is in stock
      const gift = await this.giftRepo.findById(validatedData.gift_id);
      if (!gift) {
        throw new NotFoundError('Gift', validatedData.gift_id);
      }

      if (gift.stock <= 0) {
        throw new ValidationError('Gift is out of stock');
      }

      // Calculate total amount (could include taxes, shipping, etc.)
      const totalAmount = this.calculateOrderTotal(gift);

      // Create order object
      const order = {
        id: crypto.randomUUID(),
        user_id: userId,
        gift_id: gift.id,
        recipient_name: validatedData.recipient_name,
        recipient_address: validatedData.recipient_address,
        recipient_phone: validatedData.recipient_phone,
        sender_message: validatedData.sender_message,
        status: 'pending',
        total_amount_ngn: totalAmount,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      // Reserve stock (decrement)
      await this.giftRepo.decrementStock(gift.id, 1);

      // Create order
      const createdOrder = await this.orderRepo.create(order);

      // Initialize payment
      const payment = await this.paymentService.initializePayment(createdOrder);

      return {
        order: createdOrder,
        payment
      };

    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new ValidationError('Invalid order data', error.errors);
      }
      throw error;
    }
  }

  async getOrder(orderId, userId = null) {
    const order = await this.orderRepo.findWithGiftAndVendor(orderId);
    
    if (!order) {
      throw new NotFoundError('Order', orderId);
    }

    // If userId provided, ensure user owns the order
    if (userId && order.user_id !== userId) {
      throw new DomainError('UNAUTHORIZED', 'Access denied');
    }

    return order;
  }

  async getUserOrders(userId, options = {}) {
    return this.orderRepo.findByUserId(userId, {
      limit: options.limit || 20,
      offset: options.offset || 0,
      orderBy: { field: 'created_at', ascending: false }
    });
  }

  async updateOrderStatus(orderId, newStatus, metadata = {}) {
    const validStatuses = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'failed', 'cancelled'];
    
    if (!validStatuses.includes(newStatus)) {
      throw new ValidationError(`Invalid status: ${newStatus}`);
    }

    const order = await this.orderRepo.findById(orderId);
    if (!order) {
      throw new NotFoundError('Order', orderId);
    }

    // Business rules for status transitions
    this.validateStatusTransition(order.status, newStatus);

    const updatedOrder = await this.orderRepo.updateStatus(orderId, newStatus);

    // Handle side effects based on status
    await this.handleStatusChange(updatedOrder, newStatus, metadata);

    return updatedOrder;
  }

  async cancelOrder(orderId, userId, reason = '') {
    const order = await this.getOrder(orderId, userId);

    if (!['pending', 'paid'].includes(order.status)) {
      throw new ValidationError('Order cannot be cancelled at this stage');
    }

    // Restore stock
    await this.giftRepo.updateStock(order.gift_id, order.gifts.stock + 1);

    // Update order status
    await this.updateOrderStatus(orderId, 'cancelled', { reason });

    // Handle refund if payment was made
    if (order.status === 'paid') {
      await this.paymentService.refundPayment(orderId, 'Order cancelled by customer');
    }

    return { success: true, message: 'Order cancelled successfully' };
  }

  // Private helper methods
  calculateOrderTotal(gift) {
    // Basic calculation - can be extended for taxes, shipping, etc.
    return gift.price_ngn;
  }

  validateStatusTransition(currentStatus, newStatus) {
    const allowedTransitions = {
      'pending': ['paid', 'failed', 'cancelled'],
      'paid': ['processing', 'cancelled'],
      'processing': ['shipped', 'failed'],
      'shipped': ['delivered'],
      'delivered': [],
      'failed': ['pending'],
      'cancelled': []
    };

    if (!allowedTransitions[currentStatus]?.includes(newStatus)) {
      throw new ValidationError(`Cannot transition from ${currentStatus} to ${newStatus}`);
    }
  }

  async handleStatusChange(order, newStatus, metadata) {
    switch (newStatus) {
      case 'paid':
        // Notify vendor to fulfill order
        await this.vendorService.notifyOrderPaid(order);
        break;
      case 'shipped':
        // Send tracking info to customer
        // await this.notificationService.sendShippingNotification(order, metadata.trackingNumber);
        break;
      case 'delivered':
        // Mark as complete, possibly trigger review request
        // await this.notificationService.sendDeliveryConfirmation(order);
        break;
      case 'failed':
        // Restore stock, initiate refund process
        await this.giftRepo.updateStock(order.gift_id, order.gifts.stock + 1);
        break;
    }
  }
}
