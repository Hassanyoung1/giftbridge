---
description: Frontend rules for GiftBridge web application built with Next.js, Supabase, and Tailwind.
globs:
alwaysApply: true
---

## Frontend Overview
The web app is the main interface for customers to browse, pay, and track gifts.

## Tech Stack
- Next.js App Router
- Supabase client
- Tailwind CSS + shadcn/ui
- Server Components (preferred)

## Structure
- `/app`: routes
- `/components/ui`: shadcn/ui
- `/components`: reusable custom components
- `/lib`: Supabase client, utilities

## Conventions
- File naming: PascalCase for components, camelCase for utilities.
- Forms: Always use Server Actions for mutations.
- Fetching: Done in Server Components, not useEffect unless absolutely required.

## Verification Checklist
- [ ] Server Components used for data fetching.
- [ ] Supabase client in `/lib`.
- [ ] Server Actions handle forms.
- [ ] Tailwind + shadcn/ui only.
