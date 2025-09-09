#!/usr/bin/env node
/**
 * fill_rules_comprehensive.js
 *
 * Overwrites/creates a comprehensive set of rule files under ./rules/
 * Each file is written in an explicit, example-driven style (like the Polling App example).
 *
 * Usage:
 *   node fill_rules_comprehensive.js
 *
 * After running:
 *   git add rules && git commit -m "chore: populate comprehensive rulebook"
 */

import { mkdirSync, writeFileSync } from "fs";
import path from "path";

function ensureDir(p) {
  mkdirSync(p, { recursive: true });
  console.log("📂 Ensured:", p);
}

function write(p, content) {
  writeFileSync(p, content, { encoding: "utf8" });
  console.log("📄 Wrote:", p);
}

const root = process.cwd();
const rulesRoot = path.join(root, "rules");

// Create directories
ensureDir(rulesRoot);
ensureDir(path.join(rulesRoot, "global"));
ensureDir(path.join(rulesRoot, "frontend"));
ensureDir(path.join(rulesRoot, "backend"));
ensureDir(path.join(rulesRoot, "agents"));
ensureDir(path.join(rulesRoot, "workflows"));

// -----------------------------
// rules/global/README.md
// -----------------------------
write(path.join(rulesRoot, "global", "README.md"), `---
description: Core rules, conventions, and architectural guidelines for GiftBridge.
globs:
  alwaysApply: true
---

# GiftBridge — Global Rules & Onboarding

## Project Overview
You are an expert full-stack developer (or an AI agent acting as one). GiftBridge is a cross-border gifting platform enabling customers in Nigeria to pay in Naira while fulfillment happens via partners in the US/UK. This document collects the core, always-applicable rules and architectural constraints.

## Purpose & Audience
- Purpose: Maintain consistency, safety, and high-quality output from both human and AI contributors.
- Audience: Engineers, AI agents, technical writers, and reviewers.

## Technology Stack (Do not add new frameworks without approval)
- Language: **TypeScript** (frontend + backend)
- Frontend: **Next.js (App Router)**, Tailwind CSS, shadcn/ui components
- Backend orchestrator: **Node.js (native HTTP, ESM)** for API v1 and workers (TypeScript)
- Database & Auth: **Supabase (Postgres + Auth + Storage)**
- Queue: **BullMQ** with Redis (or managed alternative)
- CI/CD: GitHub Actions; Deploy: Vercel (web) + Cloud Run/ECS/DigitalOcean (orchestrator)
- Observability: Sentry + Prometheus/Grafana

## How to use these rules
1. Read global rules first.
2. Then read the app-specific rules (frontend or backend).
3. Agents: every modification must list which rule files were consulted in the commit message.
4. Changes to rules must be made by humans and reviewed.

## High-level mandates
- Security first: never commit secrets, always validate webhooks, keep PII policies in mind.
- OOP & DI: use small, injected service classes for external integrations rather than procedural code in controllers.
- Versioning: all public API surfaces live under /api/v1/; new major changes go to v2.
- Testing: every feature must include unit tests for business logic and at least one integration or e2e test for critical flows.

## Verification checklist (global)
- Are secrets excluded from commits? (.env in .gitignore)
- Are requested libraries already approved by the stack above?
- Did you annotate which rule files you followed in your commit?
`);

// -----------------------------
// rules/global/coding-standards.md
// -----------------------------
write(path.join(rulesRoot, "global", "coding-standards.md"), `# GiftBridge — Coding Standards & Conventions

## 1. Formatting & Tooling
- Use **ESLint** (TypeScript recommended config) and **Prettier**. Enforce with Husky pre-commit hooks.
- Run \`pnpm -w lint\` in CI.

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
  \`\`\ts
  class OrderService {
    constructor(private db: DbClient, private vendorFactory: VendorFactory) {}
  }
  \`\`\`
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
`);

