# Humenex (Unified Workforce OS) â€” End-to-End Product & Delivery Plan

> Goal: build a **monetizable, multi-tenant SaaS** that unifies **HRMS + ATS + LMS + Payroll** on one shared person identity, so customers run the full employee lifecycle (hire â†’ onboard â†’ manage â†’ learn â†’ pay) in one system.

**Current baseline (v0.1 foundation, already built):** NestJS + PostgreSQL + TypeORM, JWT auth, tenant onboarding, plan catalog/subscription + module gating, shared `Person` identity, and working CRUD vertical slices for HRMS/ATS/LMS/Payroll.

**Progress (latest):** Swagger/OpenAPI (/api/docs), global error envelope + validation, CORS enabled, seat-limit enforcement, RBAC guards on module controllers, billing usage endpoint, and the flagship **ATS application → hire → HRMS employee** cross-module flow implemented.

---

## 1) Product vision & what makes it unique

### The problem
Most SMB/mid-market companies stitch together separate tools (recruiting, HRIS, LMS, payroll). Data is duplicated, onboarding is manual, and reporting is fragmented.

### Humenex differentiator (the "one platform" wedge)
1. **Single source of truth:** one `Person`/`Employee` identity across hire â†’ employ â†’ learn â†’ pay (no email-joins, no re-entry).
2. **Lifecycle automation:** events in one module trigger the next (Offer accepted â†’ onboarding â†’ access/role â†’ training plan â†’ payroll-ready).
3. **Role/skill-driven workforce:** skills from LMS + performance/role from HRMS drive learning paths and internal mobility.
4. **Built-in monetization & packaging:** plans map to modules/limits; upgrade path is native, not bolted on.
5. **Fast time-to-value for SMBs:** opinionated defaults (leave policies, salary templates, onboarding checklists) with room to configure.

### Target customers (ICP)
- **Phase 1 (SMB):** 10â€“200 employee companies that want HR + hiring in one place (Free/Starter).
- **Phase 2 (Mid-market):** 200â€“2000 employees needing payroll + learning + approvals + analytics (Pro).
- **Phase 3 (Enterprise):** custom workflows, SSO/SCIM, compliance, SLAs (Enterprise).

---

## 2) Monetization & packaging strategy

### Plans (align to value)
| Plan | Target | Modules | Monetization levers |
|---|---|---|---|
| Free | very small teams | HRMS (core) | seat cap (5), community support, Humenex branding |
| Starter | SMB hiring + HR | HRMS + ATS | per-seat/mo, seat cap (25), email support |
| Pro | growing companies | HRMS + ATS + LMS + Payroll | per-seat/mo, usage limits, exports, priority support |
| Enterprise | mid-market | All + platform | annual contract, SSO/SCIM, audit/SLA, custom limits |

### Pricing mechanics (implement in order)
1. **Flat per-seat/month** (simple, predictable) â€” primary metric = active employees/seats.
2. **Module add-ons** (e.g., Payroll add-on, LMS add-on) for flexibility.
3. **Usage limits**: employees, job posts/month, storage, payslip runs, AI credits (later).
4. **Annual discount** + **14-day Pro trial** (no card for Free; card for trial-to-paid).

### Billing implementation roadmap
- **Now (foundation exists):** plan catalog, subscription record, `change-plan` hook, module gating.
- **Next:** Stripe integration (Checkout + Customer Portal + webhooks), proration, invoices/receipts, dunning (past-due/grace).
- **Then:** seat counting (active employees), overage/upgrade prompts, coupons, taxes (Stripe Tax), audit of billing events.
- **Guardrails:** entitlements checked server-side (never trust client); idempotent webhooks; billing state machine (`trialing/active/past_due/canceled`).

### Key SaaS metrics to instrument
MRR/ARR, conversion (Freeâ†’Paid), churn, activation (tenant created â†’ first employee â†’ first payroll/run), ARPA, seat utilization.

---

## 3) Architecture & platform principles

### Tenancy & identity
- **Tenant = organization** (billing/limits boundary). Every business row is `tenantId`-scoped; every query filtered by tenant.
- **Person = stable human identity** (candidate/employee/alumni). Employees/Applications/Enrollments reference `personId`.
- **User = login account** (belongs to tenant, has role). A Person may link to a User for self-service.

### Security & access
- JWT auth + refresh tokens (short-lived access). Password hashing (bcrypt), rate limiting, helmet/CORS.
- **RBAC** (owner/admin/hr/recruiter/manager/payroll/lnd/employee) enforced per endpoint; later attribute checks (manager-of-team).
- Tenant isolation tests, audit log for sensitive actions (payroll, role changes, exports).

### Data & reliability
- PostgreSQL + TypeORM **migrations** (disable `synchronize` outside dev). Indexed `tenantId`/foreign keys.
- Soft deletes for business records; immutable audit events.
- Background jobs (BullMQ/Redis) for payroll runs, emails, webhooks, reports.
- Observability: structured logs, request IDs, health/readiness, metrics.

