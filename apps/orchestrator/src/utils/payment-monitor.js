/**
 * Payment Processing Monitor
 * Tracks race conditions and concurrent payment processing
 */
export class PaymentProcessingMonitor {
  constructor() {
    this.activeProcessing = new Map(); // Track payments being processed
    this.raceConditionAttempts = new Map(); // Track race condition attempts
    this.processingStats = {
      totalWebhooks: 0,
      successfulUpdates: 0,
      raceConditionsPrevented: 0,
      errors: 0
    };
  }

  /**
   * Mark payment as being processed
   * @param {string} paymentReference 
   * @param {string} webhook_type 
   * @returns {boolean} true if safe to proceed, false if already processing
   */
  startProcessing(paymentReference, webhookType) {
    const key = `${paymentReference}_${webhookType}`;
    
    if (this.activeProcessing.has(paymentReference)) {
      // Race condition detected
      this.recordRaceConditionAttempt(paymentReference, webhookType);
      return false;
    }

    this.activeProcessing.set(paymentReference, {
      webhookType,
      startTime: Date.now(),
      threadId: this.generateThreadId()
    });

    this.processingStats.totalWebhooks++;
    return true;
  }

  /**
   * Mark payment processing as complete
   * @param {string} paymentReference 
   * @param {boolean} success 
   */
  endProcessing(paymentReference, success = true) {
    const processing = this.activeProcessing.get(paymentReference);
    if (processing) {
      const duration = Date.now() - processing.startTime;
      
      console.log(`Payment processing completed: ${paymentReference}, duration: ${duration}ms, success: ${success}`);
      
      if (success) {
        this.processingStats.successfulUpdates++;
      } else {
        this.processingStats.errors++;
      }

      this.activeProcessing.delete(paymentReference);
    }
  }

  /**
   * Record race condition attempt for monitoring
   * @param {string} paymentReference 
   * @param {string} webhookType 
   */
  recordRaceConditionAttempt(paymentReference, webhookType) {
    const key = paymentReference;
    
    if (!this.raceConditionAttempts.has(key)) {
      this.raceConditionAttempts.set(key, []);
    }

    this.raceConditionAttempts.get(key).push({
      webhookType,
      timestamp: Date.now(),
      threadId: this.generateThreadId()
    });

    this.processingStats.raceConditionsPrevented++;

    console.warn(`Race condition prevented for payment ${paymentReference}, webhook type: ${webhookType}`);
  }

  /**
   * Get processing statistics
   * @returns {Object} Processing stats
   */
  getStats() {
    return {
      ...this.processingStats,
      activeProcessingCount: this.activeProcessing.size,
      raceConditionPayments: this.raceConditionAttempts.size
    };
  }

  /**
   * Get detailed race condition report
   * @returns {Array} Race condition details
   */
  getRaceConditionReport() {
    const report = [];
    
    for (const [paymentReference, attempts] of this.raceConditionAttempts.entries()) {
      report.push({
        paymentReference,
        attemptCount: attempts.length,
        attempts: attempts.map(a => ({
          webhookType: a.webhookType,
          timestamp: new Date(a.timestamp).toISOString(),
          threadId: a.threadId
        }))
      });
    }

    return report;
  }

  /**
   * Clear old race condition records (cleanup)
   * @param {number} maxAgeMs 
   */
  cleanup(maxAgeMs = 24 * 60 * 60 * 1000) { // 24 hours default
    const cutoff = Date.now() - maxAgeMs;
    
    for (const [key, attempts] of this.raceConditionAttempts.entries()) {
      const recentAttempts = attempts.filter(a => a.timestamp > cutoff);
      
      if (recentAttempts.length === 0) {
        this.raceConditionAttempts.delete(key);
      } else {
        this.raceConditionAttempts.set(key, recentAttempts);
      }
    }
  }

  /**
   * Generate unique thread/process identifier
   * @returns {string}
   */
  generateThreadId() {
    return `${process.pid}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  }

  /**
   * Reset all statistics (for testing)
   */
  reset() {
    this.activeProcessing.clear();
    this.raceConditionAttempts.clear();
    this.processingStats = {
      totalWebhooks: 0,
      successfulUpdates: 0,
      raceConditionsPrevented: 0,
      errors: 0
    };
  }
}

// Global monitor instance
export const paymentMonitor = new PaymentProcessingMonitor();
