# Humenex — Naming Convention

This document defines the official naming for the product and codebase. Use these names consistently across code, infra, docs, and marketing.

## Brand

- **Product name:** Humenex
- **Category / tagline:** Unified Workforce OS
- **One-liner:** Hire, manage, learn, and pay — in one place.
- **Meaning:** *Human + Nexus* — a single nexus for the entire workforce lifecycle.

## Technical identifiers

| Context | Name | Example |
|---|---|---|
| npm/package name | `humenex` | `package.json` `"name": "humenex"` |
| Service / API ID | `humenex-api` | health response `service: "humenex-api"` |
| API base path | `/api` (versioned later as `/api/v1`) | `http://localhost:3000/api` |
| Database | `humenex` | `DB_NAME=humenex` |
| Docker container | `humenex-postgres` | `docker-compose.yml` |
| Docker volume | `humenex_pgdata` | `docker-compose.yml` |
| Source root | `src/` (NestJS standard) | `src/modules/*` |

## Code naming rules

- **Modules use domain names, not brand names:** `auth`, `tenants`, `billing`, `people`, `hrms`, `ats`, `lms`, `payroll`. (Domain names stay stable even if the brand evolves.)
- **Classes/Types:** PascalCase (`PayrollRun`, `SalaryStructure`, `LeaveRequest`).
- **Files:** kebab-case (`payroll-run.entity.ts`, `create-leave-request.dto.ts`).
- **DB tables:** snake_case plural (`salary_structures`, `leave_requests`, `payroll_runs`).
- **DB columns:** snake_case (TypeORM default) / camelCase in entities mapped consistently.
- **Enums:** PascalCase name, UPPER_SNAKE or lowercase string values per existing convention (keep consistent within a module; prefer lowercase string values for API clarity).
- **API routes:** kebab-case, plural resources (`/api/hrms/leave-requests`, `/api/payroll/salary-structures`).
- **Env vars:** SCREAMING_SNAKE_CASE, generic prefixes (`DB_*`, `JWT_*`, `PORT`) — do not brand-prefix env vars.

## Product / UI naming (for frontend & docs)

- Use **Humenex** as the product name.
- Module labels in UI: **People**, **Hiring (ATS)**, **HR (HRMS)**, **Learning (LMS)**, **Payroll**, **Billing**.
- Plan names: **Free**, **Starter**, **Pro**, **Enterprise** (capitalize).

## What not to use

- Do not use legacy names: `UWP`, `uwp-platform`, `Unified Workforce Platform` (old placeholder).
- Do not mix brand name into domain module identifiers (e.g., avoid `humenex-payroll.module.ts`; use `payroll.module.ts`).
