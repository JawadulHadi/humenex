# AGENTS.md - Humenex

Instructions for AI coding agents working in this repository.

## Product Context
- **Humenex** (Human + Nexus) is a multi-tenant Unified Workforce OS (HRMS + ATS + LMS + Payroll) built as a modular monolith.
- Core design principle: one shared `Person` identity across modules.
- Stack: NestJS + TypeScript + PostgreSQL + TypeORM (API), Next.js App Router (web/BFF).
- Source of truth: `docs/ARCHITECTURE.md`, `docs/ARCHITECTURE_REBUILD_PLAN.md`, `docs/END_TO_END_PLAN.md`.

## Non-Negotiables
- **Tenant isolation:** every business query/mutation is scoped by `tenantId` from auth context. Never trust client `tenantId`.
- **Plan entitlements:** module-specific features must be gated (`BillingService.assertModuleEnabled`).
- **Shared identity:** use `personId`/Person records; do not couple modules by email.
- **Validation & auth:** DTO validation (`class-validator`), JWT guard, role guards where needed.
- **No secrets:** never commit `.env` or credentials.

## Architecture Rules
- Keep modular monolith boundaries (`auth`, `tenants`, `billing`, `people`, `hrms`, `ats`, `lms`, `payroll`).
- API base is `/api`; Swagger is `/api/docs`.
- Web uses BFF route handlers (`web/src/app/api/*`) with HttpOnly cookies; browser must not store auth tokens in localStorage.

## Delivery Workflow (Required)
1. Work on a feature branch (from `dev`).
2. Run relevant checks (`npm run build`, `npm test -- --runInBand`, `npm run build --prefix web` as needed).
3. Open PR to `dev`, merge after checks/when urgent.
4. Open PR `dev -> main` to sync environments, merge when appropriate.
5. Do not push directly to `main`.

## Coding Conventions
- Follow existing module pattern: `module/controller/service/dto/entities`.
- Keep changes small and consistent with current code style.
- Prefer atomic field-only updates for PATCH endpoints to avoid stale overwrite bugs.
- Validate UUID query params and reject invalid/null payloads with DTO validation.
- Add/adjust tests when changing business logic.

## Documentation Expectations
- Update `README.md` / `docs/WIKI.md` when product behavior changes.
- Update `CHANGELOG.md` and `docs/RELEASE_NOTES.md` for release-worthy changes.
- Keep docs product-focused and accurate.

## Useful Commands
```bash
docker compose up -d
npm run start:dev
npm run build
npm test -- --runInBand
npm run build --prefix web
```
