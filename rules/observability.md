---
description: Logging, monitoring, and analytics rules for GiftBridge.
globs:
alwaysApply: true
---

## Observability Goals
Ensure visibility into system health, errors, and customer behavior.

## Logging
- Use structured JSON logs (`pino` or `winston`).
- Capture request/response metadata (not sensitive data).

## Monitoring
- Connect Supabase logs to Datadog/Logtail.
- Track DB performance.

## Error Tracking
- Use Sentry on frontend + backend.

## Analytics
- Funnel tracking:
  - `products_viewed`
  - `cart_abandoned`
  - `order_completed`

## Verification Checklist
- [ ] Structured logging enabled.
- [ ] Error tracking (Sentry).
- [ ] Funnel analytics set up.
