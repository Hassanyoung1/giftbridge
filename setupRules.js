import fs from "fs";
import path from "path";

const rulesDir = path.join(process.cwd(), "rules");

const rulesFiles = {
  "security.md": `---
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
  - Store keys (Stripe, Paystack, APIs) in \`.env\` or a secrets manager.

## Authentication & Authorization
- Supabase Auth with JWT tokens.
- Roles: \`customer\`, \`vendor\`, \`admin\`, \`delivery-partner\`.
- Use RBAC for fine-grained access control.

## Compliance
- **PCI-DSS**: Payments handled by Paystack/Stripe. Do not store card data.
- **GDPR/UK Data Law**: Provide data deletion/export endpoints.
- **Audit Logs**: Record all sensitive operations (order changes, refunds).

## Verification Checklist
- [ ] HTTPS enforced everywhere.
- [ ] Secrets stored in \`.env\`.
- [ ] RLS enabled in Supabase.
- [ ] Audit logs implemented.
`,

  "backend.md": `---
description: Backend architectural conventions and API design rules for GiftBridge.
globs:
alwaysApply: true
---

## Backend Overview
The backend powers ordering, payments, vendor integration, and delivery. It must be scalable, modular, and maintainable.

## API Design
- Versioning: All endpoints live under \`/api/v1\`.
- Input validation: Use Zod or Yup for schemas.
- Consistent error responses:
\`\`\`json
{
  "success": false,
  "error": {
    "code": "ORDER_NOT_FOUND",
    "message": "Gift order could not be located."
  }
}
\`\`\`

## Architecture
- **Controllers**: Handle request/response.
- **Services**: Contain business logic (order processing, vendor matching).
- **Repositories**: Query Supabase/Postgres.
- **Workers**: For async jobs (emails, notifications, syncing vendors).

## Scalability Rules
- Use queues (\`BullMQ\` or Supabase Functions) for non-blocking tasks.
- Cache vendor catalog data (daily sync).
- Support DB read replicas if traffic grows.

## Verification Checklist
- [ ] APIs versioned (\`/v1\`).
- [ ] Controllers/services/repos separation.
- [ ] Error format standardized.
- [ ] Queues for async jobs.
`,

  "frontend.md": `---
description: Frontend rules for GiftBridge web application built with Next.js, Supabase, and Tailwind.
globs:
alwaysApply: true
---

## Frontend Overview
The web app is the main interface for customers to browse, pay, and track gifts.

## Tech Stack
- Next.js App Router
- Supabase client
- Tailwind CSS + shadcn/ui
- Server Components (preferred)

## Structure
- \`/app\`: routes
- \`/components/ui\`: shadcn/ui
- \`/components\`: reusable custom components
- \`/lib\`: Supabase client, utilities

## Conventions
- File naming: PascalCase for components, camelCase for utilities.
- Forms: Always use Server Actions for mutations.
- Fetching: Done in Server Components, not useEffect unless absolutely required.

## Verification Checklist
- [ ] Server Components used for data fetching.
- [ ] Supabase client in \`/lib\`.
- [ ] Server Actions handle forms.
- [ ] Tailwind + shadcn/ui only.
`,

  "payments.md": `---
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
`,

  "orders.md": `---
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
`,

  "observability.md": `---
description: Logging, monitoring, and analytics rules for GiftBridge.
globs:
alwaysApply: true
---

## Observability Goals
Ensure visibility into system health, errors, and customer behavior.

## Logging
- Use structured JSON logs (\`pino\` or \`winston\`).
- Capture request/response metadata (not sensitive data).

## Monitoring
- Connect Supabase logs to Datadog/Logtail.
- Track DB performance.

## Error Tracking
- Use Sentry on frontend + backend.

## Analytics
- Funnel tracking:
  - \`products_viewed\`
  - \`cart_abandoned\`
  - \`order_completed\`

## Verification Checklist
- [ ] Structured logging enabled.
- [ ] Error tracking (Sentry).
- [ ] Funnel analytics set up.
`,

  "testing.md": `---
description: Testing, linting, and CI/CD rules for GiftBridge.
globs:
alwaysApply: true
---

## Testing Frameworks
- Backend: Jest
- Frontend: Playwright (E2E)

## Rules
- Unit tests required for services and repositories.
- Integration tests for payment and order flows.
- E2E tests for checkout process.

## CI/CD
- GitHub Actions pipeline:
  - Lint (ESLint + Prettier)
  - Unit tests
  - E2E tests
  - Deploy (Vercel + Supabase)

## Verification Checklist
- [ ] Unit tests written for core logic.
- [ ] E2E checkout flow covered.
- [ ] Linting enforced in CI.
- [ ] Deploy pipeline active.
`,

  "ai_agents.md": `---
description: Rules for AI agents contributing to GiftBridge codebase.
globs:
alwaysApply: true
---

## Scope
AI agents may generate code, but must strictly follow project rules.

## Rules
- All AI-generated code:
  - Must compile (TypeScript strict).
  - Must follow folder structure.
  - Must respect naming conventions.
- AI must never introduce new libraries without approval.
- AI must always prefer OOP style for backend services.

## Verification Checklist
- [ ] TypeScript checks passed.
- [ ] Naming conventions followed.
- [ ] No unauthorized dependencies.
`
};

// Ensure /rules exists
if (!fs.existsSync(rulesDir)) {
  fs.mkdirSync(rulesDir);
  console.log("📂 Created /rules directory");
}

// Write each rules file
for (const [filename, content] of Object.entries(rulesFiles)) {
  const filePath = path.join(rulesDir, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, content, "utf8");
    console.log(`📄 Created: rules/${filename}`);
  } else {
    console.log(`⚡ Skipped (already exists): rules/${filename}`);
  }
}

