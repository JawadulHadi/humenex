# Contributing to Humenex

Thanks for your interest in contributing to Humenex.

## Getting started

1. Fork the repository and clone your fork.
2. Create a branch from `main`:
   ```bash
   git checkout -b feat/your-change
   ```
3. Install dependencies and run the app:
   ```bash
   docker compose up -d
   cp .env.example .env
   npm install
   npm run start:dev
   ```
4. Make your changes, then verify:
   ```bash
   npm run build
   ```
5. Commit with a clear message and open a Pull Request.

## Branch & commit conventions

- Branches: `feat/*`, `fix/*`, `chore/*`, `docs/*`
- Commits: concise, imperative (e.g. `feat(hrms): add leave approval flow`)
- Keep PRs focused and small when possible.

## Development guidelines

- Follow existing NestJS module structure (`module / controller / service / dto / entities`).
- Keep all business data **tenant-scoped** (`tenantId`) and enforce plan/role guards.
- Use DTOs + `class-validator` for request validation.
- Do not commit secrets or `.env` files.
- For schema changes, prefer migrations (do not rely on `synchronize` outside local dev).

## Reporting issues

- Use GitHub Issues.
- Include reproduction steps, expected vs actual behavior, and logs (redact secrets).

## Security

Please do not open public issues for security vulnerabilities. See [SECURITY.md](./SECURITY.md).
