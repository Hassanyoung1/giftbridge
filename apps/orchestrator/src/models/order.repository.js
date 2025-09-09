import { BaseRepository } from './base.repository.js';

export class OrderRepository extends BaseRepository {
  constructor(dbClient) {
    super('orders', dbClient);
  }

  async findByUserId(userId, options = {}) {
    return this.findAll({ user_id: userId }, options);
  }

  async findByStatus(status, options = {}) {
    return this.findAll({ status }, options);
  }

  async findPendingOrders() {
    return this.findAll({ status: 'pending' });
  }

  async updateStatus(orderId, status) {
    return this.update(orderId, { status });
  }

  async createWithTransaction(orderData, paymentData) {
    const { data, error } = await this.db.rpc('create_order_with_payment', {
      order_data: orderData,
      payment_data: paymentData
    });

    if (error) {
      throw new Error(`Transaction failed: ${error.message}`);
    }

    return data;
  }

  async findWithGiftAndVendor(orderId) {
    const { data, error } = await this.db
      .from('orders')
      .select(`
        *,
        gifts (*),
        vendors (*)
      `)
      .eq('id', orderId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new Error(`Database error: ${error.message}`);
    }

    return data;
  }
}
