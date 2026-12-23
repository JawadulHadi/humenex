# Humenex Architecture (Phase 1)

> Status: **Phase 1 rebuild in progress** (Postgres + migrations confirmed).  
> This document is the living architecture reference. It documents what is implemented now, what is being hardened in Phase 1, and the target boundaries.

---

## 1. System context

```mermaid
flowchart LR
    subgraph Users
      Owner[Owner/Admin]
      HR[HR / Recruiter / Manager]
      Employee[Employee / Learner]
    end

    subgraph Humenex["Humenex Platform (Modular Monolith)"]
      Web[Next.js Web App\nweb/]
      API[NestJS API\nsrc/]
      DB[(PostgreSQL)]
    end

    Owner --> Web
    HR --> Web
    Employee --> Web
    Web -->|HTTPS /api| API
    API -->|TypeORM + migrations| DB

    API -. planned .-> Stripe[Stripe Billing]
    API -. planned .-> Email[Email Provider]
    API -. planned .-> Storage[Object Storage]
```

## 2. Runtime/container view

```mermaid
flowchart TB
    Browser[Browser]

    subgraph Dev["Local / Dev Runtime"]
      Next[Next.js Web\n:3000/3001]
      Nest[NestJS API\n:3000 /api]
      PG[(Postgres 16\n:5432)]
    end

    Browser --> Next
    Next -->|NEXT_PUBLIC_API_URL| Nest
    Nest --> PG

    subgraph Repo["Repository"]
      SRC[src/ modular monolith]
      WEB[web/ frontend]
      MIG[src/database/migrations]
      DOCS[docs/]
    end
```

## 3. Backend module architecture (modular monolith)

```mermaid
flowchart TB
    Client[Web / API Client] --> API[/NestJS API /api/]

    subgraph APIApp["NestJS Application"]
      Common[common/\n guards, decorators, filters, dto]
      Auth[auth\n register/login/me, JWT]
      Tenants[tenants\n workspace]
      Billing[billing\n plans, subscription, usage]
      People[people\n shared Person identity]
      ATS[ats / hiring\n jobs, applications, hire]
      HRMS[hrms / people ops\n departments, employees, leave]
      LMS[lms / learning\n courses, enrollments]
      Payroll[payroll / pay\n structures, runs, payslips]
      DBMod[database/\n TypeORM + migrations]
    end

    API --> Common
    API --> Auth
    API --> Tenants
    API --> Billing
    API --> People
    API --> ATS
    API --> HRMS
    API --> LMS
    API --> Payroll

    Auth --> Tenants
    Auth --> Billing
    ATS --> HRMS
    ATS --> People
    HRMS --> Billing
    ATS --> Billing
    LMS --> Billing
    Payroll --> Billing

    DBMod --> PG[(PostgreSQL)]
    Auth --> DBMod
    Tenants --> DBMod
    Billing --> DBMod
    People --> DBMod
    ATS --> DBMod
    HRMS --> DBMod
    LMS --> DBMod
    Payroll --> DBMod
```

## 4. Domain/data model (current)

```mermaid
erDiagram
    TENANT ||--o{ USER : has
    TENANT ||--o| SUBSCRIPTION : has
    TENANT ||--o{ PERSON : owns
    TENANT ||--o{ DEPARTMENT : owns
    TENANT ||--o{ EMPLOYEE : owns
    TENANT ||--o{ JOB : owns
    TENANT ||--o{ APPLICATION : owns
    TENANT ||--o{ COURSE : owns
    TENANT ||--o{ ENROLLMENT : owns
    TENANT ||--o{ SALARY_STRUCTURE : owns
    TENANT ||--o{ PAYROLL_RUN : owns
    TENANT ||--o{ PAYSLIP : owns

    PERSON ||--o{ EMPLOYEE : "linked as"
    PERSON ||--o{ APPLICATION : applies
    PERSON ||--o{ ENROLLMENT : learns

    DEPARTMENT ||--o{ EMPLOYEE : contains
    EMPLOYEE ||--o{ LEAVE_REQUEST : requests
    EMPLOYEE ||--o{ SALARY_STRUCTURE : paid_by
    EMPLOYEE ||--o{ PAYSLIP : receives

    JOB ||--o{ APPLICATION : receives
    COURSE ||--o{ ENROLLMENT : has
    PAYROLL_RUN ||--o{ PAYSLIP : generates

    TENANT {
      uuid id PK
      string name
      string slug UK
      enum planCode
      enum status
      int seatLimit
    }
    USER {
      uuid id PK
      uuid tenantId FK
      string email UK
      string role
      string passwordHash
    }
    SUBSCRIPTION {
      uuid id PK
      uuid tenantId FK
      enum planCode
      enum status
      int seats
    }
    PERSON {
      uuid id PK
      uuid tenantId FK
      string personType
      string firstName
      string lastName
      string email
    }
    EMPLOYEE {
      uuid id PK
      uuid tenantId FK
      uuid personId FK
      uuid departmentId FK
      string status
      string baseSalary
    }
    APPLICATION {
      uuid id PK
      uuid tenantId FK
      uuid jobId FK
      uuid personId FK
      string status
    }
    PAYROLL_RUN {
      uuid id PK
      uuid tenantId FK
      string period
      string status
    }
    PAYSLIP {
      uuid id PK
      uuid tenantId FK
      uuid payrollRunId FK
      uuid employeeId FK
      decimal grossPay
      decimal netPay
    }
```

