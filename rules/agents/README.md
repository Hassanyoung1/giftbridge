---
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
- Title: <scope>: short summary (e.g., orders: add price calc)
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
