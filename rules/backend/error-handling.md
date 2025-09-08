# Backend — Error Handling & Domain Errors

## Error taxonomy
- ValidationError (400)
- NotFoundError (404)
- ConflictError (409)
- PaymentError (402 or 400)
- VendorError (503 for vendor down)
- InternalServerError (500)

## Domain Error pattern
``	s
class DomainError extends Error {
  constructor(public code: string, public details?: any) {
    super(code);
  }
}
``
## Controller mapping
- Map DomainError to structured JSON payload:
``json
{
  "ok": false,
  "error": {
    "message": "Vendor timed out",
    "code": "VENDOR_TIMEOUT",
    "meta": { "vendor": "interflora" }
  }
}
``
## Idempotency & duplicates
- Use DB idempotency table storing { key, event_id, created_at }.
- On receiving webhook: if id exists -> return 200 without side effects.

## Logging & Alerting
- Log errors with metadata (request id, user id, order id).
- Send alerts for repeated vendor failures and queue stalling.