## 5. Key flows

### 5.1 Workspace registration (monetization entry)

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Web as Next.js Web
    participant API as Auth API
    participant DB as PostgreSQL

    User->>Web: Submit workspace registration
    Web->>API: POST /api/auth/register
    API->>DB: BEGIN TRANSACTION
    API->>DB: Validate unique email + slug
    API->>DB: Create tenant
    API->>DB: Create subscription (plan/seat limit)
    API->>DB: Create owner user (hashed password)
    API->>DB: COMMIT
    API-->>Web: Access token + refresh token JSON + user + tenant
    API-->>Web: Set HttpOnly refresh cookie
    Web->>Web: Store returned tokens in localStorage (current frontend)
    Web-->>User: Workspace ready
```

### 5.2 Flagship hire flow (ATS -> People Ops)

```mermaid
sequenceDiagram
    autonumber
    actor HR as HR/Recruiter
    participant Web
    participant ATS as ATS Service
    participant HRMS as HRMS Service
    participant DB as PostgreSQL

    HR->>Web: Click Hire on application
    Web->>ATS: POST /api/ats/applications/:id/hire
    ATS->>DB: Load application + job (tenant-scoped)
    ATS->>ATS: Check entitlements (ats + hrms)
    ATS->>DB: BEGIN TRANSACTION
    ATS->>HRMS: Create employee for personId
    HRMS->>DB: Insert employee (tenant/person scoped)
    ATS->>DB: Mark application HIRED
    ATS->>DB: COMMIT
    ATS-->>Web: application + employee
```

### 5.3 Payroll run

```mermaid
sequenceDiagram
    autonumber
    actor PayrollAdmin as Payroll/Admin
    participant Web
    participant Payroll as Payroll Service
    participant DB as PostgreSQL

    PayrollAdmin->>Web: Create pay run (period)
    Web->>Payroll: POST /api/payroll/runs
    Payroll->>DB: Check plan entitlement + duplicate period
    Payroll->>DB: Load salary structures (tenant-scoped)
    Payroll->>DB: BEGIN TRANSACTION
    Payroll->>DB: Create payroll_run
    Payroll->>DB: Create payslips (calculated)
    Payroll->>DB: Mark run PROCESSED (MVP) / finalize (target)
    Payroll->>DB: COMMIT
    Payroll-->>Web: run + payslips
```

## 6. Phase 1 steps (documented)

| Step | Status | Notes |
|---|---|---|
| Confirm target stack: Postgres + migrations | Done | Decision confirmed; codebase aligned to NestJS + TypeORM + PostgreSQL. |
| Baseline dependency/lockfile alignment | Done | Clean install/build restored; mismatched Nest/TypeORM packages fixed. |
| Initial schema migration | Done | `20261223180000-InitialHumenexSchema` applied. |
| Tenant-safety constraints migration | Done (added) | Unique/FK constraints for tenant-owned records (`20261224013000-TenantSafetyConstraints`). |
| Transactional registration | Done | Register now creates tenant+subscription+owner user in one DB transaction. |
| Transactional hire flow | Implemented, integration test present | Employee creation and application HIRED update use one transaction; PostgreSQL CI execution is being wired. |
| Transactional payroll run | Implemented, integration test present | Run and payslip writes share a transaction; unique tenant/period index backs duplicate prevention; no approval workflow yet. |
| Refresh tokens + cookie | Partial | Token hashes, rotation/revoke and HttpOnly refresh cookie exist; refresh token is also returned in JSON and frontend stores tokens in localStorage. |
| CSRF/BFF and server-side session | Planned | Cookie is not yet the sole auth mechanism; server-side workspace/session checks still need implementation. |
| Integration tests (tenant isolation, rollback) | Present, CI integration pending | `src/integration/phase1.integration.spec.ts` covers registration, refresh, tenant separation, and duplicate payroll period; broaden rollback and cross-tenant relation checks. |

## 7. Security and tenancy rules (must hold)

- `tenantId` comes from verified auth context, never from client payload.
- Every business query is tenant-scoped.
- Cross-module links must be tenant-safe (and move toward composite FKs).
- Money uses decimal-safe arithmetic; payroll state transitions are explicit/auditable.
- Plan changes require entitlement checks; production activation requires verified billing events.
- Secrets never committed; migrations are forward-only in shared environments.

## 8. Next implementation slices

1. Add PostgreSQL CI service, apply migrations, and execute `npm run test:integration`.
2. Move frontend refresh/access tokens out of localStorage into the cookie/BFF session path, with CSRF protections.
3. Add transaction rollback, cross-tenant foreign-key, and concurrent refresh/seat-limit integration tests.
4. Harden schema with composite tenant FKs/uniques for memberships and owned relations.
5. Add payroll approval/state transitions after supported legal/currency scope is agreed.
