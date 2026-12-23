## Review (what was in the workspace)

- NestJS scaffold (`humenex`, v0.1.0) with 4 modules: `ats`, `hrms`, `lms`, `payroll` â€” **status endpoints only**, no real domain logic.
- DB layer was wired to **Oracle** (`oracledb` + Oracle-specific TypeORM config) and there was an Oracle user-creation script (`scripts/create-oracle-user.js`) with hardcoded admin credentials. (If those were real, rotate them.)
- No auth, no tenancy, no shared identity model beyond a `domain.ts` type, no monetization/billing primitives.
- `npm run build` was the only verifiable baseline; no tests.

## What I built (PostgreSQL + monetization-first MVP foundation)

**1) Migrated Oracle â†’ PostgreSQL**
- Replaced `oracledb` with `pg`; rewrote DB config/module to Postgres (`src/config/database.config.ts`, `src/database/database.module.ts`).
- Updated envs (`.env`, `.env.example`) to `DB_*` / `JWT_*` vars.
- Added `docker-compose.yml` for local Postgres 16.
- Removed the Oracle script; cleaned source of Oracle references.
- Verified: `npm install` + `npm run build` pass.

**2) Monetization / SaaS core (built in from day one)**
- **Multi-tenant model**: `Tenant` (org) is the billing unit (`src/modules/tenants/*`).
- **Plans catalog** (Free / Starter / Pro / Enterprise) with seat limits + module entitlements (`src/modules/billing/plans.catalog.ts`).
- **Subscriptions** per tenant + plan gating (`BillingService.assertModuleEnabled`) so premium modules (ATS/LMS/Payroll) are enforced by plan.
- **Upgrade path**: `POST /api/billing/change-plan` (owner/admin) â€” Stripe-ready hook point (record/confirm payment before activation in prod).

**3) Auth & identity**
- JWT auth (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`) with Passport/JWT.
- Registration = monetization on-ramp: creates **tenant + owner user + default subscription** in one flow.
- RBAC primitives (`roles` decorator/guard) + tenant-scoped requests (`CurrentUser`).
- Shared `Person` entity/module (stable cross-module identity: candidate/employee/alumni/contractor) instead of email-joins.

**4) Real module vertical slices (tenant-scoped, Postgres-backed entities)**
- **HRMS**: departments, employees (linked to Person), leave requests (`/api/hrms/*`).
- **ATS**: jobs, applications (job + person) (`/api/ats/*`).
- **LMS**: courses, enrollments (`/api/lms/*`).
- **Payroll**: salary structures, payroll runs (auto-generates payslips from structures), payslips (`/api/payroll/*`).
- Health/status: `GET /api/health` reports modules + monetization model.

## How to run

```bash
docker compose up -d          # Postgres
cp .env.example .env          # set DB_*/JWT_SECRET (DB_SYNCHRONIZE=true for local dev only)
npm install
npm run start:dev             # http://localhost:3000/api
```

## Quick API flow (monetization + product)

1. `GET /api/billing/plans` â€” view plans (public)
2. `POST /api/auth/register` â€” `{ companyName, slug, firstName, lastName, email, password, planCode? }` â†’ returns JWT + tenant + subscription context
3. Use `Authorization: Bearer <token>` for tenant-scoped CRUD:
   - `POST/GET /api/people`
   - `POST/GET /api/hrms/departments|employees|leave-requests`
   - `POST/GET /api/ats/jobs|applications` (plan-gated)
   - `POST/GET /api/lms/courses|enrollments` (plan-gated)
   - `POST/GET /api/payroll/salary-structures|runs|payslips` (plan-gated)
4. `POST /api/billing/change-plan` (owner/admin) to upgrade.

## Notes / next steps (to make it production-monetizable)

- Integrate Stripe (checkout + webhooks + proration) behind `BillingService.changePlan`; add invoicing/payment-failure handling.
- Enforce seat/usage limits (employees/seats per plan) and per-endpoint role guards.
- Move from `DB_SYNCHRONIZE` to migrations; add tenant-row hardening/audit logs.
- ATSâ†’HRMS hire handoff, payroll tax/compliance rules + payslip PDF, LMS skill matrix, notifications/files.
- Add a frontend (admin + employee self-service) on top of these APIs.

**Build status:** passing (`npm run build`). The codebase is now on PostgreSQL and has a working, monetization-ready SaaS foundation to build the full Humenex platform on.
