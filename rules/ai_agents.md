---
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
