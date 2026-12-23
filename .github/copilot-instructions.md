# Copilot instructions — Humenex

Humenex is a multi-tenant SaaS Unified Workforce OS (HRMS + ATS + LMS + Payroll) built with NestJS + TypeScript + PostgreSQL (TypeORM).

- Read `AGENTS.md` and `docs/END_TO_END_PLAN.md` before making changes.
- Follow `NAMING.md` for naming and structure.
- Always scope data by `tenantId` from the authenticated user; never trust client tenant IDs.
- Gate module features with `BillingService.assertModuleEnabled(tenantId, '<module>')`.
- Use DTOs with `class-validator`; protect routes with `JwtAuthGuard` (and roles where needed).
- Use `Person` as the shared cross-module identity (not email joins).
- Keep modules domain-named (`hrms/ats/lms/payroll`); file names kebab-case.
- Run `npm run build` to verify changes compile.
- Never commit secrets or `.env`.
