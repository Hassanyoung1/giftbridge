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
```mermaid
flowchart TD
  A[Sender (NGN User)] -->|Order| B[Frontend - Next.js]
  B -->|API Call| C[Backend API v1]
  C -->|Auth & Data| D[Supabase]
  C -->|Payment| E[Paystack/Stripe]
  C -->|Notify| F[Vendor API]
  F -->|Delivery Update| C
  C -->|Status Update| B
  B -->|Notifies| G[Recipient (US/UK)]
```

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
