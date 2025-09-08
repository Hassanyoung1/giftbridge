# GiftBridge — Coding Standards & Conventions

## 1. Formatting & Tooling
- Use **ESLint** (TypeScript recommended config) and **Prettier**. Enforce with Husky pre-commit hooks.
- Run `pnpm -w lint` in CI.

## 2. File / Naming Conventions
- Files & folders: **kebab-case**
- Classes / React components: **PascalCase**
- Interfaces & types: **PascalCase** (OrderDto, PaymentDto)
- Functions & variables: **camelCase**
- Constants: **UPPER_SNAKE_CASE**

## 3. Directory responsibilities (must follow)
- **/apps/web/**: Next.js App Router pages, UI components, supabase client, frontend-specific logic.
- **/apps/orchestrator/**: Versioned API under src/api/v1/, services, vendors, workers.
- **/apps/worker/**: Dedicated worker process for queue processing.
- **/packages/shared-types/**: DTOs & types shared across web/orchestrator.
- **/rules/**: This rulebook — agents must consult before edits.

## 4. OOP & Design Patterns
- Prefer single responsibility classes:
  - OrderService, PaymentService, VendorFactory, InterfloraVendorAdapter.
- Use dependency injection via constructors:
  ``	s
  class OrderService {
    constructor(private db: DbClient, private vendorFactory: VendorFactory) {}
  }
  ```
- Abstract external systems behind interfaces:
  - IPaymentGateway, IVendorService, IFxProvider.

## 5. Code smells to avoid
- No business logic in controllers.
- No direct HTTP calls from controllers; call service methods that manage retries, idempotency, and error translation.
- Avoid global mutable state.

## 6. Comments & Documentation
- Public functions / classes require TSDoc.
- Complex modules (>200LOC) must include a module README explaining the design & edge cases.

## 7. Example: Ordering flow (code pattern)
- Controller -> validate -> OrderService.createOrder() -> OrderRepository.create() -> Queue.placeOrderJob()
- Worker -> job handler -> VendorAdapter.placeOrder() -> update order status

## 8. Checklist before PR
- Did you run tests & lint locally?
- Did you add/modify types in shared-types for cross-repo changes?
- Are environment variables documented in README / .env.example?
