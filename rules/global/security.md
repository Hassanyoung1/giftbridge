# GiftBridge — Security & Privacy Guide

## Principles
- Principle of least privilege for service accounts & DB roles.
- Defense in depth: input validation at boundaries, RBAC, secure logs.

## Secrets & Keys
- Never commit API keys or secrets. Use environment variables.
- CI: GitHub Secrets; Production: Cloud KMS or Vault.
- Rotate keys regularly (monthly) and when changes occur.

## Webhooks & Payments
- Verify Paystack / Flutterwave webhook signatures.
- Use idempotency tokens for webhook handling to avoid double-processing.
- Store webhook event IDs in the DB and ignore duplicates.

## PII Handling
- Recipient names, addresses, and phone numbers are PII.
- At rest: encrypt sensitive columns or tokenise addresses when possible.
- Provide data export & delete flows for user requests (compliance).
- Retain PII only as long as necessary (e.g., 2 years default) unless user opts in.

## Network Security
- Enforce HTTPS; HSTS in production.
- Set CORS restrictively — only trusted origins for admin UI.
- Rate-limit critical endpoints (checkout, webhook).

## Logging
- Log structured JSON with `request_id` to trace events.
- Do not log card numbers, tokens, or full API keys.

## Incident Response
- On suspicious spikes (failed payments, vendor 5xx): alert on-call, disable new orders if extreme, start triage.

## Verification checklist (security)
- Webhooks have signature verification? ✅
- Secrets are in secret manager? ✅
- PII retention & erase flow documented? ✅
