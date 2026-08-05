---
name: run
description: Launches the Roost app (NestJS/GraphQL backend + React/Vite frontend) for local development and verifies it's working. Use when asked to run, start, launch, preview, or confirm a change works in the Roost app.
---

# Run Roost

## First-time setup (skip if already done)

```bash
npm install   # from repo root — installs both workspaces
npm exec --workspace=backend -- prisma generate
npm exec --workspace=backend -- prisma migrate dev
npm exec --workspace=backend -- prisma db seed
```

Seeding creates two users — `alice@roost.dev` / `bob@roost.dev`, both password `password123` — plus sample posts and comments. If `backend/dev.db` already exists, setup is done; skip straight to launching.

## Launch

```bash
npm run dev
```

This runs backend (NestJS, watch mode) and frontend (Vite) concurrently via `concurrently`. Give it a few seconds to boot.

- Backend / GraphQL: **http://localhost:3000/graphql** (Apollo Sandbox)
- Frontend: Vite prints its own URL on startup, normally **http://localhost:5173**

To run one side only: `npm run dev:backend` or `npm run dev:frontend`.

## Verify it's working

- Hit the GraphQL endpoint directly, e.g.:
  ```bash
  curl -s -X POST http://localhost:3000/graphql \
    -H 'Content-Type: application/json' \
    -d '{"query":"{ posts { id title } }"}'
  ```
- Or open the frontend URL in a browser and log in with `alice@roost.dev` / `password123` to exercise the authenticated flows (dashboard, post editor).

## Stopping

`npm run dev` runs in the foreground — Ctrl-C stops both. If a backend/frontend process was backgrounded during a session (`&` + `disown`), find and kill it by port instead of assuming a PID:

```bash
lsof -ti:3000 -sTCP:LISTEN | xargs kill   # backend
lsof -ti:5173 -sTCP:LISTEN | xargs kill   # frontend
```
