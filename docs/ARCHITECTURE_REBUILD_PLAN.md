# Humenex Architecture Review and Rebuild Plan

## Purpose and decision

This is a current-state review and an implementation plan for rebuilding Humenex across its backend (BE) and frontend (FE). It is a plan, not a claim that the rebuild has been implemented. Preserve the existing product direction—one tenant-scoped workforce platform and a shared Person identity—while replacing unsafe boundaries incrementally.

**Recommended target: a modular monolith.** Keep one NestJS API, one Next.js web app, and PostgreSQL. Split by business capability inside the codebase, define explicit contracts, and do not introduce microservices, Redis, queues, or a billing provider until measured requirements and product behavior justify them.

## 1. Current system snapshot

### Backend

- NestJS + TypeScript API in `src/`, prefixed with `/api`; Swagger is served from `/api/docs`.
- TypeORM/PostgreSQL. A hand-authored initial migration exists in `src/database/migrations/` and production synchronization defaults off.
- Modules currently cover auth, tenants, billing, people, ATS, HRMS, LMS, and payroll. Each domain generally has a controller, service, DTOs, and entities.
- JWT access tokens carry user, tenant, email, and role claims. Controllers use auth and role guards and pass tenant IDs into services.
- A shared `Person` model connects candidate and employee-related workflows, and ATS exposes a hire endpoint.

### Frontend

- Next.js App Router + React + TypeScript + Tailwind in `web/`.
- Routes cover public landing, login/register, overview, people, hiring, learning, payroll, and billing.
- Pages call API endpoints directly through `web/src/lib/api.ts`; data types are sparse and page-local.
- The browser stores the access token and user/tenant records in `localStorage`. Auth gating is a client-side effect, so server-rendered content is not protected by that check.
- Feature pages contain repeated fetch/form/error state patterns and permissive `any` typing. No FE unit or browser-test suite was found.

### Delivery and docs

- `docs/END_TO_END_PLAN.md` is a product roadmap, not an executable architecture/engineering plan; `docs/review.md` is historical and disagrees with the current tree.
- GitHub Actions now checks API tests/build, web build, API image build, and Compose syntax. Web/API lint remain advisory; API install still needs `--legacy-peer-deps`, and the test command allows an empty suite.
- Root `Dockerfile` builds only the API; Compose still starts PostgreSQL only. During this review, the unused OCR package installation was removed, the runtime port was aligned to `3000`, and the runtime image now runs as the non-root Node user.
- Added the correctly named root `.dockerignore`; the existing tracked file named `dockerignore` is not Docker's default ignore filename.

## 2. Main issues to address

### P0 — release correctness and security boundaries

1. **Dependency alignment:** the current manifest mixes Nest major versions and TypeORM `1.x`; `npm ci` fails strict peer resolution. The CI workflow uses `--legacy-peer-deps` as a temporary accommodation. Select compatible, supported versions, regenerate the lockfile deliberately, and remove that flag once clean installs pass.
2. **Auth/session safety:** bearer tokens in browser `localStorage` are exposed to any successful script injection. Move to an HttpOnly, Secure, SameSite cookie session/BFF design, add CSRF protections as appropriate, short-lived access tokens and refresh/revocation strategy, and remove client-side authorization as the security boundary.
3. **Tenant consistency:** many tenant-owned rows have no foreign keys to their tenant or parent record; user email is globally unique, which may conflict with account membership in multiple workspaces. Use composite tenant-aware uniqueness/foreign keys for owned records, and decide whether identity is global with tenant memberships.
4. **Atomic writes:** workspace registration creates tenant, subscription, and user in separate writes. ATS hire creates the employee before updating the application. Payroll run/payslip writes are multi-step. Use database transactions and idempotency/unique constraints for workflows that must not partially complete.
5. **Payroll correctness:** floating-point `Number` math is used for currency, and payroll processing is marked processed during run creation. Use decimal-safe arithmetic, explicit draft → review → approval → finalized/paid states, immutable calculation snapshots, permissions, audit events, and integration tests before treating this as real payroll.
6. **Plan changes:** `changePlan` activates a plan without payment confirmation. Keep plan management in a non-production/demo mode until payment/provider events, authorization, idempotency, and subscription lifecycle are real.

### P1 — product and operational quality

