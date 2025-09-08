# API Versioning & Deprecation Strategy

## Goals
- Make breaking changes explicit.
- Allow smooth migrations for clients.

## Rules
- All public endpoints under `/api/v1/`.
- New major version lives under `/api/v2/` with migration docs.
- Add new fields non-destructively; avoid removing fields in minor releases.
- Responses should include `X-API-Version` header.

## Deprecation practice
- When deprecating endpoints:
  1. Add Deprecation header in responses `Deprecation: true` and `Sunset: <date>`.
  2. Document migration path in release notes and docs.
  3. Maintain v1 for at least 90 days after v2 release.

## Verification checklist
- Does API response include X-API-Version? ✅
- Are deprecation headers used when removing endpoints? ✅