// -----------------------------
// rules/global/security.md
// -----------------------------
write(path.join(rulesRoot, "global", "security.md"), `# GiftBridge — Security & Privacy Guide

## Principles
- Principle of least privilege for service accounts & DB roles.
- Defense in depth: input validation at boundaries, RBAC, secure logs.

## Secrets & Keys
- Never commit API keys or secrets. Use environment variables.
- CI: GitHub Secrets; Production: Cloud KMS or Vault.
- Rotate keys regularly (monthly) and when changes occur.

## Webhooks & Payments
- Verify Paystack / Flutterwave webhook signatures.
- Use idempotency tokens for webhook handling to avoid double-processing.
- Store webhook event IDs in the DB and ignore duplicates.

## PII Handling
- Recipient names, addresses, and phone numbers are PII.
- At rest: encrypt sensitive columns or tokenise addresses when possible.
- Provide data export & delete flows for user requests (compliance).
- Retain PII only as long as necessary (e.g., 2 years default) unless user opts in.

## Network Security
- Enforce HTTPS; HSTS in production.
- Set CORS restrictively — only trusted origins for admin UI.
- Rate-limit critical endpoints (checkout, webhook).

## Logging
- Log structured JSON with \`request_id\` to trace events.
- Do not log card numbers, tokens, or full API keys.

## Incident Response
- On suspicious spikes (failed payments, vendor 5xx): alert on-call, disable new orders if extreme, start triage.

## Verification checklist (security)
- Webhooks have signature verification? ✅
- Secrets are in secret manager? ✅
- PII retention & erase flow documented? ✅
`);

// -----------------------------
// rules/global/api-versioning.md
// -----------------------------
write(path.join(rulesRoot, "global", "api-versioning.md"), `# API Versioning & Deprecation Strategy

## Goals
- Make breaking changes explicit.
- Allow smooth migrations for clients.

## Rules
- All public endpoints under \`/api/v1/\`.
- New major version lives under \`/api/v2/\` with migration docs.
- Add new fields non-destructively; avoid removing fields in minor releases.
- Responses should include \`X-API-Version\` header.

## Deprecation practice
- When deprecating endpoints:
  1. Add Deprecation header in responses \`Deprecation: true\` and \`Sunset: <date>\`.
  2. Document migration path in release notes and docs.
  3. Maintain v1 for at least 90 days after v2 release.

## Verification checklist
- Does API response include X-API-Version? ✅
- Are deprecation headers used when removing endpoints? ✅
`);

// -----------------------------
// rules/global/testing.md
// -----------------------------
write(path.join(rulesRoot, "global", "testing.md"), `# Testing Standards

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
- \`tests/services/order.service.spec.ts\` (unit)
- \`tests/integration/payment.integration.spec.ts\` (integration)
- \`tests/e2e/checkout.e2e.spec.ts\` (playwright)
`);

// -----------------------------
// rules/frontend/rules.md
// -----------------------------
write(path.join(rulesRoot, "frontend", "rules.md"), `---
description: Frontend rules for GiftBridge (Next.js App Router, TypeScript, Supabase)
globs:
  alwaysApply: true
---

# Frontend — Rules & Patterns

## Project Overview
Frontend is built with Next.js (App Router) using TypeScript. Use server components for data fetching and client components for interactive UI. Use Supabase for Auth and non-sensitive data reads/writes. Use Orchestrator API for order creation and payment-sensitive operations.

## Tech Stack (frontend)
- Next.js (App Router)
- TypeScript (strict)
- Tailwind CSS + shadcn/ui
- Supabase JS client (for Auth & some DB reads)
- Zustand for global state (cart, session cache)
- Playwright for E2E

## Key Rules
- Use Server Components for data fetching (pages that render product lists, product details).
- Use Server Actions for mutations where possible (Next.js Server Actions) OR call Orchestrator endpoints for sensitive ops (e.g., /api/v1/orders).
- No secrets in frontend. Only use NEXT_PUBLIC_* env keys for public values.
- Use next/image for optimized images.

## Component guidelines
- Files: PascalCase (ProductCard.tsx)
- Each component must export prop types and default props.
- Components must include accessibility (aria-labels for inputs, roles for lists).

## Checkout flow (recommended)
1. User selects item and fills recipient details.
2. Frontend calls orchestration endpoint: POST /api/v1/orders (create pending order).
3. Backend returns payment payload (Paystack init or redirect).
4. Frontend opens Paystack/Flutterwave widget with payload.
5. Payment provider posts webhook -> Orchestrator handles finalization.
6. Frontend subscribes to real-time order status (Supabase Realtime or polling) to update UI.

## Verification checklist
- Are Server Components used for data fetching? ✅
- Are Server Actions used for client mutations where applicable? ✅
- Are no secrets embedded? (No SUPABASE_SECRET in code) ✅
- Are accessibility attributes present? ✅
`);

