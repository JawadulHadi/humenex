# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned
- DB migrations (replace dev `synchronize`)
- Stripe billing integration (checkout/webhooks/portal)
- Refresh tokens, password reset, tenant user invites
- Offer-accepted â†’ Hire â†’ Onboarding cross-module flow
- Next.js admin console (continued: richer forms, data tables, auth refresh, role-aware UI)

## [0.1.0] - 2026-12-23

### Added
- Phase 1 architecture doc (`docs/ARCHITECTURE.md`) with system/module/data/flow diagrams.
- Tenant-safety constraints migration (`20261224013000-TenantSafetyConstraints`).
- Transactional registration (tenant + subscription + owner user).
- Transactional ATS hire flow (employee + application status).
- Transactional payroll run creation with decimal-safe cent math.
- Initial Humenex foundation (NestJS + TypeScript + PostgreSQL/TypeORM).
- Multi-tenant SaaS core: tenant onboarding, JWT auth, RBAC primitives.
- Monetization: plan catalog (Free/Starter/Pro/Enterprise), subscriptions, plan/module gating.
- Shared `Person` identity model (cross-module, stable ID).
- HRMS: departments, employees, leave requests (tenant-scoped CRUD).
- ATS: jobs, applications (tenant-scoped CRUD).
- LMS: courses, enrollments (tenant-scoped CRUD).
- Payroll: salary structures, payroll runs, payslip generation (tenant-scoped).
- Docker Compose for local Postgres, env config, project docs and naming convention.





