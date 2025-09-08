---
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
