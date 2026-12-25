<div align="center">
  <img src="docs/assets/humenex-banner.svg" alt="Humenex - Unified Workforce OS" width="100%" />
  <h1>Humenex</h1>
  <p><strong>Human + Nexus</strong> - one platform for the full employee lifecycle.</p>
  <p>HRMS + ATS + LMS + Payroll, connected by a shared <code>Person</code> identity.</p>
</div>

<p align="center">
  <img alt="NestJS" src="https://img.shields.io/badge/NestJS-API-e0234e?logo=nestjs&logoColor=white" />
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-Web-111111?logo=next.js&logoColor=white" />
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-Database-336791?logo=postgresql&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-Strict-3178c6?logo=typescript&logoColor=white" />
</p>

## Product Overview

**Humenex** is a multi-tenant Unified Workforce OS built as a modular monolith. It brings hiring, people operations, learning, and payroll into one system so teams do not have to re-enter the same person data across disconnected tools.

### Core Modules

| Module | What it handles | Example outcomes |
|---|---|---|
| **People** | Shared identity (`Person`) across the platform | One profile for candidate, employee, learner |
| **HRMS** | Departments, employees, leave requests/approvals | Manage org structure and time-off flow |
| **ATS** | Jobs, applications, pipeline status, hiring | Move candidate to hired and create employee record |
| **LMS** | Courses, enrollments, progress, sample/import catalog | Onboard and upskill teams with trackable learning |
| **Payroll** | Salary structures, payroll runs, payslips, run status | Generate payslips and track run totals |
| **Auth & Tenancy** | Workspace registration, login, BFF session, roles/plans | Secure tenant-isolated access with plan gating |

## Why Humenex

- **One identity, connected workflows:** `Person` is the nexus across ATS -> HRMS -> LMS -> Payroll.
- **Tenant-safe by design:** business data is scoped by `tenantId` from authenticated context.
- **Plan-aware product:** module access is gated by subscription entitlements.
- **Practical architecture:** modular NestJS monolith + Next.js BFF + PostgreSQL for fast, reliable delivery.

## Architecture

- **API:** NestJS + TypeORM + PostgreSQL (`/api`, Swagger at `/api/docs`)
- **Web:** Next.js App Router (`web/`) with same-origin BFF route handlers (`/api/*`)
- **Auth:** browser uses HttpOnly cookies via Next.js BFF; backend validates JWT bearer tokens
- **Database:** PostgreSQL (migrations in `src/migrations`)
- **Design choice:** modular monolith (no premature microservice split)

Read more: [Architecture](docs/ARCHITECTURE.md) | [Rebuild Plan](docs/ARCHITECTURE_REBUILD_PLAN.md) | [Wiki](docs/WIKI.md)

## Quick Start (Local)

### Prerequisites
- Node.js 20+
- Docker (for PostgreSQL)

### 1. Start PostgreSQL
```bash
docker compose up -d
```

### 2. Configure API env
```bash
cp .env.example .env
```

### 3. Run API (NestJS)
```bash
npm ci --legacy-peer-deps
npm run migration:run
npm run start:dev
```

- API: `http://localhost:3000/api`
- Swagger: `http://localhost:3000/api/docs`

### 4. Run Web (Next.js BFF)
```bash
cd web
cp .env.example .env.local
npm ci
npm run dev -- --port 3001
```

- Web: `http://localhost:3001`

## Environment Variables

### API (`.env`)
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `DB_SSL`, `DB_SYNCHRONIZE`, `DB_LOGGING`
- `JWT_SECRET`, `JWT_EXPIRES_IN`, `REFRESH_TOKEN_DAYS`
- `PORT`

### Web (`web/.env.local`)
- `API_UPSTREAM_URL` (server-side upstream, e.g. `http://localhost:3000/api`)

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

## Quality & CI

GitHub Actions validates:
- API build/tests
- PostgreSQL integration (migrations + integration tests)
- Web build/lint
- Docker build / compose checks

## Security & Data Boundaries

- No secrets committed (`.env` ignored)
- Tenant isolation enforced in service queries (`tenantId` from auth context)
- Plan/module entitlement checks on protected modules
- BFF same-origin + HttpOnly cookie session handling
- DTO validation on API inputs

## Project Docs

- [Wiki (Product + Ops)](docs/WIKI.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Architecture Rebuild Plan](docs/ARCHITECTURE_REBUILD_PLAN.md)
- [End-to-End Plan](docs/END_TO_END_PLAN.md)
- [Release Notes](docs/RELEASE_NOTES.md)
- [Changelog](CHANGELOG.md)
- [Naming](docs/NAMING.md)
- [Repo Policy](docs/REPO_POLICY.md)

## Status

Active development on `dev` with PR-based merges to `main`. The current focus is completing core module workflows end-to-end while keeping the monolith secure, testable, and deployable.

## License

UNLICENSED (see `package.json`).
