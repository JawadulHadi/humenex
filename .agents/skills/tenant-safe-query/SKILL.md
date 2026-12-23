---
name: tenant-safe-query
description: Write tenant-isolated data access for Humenex. Use for any DB read/write touching business data.
---

# Tenant-Safe Query (Humenex)

Every business record belongs to a tenant. Cross-tenant access is a critical defect.

## Rules

- `tenantId` comes from `@CurrentUser() user` (JWT) — **never** from request body/query/params.
- Every entity/table for business data includes `tenantId` (indexed).
- Every read filters by `tenantId`: `find({ where: { tenantId, ... } })`.
- Every point read includes both ids: `findOne({ where: { id, tenantId } })`; return 404 if missing.
- Every write sets `tenantId` server-side: `create({ tenantId, ...dto })`.
- Joins/relations must not bypass tenant scope. When fetching related records, re-scope by tenant.
- Exports/reports/jobs/webhooks must carry tenant context and enforce scope.
- Add tests for "cannot access other tenant's record" on sensitive endpoints (payroll, people, employees).

## Anti-patterns (do NOT do)

- `findOne({ where: { id } })` without tenantId.
- Accepting `tenantId` in a DTO.
- Returning records then filtering in memory across tenants.
