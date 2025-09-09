---
description: Backend architectural conventions and API design rules for GiftBridge.
globs:
alwaysApply: true
---

## Backend Overview
The backend powers ordering, payments, vendor integration, and delivery. It must be scalable, modular, and maintainable.

## API Design
- Versioning: All endpoints live under `/api/v1`.
- Input validation: Use Zod or Yup for schemas.
- Consistent error responses:
```json
{
  "success": false,
  "error": {
    "code": "ORDER_NOT_FOUND",
    "message": "Gift order could not be located."
  }
}
```

## Architecture
- **Controllers**: Handle request/response.
- **Services**: Contain business logic (order processing, vendor matching).
- **Repositories**: Query Supabase/Postgres.
- **Workers**: For async jobs (emails, notifications, syncing vendors).

## Scalability Rules
- Use queues (`BullMQ` or Supabase Functions) for non-blocking tasks.
- Cache vendor catalog data (daily sync).
- Support DB read replicas if traffic grows.

## Verification Checklist
- [ ] APIs versioned (`/v1`).
- [ ] Controllers/services/repos separation.
- [ ] Error format standardized.
- [ ] Queues for async jobs.
