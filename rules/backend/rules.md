---
description: Core rules for the Node.js orchestrator API (native HTTP + TypeScript)
globs:
  alwaysApply: true
---

# Backend Orchestrator — Core Rules

## Overview
The orchestrator is the business logic layer that handles order lifecycle, payments verification, FX conversion, and vendor placement. It uses the Supabase Postgres as the canonical DB.

## Musts
- Use native Node.js HTTP server (http or http2) — no Express or Nest unless approved.
- Keep API versioned under /api/v1/
- Controllers are thin; services contain business logic.
- Use TypeScript and strict types for DTOs and service contracts.

## Folder responsibilities
- src/api/v1/routes: route definitions and validation wiring.
- src/api/v1/controllers: receive request, validate, call services.
- src/services: OrderService, PaymentService, FxService, NotificationService.
- src/services/vendor: VendorBase + vendor adapters.
- src/workers: job queue processors (BullMQ).
- src/models: DB models / repositories (wrap supabase client).
- src/config: env & bootstrapping logic.
- src/utils: logging, error classes, helpers.

## OOP interface examples
``	s
export interface IVendorService {
  placeOrder(order: OrderDto): Promise<VendorOrderResult>;
  getStatus(vendorOrderId: string): Promise<VendorStatus>;
}
``
## Vendor adapters
- Each vendor adapter implements interface IVendorService.
- VendorFactory chooses vendor by vendor code or availability.

## Idempotency
- Persist idempotency keys for: payment webhooks, vendor order placement.
- Webhook handlers must check and short-circuit for duplicate events.

## Transactions & DB
- Use DB transactions for multi-step operations (create order + reserve funds + enqueue).
- Keep transactions short.

## Error mapping
- Translate vendor/network errors to domain errors with codes:
  - VENDOR_TIMEOUT
  - PAYMENT_VERIFICATION_FAILED
  - FX_RATE_NOT_FOUND

## Observability
- Emit structured events: order.created, payment.verified, vendor.placed
- Add metrics for:
  - orders_per_minute
  - vendor_failure_rate
  - webhook_latency

## Security
- Validate webhook signatures using provider SDKs.
- Sanitize all inputs.

## Verification checklist
- Are controllers thin? ✅
- Are vendor adapters implementing IVendorService? ✅
- Are idempotency keys persisted & checked? ✅
