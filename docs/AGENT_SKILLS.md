# Agent Skills (Humenex)

Project-specific skills/instructions for AI agents working on this repo.

## Repo instructions

- `AGENTS.md` (root) — primary agent instructions (rules, commands, workflows).
- `.github/copilot-instructions.md` — Copilot-specific instructions.
- `NAMING.md` — naming convention.
- `docs/END_TO_END_PLAN.md` — product/architecture/roadmap source of truth.

## Skills

| Skill | Path | Use when |
|---|---|---|
| add-module-feature | `.agents/skills/add-module-feature/SKILL.md` | Adding a new endpoint/feature to a module (entity+DTO+service+controller) |
| billing-entitlement-gate | `.agents/skills/billing-entitlement-gate/SKILL.md` | Gating a feature by plan/module entitlement |
| tenant-safe-query | `.agents/skills/tenant-safe-query/SKILL.md` | Any DB read/write touching tenant business data |

## Core rules (summary)

- Scope every business query by `tenantId` from JWT.
- Gate premium/module features via `BillingService.assertModuleEnabled`.
- Use `Person` as the shared identity (no email joins).
- Validate DTOs; never commit secrets; `npm run build` must pass.
