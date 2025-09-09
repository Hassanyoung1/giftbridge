# 🤝 Contributing to GiftBridge

Thank you for contributing! This document sets the rules for **developers and AI agents** to keep the codebase consistent, scalable, and professional.  

---

## 📌 Branching Strategy
- `main` → Stable, production-ready branch.
- `develop` → Active development branch.
- `feature/*` → New features (e.g., `feature/payment-integration`).
- `bugfix/*` → Bug fixes.
- `release/*` → Pre-release prep.
- `hotfix/*` → Emergency production fixes.

---

## 📌 Commit Message Convention
Follow **Conventional Commits**:
```
<type>(scope): description
```

Types:
- feat
- fix
- docs
- style
- refactor
- test
- chore

Example:
```
feat(api): add order tracking endpoint
```

---

## 📌 Pull Request Process
1. Create a branch from `develop`.
2. Ensure all tests pass (`pnpm test`).
3. Run linter and formatter (`pnpm lint`).
4. Update documentation if needed.
5. Submit PR → Request at least 1 review.

---

## 📌 Code Style Rules
- TypeScript everywhere
- OOP structure for backend
- Use Supabase client for DB/Auth
- Next.js + Tailwind + shadcn/ui for frontend
- All API endpoints → `/api/v1/...`

---

## 📌 Testing
- Backend → Jest
- Frontend → Playwright + React Testing Library
- Minimum 80% coverage on PRs

---

## 📌 AI Agent Rules
- Respect all rules in `/rules/`
- Validate output against `CHECKLIST.md` before PR
- No external libs without approval
