# Taskflow

A full-stack Kanban app: sign up, create boards, organize work in columns and
cards, drag cards around, and filter by text, priority or assignee. Built as a
portfolio project.

## What it does

- **Authentication with credentials** — email + password sign up and log in.
  Passwords are hashed with bcrypt; sessions are stored in the database and
  kept in an `httpOnly` cookie. No OAuth. Logged-out users are redirected to
  `/login` (see `src/proxy.ts`); every Server Action re-validates the session
  and the ownership of the board it touches.
- **Boards, columns and cards** — full CRUD for all three. A new account (or a
  new board) starts with the classic **To Do / In Progress / Done** columns,
  and sign-up seeds a first board with sample cards.
- **Drag & drop** — move cards between columns and reorder them inside a
  column (powered by `@dnd-kit`). Drag & drop pauses while a filter is active,
  so a filtered view can never corrupt card ordering.
- **Filters** — search cards by text, filter by priority (Low / Medium / High)
  or by assignee.
- **Local database** — Prisma + SQLite. The `.db` file is gitignored and never
  committed.

## Stack

- **Next.js 16.5.1** (App Router, React 19.3.1, Turbopack)
- **TypeScript** (strict) + **Tailwind CSS 4.3.3**
- **Prisma 7.10.1** + **SQLite** (via `@prisma/adapter-better-sqlite3`)
- **bcryptjs** for password hashing, **@dnd-kit** for drag & drop
- **Docker** — multi-stage `node:20-alpine` image + Compose

## Run locally

```bash
npm install
npx prisma migrate dev   # creates dev.db and applies the migration
npm run dev              # http://localhost:3000
```

Other useful commands: `npm run build`, `npm run lint`, `npm run db:studio`
(Prisma Studio), `npm run db:deploy` (apply migrations without creating new
ones, e.g. in production).

> **Note:** `prisma.config.ts` holds the datasource URL (Prisma 7 no longer
> accepts `url` in `schema.prisma`). `DATABASE_URL` defaults to
> `file:./dev.db`; override it in `.env` if needed (see `.env.example`).

## Run with Docker

```bash
docker compose up --build
# app at http://localhost:3000
```

The entrypoint runs `prisma migrate deploy` and then starts the production
server. The SQLite file lives in the named volume `taskflow-data`
(`DATABASE_URL=file:/data/taskflow.db`), so boards survive container restarts.

## Architecture decisions

- **Server Actions over a REST API** — all mutations are Server Actions in
  `src/lib/actions.ts`; the Kanban UI is a client component that calls them
  directly, with `revalidatePath` keeping the board fresh.
- **Database-backed sessions** — a random token in an `httpOnly` cookie,
  validated against a `Session` row on every request, so sessions can be
  revoked by deleting the row.
- **Positions, not linked lists** — cards and columns carry an integer
  `position`; moves re-number positions inside a transaction, which keeps
  ordering simple and consistent.
- **One board per user, no sharing (yet)** — every query is scoped by
  `userId`, so users only ever see their own boards.

## What I would do next

- Board sharing / collaboration with roles (viewer, editor).
- Due dates, labels and card comments.
- Real-time updates (e.g. polling or WebSockets) when a board is shared.
- Password reset via email and a "remember me" option.
- Automated tests (Vitest + Playwright) for the board flows.
