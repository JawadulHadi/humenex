# Humenex Wiki

This wiki is the product and operations reference for **Humenex** (Human + Nexus), a multi-tenant Unified Workforce OS.

## 1. Product Vision

Humenex connects the full employee lifecycle in one system:

**Hire -> Onboard -> Manage -> Learn -> Pay**

Instead of separate HR, recruiting, LMS, and payroll tools, Humenex uses one shared `Person` identity so data flows across modules without duplicate entry.

## 2. Core Concepts

### Tenant (Workspace)
- A tenant is a company workspace.
- All business records are tenant-scoped (`tenantId`).
- Users can only access data inside their tenant.

### Person (Shared Identity)
- `Person` is the stable identity across modules.
- A candidate can become an employee and learner without creating a new identity.
- Modules should reference `personId` (not email joins).

### Roles (Access)
Typical roles include owner/admin/HR/recruiter/manager/employee/payroll (as configured).  
API endpoints are protected by JWT auth + role guards where required.

### Plans / Entitlements
- Modules/features can be gated by plan.
- Services enforce entitlements (e.g. ATS/HRMS/LMS/Payroll checks).

## 3. Modules (Current)

### People
- Create and list people records
- Person types support lifecycle transitions (candidate/employee/etc.)

### HRMS
- Departments (create/list/detail/update)
- Employees (create/list/detail/update)
- Leave requests (create/list/detail/filter/status update)

### ATS
- Jobs (create/list/detail/update/status)
- Applications (create/list/detail/update/status)
- Hire flow creates/links employee record in People Ops

### LMS
- Courses (create/list/detail/update)
- Sample course seeding (curated starter catalog)
- Course import (JSON payload; CSV can be parsed in UI)
- Enrollments (create/list/detail/filter/update progress/status)

### Payroll
- Salary structures (upsert/list)
- Payroll runs (create/list/detail/status transitions)
- Payslips (list/detail)
- Run totals summary (gross/deductions/net)

### Auth / BFF
- Register/login/refresh/logout/me
- Next.js BFF uses HttpOnly cookies for browser sessions
- API remains stateless JWT-protected behind BFF forwarding

## 4. Key User Flows

### Registration & Workspace Setup
1. User registers workspace
2. Tenant + owner user + subscription are created
3. User enters app via BFF session

### Hire to People Ops
1. Create person
2. Create/open job
3. Create application
4. Move status through pipeline
5. Hire -> employee record created/linked

### Learning Assignment
1. Create/import/seed courses
2. Enroll a person
3. Track progress and completion status

### Payroll Run
1. Create salary structure
2. Create payroll run for period
3. Review payslips and run totals
4. Move run status (draft -> processed -> paid)

## 5. API & Web Entry Points

- API base: `/api`
- Swagger docs: `/api/docs`
- Web app: Next.js app in `web/`
- BFF routes: `web/src/app/api/*`

## 6. Local Development

```bash
docker compose up -d
cp .env.example .env
npm ci --legacy-peer-deps
npm run migration:run
npm run start:dev
```

Web:
```bash
cd web
cp .env.example .env.local
npm ci
npm run dev -- --port 3001
```

## 7. Testing & Quality

- `npm run build` - API compile check
- `npm test` - unit/integration tests (Jest)
- `npm run test:integration` - PostgreSQL integration tests
- `web/npm run build` - frontend build
- CI runs API/web/docker checks and PostgreSQL integration workflow

## 8. Security Notes

- Never commit secrets (`.env`)
- Do not trust client-provided `tenantId`
- Keep DTO validation on all inputs
- Keep entitlement checks for module-specific features
- Use PR workflow (`feature -> dev -> main`)

## 9. Documentation Map

- [README](../README.md) - product overview and quick start
- [Architecture](ARCHITECTURE.md) - system design
- [Rebuild Plan](ARCHITECTURE_REBUILD_PLAN.md) - implementation phases
- [End-to-End Plan](END_TO_END_PLAN.md) - product delivery plan
- [Release Notes](RELEASE_NOTES.md) - release summary
- [Changelog](../CHANGELOG.md) - change history
