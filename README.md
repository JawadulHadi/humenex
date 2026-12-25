<div align="center">
  <img src="docs/assets/humenex-banner.svg" alt="Humenex - Unified Workforce OS" width="100%" />
  <p><strong>Humenex</strong> (<em>Human + Nexus</em>) is a multi-tenant Unified Workforce OS that connects HRMS, ATS, LMS, and Payroll on one shared Person identity.</p>
</div>

<p align="center">
  <img alt="NestJS" src="https://img.shields.io/badge/NestJS-API-e0234e?logo=nestjs&logoColor=white" />
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-Web-111111?logo=next.js&logoColor=white" />
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-Database-336791?logo=postgresql&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-Strict-3178c6?logo=typescript&logoColor=white" />
</p>

## What is Humenex?

Humenex is a modular-monolith SaaS platform for the full employee lifecycle:

- **People / Shared Identity**: one `Person` record across candidate, employee, and learner flows.
- **HRMS**: departments, employees, leave requests and approvals.
- **ATS**: jobs, applications, status pipeline, hire-to-employee flow.
- **LMS**: courses, enrollments, progress tracking.
- **Payroll**: salary structures, payroll runs, payslips, run status transitions.
- **Billing / Tenancy**: tenant workspace, plan entitlements, module gating.

## Architecture (Current Direction)

- **Monolith by design** (modular NestJS backend + Next.js frontend + PostgreSQL).
- **API**: NestJS + TypeORM + PostgreSQL (`/api`, Swagger at `/api/docs`).
- **Web**: Next.js App Router BFF (`web/`) with same-origin `/api/*` routes.
- **Auth (BFF)**: browser uses HttpOnly cookies via Next.js BFF routes; backend remains JWT-protected and tenant-scoped.
- **Tenancy**: every business query is scoped by `tenantId` from authenticated context.

See: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and [`docs/ARCHITECTURE_REBUILD_PLAN.md`](docs/ARCHITECTURE_REBUILD_PLAN.md).

## Repo Structure

```text
src/                  NestJS modular monolith (auth, tenants, billing, people, hrms, ats, lms, payroll)
web/                  Next.js frontend (BFF routes + workspace UI)
docs/                 Architecture, plans, reviews
test/integration/     PostgreSQL integration tests
```

## Quick Start (Local)

### Prerequisites
- Node.js 20+
- Docker (for PostgreSQL)

### 1) Start PostgreSQL
```bash
docker compose up -d
```

### 2) Configure environment
```bash
cp .env.example .env
```

### 3) Run API (NestJS)
```bash
npm ci --legacy-peer-deps
npm run migration:run
npm run start:dev
```
API: `http://localhost:3000/api`  
Swagger: `http://localhost:3000/api/docs`

### 4) Run Web (Next.js BFF)
```bash
cd web
cp .env.example .env.local
npm ci
npm run dev -- --port 3001
```
Web: `http://localhost:3001`

## Environment Variables

### API (`.env`)
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `DB_SSL`, `DB_SYNCHRONIZE`, `DB_LOGGING`
- `JWT_SECRET`, `JWT_EXPIRES_IN`, `REFRESH_TOKEN_DAYS`
- `PORT`

### Web (`web/.env.local`)
- `API_UPSTREAM_URL` (server-side BFF upstream, e.g. `http://localhost:3000/api`)

## Scripts

### API (root)
```bash
npm run start:dev
npm run build
npm run test
npm run test:integration
npm run migration:run
```

### Web (`web/`)
```bash
npm run dev
npm run build
npm run lint
```

## CI / Quality

GitHub Actions includes:
- API build/test checks
- PostgreSQL integration job (migrations + integration tests)
- Web build/lint checks
- Docker build / compose validation

## Security & Product Guardrails

- No secrets committed (`.env` is ignored).
- Tenant isolation enforced in service queries.
- Plan/module entitlement checks on protected modules.
- BFF uses HttpOnly cookies and same-origin checks for unsafe methods.

## Status

This project is under active development on `dev` with PR-based merges to `main`. The architecture is intentionally a modular monolith while core workflows are hardened and expanded.

## License

UNLICENSED (see `package.json`).
