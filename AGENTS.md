# AGENTS.md — ShipMUI Lite

Instructions for AI coding agents working in this repository. Read this before changing code.

## What this is

ShipMUI Lite is the free, MIT-licensed starter of ShipMUI: a TypeScript pnpm monorepo.

- `packages/shared` (`@shipmui/shared`): Zod schemas and DTO types shared by the API and the web app. **Zod is its only runtime dependency.**
- `apps/api` (`@shipmui/api`): Express 5 + TypeScript + Prisma 7 (driver adapter `@prisma/adapter-pg`) + PostgreSQL.
- `apps/web` (`@shipmui/web`): React 19 + Vite + Material UI 9 + TanStack Query + React Hook Form.

## Architecture invariants

1. **User scoping is mandatory.** Every resource owned by a user (e.g. `Item`) has an `ownerId`. Always filter by `ownerId: currentUser(req).id`; for single-record reads use `findFirst({ where: { id, ownerId } })`, never `findUnique({ where: { id } })` alone. Return 404 for records owned by someone else.
2. **Authentication is a stateless JWT** (`modules/auth/tokens.ts`) stored in the httpOnly `shipmui_lite_token` cookie; `Authorization: Bearer <token>` is also accepted. Protect routes with `requireAuth` and read the user with `currentUser(req)`.
3. **Shared contracts first.** Request validation schemas and response DTO types live in `packages/shared/src/schemas.ts` / `types.ts`. The API validates with them; the web app reuses the same schemas for forms. Never duplicate a schema in the web app.
4. **Errors**: throw `AppError` helpers (`badRequest`, `unauthorized`, `notFound`, `conflict`, …) from `apps/api/src/lib/errors.ts`. The centralized error handler formats `{ error: { code, message, details? } }`.
5. **Validation**: use `validate(schema)` for bodies and `validate(schema, "query")` for query strings; read parsed queries with `validatedQuery<T>(res)` (Express 5 exposes `req.query` as a getter). Normalize route params with `param(req, "name")`.
6. **Secrets**: never commit `.env`. Add new variables to `config/env.ts` (Zod) and `apps/api/.env.example`.
7. **Prisma 7**: the connection URL is in `apps/api/prisma.config.ts`; the client is generated to `apps/api/src/generated/prisma` (gitignored). After schema changes run `pnpm db:generate` and create a migration with `pnpm --filter @shipmui/api exec prisma migrate dev --name <name>`.
8. **Language**: all code, comments, docs and UI copy are in English.
9. **Do not edit** generated files in `apps/api/src/generated/` or `dist/`.

## Workflow for a new feature

1. Add shared Zod schemas and types in `packages/shared`; run `pnpm --filter @shipmui/shared build`.
2. Update `schema.prisma` if persistence changes; generate + migrate.
3. Add the API module under `apps/api/src/modules/<domain>/` and mount it in `app.ts`.
4. Add the web page under `apps/web/src/pages/`, register the route in `App.tsx` and add navigation in `layouts/AppShell.tsx` (`NAV`).
5. Add tests (Vitest) next to the code.
6. Run the verification commands below.

## Verification commands (all must exit 0)

API integration tests need PostgreSQL: `docker compose up -d`.

```bash
pnpm install
pnpm --filter @shipmui/api db:generate
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

## Skills

| Skill | Use when |
| --- | --- |
| `skills/add-crud-module` | Adding a new user-scoped resource end to end |
