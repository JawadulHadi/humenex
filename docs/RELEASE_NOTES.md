# Release Notes

## v0.2.0 (2026-12-25)

### Summary
This release moves Humenex closer to a usable Unified Workforce OS MVP by connecting core module workflows end-to-end (People, HRMS, ATS, LMS, Payroll) and hardening the web/API integration.

### Highlights

#### Product / Workflow
- Unified lifecycle foundation: shared `Person` identity across hiring, people ops, learning, and payroll
- ATS hiring workflow improvements (status transitions, hire flow, detail/update endpoints)
- HRMS leave and employee management actions (details, filters, status updates)
- LMS course operations expanded (detail/update, enrollment filters, progress/status updates)
- Payroll run operations expanded (detail, payslip detail, status transitions, run totals summary)

#### Learning Catalog
- Built-in sample course seeding (software development, engineering basics, workplace/security)
- Course import endpoint + UI support for JSON and CSV (CSV parsed in UI)

#### Platform / Security
- Next.js BFF auth/session layer with HttpOnly cookies (browser no longer stores tokens in localStorage)
- Tenant-scoped API behavior reinforced with validation and entitlement checks
- PostgreSQL CI integration (service + migrations + integration tests)

#### Developer Experience
- Product-focused README and Wiki
- Branding assets (SVG banner/mark)
- CI/build fixes (dependency manifest/lockfile alignment)

### Validation
- API build passes (`npm run build`)
- API tests pass (`npm test -- --runInBand`)
- Web build passes (`npm run build --prefix web`)

### Known Next Steps
- Pagination and richer audit logs
- Stronger auth hardening (CSRF/rate limiting/CORS production tuning)
- Billing provider integration (Stripe)
- Deeper onboarding automation and reporting
