import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { PaymentRepository } from '../models/payment.repository.js';
import { PaymentService } from '../services/payment.service.js';

/**
 * Race Condition Tests for Payment Status Updates
 * Tests atomic updates and concurrent webhook processing
 */
describe('Payment Service Race Condition Prevention', () => {
  let paymentRepo;
  let paymentService;
  let mockDbClient;
  let testPayment;

  beforeEach(async () => {
    // Mock database client
    mockDbClient = {
      getClient: () => ({
        from: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        neq: jest.fn().mockReturnThis(),
        single: jest.fn()
      })
    };

    paymentRepo = new PaymentRepository(mockDbClient);
    paymentService = new PaymentService(paymentRepo);

    // Test payment data
    testPayment = {
      id: 'test-payment-123',
      reference: 'gb_order123_1234567890',
      status: 'initialized',
      amount: 50000,
      currency: 'NGN',
      created_at: new Date().toISOString()
    };
  });

  describe('Atomic Status Updates', () => {
    it('should prevent concurrent success webhooks from both updating', async () => {
      // Mock finding payment by reference
      const dbClient = mockDbClient.getClient();
      
      // First call finds payment in 'initialized' status
      dbClient.single
        .mockResolvedValueOnce({ data: testPayment, error: null })
        .mockResolvedValueOnce({ data: { ...testPayment, status: 'success' }, error: null })
        .mockResolvedValueOnce({ data: testPayment, error: null })
        .mockResolvedValueOnce({ data: null, error: { code: 'PGRST116' } }); // Second update finds no rows

      jest.spyOn(paymentRepo, 'findByReference')
        .mockResolvedValue(testPayment);

      jest.spyOn(paymentRepo, 'updateStatusConditional')
        .mockResolvedValueOnce({ success: true, payment: { ...testPayment, status: 'success' } })
        .mockResolvedValueOnce({ success: false, payment: null });

      const chargeData = {
        reference: 'gb_order123_1234567890',
        status: 'success',
        amount: 5000000 // Paystack amount in kobo
      };

      // Simulate concurrent webhook calls
      const [result1, result2] = await Promise.all([
        paymentService.handleChargeSuccess(chargeData),
        paymentService.handleChargeSuccess(chargeData)
      ]);

      // First webhook should succeed
      expect(result1.processed).toBe(true);
      expect(result1.type).toBe('charge.success');

      // Second webhook should be rejected (already processed)
      expect(result2.processed).toBe(false);
      expect(result2.reason).toBe('already_processed');

      // Verify updateStatusConditional was called twice
      expect(paymentRepo.updateStatusConditional).toHaveBeenCalledTimes(2);
    });

    it('should prevent success webhook after failure webhook', async () => {
      const failedPayment = { ...testPayment, status: 'failed' };
      
      jest.spyOn(paymentRepo, 'findByReference')
        .mockResolvedValue(failedPayment);

      jest.spyOn(paymentRepo, 'updateStatusConditional')
        .mockResolvedValue({ success: false, payment: null });

      const chargeData = {
        reference: 'gb_order123_1234567890',
        status: 'success'
      };

      const result = await paymentService.handleChargeSuccess(chargeData);

      expect(result.processed).toBe(false);
      expect(result.reason).toBe('already_processed');
    });

    it('should handle mixed success and failure webhooks correctly', async () => {
      jest.spyOn(paymentRepo, 'findByReference')
        .mockResolvedValue(testPayment);

      // First call succeeds (success webhook)
      // Second call fails (failure webhook on already successful payment)
      jest.spyOn(paymentRepo, 'updateStatusConditional')
        .mockResolvedValueOnce({ success: true, payment: { ...testPayment, status: 'success' } })
        .mockResolvedValueOnce({ success: false, payment: null });

      const successData = {
        reference: 'gb_order123_1234567890',
        status: 'success'
      };

      const failureData = {
        reference: 'gb_order123_1234567890',
        gateway_response: 'Declined by bank'
      };

      // Process success first, then failure
      const successResult = await paymentService.handleChargeSuccess(successData);
      const failureResult = await paymentService.handleChargeFailed(failureData);

      expect(successResult.processed).toBe(true);
      expect(failureResult.processed).toBe(false);
      expect(failureResult.reason).toBe('already_processed');
    });
  });

  describe('Payment Verification Race Conditions', () => {
    it('should handle concurrent verification calls', async () => {
      jest.spyOn(paymentRepo, 'findByReference')
        .mockResolvedValue(testPayment);

      // Mock Paystack verification
      jest.spyOn(paymentService, 'verifyPaystack')
        .mockResolvedValue({
          data: {
            status: 'success',
            gateway_response: 'Successful'
          }
        });

      // First verification succeeds, second fails due to race condition
      jest.spyOn(paymentRepo, 'updateStatusConditional')
        .mockResolvedValueOnce({ success: true, payment: { ...testPayment, status: 'success' } })
        .mockResolvedValueOnce({ success: false, payment: null });

      const reference = 'gb_order123_1234567890';

      // Simulate concurrent verification calls
      const [result1, result2] = await Promise.all([
        paymentService.verifyPayment(reference),
        paymentService.verifyPayment(reference)
      ]);

      expect(result1.success).toBe(true);
      expect(result1.wasUpdated).toBe(true);

      expect(result2.success).toBe(true);
      expect(result2.wasUpdated).toBe(false); // Already updated by first call
    });
  });

  describe('Status Transition Rules', () => {
    it('should not allow updating from final states', async () => {
      const successfulPayment = { ...testPayment, status: 'success' };
      
      jest.spyOn(paymentRepo, 'findByReference')
        .mockResolvedValue(successfulPayment);

      // Repository should enforce state transition rules
      jest.spyOn(paymentRepo, 'updateStatusConditional')
        .mockResolvedValue({ success: false, payment: null });

      const chargeData = {
        reference: 'gb_order123_1234567890',
        gateway_response: 'Declined'
      };

      const result = await paymentService.handleChargeFailed(chargeData);

      expect(result.processed).toBe(false);
      expect(result.reason).toBe('already_processed');
    });

    it('should allow refund from success state', async () => {
      const successfulPayment = { ...testPayment, status: 'success' };
      
      // Mock the repository to allow refund transition
      jest.spyOn(paymentRepo, 'updateStatusConditional')
        .mockResolvedValue({ 
          success: true, 
          payment: { ...successfulPayment, status: 'refunded' }
        });

      const result = await paymentService.refundPayment('order123', 'Customer request');

      expect(result.success).toBe(true);
    });
  });

  describe('Database Error Handling', () => {
    it('should handle database errors gracefully', async () => {
      jest.spyOn(paymentRepo, 'findByReference')
        .mockRejectedValue(new Error('Database connection failed'));

      const chargeData = {
        reference: 'gb_order123_1234567890',
        status: 'success'
      };

      await expect(paymentService.handleChargeSuccess(chargeData))
        .rejects.toThrow('Database connection failed');
    });

    it('should handle atomic update failures', async () => {
      jest.spyOn(paymentRepo, 'findByReference')
        .mockResolvedValue(testPayment);

      jest.spyOn(paymentRepo, 'updateStatusConditional')
        .mockRejectedValue(new Error('Update constraint violation'));

      const chargeData = {
        reference: 'gb_order123_1234567890',
        status: 'success'
      };

      await expect(paymentService.handleChargeSuccess(chargeData))
        .rejects.toThrow('Update constraint violation');
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });
});

/**
 * Integration Test Helper Functions
 */
export const PaymentTestHelpers = {
  /**
   * Create test payment data
   */
  createTestPayment: (overrides = {}) => ({
    id: `test-payment-${Date.now()}`,
    reference: `gb_test_${Date.now()}`,
    status: 'initialized',
    amount: 50000,
    currency: 'NGN',
    created_at: new Date().toISOString(),
    ...overrides
  }),

  /**
   * Simulate concurrent webhook calls for testing
   */
  simulateConcurrentWebhooks: async (paymentService, webhookData, count = 2) => {
    const promises = Array(count).fill().map(() => 
      paymentService.handleChargeSuccess(webhookData)
    );
    return Promise.all(promises);
  },

  /**
   * Verify race condition prevention
   */
  verifyRaceConditionPrevention: (results) => {
    const processed = results.filter(r => r.processed);
    const rejected = results.filter(r => !r.processed);
    
    expect(processed).toHaveLength(1); // Only one should succeed
    expect(rejected.length).toBeGreaterThan(0); // Others should be rejected
    
    rejected.forEach(result => {
      expect(result.reason).toBe('already_processed');
    });
  }
};