// -----------------------------
// rules/frontend/ui-components.md
// -----------------------------
write(path.join(rulesRoot, "frontend", "ui-components.md"), `# UI Component Library & Guidelines

## Purpose
Provide consistent, accessible, and testable UI primitives.

## Patterns
- Small, composable components: Button, Input, Modal, ProductCard, OrderTracker.
- Use shadcn/ui when possible; wrap it for consistent props.
- Storybook recommended for complex components.

## Component structure
\`\`\text
/components/ui/<component-name>/
  index.tsx
  styles.module.css (if needed)
  README.md
  <component-name>.test.tsx
  <component-name>.story.tsx (optional)
\`\`\

## Example: Button.tsx
- Props: \`label: string; onClick?: () => void; disabled?: boolean;\`
- Accessibility: native button element, supports aria-label.
- Tests: renders, disabled state, click handler.

## Accessibility checklist
- Semantic HTML
- Keyboard navigation
- Color contrast WCAG AA
- Aria attributes for dynamic content
`);

// -----------------------------
// rules/frontend/state-management.md
// -----------------------------
write(path.join(rulesRoot, "frontend", "state-management.md"), `# State Management — Frontend

## Overview
Use **Zustand** for global app state (cart, auth cache). Use local component state for UI interactions.

## Store pattern
- Create a typed store under /apps/web/lib/store.ts
- Expose actions and selectors
- Example:
\`\`\ts
interface CartState {
  items: CartItem[];
  addItem: (i: CartItem) => void;
  removeItem: (id: string) => void;
}
\`\`\

## Server sync
- Sync orders with server after successful payment.
- Use optimistic updates for UX, reconcile on confirmation.

## Tests
- Unit test store actions + state transitions
`);

// -----------------------------
// rules/backend/rules.md
// -----------------------------
write(path.join(rulesRoot, "backend", "rules.md"), `---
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
\`\`\ts
export interface IVendorService {
  placeOrder(order: OrderDto): Promise<VendorOrderResult>;
  getStatus(vendorOrderId: string): Promise<VendorStatus>;
}
\`\`\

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
`);

// -----------------------------
// rules/backend/services.md
// -----------------------------
write(path.join(rulesRoot, "backend", "services.md"), `# Backend — Service Layer (Patterns & Examples)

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
\`\`\ts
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
\`\`\

## Factory pattern: VendorFactory
- Provides \`create(vendorCode)\` returning IVendorService.
- Allows injection of mocks in tests.

## Retry & backoff strategy
- Use exponential backoff with jitter for vendor calls.
- After N retries, mark for manual review and alert ops.

## Tests
- Unit tests for logic
- Integration tests for DB + mocked vendor endpoints
`);

