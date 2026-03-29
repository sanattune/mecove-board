# Implementation Phases

## Phase 0: Scaffolding & Documentation ← CURRENT
**Goal:** Initialize project, create docs, set up tooling, define data model.

- [ ] Create `docs/` directory with decisions and phases
- [ ] Update `CLAUDE.md` with finalized decisions
- [ ] Initialize Next.js 15 project (pnpm)
- [ ] Install core dependencies
- [ ] Configure shadcn/ui (dark mode, class strategy)
- [ ] Set up Vitest
- [ ] Define Prisma schema (User, Ticket, Comment)
- [ ] Create `.env.local.example`

---

## Phase 1: Auth & User Management
**Goal:** Google OAuth login, domain-based access control, user approval system.

- [ ] Auth.js v5 config with Google provider
- [ ] Route middleware (protect all app routes)
- [ ] Domain auto-trust logic (`@letsattune.com`, `@mecove.com`)
- [ ] Restricted/pending user page (quirky story placeholder)
- [ ] User management page (approve/revoke external users)
- [ ] Session provider + user context

---

## Phase 2: Main Board
**Goal:** Primary Kanban with TASK/SUBTASK, drag & drop, side panel editing.

- [ ] Board layout with 5 fixed columns
- [ ] Ticket card component (title, avatar, stuck badge)
- [ ] Quick create (inline at bottom of each column)
- [ ] Drag & drop (between columns + within column reorder)
- [ ] Side panel (edit: title, description, type, assignee, status, stuck, links)
- [ ] API routes: tickets CRUD + reorder

---

## Phase 3: Feature & Epic Boards
**Goal:** Derived boards with auto-calculated status.

- [ ] Feature Board page (FEATURE items, no drag/drop)
- [ ] Epic Board page (EPIC items, no drag/drop)
- [ ] Status auto-calculation from children
- [ ] Stuck flag rollup from children
- [ ] Side panel reuse for metadata editing

---

## Phase 4: Hierarchy View & Comments
**Goal:** Tree-based planning view, inline editing, comments.

- [ ] Hierarchy page (full page, Epic → Feature → Task → Subtask tree)
- [ ] Expand/collapse nodes
- [ ] Inline edit + inline add (child/sibling)
- [ ] Keyboard shortcuts (Enter=sibling, Tab=child, Shift+Tab=outdent)
- [ ] Comments in side panel (basic markdown)
- [ ] Comment API routes

---

## Phase 5: Archive, Filtering & Polish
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
