# Humenex Web

<div align="center">
  <img src="../docs/assets/humenex-mark.svg" alt="Humenex" width="96" />
</div>

Next.js frontend for **Humenex** (Unified Workforce OS). The web app uses a same-origin BFF layer for auth/session handling and proxies workspace API requests to the NestJS backend.

## Stack

- Next.js (App Router)
- React + TypeScript
- Tailwind CSS
- BFF route handlers (`src/app/api/*`) for cookie-based auth/session

## Local Development

1. Start the API and PostgreSQL from the repo root (see root `README.md`).
2. Create env file:

```bash
cp .env.example .env.local
```

3. Install and run:

```bash
npm ci
npm run dev -- --port 3001
```

Open `http://localhost:3001`.

## Environment

- `API_UPSTREAM_URL` - server-side upstream NestJS API base (example: `http://localhost:3000/api`)

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Notes

- Auth is handled via HttpOnly cookies through Next.js BFF routes.
- The browser does not store access/refresh tokens in `localStorage`.
- Keep UI changes aligned with the root product and architecture docs.