// -----------------------------
// rules/backend/error-handling.md
// -----------------------------
write(path.join(rulesRoot, "backend", "error-handling.md"), `# Backend — Error Handling & Domain Errors

## Error taxonomy
- ValidationError (400)
- NotFoundError (404)
- ConflictError (409)
- PaymentError (402 or 400)
- VendorError (503 for vendor down)
- InternalServerError (500)

## Domain Error pattern
\`\`\ts
class DomainError extends Error {
  constructor(public code: string, public details?: any) {
    super(code);
  }
}
\`\`\

## Controller mapping
- Map DomainError to structured JSON payload:
\`\`\json
{
  "ok": false,
  "error": {
    "message": "Vendor timed out",
    "code": "VENDOR_TIMEOUT",
    "meta": { "vendor": "interflora" }
  }
}
\`\`\

## Idempotency & duplicates
- Use DB idempotency table storing { key, event_id, created_at }.
- On receiving webhook: if id exists -> return 200 without side effects.

## Logging & Alerting
- Log errors with metadata (request id, user id, order id).
- Send alerts for repeated vendor failures and queue stalling.
`);

// -----------------------------
// rules/agents/README.md
// -----------------------------
write(path.join(rulesRoot, "agents", "README.md"), `---
description: How AI agents must operate in the GiftBridge repository.
globs:
  alwaysApply: true
---

# AI Agent Operating Guide

## Overview
AI agents are allowed to propose and implement code changes subject to rules. They must operate conservatively and follow these rules strictly.

## Before any action agents MUST:
1. Load and parse:
   - rules/global/coding-standards.md
   - rules/backend/rules.md (or frontend/rules.md depending on task)
   - rules/agents/* relevant task JSON
2. Create an action plan (1-3 bullets) and include it in the commit message.
3. Add or update tests for all new code.
4. Never add new dependencies without human approval.

## Commit message format (required)
- Title: \<scope\>: short summary (e.g., orders: add price calc)
- Body: 1-paragraph "why" + rules referenced:
  - Rules: rules/global/coding-standards.md, rules/backend/services.md

## Safety & constraints
- Do not access external networks in agent runs unless authorized (to avoid data leakage).
- Do not persist secrets or seeds used for testing.
- For migrations: produce SQL migrations and test them on a clone DB.

## Agent accountability
- Each agent run must produce:
  - Files changed (list)
  - One-paragraph rationale
  - Tests added/modified
`);

// -----------------------------
// rules/agents/backend-tasks.json
// -----------------------------
write(path.join(rulesRoot, "agents", "backend-tasks.json"), JSON.stringify({
  version: "1.0",
  tasks: [
    {
      id: "create-endpoint",
      name: "Create API v1 Endpoint",
      description: "Add a new endpoint under /api/v1/ with controller -> service pattern.",
      constraints: [
        "Controllers are thin",
        "Add DTOs to shared-types if needed",
        "Add unit tests"
      ],
      steps: [
        "Add route file in src/api/v1/routes (kebab-case)",
        "Add controller in src/api/v1/controllers",
        "Add validation schema in validators (Zod/Joi)",
        "Add service method in src/services with constructor DI",
        "Add tests for service & controller",
        "Update shared-types if schema changed"
      ],
      checks: [
        "No business logic in controller",
        "Service uses injected dependencies",
        "All new code has tests"
      ]
    },
    {
      id: "add-vendor-adapter",
      name: "Add Vendor Adapter",
      description: "Create vendor adapter implementing IVendorService and register in VendorFactory.",
      steps: [
        "Create src/services/vendor/<vendor>.vendor.ts extending VendorBase",
        "Implement placeOrder/getStatus with typed payloads",
        "Write contract tests mocking vendor behavior",
        "Add env.example entries for vendor config"
      ],
      checks: [
        "No hardcoded secrets",
        "Retries & idempotency present"
      ]
    }
  ]
}, null, 2));

