# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html) where practical.

## [Unreleased]

### Planned
- Stronger CSRF/rate-limit hardening and production CORS tuning
- Stripe billing integration (checkout/webhooks/portal confirmation)
- Tenant user invites, password reset, and auth hardening expansion
- Richer offer-accepted -> hire -> onboarding workflow automation
- Deeper reporting, pagination, and audit trails across modules

## [0.2.0] - 2026-12-25

### Added
- Next.js BFF auth/session layer (HttpOnly cookie flow, same-origin proxy routes, no browser token storage)
- PostgreSQL CI integration job (migrations + integration tests)
- HRMS/ATS/LMS/Payroll module action endpoints (status updates, details, filters, course import/seed)
- LMS sample course catalog seeding and JSON/CSV import workflow (CSV parsed in UI)
- Payroll run detail summary totals (gross/deductions/net)
- Frontend module actions for hiring, leave approvals, enrollment progress, payroll run transitions
- Product branding assets (SVG banner/mark) and refreshed product README/wiki

### Changed
- Reframed project docs around product architecture and workflows (README + Wiki + release notes)
- Improved ATS/LMS/Payroll patch safety (field-only updates, validation, entitlement guards)
- Standardized PR workflow documentation (feature -> dev -> main)

### Fixed
- CI/Docker build break caused by missing package dependencies in package manifest/lockfile
- Broken/low-signal banner SVG and README presentation
- Review issues around validation, entitlement checks, and UUID/query safety

## [0.1.0] - 2026-12-23

### Added
- Phase 1 architecture doc (`docs/ARCHITECTURE.md`) with system/module/data/flow diagrams
- Tenant-safety constraints migration (`20261224013000-TenantSafetyConstraints`)
- Transactional registration (tenant + subscription + owner user)
- Transactional ATS hire flow (employee + application status)
- Transactional payroll run creation with decimal-safe cent math
- Initial Humenex foundation (NestJS + TypeScript + PostgreSQL/TypeORM)
- Multi-tenant SaaS core: tenant onboarding, JWT auth, RBAC primitives
- Monetization: plan catalog (Free/Starter/Pro/Enterprise), subscriptions, plan/module gating
- Shared `Person` identity model (cross-module, stable ID)
- HRMS: departments, employees, leave requests (tenant-scoped CRUD)
- ATS: jobs, applications (tenant-scoped CRUD)
- LMS: courses, enrollments (tenant-scoped CRUD)
- Payroll: salary structures, payroll runs, payslip generation (tenant-scoped)
- Docker Compose for local Postgres, env config, project docs and naming convention
