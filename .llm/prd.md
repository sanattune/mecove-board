# 🌱 Minimal Team Kanban — Soul PRD (Final)

---

## 1. Why this exists

Most tools try to manage work.

This tool exists to **let work flow**.

The real problem is not lack of features.
The real problem is friction:

* too many steps
* too much thinking before doing
* too much structure before clarity

This product removes:

* hesitation
* ceremony
* over-design

And replaces it with:

* speed
* clarity
* natural structure

---

## 2. Product in one line

A fast, minimal workspace where a small team can think, structure, and execute work without process getting in the way.

---

## 3. Core Principles

* Less clicks > more features
* Flow > control
* Speed > completeness
* Defaults > configuration
* Structure emerges, not enforced

---

## 4. Users

* Small team (~5 users)
* Everyone trusted
* No roles or hierarchy

---

## 5. Authentication & Access

### Login

* Google login only (Auth.js)

### Access Model

#### Trusted Domain Users

* Emails from configured domain
* Full access automatically

#### External Users

* Can log in
* Default status: PENDING
* No board access

### Restricted Experience

* Show a quirky story page
* No access to any board
* No navigation beyond this page

### Approval System

* Trusted users can approve/revoke external users
* Only external users manageable
* Simple list UI

---

## 6. Boards Architecture

There are 3 boards:

### 6.1 Main Board (Execution)

* Shows: TASK, SUBTASK
* Full interaction:

  * create
  * edit
  * assign
  * drag & drop
  * mark stuck

### 6.2 Feature Board (Derived)

* Shows: FEATURE
* Editable metadata
* No drag/drop
* Status auto-calculated

### 6.3 Epic Board (Derived)

* Shows: EPIC
* Editable metadata
* No drag/drop
* Status auto-calculated

---

## 7. Visibility Rules

* TASK/SUBTASK → Main Board only
* FEATURE → Feature Board only
* EPIC → Epic Board only

---

## 8. Status & Lanes

### Fixed Status (Internal)

* BACKLOG
* TODO
* IN_PROGRESS
* CHECKING
* DONE

### UI Labels

* BACKLOG → Dreaming
* TODO → Lets do
* IN_PROGRESS → Doing
* CHECKING → Checking
* DONE → Done

### Rules

* Fixed (not configurable)
* Free movement across lanes

---

## 9. Ticket Model

Fields:

* id
* title (required)
* description (optional)
* type (EPIC, FEATURE, TASK, SUBTASK)
* status
* assigneeUserId (optional)
* createdByUserId
* parentTicketId (optional)
* featureId (optional)
* epicId (optional)
* createdAt
* updatedAt
* sortOrder
* archived (boolean)

---

## 10. Hierarchy Rules

Soft hierarchy:

* EPIC → FEATURE → TASK → SUBTASK

Rules:

* No strict enforcement
* All links optional

---

## 11. Status Calculation

### Feature

* All BACKLOG → BACKLOG
* All TODO → TODO
* Any IN_PROGRESS or CHECKING → IN_PROGRESS
* All DONE → DONE
* Mixed → IN_PROGRESS

### Epic

* Same logic using features

---

## 12. Stuck Flag

* Boolean flag
* Optional reason
* Badge visible on UI

### Behavior

* Appears on all boards
* Rolls up hierarchy

---

## 13. Core Features

### Create Ticket

* Inline quick create
* Only title required
* Defaults:

  * type = TASK
  * status = TODO

### Edit Ticket

* Modal or side panel
* Editable fields:

  * title
  * description
  * type
  * assignee
  * links
  * status
  * stuck flag

### Move Ticket

* Drag & drop (Main Board only)
* Persist order

### Archive

* Archive instead of delete
* Hidden from boards

---

## 14. Comments

Supported on:

* TASK
* FEATURE
* EPIC

Fields:

* id
* entityId
* entityType
* text
* createdBy
* createdAt

No threading

---

## 15. Hierarchy View (Critical)

Purpose:

* Think
* Structure
* Plan

### Layout

Epic
Feature
Task
Subtask

### Behavior

* Expand/collapse
* Inline edit
* Add child/sibling

### Inline Add

* * Add row under any node
* Enter to create
* Auto-focus next

### Keyboard

* Enter → sibling
* Tab → child
* Shift+Tab → outdent

---

## 16. Filtering & Search

* Filter by assignee
* Filter by type
* Search by title

---

## 17. Permissions

All full-access users can:

* create
* edit
* move
* archive
* comment

---

## 18. UI Design

* White background
* Black text
* Minimal accent colors
* Monaco-style typography
* No heavy shadows

---

## 19. Tech Stack

* Next.js (App Router)
* TypeScript
* Tailwind CSS
* Auth.js (Google)
* Prisma
* PostgreSQL (Neon)
* dnd-kit

---

## 20. Out of Scope

* notifications
* roles/permissions
* multiple boards
* tags
* deadlines
* reports
* realtime sync

---

## 21. Acceptance Criteria

* Google login works
* Domain users auto access
* External users restricted
* Approval system works
* Tasks created <10 sec
* Drag/drop works
* Hierarchy view works
* Status calculation correct
* Stuck works
* UI clean

---

## 22. Final Principle

This is not a productivity tool.

This is a clarity tool.
