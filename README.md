# Humenex
## Built with care for teams who believe people systems should feel connected.
### **Humenex — where work comes together.**


**The Unified Workforce OS.**  
*One place where every people decision connects.*

Humenex brings the entire employee journey into a single, living system — from the first “hello” to a hire, from day-one onboarding to growth, learning, and pay. Instead of scattered tools and broken handoffs, Humenex gives growing teams one source of truth for their people.

> **Human + Nexus** — the nexus where people, work, and growth meet.

---

## Why Humenex

Most teams run hiring, people ops, learning, and payroll in separate silos. Data gets copied, context gets lost, and simple workflows turn into manual work.

Humenex is built differently:

- **One identity, zero re-entry** — a single person profile flows across hiring, employment, learning, and pay.
- **Workflows that hand off themselves** — an accepted offer can become an employee, an onboarding plan, a learning path, and a payroll-ready record.
- **Built to grow with you** — start lean, unlock deeper capabilities as your team scales.
- **Monetization-ready by design** — multi-tenant SaaS foundation with plans, subscriptions, and entitlement gating from day one.
- **Clarity over clutter** — opinionated defaults, real signals, and one workspace for the whole team.

## What’s inside

| Space | What it powers |
|---|---|
| **People Hub** | A shared person identity across the full lifecycle (candidate → employee → alumni). |
| **Hiring** | Roles, pipelines, applications, and decisions that flow into the team. |
| **People Ops** | Teams, roles, attendance, leave, documents, and the day-to-day rhythm of work. |
| **Learning** | Courses, enrollments, progress, and skills that grow with the role. |
| **Pay** | Salary structures, pay runs, and payslips tied to real workforce data. |
| **Workspace & Billing** | Tenant onboarding, access, roles, plans, and subscription control. |

## Current foundation (built)

- **Backend:** NestJS + TypeScript, PostgreSQL, TypeORM
- **SaaS core:** multi-tenant workspaces, JWT auth, role-based access, plan catalog & subscriptions
- **Entitlements:** plan-aware module gating (Free / Starter / Pro / Enterprise)
- **Domain APIs:** people, hiring, people ops, learning, and pay — tenant-scoped CRUD vertical slices
- **Flagship flow:** hire an applicant in one move (`POST /api/ats/applications/:id/hire`) → creates the employee record in People Ops with the same identity (no re-entry)
- **Dev-ready:** Dockerized Postgres, environment config, validated build

**API base:** `http://localhost:3000/api`  
**Health:** `GET /api/health`  
**API docs (Swagger):** `http://localhost:3000/api/docs`

## Quick start

### Backend (API)

```bash
docker compose up -d          # start PostgreSQL
cp .env.example .env          # configure env (DB_*, JWT_SECRET)
npm install
npm run migration:run         # apply DB migrations
npm run start:dev             # http://localhost:3000/api
```

### Frontend (Web)

```bash
cd web
cp .env.example .env.local     # NEXT_PUBLIC_API_URL=http://localhost:3000/api
npm install
npm run dev                    # http://localhost:3001 (or 3000 if API runs elsewhere)
```

> For local development, `DB_SYNCHRONIZE=true` is fine. For real environments, use migrations.

## UI building plan (the best way forward)

The product deserves a UI that feels as unified as the system behind it. The recommended approach: **an API-first, modular web app** with role-based workspaces — not a pile of disconnected screens.

### Recommended frontend approach

- **Framework:** Next.js (App Router) + TypeScript — fast, SEO-friendly for public pages, and great for app-grade dashboards.
- **UI system:** Tailwind CSS + shadcn/ui + Radix primitives — accessible, consistent, and easy to theme into a distinct Humenex brand.
- **Data layer:** TanStack Query (server state) + lightweight client state (Zustand) — predictable, cache-friendly, real-time ready.
- **Forms & validation:** React Hook Form + Zod (schemas shared/ mirrored with API DTOs).
- **Tables & workflows:** TanStack Table for dense ops views (people, payroll, pipelines) with filters, saved views, and bulk actions.
- **Charts:** Recharts/Visx for clean workforce insights.
- **Auth:** JWT session handling with refresh flow, guarded routes, role-aware navigation.
- **Quality:** Playwright (e2e) + component tests, Storybook for the design system.

### Experience structure (role-based, not module-based)

1. **Admin / Ops Console** — the command center: hiring pipelines, people directory, leave/attendance, learning, pay runs, billing & settings.
2. **Manager Workspace** — approvals, team view, hiring feedback, skill coverage, and action queues.
3. **Employee Self-Serve** — profile, leave, documents, learning, payslips, and growth in one calm view.
4. **Career Site (public)** — tenant-branded jobs page and application flow that feeds directly into hiring.
5. **Onboarding / Setup Wizard** — the monetization entry: create workspace → pick plan → invite team → first win in minutes.

### UI principles

- **One design system, many domains** — shared components, tokens, and patterns so Hiring feels like Pay feels like People.
- **Task-first navigation** — “Hire”, “Run payroll”, “Approve leave” over deep menus.
- **Dense where it should be, calm where it matters** — power tables for ops, clean surfaces for self-serve.
- **Insight, not just data** — surface what needs action (pending approvals, payroll readiness, expiring certs).
- **Responsive & accessible** — desktop-first for ops, mobile-ready for approvals/self-serve (PWA-ready later).

### Build sequence (UI)

1. **Design foundation:** brand tokens, layout shell, auth screens, app navigation.
2. **Workspace onboarding:** signup → plan selection → workspace setup (the revenue path).
3. **People Ops + Hiring first:** the core SMB wedge (directory, leave, jobs, pipeline).
4. **Pay + Learning:** high-value Pro surfaces (pay runs, payslips, courses, progress).
5. **Self-serve + career site:** employee portal and public hiring page.
6. **Polish:** dashboards, notifications, saved views, dark mode, performance.

## Product direction

Humenex is being shaped around the moments that matter most in the people lifecycle:

- **Hire to onboard** — turn a “yes” into a ready employee, automatically.
- **Time to pay** — let real attendance and leave flow into accurate pay.
- **Role to growth** — connect skills and learning to where people are going next.
- **One timeline** — see the full story of a person, with the right permissions.

## Roadmap & docs

- [Architecture review and BE/FE rebuild plan](./docs/ARCHITECTURE_REBUILD_PLAN.md) — current-state findings, target architecture, phased rebuild, and release gates
- [End-to-End Plan](./docs/END_TO_END_PLAN.md) — vision, packaging, architecture, and product roadmap
- [Agent Guide](./docs/AGENT_SKILLS.md) — instructions/skills for contributors and coding agents
- [Contributing](./CONTRIBUTING.md) — how to contribute
- [Security](./SECURITY.md) — reporting and security notes
- [Changelog](./CHANGELOG.md) — releases

## Status

**v0.1.0 foundation** — core platform, tenancy, billing, and domain APIs are in place. The next leap is the UI and the flagship hire-to-onboard flow.

---

Built with care for teams who believe people systems should feel connected.  
**Humenex** — where work comes together.
