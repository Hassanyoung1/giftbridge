import { PaymentError, ValidationError } from 'shared-types';
import { appConfig } from '../config/index.js';
import { paymentMonitor } from '../utils/payment-monitor.js';

/**
 * PaymentService - Handles payment processing with Paystack
 * Following OOP service pattern from rules/backend/services.md
 * Now includes race condition prevention and monitoring
 */
export class PaymentService {
  constructor(paymentRepository) {
    this.paymentRepo = paymentRepository;
    this.paystackSecretKey = appConfig.paystack.secretKey;
  }

  async initializePayment(order) {
    try {
      // Create payment record
      const payment = {
        id: crypto.randomUUID(),
        order_id: order.id,
        provider: 'paystack',
        reference: `gb_${order.id}_${Date.now()}`,
        status: 'initialized',
        amount: order.total_amount_ngn,
        currency: 'NGN',
        created_at: new Date().toISOString()
      };

      const createdPayment = await this.paymentRepo.create(payment);

      // Initialize with Paystack
      const paystackResponse = await this.initializePaystack({
        email: order.user_email || 'customer@giftbridge.com', // TODO: Get from user
        amount: order.total_amount_ngn * 100, // Paystack expects kobo
        reference: payment.reference,
        currency: 'NGN',
        metadata: {
          order_id: order.id,
          payment_id: payment.id
        }
      });

      // Update payment with Paystack data
      await this.paymentRepo.update(createdPayment.id, {
        provider_reference: paystackResponse.data.reference,
        provider_data: paystackResponse.data
      });

      return {
        payment_id: createdPayment.id,
        reference: payment.reference,
        authorization_url: paystackResponse.data.authorization_url,
        access_code: paystackResponse.data.access_code
      };

    } catch (error) {
      throw new PaymentError(`Payment initialization failed: ${error.message}`);
    }
  }

  async verifyPayment(reference) {
    try {
      // Get payment from database
      const payment = await this.paymentRepo.findByReference(reference);
      if (!payment) {
        throw new ValidationError(`Payment with reference ${reference} not found`);
      }

      // Verify with Paystack
      const verification = await this.verifyPaystack(reference);

      if (verification.data.status === 'success') {
        // Use atomic update to prevent race conditions
        const updateResult = await this.paymentRepo.updateStatusConditional(
          payment.id,
          'success',
          null, // Allow any non-success status
          {
            verified_at: new Date().toISOString(),
            provider_data: verification.data
          }
        );

        return {
          success: true,
          payment: updateResult.payment || payment,
          verification: verification.data,
          wasUpdated: updateResult.success
        };
      } else {
        // Use atomic update for failed status
        const updateResult = await this.paymentRepo.updateStatusConditional(
          payment.id,
          'failed',
          null, // Allow any non-failed status
          {
            failed_at: new Date().toISOString(),
            failure_reason: verification.data.gateway_response,
            provider_data: verification.data
          }
        );

        return {
          success: false,
          payment: updateResult.payment || payment,
          reason: verification.data.gateway_response,
          wasUpdated: updateResult.success
        };
      }

    } catch (error) {
      throw new PaymentError(`Payment verification failed: ${error.message}`);
    }
  }

  async handleWebhook(payload, signature) {
    try {
      // Verify webhook signature
      const isValid = this.verifyWebhookSignature(payload, signature);
      if (!isValid) {
        throw new PaymentError('Invalid webhook signature');
      }

      const event = JSON.parse(payload);

      // Handle different event types
      switch (event.event) {
        case 'charge.success':
          return this.handleChargeSuccess(event.data);
        case 'charge.failed':
          return this.handleChargeFailed(event.data);
        default:
          console.log(`Unhandled webhook event: ${event.event}`);
          return { processed: false };
      }

    } catch (error) {
      throw new PaymentError(`Webhook processing failed: ${error.message}`);
    }
  }

