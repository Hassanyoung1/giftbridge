---
description: Order management, fulfillment, and delivery rules for GiftBridge.
globs:
alwaysApply: true
---

## Order Lifecycle
1. Customer places gift order.
2. Payment confirmed.
3. Vendor in US/UK notified.
4. Fulfillment & shipment initiated.
5. Customer receives confirmation + tracking.

## Fulfillment Rules
- Sync vendor catalog daily.
- Store snapshot of product details at purchase.
- Validate stock before confirming order.
- Delivery tracking integrated (UPS, FedEx, Royal Mail APIs).

## Customer Communication
- Email confirmation on order placement.
- Email/SMS updates on fulfillment and delivery.

## Verification Checklist
- [ ] Catalog sync implemented.
- [ ] Stock validated before order.
- [ ] Tracking integrated.
- [ ] Notifications automated.