### API & frontend
- Versioned REST (`/api/v1`), OpenAPI/Swagger docs, consistent pagination/filtering.
- Next.js frontend (admin console + employee self-service portal) consuming the API.
- File storage (S3-compatible) for documents/resumes/payslips.

### Suggested evolved structure
```
src/
  common/ (auth guards, decorators, pagination, audit, tenancy)
  modules/
    auth/ users/ tenants/ billing/
    people/            # shared identity
    hrms/              # employees, org, attendance, leave, docs
    ats/               # jobs, candidates, pipeline, offers
    lms/               # courses, enrollments, skills, assessments
    payroll/           # structures, runs, payslips, compliance
    notifications/ reports/ integrations/
```

---

## 4) Module roadmaps (what to build, in order)

### 4.1 HRMS (core system of record) â€” the anchor module
**Purpose:** manage the employee lifecycle and org structure; feeds Payroll/LMS/ATS.

**MVP (next):**
- Employee profile: personal + job info, status lifecycle (active/on-leave/terminated), manager, location.
- Org: departments, teams, positions/job titles, reporting lines.
- Leave: leave types/policies, balances/accrual, request â†’ approve/reject, calendar.
- Attendance: check-in/out (manual first), timesheets, overtime basics.
- Documents: employee docs (ID, contract) with secure storage + expiry reminders.
- Onboarding/offboarding checklists (templates + per-employee tasks).

**V1:**
- Approval workflows (leave, profile changes), custom fields.
- Employee self-service (profile, leave, docs, payslips).
- HR analytics (headcount, attrition, leave usage).

**Data model (evolve):** `Employee (personId, tenantId, deptId, managerId, title, status, hireDate)`, `Department`, `LeaveType/LeavePolicy/LeaveBalance/LeaveRequest`, `AttendanceLog/Timesheet`, `Document`.

**Monetization:** Free = core directory+leave (cap seats). Pro = approvals, custom fields, analytics, SSO.

---

### 4.2 ATS (hiring pipeline) â€” acquisition wedge
**Purpose:** bring candidates in and hand them off to HRMS seamlessly.

**MVP (next):**
- Job requisitions: publish/unpublish, department/location, hiring manager.
- Candidates & applications: pipeline stages (appliedâ†’screenâ†’interviewâ†’offerâ†’hired/rejected), notes, tags.
- Interview scheduling (basic) & scorecards/feedback.
- Offer management (basic offer record, approval, accept/decline).

**V1:**
- Career page (public, tenant-branded) + application form.
- Resume upload + parsing (later), email templates/notifications.
- Pipeline analytics (time-to-hire, source effectiveness).

**Killer flow (unique):** **Offer accepted â†’ one-click "Hire"** creates/links `Person` + `Employee` in HRMS, triggers onboarding checklist & provisioning. (No re-entry.)

**Data model (evolve):** `Job`, `Application (jobId, personId, stage)`, `Interview`, `Scorecard`, `Offer`.

**Monetization:** Starter+; limits on active jobs/applications for lower tiers.

---

### 4.3 LMS (learning & skills) â€” retention/value expansion
**Purpose:** upskill employees; tie skills to roles and compliance.

**MVP (next):**
- Course catalog (modules/lessons), publish/archive, assignments (by role/department/individual).
- Enrollment & progress tracking, completion rules.
- Certifications (issue on completion, expiry/renewal reminders).

**V1:**
- Assessments/quizzes, passing scores, attempts.
- **Skill matrix:** skills per role + employee skill profile; gap analysis.
- Learning paths (role-based/onboarding) and mandatory compliance training.

**Killer flow (unique):** New hire (HRMS) auto-assigned onboarding learning path; completed certifications surface on employee profile; skill gaps inform internal mobility.

**Data model (evolve):** `Course/Lesson`, `Enrollment (personId, courseId, progress)`, `Assessment/Attempt`, `Certification`, `Skill/EmployeeSkill/RoleSkill`.

**Monetization:** Pro+; limits on courses/active learners for lower tiers.

---

### 4.4 Payroll (pay & compliance) â€” high-value Pro module
**Purpose:** accurate, auditable pay runs tied to HRMS data.

**MVP (next):**
- Salary structures/components (basic, allowances, deductions, per-employee).
- Payroll run: select period, pull active employees + structures, calculate gross/deductions/net, generate payslips.
- Payslip view/download (PDF) for admin and employee self-service.
- Lock/finalize run; audit trail.

**V1:**
- Attendance/leave inputs into pay (unpaid leave, overtime).
- Tax/statutory rules engine (country-configurable) â€” start with one locale, abstract rules.
- Bonuses/one-time payments, reimbursements.
- Bank export file, accounting export.

**Killer flow (unique):** HRMS is the source of truth (status, join/exit dates, leave) â†’ payroll auto-prorates and excludes terminated/on-leave per policy; payslip visible in self-service.

**Data model (evolve):** `SalaryStructure/Component`, `PayrollRun (period, status)`, `Payslip (runId, employeeId, lines)`, `PayrollAdjustment`.

