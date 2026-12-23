# Humenex Architecture Review and BE/FE Rebuild Plan

## Purpose and recommendation

This document distinguishes the implementation observed in the repository from the intended rebuild. Recent code changes advance the plan, but they do not complete it. The recommended destination remains a **modular monolith**: one NestJS API, one Next.js application, and PostgreSQL, with module ownership and explicit contracts. Do not split services or add infrastructure before requirements justify it.

## Current architecture flow (verified against source)

```mermaid
flowchart LR
  subgraph Browser[Browser]
    Public[Landing / login / registration]
    Console[Dashboard / feature pages]
    Client[web/src/lib/api.ts]
    Storage[(localStorage access + refresh tokens)]
    Public --> Client
    Console --> Client
    Client --> Storage
  end

  subgraph API[NestJS API /api]
    Bootstrap[main.ts validation / errors / Helmet / CORS / cookie parser]
    Auth[Auth register / login / refresh / logout]
    Guards[JWT guard + controller role guard]
    Billing[Entitlements + seat limits]
    People[Shared Person]
    ATS[Jobs / applications / hire]
    HR[Employees / departments / leave]
    LMS[Courses / enrollments]
    Payroll[Structures / runs / payslips]
    Tenant[Tenant / subscription]
    Bootstrap --> Auth
    Bootstrap --> Guards
    Guards --> People
    Guards --> ATS
    Guards --> HR
    Guards --> LMS
    Guards --> Payroll
    Auth --> Tenant
    ATS --> People
    ATS --> HR
    ATS --> Billing
    HR --> Billing
    LMS --> Billing
    Payroll --> Billing
  end

  subgraph DB[PostgreSQL / TypeORM]
    Tables[(Tenant, user, refresh token, people, HR, ATS, LMS, payroll, billing)]
    Migrations[Initial + tenant safety + refresh token migrations]
  end

  Client -->|Bearer access token| Bootstrap
  Auth -->|Access and refresh token JSON| Client
  People --> Tables
  ATS --> Tables
  HR --> Tables
  LMS --> Tables
  Payroll --> Tables
  Tenant --> Tables
  Migrations --> Tables
```

**Observed caveats:** refresh tokens are hashed at rest, but returned in JSON and stored in browser localStorage. `cookie-parser` is installed but not used to establish the session. `ThrottlerModule` was registered; a global guard was not originally configured. This pass adds the global throttler guard. CORS origins must be set to the deployed web origin. Client-side route guards are not authorization.

## Target architecture and product flow

```mermaid
flowchart TB
  Actor[Owner / Admin / HR / Recruiter / Manager / Payroll / Employee]
  subgraph Web[Next.js web]
    AppRouter[Public / workspace / self-service routes]
    Features[Feature components + hooks + schemas]
    Contract[OpenAPI-derived request and response types]
    BFF[Server-validated HttpOnly session / BFF]
    AppRouter --> Features --> Contract
    AppRouter --> BFF
  end

  subgraph API[NestJS modular monolith]
    HTTP[HTTP adapters: validation / OpenAPI / stable errors]
    IdentityContext[Verified identity + workspace membership + tenant context]
    Policy[RBAC + resource authorization + plan entitlements]
    UseCase[Application commands / queries]
    Modules[Domain modules, owned persistence, explicit contracts]
    HTTP --> IdentityContext --> Policy --> UseCase --> Modules
  end

  subgraph Domains[Capabilities]
    Identity[Identity + workspace membership]
    Person[Canonical Person]
    Hiring[Jobs → applications → interview / offer]
    HR[Employee → onboarding → leave / attendance]
    Learning[Assignments → learning progress → credentials]
    Payroll[Compensation → draft → review / approval → payslips]
    Billing[Entitlements + provider-confirmed subscription state]
  end

  subgraph Platform[Data and operations]
    DB[(PostgreSQL with tenant-aware constraints and migrations)]
    Audit[(Append-only audit trail)]
    Outbox[Transactional outbox only for asynchronous integrations]
    Providers[Payment / email / object storage]
    Ops[Structured logs / health / metrics / alerts]
  end

  Actor --> AppRouter
  BFF --> HTTP
  Contract --> HTTP
  Modules --> Domains
  Identity --> DB
  Person --> DB
  Hiring --> DB
  HR --> DB
  Learning --> DB
  Payroll --> DB
  Billing --> DB
  Policy --> Audit
  Modules --> Outbox --> Providers
  HTTP --> Ops
  Hiring -->|atomic hire: preserve Person, create Employee, advance Application| HR
  HR -->|approved employee and leave inputs| Payroll
  HR -->|onboarding learning assignments| Learning
```

This target is not yet implemented: the app currently stores bearer tokens in localStorage; membership-based authorization, resource policies, provider-backed billing, payroll approval, full onboarding, and outbox delivery are still future work.