- Tests are effectively absent; `--passWithNoTests` currently hides that gap. Add focused BE unit tests, PostgreSQL-backed integration tests, tenant isolation tests, and FE component/Playwright flow tests; make missing test suites fail CI when the first test stage is in place.
- Web lint has numerous existing errors (including `any`, unused values, and effect-state rules); API lint cannot run reliably because lint tooling/configuration is inconsistent with the API package manifest. Make lint reproducible and blocking after baseline cleanup.
- Add readiness/liveness, startup config validation, request IDs, structured logs, DB migration verification, pagination, consistent API response/error types, and CORS origin allowlisting.
- FE currently swallows some API errors and turns failed dashboard calls into empty data, which can misrepresent failures as zero activity. Give pages explicit loading, empty, and error states.
- The current migration and entities need consistency checks, database constraints, tenant-aware indexes, and forward/backward migration review. Never rewrite an applied migration; create follow-up migrations and a documented data migration strategy.

## 3. Target architecture

### Repository boundaries

```text
src/
  app/                 # composition root, global config, API bootstrap
  platform/            # auth/session, tenant context, authorization, audit, errors
  modules/
    identity/          # users, memberships, shared Person identity
    workspace/         # tenant lifecycle and settings
    billing/           # entitlements and subscription lifecycle
    people/            # employee/candidate-facing canonical person records
    hiring/            # roles, applications, interviews, offers, hire command
    hr/                # employees, departments, leave, onboarding
    learning/          # courses, assignments, progress, credentials
    payroll/           # compensation, periods, calculations, approval, payslips
  database/            # migrations, fixtures, test harness
web/src/
  app/                 # routes and layouts only
  features/            # one folder per capability; components, hooks, schemas
  shared/              # design system, API client, session, reusable utilities
  server/              # server-only API/BFF/session access
  contracts/           # generated or verified API types
```

These are logical module names; preserve existing API paths during migration or provide versioned compatibility. Use a modular monolith with explicit application commands/queries and module-owned persistence. Cross-module behavior goes through application-level use cases/domain events, not controllers calling another feature's private repository.

### Backend rules

- Build a verified tenant/workspace context from the authenticated session. Client-supplied tenant identifiers never define access scope.
- Make workspace membership the authorization join; permissions combine role/capability plus resource-level constraints. Centralize policy checks and audit sensitive decisions.
- Use DTO validation at HTTP boundaries, typed application commands internally, stable error envelopes, pagination, and generated OpenAPI types.
- Enforce tenant ownership in service queries and DB constraints. Add composite references/unique indexes so a record cannot reference a parent from another tenant.
- Use migrations only outside ephemeral local/test databases. Validate migrations against a clean DB and an upgrade fixture in CI.
- Keep multi-write workflows transactional. Use an outbox only when asynchronous delivery is added; require idempotency for externally retried commands/webhooks.
- Treat payroll as a separate high-risk capability with decimal arithmetic, frozen inputs, explicit approvals, authorization, and audit trails.

### Frontend rules

- Keep route files thin; feature folders own domain schemas, data hooks, and page components.
- Prefer server-side session validation through the BFF/HttpOnly cookie path; no access token in local storage. Do not rely on hidden navigation or client guards for authorization.
- Define shared API request/response types from OpenAPI or contract tests. Validate forms at the edge and represent loading/error/empty/success states explicitly.
- Establish shared layout, accessible forms/tables/dialogs, consistent design tokens, and responsive behavior before expanding module screens.
- Use a query/cache layer only when the feature needs it; avoid duplicating server state in ad hoc component state.
- Add tests for sign-in/session, workspace onboarding, people CRUD, candidate-to-hire, and billing-entitlement UI behavior.

### Runtime and containers

- Keep separate API and web production images with multi-stage builds and non-root runtime users; avoid copying env files, node_modules, Git history, or build artifacts into contexts.
- Align container ports with `PORT` and service health checks. Compose should provide local Postgres and application services only when application Dockerfiles exist and local env/dependency behavior is understood.
- Pin image base versions intentionally; do not install unrelated OCR assets. Run migration as an explicit release/deploy step, not on every API replica startup.
- In CI: reproducible install → lint/typecheck → unit tests → integration tests against PostgreSQL → production builds → Docker builds → image/config/security scans. Publish only from protected release/tag events after secrets and registry permissions are configured.

## 4. Rebuild plan and exit gates

### Phase 0 — make the baseline trustworthy

