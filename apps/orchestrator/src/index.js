
import http from "http";
import { router } from "./api/v1/routes/index.js";
import { appConfig, validateConfig } from "./config/index.js";
import { dbClient } from "./config/database.js";
import { container } from "./config/container.js";

// Import repositories
import { OrderRepository } from "./models/order.repository.js";
import { GiftRepository } from "./models/gift.repository.js";
import { PaymentRepository } from "./models/payment.repository.js";
import { VendorRepository } from "./models/vendor.repository.js";

// Import services
import { OrderService } from "./services/order.service.js";
import { GiftService } from "./services/gift.service.js";
import { PaymentService } from "./services/payment.service.js";
import { VendorService } from "./services/vendor.service.js";

// Import controllers
import { OrderController } from "./api/v1/controllers/order.controller.js";
import { GiftController } from "./api/v1/controllers/gift.controller.js";
import { PaymentController } from "./api/v1/controllers/payment.controller.js";

/**
 * GiftBridge Orchestrator - Main Application
 * Following dependency injection pattern from rules/backend/rules.md
 */
class GiftBridgeApp {
  constructor() {
    this.server = null;
    this.isShuttingDown = false;
  }

  async initialize() {
    try {
      console.log('🚀 Initializing GiftBridge Orchestrator...');

      // Validate configuration
      if (!validateConfig()) {
        throw new Error('Configuration validation failed');
      }

      // Test database connection (non-blocking for development)
      try {
        const dbConnected = await dbClient.testConnection();
        if (dbConnected) {
          console.log('✅ Database connected successfully');
        }
      } catch (dbError) {
        console.log('⚠️  Database connection failed, running in development mode');
        console.log('   Database error:', dbError.message);
      }

      // Initialize repositories with dependency injection
      const orderRepo = new OrderRepository(dbClient);
      const giftRepo = new GiftRepository(dbClient);
      const paymentRepo = new PaymentRepository(dbClient);
      const vendorRepo = new VendorRepository(dbClient);

      // Initialize services with dependency injection
      const paymentService = new PaymentService(paymentRepo);
      const vendorService = new VendorService(vendorRepo);
      const giftService = new GiftService(giftRepo, vendorRepo);
      const orderService = new OrderService(orderRepo, giftRepo, paymentService, vendorService);

      // Initialize controllers with dependency injection
      const orderController = new OrderController(orderService);
      const giftController = new GiftController(giftService);
      const paymentController = new PaymentController(paymentService, orderService);

      // Store controllers in DI container
      container.setController('order', orderController);
      container.setController('gift', giftController);
      container.setController('payment', paymentController);

      console.log('✅ Dependencies initialized successfully');
      return true;

    } catch (error) {
      console.error('❌ Failed to initialize application:', error);
      return false;
    }
  }

  async start() {
    const initialized = await this.initialize();
    if (!initialized) {
      process.exit(1);
    }

    this.server = http.createServer((req, res) => {
      // Add request logging
      const start = Date.now();
      console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);

      // Add request completion logging
      res.on('finish', () => {
        const duration = Date.now() - start;
        console.log(`${new Date().toISOString()} ${req.method} ${req.url} ${res.statusCode} ${duration}ms`);
      });

      router(req, res);
    });

    // Error handling
    this.server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${appConfig.port} is already in use`);
      } else {
        console.error('❌ Server error:', error);
      }
      process.exit(1);
    });

    // Graceful shutdown handling
    process.on('SIGTERM', () => this.gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => this.gracefulShutdown('SIGINT'));

    this.server.listen(appConfig.port, () => {
      console.log(`🚀 GiftBridge Orchestrator running on port ${appConfig.port}`);
      console.log(`📋 Environment: ${appConfig.nodeEnv}`);
      console.log(`📖 API docs available at: http://localhost:${appConfig.port}/api/v1/docs`);
      console.log(`❤️  Health check: http://localhost:${appConfig.port}/api/v1/health`);
    });
  }

  async gracefulShutdown(signal) {
    if (this.isShuttingDown) {
      return;
    }

    this.isShuttingDown = true;
    console.log(`\n🛑 Received ${signal}, starting graceful shutdown...`);

    if (this.server) {
      this.server.close(() => {
        console.log('✅ HTTP server closed');
        
        // Close database connections
        // TODO: Implement proper cleanup of Supabase client if needed
        
        console.log('✅ Graceful shutdown completed');
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        console.log('⚠️  Forcing shutdown after timeout');
        process.exit(1);
      }, 10000);
    } else {
      process.exit(0);
    }
  }
}

// Start the application
const app = new GiftBridgeApp();
app.start().catch(error => {
  console.error('💥 Failed to start application:', error);
  process.exit(1);
});
