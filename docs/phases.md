# Implementation Phases

## Phase 0: Scaffolding & Documentation ✅ DONE
**Goal:** Initialize project, create docs, set up tooling, define data model.

- [x] Create `docs/` directory with decisions and phases
- [x] Update `CLAUDE.md` with finalized decisions
- [x] Initialize Next.js 15 project (pnpm)
- [x] Install core dependencies
- [x] Configure shadcn/ui tokens (dark mode, class strategy)
- [x] Set up Vitest
- [x] Define Prisma schema (User, Ticket, Comment)
- [x] Create `.env.local.example`

---

## Phase 1: Auth & User Management ✅ DONE
**Goal:** Google OAuth login, domain-based access control, user approval system.

- [x] Auth.js v5 config with Google provider
- [x] Route middleware (protect all app routes)
- [x] Domain auto-trust logic (`@letsattune.com`, `@mecove.com`)
- [x] Restricted/pending user page (placeholder)
- [x] User management page at `/settings/users` (approve/revoke)
- [x] App shell: header, nav tabs, dark mode toggle, avatar
- [x] ThemeProvider (light/dark, class strategy)

---

## Phase 2: Main Board ✅ DONE
**Goal:** Primary Kanban with TASK/SUBTASK, drag & drop, side panel editing.

- [x] Board layout with 5 fixed columns
- [x] Ticket card component (title, avatar, stuck badge)
- [x] Quick create (inline at bottom of each column)
- [x] Drag & drop (between columns + within column reorder)
- [x] Side panel (edit: title, description, type, assignee, status, stuck, links)
- [x] API routes: tickets CRUD + reorder

---

## Phase 3: Feature & Epic Boards ✅ DONE
**Goal:** Derived boards with auto-calculated status.

- [x] Feature Board page (FEATURE items, no drag/drop)
- [x] Epic Board page (EPIC items, no drag/drop)
- [x] Status auto-calculation from children
- [x] Stuck flag rollup from children
- [x] Side panel reuse for metadata editing

---

## Phase 4: Hierarchy View & Comments ✅ DONE
**Goal:** Tree-based planning view, inline editing, comments.

- [x] Hierarchy page (full page, Epic → Feature → Task → Subtask tree)
- [x] Expand/collapse nodes
- [x] Inline edit + inline add (child/sibling)
- [x] Keyboard shortcuts (Enter=sibling, Tab=child, Shift+Tab=outdent)
- [x] Comments in side panel (basic markdown)
- [x] Comment API routes

---

## Phase 5: Archive, Filtering & Polish ← NEXT
**Goal:** Archive page, filters, dark mode, responsive polish, nav.

- [ ] Archive page (browse + restore)
- [ ] Filter bar (assignee, type, title search per board)
- [ ] Dark mode toggle + theme provider
- [ ] Top tabs navigation (Main | Features | Epics | Hierarchy)
- [ ] Sidebar (settings, user management, archive)
- [ ] Mobile responsive adjustments
- [ ] Loading states, error boundaries

---

## Phase 6: Deploy & Configure
**Goal:** Live at jam.letsattune.com.

- [ ] Create Vercel account + project
- [ ] Connect GitHub repo to Vercel
- [ ] Set production environment variables
- [ ] Set up Neon production database
- [ ] Run migrations against production DB
- [ ] Configure `jam.letsattune.com` DNS → Vercel
- [ ] Set up Google OAuth redirect URIs for production domain
