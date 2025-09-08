# Backend — Service Layer (Patterns & Examples)

## Principles
- Services are small, focused, and testable.
- Dependencies are injected (DB client, vendor factory, logger).
- Services return DTOs, not DB rows.

## Service responsibilities
- OrderService: create, cancel, query orders; calculate price; orchestrate enqueue.
- PaymentService: verify webhooks, confirm payment, reconcile.
- FxService: fetch & cache FX rates (source: Wise or other).
- VendorService: adapter registry + helpers for placing orders.

## Example: OrderService.createOrder (pseudocode)
``	s
class OrderService {
  async createOrder(input: CreateOrderDto) {
    // validate product + recipient
    await this.db.transaction(async (trx) => {
      const order = await trx.orders.create(...);
      await trx.orderEvents.create({orderId: order.id, type: 'created'});
      await this.queue.enqueue('place-vendor-order', { orderId: order.id });
      return order;
    });
  }
}
``
## Factory pattern: VendorFactory
- Provides `create(vendorCode)` returning IVendorService.
- Allows injection of mocks in tests.

## Retry & backoff strategy
- Use exponential backoff with jitter for vendor calls.
- After N retries, mark for manual review and alert ops.

## Tests
- Unit tests for logic
- Integration tests for DB + mocked vendor endpoints
