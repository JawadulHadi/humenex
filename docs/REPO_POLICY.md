# Repo Policy

## Branching & delivery
- `main` is protected. **No direct pushes to `main`.**
- All changes go through a feature branch + Pull Request.
- PR must pass CI checks before merge.
- Prefer squash merge with a clear commit message.

## Branch naming
- `feat/<scope>-<short-desc>`
- `fix/<scope>-<short-desc>`
- `chore/<scope>-<short-desc>`
- `docs/<scope>-<short-desc>`

## Environments
- **dev**: local/dev config (`.env.development.example`), Docker Postgres, migrations run manually.
- **prod**: secrets managed outside git (`.env.production.example` as template only), `DB_SYNCHRONIZE=false`, migrations run as deploy step.

## Required checks (target)
- install/lint/typecheck/build
- migrations apply on clean DB
- tests (unit + integration) for tenant isolation and transactional flows
