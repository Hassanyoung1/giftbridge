// scripts/scaffold-docs.js
// 📌 Script to scaffold GiftBridge documentation files

import fs from "fs";
import path from "path";

// Utility function to create files
function createFile(filePath, content) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, content.trim() + "\n", "utf8");
  console.log(`✅ Created: ${filePath}`);
}

// CONTRIBUTING.md
const contributing = `
# 🤝 Contributing to GiftBridge

Thank you for contributing! This document sets the rules for **developers and AI agents** to keep the codebase consistent, scalable, and professional.  

---

## 📌 Branching Strategy
- \`main\` → Stable, production-ready branch.
- \`develop\` → Active development branch.
- \`feature/*\` → New features (e.g., \`feature/payment-integration\`).
- \`bugfix/*\` → Bug fixes.
- \`release/*\` → Pre-release prep.
- \`hotfix/*\` → Emergency production fixes.

---

## 📌 Commit Message Convention
Follow **Conventional Commits**:
\`\`\`
<type>(scope): description
\`\`\`

Types:
- feat
- fix
- docs
- style
- refactor
- test
- chore

Example:
\`\`\`
feat(api): add order tracking endpoint
\`\`\`

---

## 📌 Pull Request Process
1. Create a branch from \`develop\`.
2. Ensure all tests pass (\`pnpm test\`).
3. Run linter and formatter (\`pnpm lint\`).
4. Update documentation if needed.
5. Submit PR → Request at least 1 review.

---

## 📌 Code Style Rules
- TypeScript everywhere
- OOP structure for backend
- Use Supabase client for DB/Auth
- Next.js + Tailwind + shadcn/ui for frontend
- All API endpoints → \`/api/v1/...\`

---

## 📌 Testing
- Backend → Jest
- Frontend → Playwright + React Testing Library
- Minimum 80% coverage on PRs

---

## 📌 AI Agent Rules
- Respect all rules in \`/rules/\`
- Validate output against \`CHECKLIST.md\` before PR
- No external libs without approval
`;

// ARCHITECTURE.md
const architecture = `
# 🏗️ GiftBridge Architecture

## 📌 High-Level Overview
GiftBridge is a cross-border gifting platform allowing Nigerian users to purchase gifts in NGN for delivery in US/UK via local vendors.

---

## 📌 System Components
- **Frontend** → Next.js (Vercel)
- **Backend** → Node.js + Supabase
- **Payments** → Paystack, Stripe
- **Vendors** → API integrations
- **Notifications** → Email (Resend), SMS (Twilio)

---

## 📌 Diagram
\`\`\`mermaid
flowchart TD
  A[Sender (NGN User)] -->|Order| B[Frontend - Next.js]
  B -->|API Call| C[Backend API v1]
  C -->|Auth & Data| D[Supabase]
  C -->|Payment| E[Paystack/Stripe]
  C -->|Notify| F[Vendor API]
  F -->|Delivery Update| C
  C -->|Status Update| B
  B -->|Notifies| G[Recipient (US/UK)]
\`\`\`

---

## 📌 Backend Layering
- **Controllers** → HTTP requests
- **Services** → Business logic
- **Repositories** → DB access

---

## 📌 Scalability
- Supabase RLS
- Async jobs (queues)
- CDN edge caching
- Vendor retries with backoff
`;

// CHANGELOG.md
const changelog = `
# 📜 Changelog

All notable changes to GiftBridge will be documented here.  
Format: [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).  
Semantic Versioning: \`MAJOR.MINOR.PATCH\`.

---

## [Unreleased]
### Added
- Initial repo structure
- AI rules
- SPEC.md, README.md
### Changed
- None yet
### Fixed
- None yet

---

## [v1.0.0] – 2025-09-08
### Added
- Project scaffolding
- Rules and docs
- CONTRIBUTING, ARCHITECTURE, CHANGELOG, CHECKLIST
`;

// CHECKLIST.md
const checklist = `
# ✅ GiftBridge Developer & AI Checklist

---

## 📌 General
- [ ] Code is TypeScript
- [ ] Secrets in .env
- [ ] Lint + tests pass

---

## 📌 Backend
- [ ] Endpoints follow /api/v1/...
- [ ] Input validation via Zod
- [ ] Business logic in Service
- [ ] DB queries in Repository
- [ ] Errors follow JSON standard

---

## 📌 Frontend
- [ ] Next.js App Router
- [ ] Server Components for data fetching
- [ ] shadcn/ui + Tailwind for UI
- [ ] Forms use Server Actions

---

## 📌 Payments
- [ ] Only Paystack/Stripe
- [ ] No card data stored
- [ ] Payment verification implemented

---

## 📌 Security
- [ ] JWT validation on protected routes
- [ ] Supabase RLS active
- [ ] HTTPS enforced

---

## 📌 Testing
- [ ] Unit tests for services
- [ ] E2E tests for critical flows
- [ ] ≥ 80% coverage
`;

// Run scaffolding
createFile("CONTRIBUTING.md", contributing);
createFile("ARCHITECTURE.md", architecture);
createFile("CHANGELOG.md", changelog);
createFile("CHECKLIST.md", checklist);

console.log("🎉 Docs scaffolding complete!");
