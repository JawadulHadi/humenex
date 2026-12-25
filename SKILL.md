---
name: humenex-dev
description: Build and maintain the Humenex Unified Workforce OS (NestJS + Next.js BFF + PostgreSQL) with tenant-safe, plan-gated, PR-based delivery.
---

# Humenex Dev Skill

Use this skill when working on the Humenex codebase.

## What Humenex Is
- Multi-tenant Unified Workforce OS (HRMS, ATS, LMS, Payroll)
- Modular monolith: NestJS API + Next.js web/BFF + PostgreSQL
- Shared identity model: `Person` is the cross-module nexus

## Golden Rules
1. **Tenant isolation first**: scope every business read/write by `tenantId` from auth context.
2. **Never trust client tenantId**.
3. **Gate modules by plan** using `BillingService.assertModuleEnabled`.
4. **Use DTO validation** and guards (`JwtAuthGuard`, roles where required).
5. **Prefer atomic PATCH updates** (field-only) to avoid stale overwrites.
6. **No secrets in git**.

## Architecture Map
- API modules: `src/modules/{auth,tenants,billing,people,hrms,ats,lms,payroll}`
- Common: `src/common` (guards, decorators, filters, enums)
- DB: `src/database`, `src/migrations`
- Web: `web/src/app` (App Router + BFF routes under `web/src/app/api`)
- Docs: `docs/` (architecture, plan, wiki, release notes)

## Implementation Checklist (Per Feature)
- [ ] Confirm module + plan entitlement
- [ ] Add/adjust DTOs with validation (and Swagger metadata when useful)
- [ ] Implement tenant-scoped service logic
- [ ] Expose controller endpoint with guards/roles
- [ ] Wire module/provider/entity as needed
- [ ] Update web UI/BFF usage if user-facing
- [ ] Add/update tests (unit/integration)
- [ ] Run checks

## Commands
```bash
# API
npm run build
npm test -- --runInBand
npm run test:integration

# Web
npm run build --prefix web
```

## PR Workflow (Required)
- Branch from `dev` (`feat/*` or `fix/*` or `chore/*`)
- PR to `dev` first
- Then PR `dev -> main` to sync environments
- Merge when urgent/blocking, but keep PR trail

## Docs to Update When Relevant
- `README.md` (product overview)
- `docs/WIKI.md` (product/ops reference)
- `CHANGELOG.md`
- `docs/RELEASE_NOTES.md`
- `docs/ARCHITECTURE.md` / plans when architecture changes
