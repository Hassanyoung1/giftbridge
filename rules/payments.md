---
description: Rules and flows for handling multi-currency payments in GiftBridge.
globs:
alwaysApply: true
---

## Payment Overview
Customers in Nigeria pay in Naira. Vendors are paid in USD/GBP. Secure and compliant handling of payments is critical.

## Providers
- Naira: Paystack or Flutterwave.
- USD/GBP: Stripe.

## Rules
- Store only payment reference + status.
- Do not store card details.
- Support multi-currency checkout.
- Provide refunds through provider APIs.

## Flow
1. Customer places order.
2. Payment initiated (Paystack/Stripe).
3. On success → Order created in DB.
4. On failure → Rollback transaction.

## Verification Checklist
- [ ] Payments via providers only.
- [ ] Naira via Paystack.
- [ ] USD/GBP via Stripe.
- [ ] No card data stored.