- Choose one compatible NestJS/TypeORM dependency set; reconcile `package.json` and committed lockfiles, and prove `npm ci` works with no peer bypass. Current CI uses the peer bypass as a temporary workaround.
- Standardize lint/toolchain per package. Remove advisory lint only after the baseline is clean; install config and plugins explicitly.
- Remove `--passWithNoTests` as a permanent masking mechanism; add at least smoke/unit tests and require the intended suites.
- [x] Add the correctly named `.dockerignore`, remove unused OCR installation after checking source references, align API image port, and add API image build plus Compose config to CI.
- [ ] Replace peer bypass after dependency alignment; add API lint tooling and reduce frontend lint findings; add tests instead of relying on an empty-suite allowance.
- Gate: clean checkout can install, lint, test, build, and build the API image from CI without manual state. PostgreSQL integration job runs migrations + integration tests in GitHub Actions.

### Phase 1 — security and data foundation

- Design account/workspace membership, tenant-aware constraints, unique keys, deletion/retention, and migration compatibility before changing persisted IDs.
- Add cookie/BFF session flow, CSRF protections where applicable, session revocation, rate limits, strict CORS, startup secret checks, and audit logging.
- Add transaction boundaries for registration, hiring, and payroll; enforce idempotency and constraint-backed deduplication.
- Add PostgreSQL test harness, tenant-crossing negative tests, migration up/down tests, and baseline observability.
- Gate: all critical auth/tenant tests pass and migration paths preserve existing records on a restored copy of production-like data.

### Phase 2 — domain API rebuild

1. **Identity/workspaces/people:** canonical person profile, account memberships and invitations; tenant-safe CRUD and pagination.
2. **Hiring:** jobs, applications, interview/offer stages, permissions; transactional accept/hire command links existing person to employee and is safe to retry.
3. **HR:** employee lifecycle, department/org data, leave policies/requests/approvals, onboarding checklists.
4. **Learning:** course/lesson model, assignments, enrollment/progress, completion/certification rules.
5. **Payroll:** first define supported country/legal scope with domain review; implement decimal-safe calculation, frozen inputs, approvals, audit, and payslip access before expanding.
6. **Billing:** entitlements separate from provider state; provider-backed activation through verified idempotent webhooks, never client-side plan selection alone.
- Gate each capability on API contract, authorization matrix, migration, unit tests, integration tests, and OpenAPI update.

### Phase 3 — frontend rebuild against stable contracts

- Create shared app shell, navigation and session model, typed API client, form/error primitives, and route-level loading/error handling.
- Build end-to-end slices in this order: workspace create/sign-in; people/employee directory; hiring pipeline and hire handoff; leave approvals; learning; payroll read/review surfaces; billing only after provider lifecycle exists.
- Add accessibility checks, responsive verification, component tests, and Playwright journeys for highest-value flows.
- Gate: no page treats API failure as empty data, and users cannot access a workspace by changing browser state or request IDs.

### Phase 4 — release and operations

- Add separate API/web production Dockerfiles, Compose local full-stack profile, service health checks, image build/cache, SBOM and vulnerability checks.
- Add staging deploy with reviewed migration step, smoke checks and rollback procedure; production deploy only with approval and backups/restore verification.
- Add metrics/logging/alerts, dependency update automation, secret rotation, and recovery exercises.
- Gate: reproducible release, rollback, and database restore have been exercised; image publishing requires protected GitHub environments and registry secrets.

## 5. Suggested first backlog

1. Resolve dependency-version alignment and clean-install behavior without changing unrelated manifest edits.
2. Add typed API error/response shapes and normalize web errors without swallowing failures.
3. Create tests for cross-tenant access denial, registration rollback, ATS hire rollback/idempotency, seat-limit concurrency, and payroll decimal rounding.
4. Define the membership/session and tenant-aware database migration design before implementing the cookie/BFF change.
5. [In progress] Replace frontend storage-based auth guard with BFF/cookie session (initial Next.js BFF added) and then rebuild features incrementally against stable API contracts.
6. Add production Dockerfiles for API and web, adjust Compose, and extend CI to build and smoke-test both services.

## 6. Documentation and decision records

- Keep `docs/END_TO_END_PLAN.md` as the product roadmap; link this technical plan from it after deciding whether to replace its outdated progress statements.
- Update `CONTRIBUTING.md` only after CI commands and dependency policy have been stabilized.
- For any architecture decision that changes tenancy, authentication, payroll/legal scope, API compatibility, or deployment topology, add a short decision record before implementation.

## Scope boundary

This review inspected the checked-in BE/FE structure, representative controllers/services/entities, frontend route components and API client, migration, manifests, Dockerfile, Compose file, and contributor/product docs. It is not a security audit, legal/payroll compliance assessment, production load test, or proof that every business invariant is met. Treat the findings as code-level risks to verify with tests and domain review before release.
