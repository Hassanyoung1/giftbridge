---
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
