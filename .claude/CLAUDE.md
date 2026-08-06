# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Roost is a blog platform: a NestJS/GraphQL/Prisma API (`backend/`) and a React/TypeScript frontend (`frontend/`), wired together as an npm workspaces monorepo.

## Commands

Run from the repo root unless noted.

```bash
# Install deps for both workspaces
npm install

# Database setup (from backend workspace)
npm exec --workspace=backend -- prisma generate
npm exec --workspace=backend -- prisma migrate dev
npm exec --workspace=backend -- prisma db seed   # Alice/Bob, password `password123`, sample posts/comments

# Run both apps in dev mode
npm run dev
npm run dev:backend    # backend only, watch mode
npm run dev:frontend   # frontend only

# Build
npm run build:backend
npm run build:frontend
npm run start:prod --workspace=backend   # run built backend
```

Backend-only commands (run inside `backend/`, or via `npm exec --workspace=backend --`):

```bash
npm run lint            # eslint --fix
npm run format           # prettier --write
npm test                 # jest unit tests (rootDir: src, matches *.spec.ts)
npm run test:watch
npm run test:cov
npm run test:e2e         # jest --config ./test/jest-e2e.json
npx jest src/posts/posts.service.spec.ts   # run a single test file
npx jest -t "test name"                    # run tests matching a name
```

Frontend-only commands (run inside `frontend/`, or via `npm exec --workspace=frontend --`):

```bash
npm run lint     # oxlint
npm run build    # tsc -b && vite build
npm run preview
```

Apollo Sandbox is available at http://localhost:3000/graphql when the backend is running.

## Architecture

### Backend (`backend/src/`)

NestJS with a code-first GraphQL schema (Apollo Server via `@nestjs/apollo`). The schema is auto-generated into `src/schema.gql` on boot (`autoSchemaFile` in `app.module.ts`) — don't hand-edit that file.

Feature modules follow a consistent resolver → service → PrismaService pattern, each self-contained under `src/<feature>/` with its own `dto/` (inputs) and `models/` (GraphQL object types):
- `auth/` — signup/login, issues JWTs. `guards/jwt-auth.guard.ts` extends Passport's `AuthGuard('jwt')` but overrides `getRequest` to pull the request out of the GraphQL execution context (`gql-context.ts`) rather than an HTTP context — this is the piece that makes JWT auth work inside GraphQL resolvers. `current-user.decorator.ts` exposes the authenticated user to resolvers.
- `users/` — user queries only, no mutations.
- `posts/` — CRUD with slug generation (slugified from title on create/update) and ownership checks (`ForbiddenException` if `authorId` doesn't match the acting user) enforced in the service layer, not the resolver.
- `comments/` — comment queries/mutations, cascade-deleted when their post is deleted (`onDelete: Cascade` in `prisma/schema.prisma`).
- `prisma/prisma.module.ts` + `prisma.service.ts` — `PrismaService` is global; it wraps `PrismaClient` with the libSQL adapter pointed at `dev.db` (SQLite) rather than Prisma's default driver.

Protected resolvers are guarded with `JwtAuthGuard` at the mutation level; authorization (does this user own this resource) is a service-level check, not a guard.

### Database

`prisma/schema.prisma` defines three models: `User`, `Post`, `Comment`. Migrations live in `prisma/migrations/`; `prisma/seed.ts` is the seed script (wired via the `prisma.seed` key in `backend/package.json`). The SQLite file is `backend/dev.db`.

### Frontend (`frontend/src/`)

Plain React + TypeScript (Vite), no router library or GraphQL client library — routing and data fetching are both hand-rolled:
- `routes.ts` defines a closed union `Route` type (`home`, `post`, `auth`, `dashboard`, `editor`) used for manual view switching rather than a router.
- `api.ts` is the entire GraphQL client: a `request()` helper that POSTs raw GraphQL query strings to `VITE_API_URL` (defaults to `http://localhost:3000/graphql`), attaching `Authorization: Bearer <token>` when a token is passed. Each exported function (`login`, `signup`, `fetchPost`, `createPost`, etc.) mirrors one backend query/mutation and inlines its own query string — there's no codegen or shared query fragments beyond the `POST_FIELDS` string constant.
- `AuthContext.tsx` holds the JWT + current user in React context, persisted to `localStorage` under the `roost.auth` key.
- `components/` holds one component per view (`Dashboard`, `PostEditor`, `PostDetail`, `PostList`, `AuthForm`, `Nav`), each paired with a CSS module in `styles/`.

### Auth flow end-to-end

Frontend `AuthContext` calls `api.ts`'s `login`/`signup`, which hit the backend `auth` resolver; the returned JWT is stored client-side and sent as a bearer token on subsequent requests. Backend-side, `JwtAuthGuard` + `jwt.strategy.ts` validate that token per-request for any resolver decorated with the guard.
