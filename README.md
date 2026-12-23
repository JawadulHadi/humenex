# Humenex — Unified Workforce OS

Multi-tenant SaaS platform that unifies **HRMS + ATS + LMS + Payroll** on one shared person identity model.

> **Name:** Humenex (*Human + Nexus*) — see [NAMING.md](./NAMING.md) for the naming convention.

## What’s included (current MVP foundation)

- **Multi-tenant SaaS core**: tenant (organization) signup, users, JWT auth, RBAC roles
- **Monetization-ready billing**: plan catalog (Free / Starter / Pro / Enterprise), subscription per tenant, plan gating per module
- **Shared identity**: `Person` as the stable cross-module identity (candidate/employee/alumni/contractor)
- **HRMS**: departments, employees, leave requests
- **ATS**: jobs, applications
- **LMS**: courses, enrollments
- **Payroll**: salary structures, payroll runs, payslip generation

## Tech stack

- NestJS + TypeScript
- PostgreSQL + TypeORM
- JWT auth (`passport-jwt`)
- Validation via `class-validator`

## Quick start

1. Start PostgreSQL (Docker):

```bash
docker compose up -d
```

2. Configure env:

```bash
cp .env.example .env
```

3. Install and run:

```bash
npm install
npm run start:dev
```

API base: `http://localhost:3000/api`  
Health check: `GET /api/health`

## Environment variables

- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `DB_SYNCHRONIZE` (`true` for local dev only; use migrations in real environments)
- `DB_SSL` (`true` for managed Postgres)
- `JWT_SECRET`, `JWT_EXPIRES_IN`
- `DEFAULT_PLAN` (default: `free`)

## Monetization model (built-in)

Plans are defined in `src/modules/billing/plans.catalog.ts`:

| Plan | Price (USD/mo) | Seat limit | Modules |
|---|---:|---:|---|
| Free | 0 | 5 | HRMS |
| Starter | 49 | 25 | HRMS, ATS |
| Pro | 199 | 100 | HRMS, ATS, LMS, Payroll |
| Enterprise | Custom | Unlimited | All modules + enterprise features |

### Key endpoints

- `POST /api/auth/register` — creates tenant + owner user + subscription (onboarding / monetization entry)
- `POST /api/auth/login`
- `GET /api/auth/me` (Bearer token)
- `GET /api/billing/plans` (public)
- `GET /api/billing/subscription` (auth)
- `POST /api/billing/change-plan` (owner/admin) — upgrade/downgrade (Stripe hook point)

### Module endpoints (auth required, tenant-scoped)

- HRMS: `/api/hrms/departments`, `/api/hrms/employees`, `/api/hrms/leave-requests`
- ATS: `/api/ats/jobs`, `/api/ats/applications`
- LMS: `/api/lms/courses`, `/api/lms/enrollments`
- Payroll: `/api/payroll/salary-structures`, `/api/payroll/runs`, `/api/payroll/payslips`
- People: `/api/people`

## Next build steps (recommended)

- Stripe billing integration (checkout, webhooks, proration) on top of `BillingService.changePlan`
- Role-based guards per endpoint (owner/admin/hr/recruiter/payroll/lnd/employee)
- Tenant-aware middleware + row-level tenancy hardening
- DB migrations (replace `synchronize` in non-dev)
- ATS → HRMS hiring handoff (offer accepted -> create employee/person link)
- Payroll tax/compliance rules engine and payslip PDF export
- LMS skill matrix + role-based learning paths
- Audit log, notifications, file/document storage
- Frontend (admin + employee self-service portal)

## Repo docs

- [END_TO_END_PLAN.md](./docs/END_TO_END_PLAN.md) - product vision, monetization, and roadmap
- [AGENT_SKILLS.md](./docs/AGENT_SKILLS.md) - agent instructions/skills for this repo
- [NAMING.md](./NAMING.md) - naming convention
- [CONTRIBUTING.md](./CONTRIBUTING.md) - contribution guide
- [SECURITY.md](./SECURITY.md) - security policy
- [CHANGELOG.md](./CHANGELOG.md) - release notes

## Notes

- This repo was migrated from an Oracle DB scaffold to **PostgreSQL**.
- For production, disable `DB_SYNCHRONIZE` and use migrations.



