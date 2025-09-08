# Testing Standards

## Testing Pyramid
1. Unit Tests (Jest) — core business logic.
2. Integration Tests — DB and external API mocks.
3. E2E (Playwright) — critical flows: checkout, payment, delivery.

## Coverage
- Aim: 80%+ for services/modules that touch money or vendor placements.

## Mocks & Contract Tests
- Vendor integrations: maintain Pact or mock servers to test request/response shapes.
- Payment providers: test webhooks with signed payloads in CI.

## CI
- Run tests in parallel in CI.
- Fail build if lint or tests fail.
- Optionally run slow E2E tests nightly.

## Example test layout
- `tests/services/order.service.spec.ts` (unit)
- `tests/integration/payment.integration.spec.ts` (integration)
- `tests/e2e/checkout.e2e.spec.ts` (playwright)
