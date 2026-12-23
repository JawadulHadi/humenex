# Contributing to Humenex

## Before you start

Read [AGENTS.md](./AGENTS.md), [the product roadmap](./docs/END_TO_END_PLAN.md), and [the architecture review and BE/FE rebuild plan](./docs/ARCHITECTURE_REBUILD_PLAN.md). The rebuild plan describes current risks and intended direction; it is not a claim that the rebuild is complete.

## Local development

Prerequisites: Node.js 20 or newer, npm, and Docker with Compose. The API and web app have separate npm manifests and lockfiles. Install each package from its own directory:

```sh
npm ci --include=dev --legacy-peer-deps
cd web
npm ci --include=dev
cd ..
```

The API package currently needs legacy peer resolution because its declared NestJS/TypeORM dependency versions are not aligned. Resolve the dependency set and regenerate the lockfile before removing that install flag. Do not use `npm install` for routine CI-equivalent checks because it can rewrite lockfiles.

Start the local PostgreSQL service, create a local environment file, and run the API:

```sh
docker compose up -d --pull always
cp .env.example .env
npm run migration:run
npm run start:dev
```

The API defaults to port 3000 and uses `/api`; Swagger is at `/api/docs`. Configure `DB_HOST=localhost` for a host-run API. Never use real credentials in local examples or commit `.env` files. Use migrations; do not enable `DB_SYNCHRONIZE` against persistent or production data.

Run the web app in another terminal:

```sh
cd web
npm run dev
```

Set `NEXT_PUBLIC_API_URL` to the API base URL if it differs from `http://localhost:3000/api`.

## Verification

Run checks from each package directory:

```sh
npm test -- --passWithNoTests --runInBand
npm run build
npm run lint
```

```sh
cd web
npm run build
npm run lint
```

The current test suite has no discovered tests, API lint tooling is not declared in the API package, and web lint has existing errors. CI keeps the lint jobs advisory temporarily; do not treat that as a clean lint baseline. See the rebuild plan for exit gates and required test coverage. Validate Compose and build the API image with:

```sh
docker compose config --quiet
docker build --pull -t humenex-api:local .
```

The current Dockerfile builds the API only. It does not build the Next.js web app or run a complete application stack.

## Engineering guidelines

- Keep business data tenant-scoped using the tenant context derived from authentication; never trust a client-supplied tenant ID.
- Validate HTTP inputs with DTOs and enforce authentication, authorization, and plan entitlements server-side.
- Use the shared Person identity for lifecycle links; do not join domain records by email.
- Make multi-record business flows transactional and idempotent where requests can be retried.
- Add a migration for schema changes. Never edit an already-applied migration; test a clean install and an upgrade path.
- Add unit and PostgreSQL-backed integration tests for business rules, tenant isolation, and critical cross-module flows.
- Do not commit secrets or local environment files.

## Branches and pull requests

- Branches: `feat/*`, `fix/*`, `chore/*`, `docs/*`.
- Use concise imperative commits (for example, `feat(hrms): add leave approval flow`).
- Keep pull requests focused. Include behavior changes, schema/migration notes, test evidence, and documentation updates.

## Reporting issues

Use GitHub Issues for standard bugs. Include reproduction steps, expected and actual behavior, and redacted logs. Do not post vulnerability details publicly; follow [SECURITY.md](./SECURITY.md).