**Monetization:** Pro/Enterprise (highest willingness-to-pay); per-run/employee limits; compliance add-on.

---

## 5) Cross-cutting "unique" workflows (build these to stand out)

1. **Hire-to-Onboard:** ATS offer accepted â†’ create Person/Employee â†’ onboarding checklist + accounts + day-1 learning path.
2. **Time/Leave-to-Pay:** approved leave & attendance feed payroll proration automatically.
3. **Role-to-Learning:** role/skill gaps generate recommended courses and certification tracking.
4. **Unified employee timeline:** one profile shows hiring, docs, leave, learning, pay history (permissioned).
5. **Manager cockpit:** one view for approvals (leave, hires, offers) + team skills/coverage.

---

## 6) Phased delivery plan (end-to-end)

### Phase 0 â€” Foundation hardening (1â€“2 weeks) âœ…/next
- [x] Postgres + Swagger/OpenAPI + global error/validation format. [x] Initial TypeORM migration + scripts. [ ] Seed/demo data.
- Auth hardening: refresh tokens, password reset, email verify, rate limiting.
- [x] RBAC guards on core module controllers + seat-limit enforcement. [ ] Pagination/filtering on all list endpoints; audit log base.
- CI (lint/test/build), Dockerized dev, config validation.

### Phase 1 â€” Sellable SMB MVP (HRMS + ATS) (4â€“6 weeks)
- HRMS: employees/departments, leave types/balances/approvals, basic attendance, documents.
- ATS: jobs, pipeline stages, applications, offerâ†’hire handoff into HRMS.
- Billing: Stripe Checkout/Portal/webhooks, seat counting, trial, plan enforcement.
- [~] Frontend: admin console (auth, dashboard, HRMS, ATS) + basic settings/billing page (initial web/ app scaffolded and wired to API).
- **Outcome:** a paying SMB can hire and manage employees in one product.

### Phase 2 â€” Pro suite (Payroll + LMS) (4â€“6 weeks)
- Payroll: salary structures, payroll run engine, payslip PDF, finalize/lock, employee self-service.
- LMS: courses/lessons, assignments, progress, certifications.
- Notifications (email) + in-app alerts; reports/exports (CSV).
- **Outcome:** upgrade path to Pro; full lifecycle in one platform.

### Phase 3 â€” Scale & differentiation (ongoing)
- Skill matrix + role-based learning paths; manager cockpit; unified timeline.
- Integrations: Google/Microsoft SSO, calendar, job boards, Slack/email.
- Compliance/localization (tax rules per country), advanced approvals/workflows.
- Observability, performance, backups, data residency, SOC2-ready controls.

---

## 7) Security, compliance & quality (non-negotiables)

- **Security:** RBAC + tenant isolation, encrypted secrets, TLS/SSL DB, least privilege, rate limits, input validation.
- **Data protection:** PII minimization, soft delete/retention, export/delete (DSR) readiness, backups + restore tests.
- **Auditability:** immutable audit events for auth, role/permission, payroll, data exports.
- **Quality:** unit tests for services (payroll calc, gating), e2e for critical flows (registerâ†’hireâ†’pay), migration discipline.
- **Reliability:** idempotent payroll runs & webhooks, background jobs with retries, monitoring/alerts.

---

## 8) Integrations (phased)

- **Payments:** Stripe (billing) â€” Phase 1.
- **Email:** transactional (SendGrid/SES/Postmark) for invites, reset, notifications â€” Phase 1.
- **Storage:** S3-compatible (docs/resumes/payslips) â€” Phase 1.
- **Identity:** Google Workspace / Microsoft 365 SSO, SCIM â€” Phase 2/3.
- **Calendar/Comms:** Google/Microsoft calendar, Slack/Teams â€” Phase 2.
- **Accounting/Bank:** export files; QuickBooks/Xero later â€” Phase 3.

---

## 9) Immediate next actions (recommended sprint)

1. [~] Add DB migrations + Swagger + global pagination/error handling (Swagger + error envelope + initial migration done; pagination rollout pending).
2. Implement refresh tokens + password reset + invite-user-to-tenant.
3. Stripe Checkout + webhook-driven subscription state (source of truth = webhook).
4. [x] Enforce seat limits + per-endpoint RBAC by role (initial).
5. Build the **Offer-accepted â†’ Hire â†’ Onboarding** cross-module flow (the flagship demo).
6. [~] Ship a minimal Next.js admin console for register/login + HRMS/ATS CRUD (initial version built in web/).

---

## 10) Definition of success (MVP)

- A new tenant can self-serve: sign up â†’ pick plan â†’ add employees â†’ post a job â†’ move a candidate â†’ hire â†’ run payroll â†’ employee sees payslip.
- Plan gating/upgrade works end-to-end; billing events are auditable.
- No cross-tenant data access; core flows covered by e2e tests.

---

**Owner notes:** keep the "one Person identity + lifecycle automation" as the north star. Every feature should either (a) reduce re-entry across modules, (b) automate a handoff, or (c) strengthen the paid upgrade path. This is how Humenex stays unified *and* monetizable.




