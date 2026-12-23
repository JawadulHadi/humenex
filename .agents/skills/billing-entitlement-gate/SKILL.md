---
name: billing-entitlement-gate
description: Gate a Humenex feature by subscription plan/module entitlement. Use when adding or changing premium features.
---

# Billing / Entitlement Gating (Humenex)

Humenex is monetized via plans. Gating is server-side and mandatory.

## Source of truth

- Plan catalog: `src/modules/billing/plans.catalog.ts` (`code`, `modules`, `seatLimit`, features).
- Enforcement: `BillingService.assertModuleEnabled(tenantId, module)` and `BillingService.getSubscriptionForTenant`.
- Subscription state: `subscriptions` table (`planCode`, `status`, `seats`, period).

## Rules

- **Never** gate on the client. Always enforce in the service (and/or guard) on the server.
- Module-level gate: call `assertModuleEnabled(tenantId, 'hrms'|'ats'|'lms'|'payroll')` at the start of gated service methods.
- Seat/usage limits: check active counts vs plan limits before creating seats/employees/resources.
- Upgrade path: `POST /api/billing/change-plan` (owner/admin). Real payments go through Stripe (webhook is source of truth) — do not mark active without confirmed payment in production.
- When adding a new gated capability, update `plans.catalog.ts` and document it in `docs/END_TO_END_PLAN.md`.

## Example

```ts
await this.billing.assertModuleEnabled(tenantId, 'payroll');
// ...then perform the tenant-scoped operation
```

## Errors

- Use `BadRequestException`/`ForbiddenException` with a clear "upgrade plan" message (see existing service pattern).