## Current stack and layout

### Backend

- NestJS + TypeScript; `/api` prefix and Swagger at `/api/docs`.
- PostgreSQL + TypeORM 0.3; aligned API manifest and lockfile use NestJS 10 and TypeORM 0.3.
- Modules: auth, tenants, billing, people, ATS, HRMS, LMS, payroll.
- Recent additions visible in source: hashed refresh-token persistence, registration transaction, hire transaction, payroll run transaction, tenant-safety and refresh-token migrations, Helmet, configurable CORS, throttler module and global guard, and cent-based payroll calculations.
- Existing architecture is still service-to-service Nest module wiring; it has not been reorganized into the proposed identity/workspace/platform boundaries.

### Frontend

- Next.js App Router, React, TypeScript, Tailwind; public landing/login/register and dashboard/people/hiring/learning/payroll/billing screens.
- API calls are direct from client components through `web/src/lib/api.ts`; tokens and workspace display data use localStorage.
- Types are thin/page-local; client loading/error/state patterns repeat. No frontend unit/component/e2e test suite was found.

### Runtime and docs

- Root Dockerfile builds the API only. Compose starts PostgreSQL only.
- `.dockerignore` is present; the older file named `dockerignore` is not Docker's default ignore filename.
- README links the product roadmap and technical plan. Contributor instructions now list separate API/web installs and checks.
- Current CI checks API lint/typecheck/test/build, web lint/typecheck/build, API image build, and Compose syntax. Web lint still reports existing errors, so CI remains blocked until they are resolved or consciously staged.

## Alignment review: plan vs current changes

| Plan item | Current evidence | Assessment |
|---|---|---|
| Align API dependency family | Root manifest/lockfile use Nest 10 and TypeORM 0.3; strict `npm ci` succeeds | Implemented; peer bypass removed from CI |
| Reproducible lint/test checks | API flat ESLint config, API test, strict CI scripts | Partially implemented; API lint clean; web lint has 44 errors |
| Registration/hire/payroll atomicity | Transactions present in service code | Improved; need PostgreSQL integration and concurrency/idempotency tests |
| Refresh token lifecycle | Hash-at-rest storage, refresh/revoke endpoints, short access-token setting | Partial; browser still stores raw access and refresh tokens; refresh rotation lacks demonstrated concurrent-use defense |
| Tenant data integrity | Tenant-safety migrations added | Partial; verify every relation and cross-tenant invariant with DB-backed tests |
| HTTP security | Helmet, origin list, cookie parser, throttler registration | Partial; global throttle guard added in this pass; CORS deployment config and cookie session remain incomplete |
| Payroll safety | Integer-cent helpers and transactional run writes | Partial; run transitions to processed during creation, without review/approval workflow or country rules |
| Modular monolith target | Existing modules remain ATS/HRMS/LMS/payroll plus auth/tenant/billing/people | Target is architectural guidance, not a repo reorganization |
| FE session architecture | Current app still client-only/localStorage | Target not met; HttpOnly session/BFF is a prerequisite to claim auth hardening |
| Full Docker delivery | API image builds; no web image or complete Compose app | Partial; separate web image/full-stack smoke remain future work |

## Main risks to resolve before production

1. **Session security:** migrate bearer and refresh tokens from localStorage/JSON to HttpOnly Secure SameSite cookies or a server-side BFF; design CSRF defenses, rotation/reuse detection, revocation, and server-validated workspace membership.
2. **Authorization:** current role guard compares a role value; it is not membership-scoped permission management or resource-level authorization. Add multi-workspace memberships and negative cross-tenant/role tests.
3. **Tenant-safe relational constraints:** confirm composite tenant ownership for every parent/child relation, uniqueness, seat-limit concurrency, and migration upgrade safety on a restored dataset.
4. **Billing truth:** `changePlan` directly updates subscription state without provider-confirmed payment. Keep it explicitly demo-only until provider webhooks, signature validation, idempotency, and lifecycle handling exist.
5. **Payroll:** integer cents are an improvement for two-decimal amounts, but currency scale, rounding rules, supported jurisdictions, source snapshots, draft/review/approval/finalization, authorization, immutable audit, and payroll integration tests remain required.
6. **Frontend lint and correctness:** current source has `any`, state-in-effect, dependency and unused-import findings. API failures are swallowed in some dashboard requests. Fix types and loading/error/empty states; do not turn failures into zero-count success.
7. **Testing:** the new API plan-catalog unit suite is a start. There are still no PostgreSQL integration, migration upgrade, tenant-isolation, frontend component, or browser journey suites.
8. **Dependency/security audit:** successful installs report existing advisories. Review `npm audit` output and upgrade direct/transitive packages deliberately; do not apply `npm audit fix --force` without compatibility tests.

