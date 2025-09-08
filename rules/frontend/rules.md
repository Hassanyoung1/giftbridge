---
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
