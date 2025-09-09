---
description: Security, privacy, and compliance rules for the GiftBridge cross-border gifting platform.
globs:
alwaysApply: true
---

## Overview
You are building a cross-border gifting platform that handles sensitive personal data, financial transactions, and international deliveries. Security and compliance must be applied at every layer.

## Security Principles
- **Zero Trust**: Never assume requests are safe. Always validate and sanitize input.
- **Encryption**:
  - In-transit: HTTPS/TLS everywhere.
  - At-rest: Supabase/Postgres with RLS (Row-Level Security).
- **Secrets**:
  - No secrets committed to Git.
  - Store keys (Stripe, Paystack, APIs) in `.env` or a secrets manager.

## Authentication & Authorization
- Supabase Auth with JWT tokens.
- Roles: `customer`, `vendor`, `admin`, `delivery-partner`.
- Use RBAC for fine-grained access control.

## Compliance
- **PCI-DSS**: Payments handled by Paystack/Stripe. Do not store card data.
- **GDPR/UK Data Law**: Provide data deletion/export endpoints.
- **Audit Logs**: Record all sensitive operations (order changes, refunds).

## Verification Checklist
- [ ] HTTPS enforced everywhere.
- [ ] Secrets stored in `.env`.
- [ ] RLS enabled in Supabase.
- [ ] Audit logs implemented.
