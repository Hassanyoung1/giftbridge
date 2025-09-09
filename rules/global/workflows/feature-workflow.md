# Feature Workflow (AI + Human)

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
