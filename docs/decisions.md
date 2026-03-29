# Project Decisions

All key decisions made during initial project planning (2026-03-29).

## Infrastructure

| Topic | Decision | Notes |
|-------|----------|-------|
| Hosting | Vercel | Account to be created |
| Database | Neon Postgres | Serverless, free tier, great Vercel integration |
| ORM | Prisma | Schema-first, type-safe |
| Package manager | pnpm | Fast, disk-efficient |
| Domain | jam.letsattune.com | Fun/lively subdomain |

## Tech Stack

| Topic | Decision | Notes |
|-------|----------|-------|
| Framework | Next.js 15 (App Router) | Latest stable |
| Language | TypeScript | Strict mode |
| Node.js | v20 LTS | |
| Styling | Tailwind CSS + shadcn/ui | Class-based dark mode strategy |
| Drag & Drop | dnd-kit | @dnd-kit/core, @dnd-kit/sortable |
| Auth | Auth.js v5 (next-auth@beta) | Google OAuth provider |
| Testing | Vitest + @testing-library/react | From day one |

## Authentication & Access

| Topic | Decision |
|-------|----------|
| Auth provider | Google OAuth only |
| Trusted domains | `@letsattune.com` (primary), `@mecove.com` (secondary) |
| Auto-trust | Emails from trusted domains get full access automatically |
| External users | PENDING status by default, no board access |
| Story page | Simple placeholder "access pending" page for restricted users |
| Approval | Trusted users can approve/revoke external users |

## UI & UX

| Topic | Decision | Notes |
|-------|----------|-------|
| Dark mode | Toggle | Class strategy (not system-auto) |
| Edit UX | Side panel | Slides from right, board stays visible |
| Navigation | Top tabs + sidebar | Tabs: Main\|Features\|Epics\|Hierarchy; Sidebar: Settings\|Archive |
| Columns | All 5 always visible | Dreaming, Lets do, Doing, Checking, Done |
| Assignee display | Avatar only | Google profile photo, circular |
| Quick create | Bottom of each column | Inline input per column |
| Stuck flag | Subtle badge | Small badge on card, not alarming |
| Hierarchy view | Separate full page | Not a panel |
| Archive | Dedicated page | Browse + restore archived items |
| Story page | Simple placeholder | "Access pending" — make quirky later |
| Responsive | Basic responsive | Desktop-first, works on mobile |
| State persistence | Always start fresh | No remembered filters/board on revisit |

## Interactions

| Topic | Decision |
|-------|----------|
| Drag & drop | Between columns (change status) + reorder within column |
| Comments | Basic markdown, no @mentions |

## Development Process

| Topic | Decision |
|-------|----------|
| Git | Simple branching — main + feature branches as needed |
| Build approach | Incremental phases (0 through 6) |
| Testing | Vitest unit tests from Phase 0 |
