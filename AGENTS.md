# AGENTS.md — Humenex (Unified Workforce OS)

Instructions for AI coding agents working in this repository. Read this before making changes.

## Project context

- **Product:** Humenex (*Human + Nexus*) — a multi-tenant SaaS Unified Workforce OS (HRMS + ATS + LMS + Payroll) on one shared `Person` identity.
- **Stack:** NestJS + TypeScript, PostgreSQL, TypeORM, JWT auth (passport-jwt), class-validator.
- **API base:** `/api` (health: `GET /api/health`).
- **Source of truth plan:** `docs/END_TO_END_PLAN.md`. Align work to it.

## Non-negotiables

- **Tenant isolation:** every business row is scoped by `tenantId`; every query filters by `tenantId` from the authenticated user. Never return cross-tenant data.
- **Monetization-aware:** module/feature access is gated by plan (`BillingService.assertModuleEnabled`). New premium features must respect plan entitlements.
- **Shared identity:** use `Person` (`personId`) as the stable cross-module identity. Do not join modules by email.
- **Security:** validate DTOs (`class-validator`), enforce RBAC (`JwtAuthGuard` + roles), never trust client-provided `tenantId`.
- **No secrets in git:** never commit `.env` or credentials. Use `.env.example`.

## Naming & structure

- Follow `NAMING.md`. Domain module names stay stable (`auth`, `tenants`, `billing`, `people`, `hrms`, `ats`, `lms`, `payroll`).
- Module layout: `module.ts`, `controller.ts`, `service.ts`, `dto/`, `entities/`.
- Files kebab-case; classes PascalCase; tables snake_case plural; routes kebab-case plural.

## How to work

1. Read relevant code before editing; keep changes consistent with existing patterns.
2. For new endpoints: add DTO validation, guard with `JwtAuthGuard`, scope by `tenantId`, and gate by plan when the feature is module-specific.
3. For schema/entity changes: keep TypeORM entities in sync; prefer migrations over `synchronize` outside dev.
4. Build check: `npm run build` must pass.
5. **Delivery rule (required):** never push directly to `main`. Create a branch, open a PR, pass CI, then merge via PR.

## Commands

```bash
docker compose up -d        # Postgres
npm install                 # deps
npm run start:dev           # dev server (http://localhost:3000/api)
npm run build               # compile check
```

## Key flows (north star)

- Hire-to-Onboard: ATS offer accepted → create/link Person + Employee → onboarding checklist.
- Time/Leave-to-Pay: approved leave/attendance feeds payroll.
- Role-to-Learning: role/skill gaps drive assignments.
- Registration = monetization entry: creates tenant + owner + subscription.

## When adding a feature

- Confirm which plan/module it belongs to and gate it.
- Add/extend entity + DTO + service + controller + module wiring.
- Update `docs/END_TO_END_PLAN.md` status if you complete a roadmap item.
- Keep PRs small and focused. See `CONTRIBUTING.md`.