## Target repository boundaries

```text
src/
  app/                 # bootstrap and composition root
  platform/            # auth/session, tenant context, authorization, audit, errors
  modules/
    identity/          # users, memberships, shared Person identity
    workspace/         # tenant lifecycle/settings
    billing/           # entitlements and subscription lifecycle
    people/            # canonical person records
    hiring/            # roles, applications, interviews, offers, hire use case
    hr/                # employees, org, leave, onboarding
    learning/          # courses, assignments, progress, credentials
    payroll/           # compensation, calculation, approval, payslips
  database/            # migrations, fixtures, test harness
web/src/
  app/                 # routing/layout only
  features/            # capability-owned views, forms, hooks, schemas
  shared/              # design system, API client, common utilities
  server/              # BFF/session enforcement
  contracts/           # generated/verified API types
```

Preserve existing routes or add compatibility/versioning before changing API paths. Keep module internals private; cross-module actions use explicit application use cases and transaction boundaries.

## Rebuild phases and exit gates

### Phase 0 — dependable developer baseline

- [x] Align API manifest/lock around NestJS 10 and TypeORM 0.3; remove peer bypass from CI.
- [x] Declare flat API lint tooling, add API typecheck/test scripts, and add first plan-catalog unit tests.
- [x] Set web ESLint to a major compatible with its Next ESLint config and align web lockfile.
- [x] Add current and target flowcharts; correct package install/verification instructions.
- [ ] Reduce and resolve the web lint baseline; enable CI only once `npm run lint` passes without suppressing substantive rules.
- [ ] Add API/frontend integration coverage and audit the existing dependency advisories.
- Gate: clean checkout installs both packages, passes all CI checks, and builds API image.

### Phase 1 — secure identity, workspace, data boundary

- [x] Transactions for registration and hire; added hashed refresh tokens, tenant safety migrations, headers, configurable CORS, and global throttler guard.
- [ ] Replace localStorage tokens with HttpOnly cookie/BFF sessions, CSRF policy, refresh-token reuse detection, and server-validated session/workspace membership.
- [ ] Test that tenant and role boundaries hold for every read/write; add DB constraints/composite relations where migration review confirms the invariants.
- [ ] Add startup validation for secrets/production config, auditable sensitive operations, rate-limit tests, and migration upgrade/restore tests.
- Gate: cross-tenant denial, session lifecycle, and migration upgrade tests pass on PostgreSQL.

### Phase 2 — domain/API rebuild

1. Identity/workspace/people: explicit memberships, invitations, canonical Person identity, tenant-safe pagination.
2. Hiring: job stages, interviews/offers, accepted-hire use case, safe retries, audit and integration tests.
3. HR: employee lifecycle, org model, leave policies/approvals, attendance, onboarding.
4. Learning: lessons, assignments, progress, completion and credential lifecycle.
5. Payroll: define supported jurisdiction; freeze input snapshots; add decimal/currency rules, review/approval, finalization, payslips and audit before claiming usable payroll.
6. Billing: separate entitlements from provider state; activate via verified provider events and idempotent webhook processing.

Capability gate: API contract, authorization matrix, migration, unit and integration tests, OpenAPI update, and product acceptance criteria.

### Phase 3 — frontend rebuild on stable contracts

- Establish server session/BFF first; keep access tokens out of browser-readable storage.
- Build shared app shell, navigation, typed API client, form/error primitives, and explicit loading/error/empty states.
- Deliver slices in order: account/workspace setup, people, hiring-to-hire, HR approvals, learning, payroll review/self-service, provider-backed billing.
- Add accessible responsive UI, component tests, and Playwright journeys.
- Gate: no API errors represented as empty data and no workspace access possible by editing local state or request IDs.

### Phase 4 — release/operations

- Add separate production API/web images and complete local Compose profile with readiness checks.
- CI: strict installs → lint/typecheck → unit tests → PostgreSQL integration/migration tests → builds → Docker builds → image/config/security checks.
- Add controlled migration deploy, staging smoke test, rollback procedure, backup/restore exercise, observability and secret rotation.
- Publish only from protected release workflows with registry/environment permissions explicitly configured.

## Documentation ownership

- Keep `docs/END_TO_END_PLAN.md` as product roadmap; use this file for technical target/current state and rebuild gates.
- Keep `CONTRIBUTING.md` commands aligned with scripts and CI; never recommend routine lockfile rewrites.
- Any decision changing identity/membership, session model, payroll jurisdiction, API compatibility, or deployment topology requires a decision record before implementation.

## Scope

This is a source-level review of representative API modules/services/entities/migrations, frontend routes/client, manifests, workflow, Docker/Compose, and docs. It is not a security audit, payroll/legal compliance review, complete invariant proof, or production performance test. Verify claims with PostgreSQL-backed tests and domain review before release.