  async refundPayment(orderId, reason) {
    try {
      const payments = await this.paymentRepo.findByOrderId(orderId);
      const successfulPayment = payments.find(p => p.status === 'success');

      if (!successfulPayment) {
        throw new ValidationError('No successful payment found for order');
      }

      // TODO: Implement Paystack refund API call
      // For now, mark as refunded in our system
      await this.paymentRepo.updateStatus(successfulPayment.id, 'refunded', {
        refunded_at: new Date().toISOString(),
        refund_reason: reason
      });

      return { success: true, message: 'Refund processed' };

    } catch (error) {
      throw new PaymentError(`Refund failed: ${error.message}`);
    }
  }

  // Private helper methods
  async initializePaystack(paymentData) {
    const response = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.paystackSecretKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(paymentData)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Paystack initialization failed');
    }

    return data;
  }

  async verifyPaystack(reference) {
    const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      headers: {
        'Authorization': `Bearer ${this.paystackSecretKey}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Paystack verification failed');
    }

    return data;
  }

  verifyWebhookSignature(payload, signature) {
    const crypto = require('crypto');
    const hash = crypto
      .createHmac('sha512', this.paystackSecretKey)
      .update(payload)
      .digest('hex');
    return hash === signature;
  }

  async handleChargeSuccess(chargeData) {
    const reference = chargeData.reference;
    
    // Monitor for race conditions
    if (!paymentMonitor.startProcessing(reference, 'charge.success')) {
      console.warn(`Concurrent charge.success webhook detected for ${reference}`);
      return { processed: false, type: 'charge.success', reason: 'concurrent_processing' };
    }

    try {
      // First find the payment by reference
      const payment = await this.paymentRepo.findByReference(reference);
      if (!payment) {
        console.warn(`Payment not found for reference: ${reference}`);
        paymentMonitor.endProcessing(reference, false);
        return { processed: false, type: 'charge.success', reason: 'payment_not_found' };
      }

      // Use atomic update with the payment ID
      const updateResult = await this.paymentRepo.updateStatusConditional(
        payment.id,
        'success',
        null, // Allow any non-success status
        {
          verified_at: new Date().toISOString(),
          webhook_data: chargeData
        }
      );

      if (updateResult.success) {
        console.log(`Payment ${payment.id} successfully updated to success status`);
        paymentMonitor.endProcessing(reference, true);
        return { processed: true, type: 'charge.success', payment: updateResult.payment };
      } else {
        console.log(`Payment ${payment.id} was already processed or in final state`);
        paymentMonitor.endProcessing(reference, false);
        return { processed: false, type: 'charge.success', reason: 'already_processed' };
      }
    } catch (error) {
      console.error(`Error processing charge.success webhook for ${reference}:`, error);
      paymentMonitor.endProcessing(reference, false);
      throw error;
    }
  }

  async handleChargeFailed(chargeData) {
    const reference = chargeData.reference;
    
    // Monitor for race conditions
    if (!paymentMonitor.startProcessing(reference, 'charge.failed')) {
      console.warn(`Concurrent charge.failed webhook detected for ${reference}`);
      return { processed: false, type: 'charge.failed', reason: 'concurrent_processing' };
    }

    try {
      // First find the payment by reference
      const payment = await this.paymentRepo.findByReference(reference);
      if (!payment) {
        console.warn(`Payment not found for reference: ${reference}`);
        paymentMonitor.endProcessing(reference, false);
        return { processed: false, type: 'charge.failed', reason: 'payment_not_found' };
      }

      // Use atomic update to prevent race conditions
      const updateResult = await this.paymentRepo.updateStatusConditional(
        payment.id,
        'failed',
        null, // Allow any non-failed status
        {
          failed_at: new Date().toISOString(),
          failure_reason: chargeData.gateway_response,
          webhook_data: chargeData
        }
      );

      if (updateResult.success) {
        console.log(`Payment ${payment.id} successfully updated to failed status`);
        paymentMonitor.endProcessing(reference, true);
        return { processed: true, type: 'charge.failed', payment: updateResult.payment };
      } else {
        console.log(`Payment ${payment.id} was already processed or in final state`);
        paymentMonitor.endProcessing(reference, false);
        return { processed: false, type: 'charge.failed', reason: 'already_processed' };
      }
    } catch (error) {
      console.error(`Error processing charge.failed webhook for ${reference}:`, error);
      paymentMonitor.endProcessing(reference, false);
      throw error;
    }
  }
}