// -----------------------------
// rules/agents/frontend-tasks.json
// -----------------------------
write(path.join(rulesRoot, "agents", "frontend-tasks.json"), JSON.stringify({
  version: "1.0",
  tasks: [
    {
      id: "create-page",
      name: "Scaffold Next.js App Page",
      description: "Create pages under /apps/web/app using App Router with Server Components.",
      steps: [
        "Create folder apps/web/app/<slug>",
        "Create page.tsx (Server Component) for data fetch",
        "Create client component for interactions with 'use client'",
        "Use supabaseClient for auth if needed",
        "Add Playwright e2e test"
      ],
      checks: [
        "No secrets in frontend",
        "Server Component used for data fetching",
        "Accessibility checks included"
      ]
    },
    {
      id: "create-component",
      name: "Create reusable UI component",
      steps: [
        "Create /components/ui/<component>",
        "Add README.md with examples",
        "Add tests & story if complex"
      ],
      checks: ["Props typed", "Accessible", "Unit tests"]
    }
  ]
}, null, 2));

// -----------------------------
// rules/agents/testing-tasks.json
// -----------------------------
write(path.join(rulesRoot, "agents", "testing-tasks.json"), JSON.stringify({
  version: "1.0",
  tasks: [
    {
      id: "write-unit-test",
      description: "Write unit tests using Jest for services and utils.",
      steps: [
        "Focus on edge cases",
        "Use mock implementations for external deps",
        "Ensure deterministic fixtures"
      ]
    },
    {
      id: "write-contract-test",
      description: "Establish a contract test for vendor API request/response shapes.",
      steps: [
        "Use Pact or lightweight mock server",
        "Validate mapping between OrderDto and vendor payload"
      ]
    },
    {
      id: "write-e2e-test",
      description: "Create Playwright e2e test for checkout flow (mock payments).",
      steps: [
        "Spin up test DB",
        "Mock payment provider webhooks",
        "Assert order delivered state changes"
      ]
    }
  ]
}, null, 2));

// -----------------------------
// rules/agents/docs-tasks.json
// -----------------------------
write(path.join(rulesRoot, "agents", "docs-tasks.json"), JSON.stringify({
  version: "1.0",
  tasks: [
    {
      id: "update-readme",
      description: "Write a clear README for a feature: purpose, API, env, run steps, tests."
    },
    {
      id: "changelog-entry",
      description: "Generate a changelog entry summarizing changes and migration notes."
    }
  ]
}, null, 2));

// -----------------------------
// rules/workflows/feature-workflow.md
// -----------------------------
write(path.join(rulesRoot, "workflows", "feature-workflow.md"), `# Feature Workflow (AI + Human)

1. Claim the ticket/branch.
2. Read these rule files:
   - rules/global/coding-standards.md
   - rules/backend/services.md or rules/frontend/rules.md
   - rules/agents/* (relevant)
3. Implement: controllers -> services -> workers pattern.
4. Add unit & integration tests.
5. Run linters & tests locally: pnpm -w lint && pnpm -w test
6. Create PR with:
   - Title: scope: brief
   - Body: why, rules referenced, tests added
7. After review, merge and monitor metrics.
`);

// -----------------------------
// rules/workflows/bugfix-workflow.md
// -----------------------------
write(path.join(rulesRoot, "workflows", "bugfix-workflow.md"), `# Bugfix Workflow

1. Reproduce & write failing test.
2. Fix in services layer; keep controllers thin.
3. Add regression tests.
4. Run full test suite.
5. Submit PR with reproduction steps & root cause.
`);

// -----------------------------
// rules/workflows/release-workflow.md
// -----------------------------
write(path.join(rulesRoot, "workflows", "release-workflow.md"), `# Release Workflow

1. Ensure main branch is green (tests & lint).
2. Tag release vX.Y.Z.
3. Publish changelog & migration notes.
4. Deploy: web -> orchestrator -> workers.
5. Monitor order success rate, vendor errors, and payment reconciliation for 30 minutes post-deploy.
`);

// Done
console.log("✅ Comprehensive rulebook created under ./rules. Commit with:\n  git add rules && git commit -m \"chore: populate comprehensive rulebook\"");

