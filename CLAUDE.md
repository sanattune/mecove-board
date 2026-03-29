# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**meCove Board** — a minimal Kanban board for a small team (~7-8 people), live at `jam.letsattune.com`. Emphasis on speed and clarity over features. See `.llm/prd.md` for the full PRD and `docs/decisions.md` for all finalized project decisions.

## Tech Stack

- **Next.js 15** (App Router) + **TypeScript**
- **Tailwind CSS** + **shadcn/ui** — minimal aesthetic, dark mode via class strategy
- **Auth.js v5** (next-auth@beta) — Google OAuth only
- **Prisma** + **PostgreSQL** (Neon hosted)
- **dnd-kit** — drag & drop on Main Board only
- **Vitest** — unit testing

## Commands

```bash
pnpm dev                      # Development server
pnpm build                    # Production build
pnpm lint                     # ESLint + TypeScript
pnpm test                     # Vitest unit tests
pnpm test:ui                  # Vitest UI
npx prisma migrate dev        # Run DB migrations
npx prisma generate           # Regenerate client after schema changes
npx prisma studio             # DB browser UI
npx prisma migrate reset      # Reset DB (dev only)
```

## Environment Variables

Template in `.env.local.example`. Required in `.env.local`:

```
DATABASE_URL="postgresql://..."

GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
AUTH_SECRET="..."

NEXTAUTH_URL="http://localhost:3000"

TRUSTED_DOMAINS="letsattune.com,mecove.com"
```

## Architecture

### Three Boards + Views

| Route | Shows | Interaction |
|-------|-------|-------------|
| `/board` | TASK, SUBTASK | Full: create, edit, drag/drop, stuck |
| `/features` | FEATURE | Edit metadata; status auto-calculated |
| `/epics` | EPIC | Edit metadata; status auto-calculated |
| `/hierarchy` | All types in tree | Expand/collapse, inline edit, keyboard nav |
| `/archive` | Archived items | Browse and restore |

Items only appear on their designated board — TASK/SUBTASK on Main, FEATURE on Feature Board, etc.

### Navigation

- **Top tabs** — Main Board | Features | Epics | Hierarchy
- **Sidebar** — User management, Archive, Settings

### Work Item Hierarchy

```
EPIC → FEATURE → TASK → SUBTASK
```

Soft hierarchy — all parent links optional. Fields: `id`, `title`, `description`, `type`, `status`, `assigneeUserId`, `createdByUserId`, `parentTicketId`, `featureId`, `epicId`, `sortOrder`, `archived`, `isStuck`, `stuckReason`.

### Status Values & UI Labels

| Internal | UI Label |
|----------|----------|
| BACKLOG | Dreaming |
| TODO | Lets do |
| IN_PROGRESS | Doing |
| CHECKING | Checking |
| DONE | Done |

**Auto-calculation** (Feature/Epic status derived from children):
- All BACKLOG → BACKLOG
- All TODO → TODO
- Any IN_PROGRESS or CHECKING, or mixed → IN_PROGRESS
- All DONE → DONE

### Authentication

- Google OAuth via Auth.js v5
- **Trusted domains** (`@letsattune.com`, `@mecove.com`) → auto full access
- **External users** → PENDING status, shown restricted page, no board access
- Trusted users can approve/revoke externals via `/settings/users`

### Key Behaviors

- **Quick create**: inline at bottom of each column; title only; defaults to `type=TASK`, `status=TODO`
- **Archive not delete**: archived items hidden from all boards, visible in `/archive`
- **Stuck flag**: subtle badge on card; optional reason in side panel; rolls up hierarchy
- **Side panel**: all ticket editing happens in right-side panel (board stays visible)
- **Drag & drop**: between columns (changes status) + reorder within columns (persisted `sortOrder`)
- **Comments**: flat, no threading, basic markdown rendering (no @mentions)
- **Hierarchy keyboard**: `Enter` = new sibling, `Tab` = new child, `Shift+Tab` = outdent

### Out of Scope

Notifications, roles/permissions beyond trusted/external, multiple boards, tags, deadlines, reports, realtime sync.

## Implementation Phases

See `docs/phases.md` for full phase breakdown and progress tracking.
