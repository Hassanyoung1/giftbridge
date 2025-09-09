Perfect ✅. For a project like **GiftBridge**, you’ll need a **Project Specification (`SPEC.md`)** that serves as the **blueprint** for the system — much more detailed than the `README.md`.

Here’s a **scalable, OOP-friendly, and optimizable `SPEC.md`** for your root folder:

---

# 📑 GiftBridge – Project Specification

---

## 1. Project Overview

**GiftBridge** is a cross-border gifting platform enabling users in Nigeria (and later other countries) to **buy and send physical gifts in Naira**, while recipients abroad receive the actual items sourced locally in their country.

The platform simplifies cross-border gifting by:

* Eliminating foreign exchange stress.
* Partnering with **local vendors abroad** for delivery.
* Providing a smooth sender and recipient experience.

---

## 2. Core Objectives

* **For Senders (NGN Users)**:

  * Register, browse catalogs, and pay in Naira.
  * Track the delivery of gifts.

* **For Recipients (Abroad)**:

  * Receive actual gifts delivered locally.
  * Optionally redeem vendor vouchers.

* **For Admins**:

  * Manage vendors, reconcile payments, and track inventory.
  * Resolve disputes and ensure smooth operations.

---

## 3. System Architecture

GiftBridge follows a **modular, service-oriented, monorepo architecture**:

```
giftBridge/
│── apps/
│   ├── web/          # Next.js frontend
│   └── backend/      # Node.js backend API (Supabase-powered)
│
│── packages/
│   ├── ui/           # Shared React UI components
│   ├── utils/        # Common helpers
│   └── config/       # Shared config/env
│
│── infra/            # IaC scripts (Terraform/Pulumi)
│── ops/              # CI/CD, observability, monitoring
│── rules/            # Conventions, coding standards
│── docs/             # Specifications, API docs
│── setup.js          # Bootstrap script
│── SPEC.md           # This file
```

---

## 4. Technology Stack

| Layer        | Tech Stack                                                    |
| ------------ | ------------------------------------------------------------- |
| **Frontend** | Next.js (App Router), TypeScript, TailwindCSS, shadcn/ui      |
| **Backend**  | Node.js (ESM, no Express), Supabase (Postgres, Auth, Storage) |
| **Database** | PostgreSQL via Supabase                                       |
| **Payments** | Paystack / Flutterwave (NGN transactions)                     |
| **Auth**     | Supabase Auth (JWT-based, social logins)                      |
| **Infra**    | Supabase (backend), Vercel (frontend), Fly.io/Railway (API)   |

---

## 5. API Design

* **Base URL**: `/api/v1/`
* **Authentication**: JWT tokens via Supabase Auth.
* **Error Format**:

```json
{
  "status": "error",
  "message": "Invalid payment reference"
}
```

### 5.1 Example Endpoints

#### Gifts

* `GET /api/v1/gifts` → List available gifts.
* `GET /api/v1/gifts/:id` → Get details of a gift.

#### Orders

* `POST /api/v1/orders` → Create an order.
* `GET /api/v1/orders/:id` → Track an order.

#### Payments

* `POST /api/v1/payments/initialize` → Initialize Paystack payment.
* `POST /api/v1/payments/verify` → Verify payment status.

#### Vendors (Admin only)

* `POST /api/v1/vendors` → Add a vendor.
* `GET /api/v1/vendors` → List vendors.

---

## 6. Database Schema (Initial Draft)

### Users

| Field       | Type      | Notes                       |
| ----------- | --------- | --------------------------- |
| id          | UUID (PK) | Supabase-generated          |
| name        | Text      |                             |
| email       | Text      | Unique                      |
| role        | Enum      | \[sender, recipient, admin] |
| created\_at | Timestamp |                             |

### Gifts

| Field       | Type      | Notes             |
| ----------- | --------- | ----------------- |
| id          | UUID (PK) |                   |
| name        | Text      |                   |
| description | Text      |                   |
| price\_ngn  | Decimal   | Price in Naira    |
| country     | Text      | Delivery country  |
| vendor\_id  | UUID (FK) | Linked to Vendors |
| stock       | Integer   |                   |

### Orders

| Field       | Type      | Notes                               |
| ----------- | --------- | ----------------------------------- |
| id          | UUID (PK) |                                     |
| user\_id    | UUID (FK) | Buyer                               |
| gift\_id    | UUID (FK) | Gift being purchased                |
| status      | Enum      | \[pending, paid, delivered, failed] |
| created\_at | Timestamp |                                     |

### Payments

| Field     | Type      | Notes                           |
| --------- | --------- | ------------------------------- |
| id        | UUID (PK) |                                 |
| order\_id | UUID (FK) | Linked to Order                 |
| provider  | Text      | \[paystack, flutterwave]        |
| reference | Text      | Payment reference               |
| status    | Enum      | \[initialized, success, failed] |

### Vendors

| Field         | Type      | Notes                |
| ------------- | --------- | -------------------- |
| id            | UUID (PK) |                      |
| name          | Text      | Vendor name          |
| country       | Text      | Country of operation |
| contact\_info | JSONB     | Phone/email          |

---

## 7. OOP Backend Design

* **GiftService** → Handles gift catalog queries.
* **OrderService** → Business logic for order lifecycle.
* **PaymentService** → Manages payment initiation & verification.
* **VendorService** → Manages vendor relationships.
* **AuthService** → Handles login, registration, roles.

---

## 8. Workflows

### Example: Gift Purchase Workflow

1. User selects gift → `GiftService.getGift(id)`.
2. Creates order → `OrderService.createOrder()`.
3. Initiates payment → `PaymentService.initialize()`.
4. On success → `OrderService.updateStatus('paid')`.
5. Vendor notified → `VendorService.dispatchGift()`.
6. Recipient receives gift → Status updates to `delivered`.

---

## 9. Security Considerations

* HTTPS enforced on all endpoints.
* JWT token validation for protected routes.
* Supabase Row Level Security (RLS) for user-specific data.
* Input validation using **Zod** schemas.

---

## 10. Roadmap

**Phase 1 – MVP (3 months)**

* User registration/login.
* Gift catalog browsing.
* Payment in NGN (Paystack).
* Order lifecycle tracking.

**Phase 2 – Scaling (6 months)**

* Vendor dashboard.
* Multi-currency support.
* Delivery notifications (SMS, email).

**Phase 3 – Expansion (12 months)**

* Additional markets beyond Nigeria.
* Gifting subscriptions.
* Loyalty rewards.

---

## 11. Success Metrics

* **MVP Success**: 1,000+ successful gift transactions within 6 months.
* **Operational Metric**: <5% failed/rejected payments.
* **UX Metric**: >85% recipient satisfaction (post-delivery feedback).

---

## 12. Glossary

* **Sender**: User in Nigeria paying in Naira.
* **Recipient**: User abroad receiving physical gift.
* **Vendor**: Local partner in recipient’s country who fulfills the order.

---

👉 With this `SPEC.md`, your dev team (or AI agents) can now **implement backend services, frontend workflows, and infra automation with clear alignment**.

Do you want me to **expand this spec with user flows in diagrams (mermaid.js style)**, so it’s visual and easier for developers to follow?

