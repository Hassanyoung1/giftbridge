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
