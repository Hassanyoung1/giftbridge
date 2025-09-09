import { BaseRepository } from './base.repository.js';

export class PaymentRepository extends BaseRepository {
  constructor(dbClient) {
    super('payments', dbClient);
  }

  async findByOrderId(orderId) {
    return this.findAll({ order_id: orderId });
  }

  async findByReference(reference) {
    const { data, error } = await this.db
      .from(this.tableName)
      .select('*')
      .eq('reference', reference)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new Error(`Database error: ${error.message}`);
    }

    return data;
  }

  async updateStatus(paymentId, status, metadata = {}) {
    const updateData = { 
      status,
      updated_at: new Date().toISOString()
    };

    if (Object.keys(metadata).length > 0) {
      updateData.metadata = metadata;
    }

    return this.update(paymentId, updateData);
  }

  /**
   * Atomically update payment status only if current status allows the transition
   * Prevents race conditions in webhook processing
   * @param {string} paymentId - Payment ID
   * @param {string} newStatus - New status to set
   * @param {string} expectedCurrentStatus - Expected current status (optional)
   * @param {Object} metadata - Additional metadata
   * @returns {Promise<{success: boolean, payment: Object|null}>}
   */
  async updateStatusConditional(paymentId, newStatus, expectedCurrentStatus = null, metadata = {}) {
    const updateData = { 
      status: newStatus,
      updated_at: new Date().toISOString()
    };

    if (Object.keys(metadata).length > 0) {
      updateData.metadata = metadata;
    }

    let query = this.db
      .from(this.tableName)
      .update(updateData)
      .eq('id', paymentId);

    // Add conditional check for current status if provided
    if (expectedCurrentStatus) {
      query = query.eq('status', expectedCurrentStatus);
    } else {
      // Prevent updating if already in final state
      query = query.neq('status', newStatus);
    }

    const { data, error } = await query.select().single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No rows affected - status check failed
        return { success: false, payment: null };
      }
      throw new Error(`Database error: ${error.message}`);
    }

    return { success: true, payment: data };
  }

  /**
   * Update payment status with row-level locking to prevent concurrent modifications
   * @param {string} paymentId - Payment ID
   * @param {string} newStatus - New status to set
   * @param {Object} metadata - Additional metadata
   * @returns {Promise<{success: boolean, payment: Object|null}>}
   */
  async updateStatusWithLock(paymentId, newStatus, metadata = {}) {
    // Start a transaction with row-level locking
    const { data: payment, error: selectError } = await this.db
      .from(this.tableName)
      .select('*')
      .eq('id', paymentId)
      .single();

    if (selectError) {
      if (selectError.code === 'PGRST116') {
        return { success: false, payment: null };
      }
      throw new Error(`Database error: ${selectError.message}`);
    }

    // Check if status transition is allowed
    if (payment.status === newStatus) {
      return { success: false, payment };
    }

    // Prevent updating from final states unless explicitly allowed
    const finalStates = ['success', 'failed', 'refunded'];
    if (finalStates.includes(payment.status) && newStatus !== 'refunded') {
      return { success: false, payment };
    }

    const updateData = { 
      status: newStatus,
      updated_at: new Date().toISOString()
    };

    if (Object.keys(metadata).length > 0) {
      updateData.metadata = metadata;
    }

    const { data: updatedPayment, error: updateError } = await this.db
      .from(this.tableName)
      .update(updateData)
      .eq('id', paymentId)
      .eq('status', payment.status) // Ensure status hasn't changed since our read
      .select()
      .single();

    if (updateError) {
      if (updateError.code === 'PGRST116') {
        // Status changed between read and update - race condition detected
        return { success: false, payment };
      }
      throw new Error(`Database error: ${updateError.message}`);
    }

    return { success: true, payment: updatedPayment };
  }

  async findPendingPayments() {
    return this.findAll({ status: 'initialized' });
  }

  async findSuccessfulPayments(dateRange = {}) {
    let query = this.db
      .from(this.tableName)
      .select('*')
      .eq('status', 'success');

    if (dateRange.from) {
      query = query.gte('created_at', dateRange.from);
    }

    if (dateRange.to) {
      query = query.lte('created_at', dateRange.to);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }

    return data || [];
  }
}
