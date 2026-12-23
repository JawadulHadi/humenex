---
name: add-module-feature
description: Add a new feature/endpoint to a Humenex NestJS module (entity, DTO, service, controller) with tenant scoping and plan gating.
---

# Add a Module Feature (Humenex)

Use this when adding a new endpoint or capability to an existing module (HRMS/ATS/LMS/Payroll/etc.).

## Checklist

1. **Plan alignment** — confirm the feature maps to `docs/END_TO_END_PLAN.md` and note which plan tier it belongs to.
2. **Entity** (`src/modules/<mod>/entities/*.entity.ts`)
   - Extend `BaseEntity` (id/createdAt/updatedAt).
   - Include `tenantId` (uuid, indexed). Add FKs/relations as needed.
   - Use snake_case table name (plural).
3. **DTO** (`src/modules/<mod>/dto/*.dto.ts`)
   - class-validator decorators; never accept `tenantId` from the client.
4. **Service** (`*.service.ts`)
   - Inject repository + `BillingService` when the module is plan-gated.
   - Call `await this.billing.assertModuleEnabled(tenantId, '<module>')` for gated operations.
   - Always filter by `{ tenantId, ... }`; for reads use `findOne({ where: { id, tenantId } })`.
5. **Controller** (`*.controller.ts`)
   - `@UseGuards(JwtAuthGuard)` (and `RolesGuard` + `@Roles(...)` where required).
   - Take `@CurrentUser() user: AuthUser` and pass `user.tenantId` (never body tenantId).
6. **Module wiring** — register entity in `TypeOrmModule.forFeature([...])`, import `BillingModule` if gating.
7. **Verify** — `npm run build` passes.

## Patterns

- Tenant-scoped list: `this.repo.find({ where: { tenantId }, order: { createdAt: 'DESC' } })`
- Tenant-scoped get: throw `NotFoundException` when missing.
- Cross-module identity: reference `personId` (not email).
