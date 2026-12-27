<div align="center">

# ShipMUI Lite

**A free, open-source TypeScript SaaS starter kit** — React 19, Material UI 9, Express 5, Prisma 7 and PostgreSQL in an AI-ready pnpm monorepo.

[![License: MIT](https://img.shields.io/badge/License-MIT-4f46e5.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)
[![Material UI](https://img.shields.io/badge/Material%20UI-9-007fff.svg)](https://mui.com/)

[**Live Pro Demo →**](https://shipmui.vercel.app) · [**Get ShipMUI Pro →**](https://whop.com/shipmui)

</div>

---

ShipMUI Lite gives you the boring-but-critical foundation of a SaaS app, already wired together and tested: email/password authentication with JWTs, a typed API, a PostgreSQL database with migrations, and a clean Material UI dashboard with light/dark mode and a working CRUD module you can copy for your own resources.

It is intentionally small and readable, so you (or your AI coding agent) can understand every file and extend it safely.

## What's included

- **Monorepo** — pnpm workspaces: `packages/shared`, `apps/api`, `apps/web`.
- **Shared contracts** — Zod schemas and TypeScript DTO types used by both the API and the web forms.
- **Authentication** — register, login, current user and logout with a signed JWT in an `httpOnly` cookie (or `Authorization: Bearer`), bcrypt password hashing and rate limiting.
- **Items CRUD** — create, list (search, status filter, pagination), update and delete, always scoped to the signed-in user.
- **Database** — Prisma 7 + PostgreSQL, committed migrations, a `docker-compose.yml` for local Postgres and an idempotent demo seed.
- **Dashboard UI** — React 19 + Material UI 9 with a persistent light/dark toggle, responsive sidebar AppShell, login/register screens, toasts and a full Items table.
- **Production hygiene** — Helmet security headers, CORS, structured logging (pino), centralized error format, strict TypeScript and ESLint.
- **AI-ready** — `AGENTS.md` with architecture rules and a `skills/add-crud-module` skill so Cursor, Claude Code, Codex and other agents add features the right way.
- **Tested** — Vitest unit and integration tests across all three packages.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, TypeScript, Material UI 9, TanStack Query, React Hook Form, React Router |
| Backend | Node.js, Express 5, TypeScript, Zod, JWT, bcrypt |
| Database | PostgreSQL, Prisma ORM 7 |
| Tooling | pnpm workspaces, Vitest, ESLint, Docker Compose |

## Quickstart

Requirements: **Node.js 20.19+**, **pnpm 10+** and **Docker** (or any local PostgreSQL).

```bash
git clone https://github.com/rovinmendoza-2/shipmui-lite.git
cd shipmui-lite

pnpm install
cp apps/api/.env.example apps/api/.env     # set a long random JWT_SECRET
cp apps/web/.env.example apps/web/.env

docker compose up -d                      # starts PostgreSQL on localhost:5432
pnpm db:migrate                           # applies migrations
pnpm db:seed                              # optional: demo user + sample items
pnpm dev
```

- Web: http://localhost:5173
- API health: http://localhost:4000/api/health

Seeded demo account: `demo@shipmui.local` / `Password123!` — or create your own account from the Register screen.

> No Docker? Point `DATABASE_URL` in `apps/api/.env` to any PostgreSQL database and continue from `pnpm db:migrate`.

## Project structure

```text
shipmui-lite/
├── apps/
│   ├── api/                  # Express 5 API
│   │   ├── prisma/           # schema, migrations, seed
│   │   └── src/
│   │       ├── modules/auth  # register / login / me / logout (JWT)
│   │       ├── modules/items # user-scoped CRUD
│   │       └── modules/health
│   └── web/                  # React 19 + Material UI dashboard
│       └── src/
│           ├── layouts/AppShell.tsx
│           ├── pages/auth/   # Login, Register
│           └── pages/app/    # Items CRUD
├── packages/shared/          # Zod schemas + DTO types
├── skills/add-crud-module/   # Agent skill
├── AGENTS.md
└── docker-compose.yml
```

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Run API and web in watch mode |
| `pnpm build` | Build shared, API and web |
| `pnpm typecheck` | Type-check all packages |
| `pnpm lint` | Lint all packages |
| `pnpm test` | Run all tests (API tests need PostgreSQL running) |
| `pnpm db:migrate` | Create/apply Prisma migrations |
| `pnpm db:seed` | Seed the demo user and sample items |

## API overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API + database health |
| `POST` | `/api/auth/register` | Create an account and sign in |
| `POST` | `/api/auth/login` | Sign in |
| `GET` | `/api/auth/me` | Current user |
| `POST` | `/api/auth/logout` | Clear the auth cookie |
| `GET` | `/api/items` | List items (`search`, `status`, `page`, `pageSize`) |
| `POST` | `/api/items` | Create an item |
| `GET` | `/api/items/:itemId` | Get one item |
| `PATCH` | `/api/items/:itemId` | Update an item |
| `DELETE` | `/api/items/:itemId` | Delete an item |

## Build with AI agents

Open the repo in your AI editor and ask, for example: *"Add a Clients module following skills/add-crud-module"*. `AGENTS.md` tells the agent the architecture rules (shared contracts first, user-scoped queries, centralized errors), and the skill walks it through the schema, migration, API routes, UI page and tests.

## ShipMUI Lite vs. ShipMUI Pro

Lite is free forever under the MIT license. **ShipMUI Pro** is the production-ready B2B version for teams that want to launch a paid SaaS without rebuilding auth, billing and admin features.

| Feature | ShipMUI Lite (Free, MIT) | ShipMUI Pro ($79 Launch / $199 Agency) |
| --- | :---: | :---: |
| pnpm TypeScript monorepo (shared / api / web) | ✅ | ✅ |
| React 19 + Material UI 9 dashboard, light/dark mode | ✅ | ✅ |
| Express 5 + Prisma 7 + PostgreSQL | ✅ | ✅ |
| Email/password auth (JWT) | ✅ | ✅ |
| Single-user Items CRUD | ✅ | ✅ |
| `AGENTS.md` + Agent Skills | ✅ 1 skill | ✅ 6 skills + `CLAUDE.md` + `llms.txt` |
| Multi-tenant organizations & RBAC (`OWNER` / `ADMIN` / `MEMBER`) | — | ✅ |
| Team invitations | — | ✅ |
| Stripe & Paddle billing adapters + verified webhooks | — | ✅ |
| Analytics dashboard with Recharts KPIs & charts | — | ✅ |
| `Cmd+K` command palette | — | ✅ |
| CSV export | — | ✅ |
| Audit logs | — | ✅ |
| Revocable session management | — | ✅ |
| Google OAuth | — | ✅ |
| Email verification, password reset & 4 HTML email templates | — | ✅ |
| Marketing landing page with pricing & 1-click demo login | — | ✅ |
| Commercial license for client projects | Personal & commercial use (MIT) | ✅ Indie: 1 product · Agency: unlimited client projects |

<div align="center">

### 👉 [Try the Live Pro Demo](https://shipmui.vercel.app) &nbsp;·&nbsp; [Get ShipMUI Pro](https://whop.com/shipmui)

[**Indie — $79 launch special** (regular $149)](https://whop.com/checkout/plan_SbYOmJaSSH1je) &nbsp;·&nbsp; [**Agency — $199**](https://whop.com/checkout/plan_uB1W8d95VQMuf)

</div>

## License

ShipMUI Lite is released under the [MIT License](./LICENSE). ShipMUI Pro is a separate commercial product.
