# File-By-File Codebase Walkthrough

Open while reading:

- your editor’s file tree
- `src/lib/db.ts`
- `src/lib/data.ts`
- `src/lib/auth.ts`
- `src/app/actions.ts`
- `src/app/page.tsx`
- `src/app/cities/[slug]/page.tsx`
- `src/app/shops/[slug]/page.tsx`
- `src/app/admin/page.tsx`

This document is not just a list of files. It is a guide to reading the codebase in the right order and with the right questions.

## The 30-40 Percent Of Files That Matter Most

If you are short on time, the highest-leverage files are:

1. `src/lib/data.ts`
2. `src/lib/db.ts`
3. `src/lib/auth.ts`
4. `src/app/actions.ts`
5. `src/lib/seed.ts`
6. `src/app/cities/[slug]/page.tsx`
7. `src/app/shops/[slug]/page.tsx`
8. `src/app/admin/page.tsx`
9. `src/app/admin/duplicates/page.tsx`
10. `src/app/admin/imports/page.tsx`
11. `src/app/admin/ranking/page.tsx`
12. `src/components/shop-card.tsx`

Why these matter most:

- they define the domain center
- they define major read and write flows
- they define the operational surfaces

Many smaller files are easy to understand once these are clear.

## Recommended File Reading Order

Read in this order:

1. `src/lib/db.ts`
2. `src/lib/seed.ts`
3. `src/lib/data.ts`
4. `src/lib/auth.ts`
5. `src/app/actions.ts`
6. `src/app/page.tsx`
7. `src/app/cities/[slug]/page.tsx`
8. `src/app/shops/[slug]/page.tsx`
9. `src/app/favorites/page.tsx`
10. admin pages

Why this order:

- schema first
- realistic data second
- domain logic third
- request and permission boundaries fourth
- UI after the underlying mechanics are understood

That is exactly the reverse of how many juniors read code, and it is usually a better order.

## `src/lib/db.ts`

Purpose:

- owns database initialization and schema creation

Why it exists:

- the app needs one clear storage bootstrap boundary

What it imports:

- `better-sqlite3`
- node filesystem/path helpers

What imports it:

- `src/lib/data.ts`
- `src/lib/auth.ts`

Public API:

- `getDb()`

Hidden assumptions:

- one process-local DB connection is good enough for this app shape
- schema creation at startup is acceptable
- SQLite is enough for current concurrency/profile

Main code paths:

- connection creation
- schema bootstrap
- table/index creation

What a junior should pay attention to:

- unique constraints
- foreign keys
- indexes
- fields that clearly support future workflows

Questions to ask while reading:

- which constraints are protecting invariants?
- which indexes support common read paths?
- which tables exist mostly for operations rather than public UI?

Likely refactor later:

- extract schema definitions if schema becomes larger

## `src/lib/seed.ts`

Purpose:

- generates deterministic realistic seed data

Why it exists:

- the project needs realistic data density and messiness

What it imports:

- mostly internal helper logic and data assembly patterns

What imports it:

- `src/lib/data.ts`

Public API:

- `SEED_CITIES`
- `SEED_USERS`
- `SEED_SHOPS`
- `SEED_REVIEWS`
- `SEED_SOURCES`
- `RAW_IMPORT_RECORDS`

Hidden assumptions:

- deterministic data is better than runtime randomness for study and debugging

What a junior should notice:

- seed quality influences architecture understanding
- the seed data intentionally contains edge cases

Common misunderstanding:

- “seed data is filler”

Stronger view:

- seed data is a test harness for product realism

## `src/lib/data.ts`

Purpose:

- the central domain/service module for almost everything non-auth

Why it exists:

- to keep business and data logic out of route components

What it imports:

- DB access
- seed constants
- utility helpers
- date helpers

What imports it:

- route pages
- server actions

Public API examples:

- read functions like `getCities`, `getTopShops`, `getCityShopResults`, `getShopBySlug`
- user mutation helpers like `upsertReview`, `toggleFavorite`, `flagReview`
- admin helpers like `toggleFeatured`, `moderateReview`, `mergeDuplicate`
- system helpers like `recalculateRankings`, `runMockImport`, `refreshDuplicateCandidates`

Main internal zones:

- bootstrapping and seeding
- read queries
- user writes
- ranking logic
- import logic
- duplicate logic
- admin metrics

Hidden assumptions:

- synchronous DB operations are acceptable
- centralization is okay for MVP even though module breadth is high

What a junior should pay attention to:

- where reads end and writes begin
- which functions are “public query helpers”
- which functions are “dangerous mutators”
- how side effects chain after mutations

Likely bugs here:

- missing recomputation after a write
- forgetting to preserve linked data during merges
- ranking changes that look mathematically valid but feel product-unfair

Refactor ideas:

- split by domain area when feature count grows

Questions to ask while reading:

- what invariants does each mutation need to preserve?
- which outputs are shaped for UI convenience?
- which operations are potentially expensive or operationally risky?

## `src/lib/auth.ts`

Purpose:

- authentication, session management, and authorization helpers

What imports it:

- `src/app/actions.ts`
- `src/components/app-nav.tsx`
- protected pages

Public API:

- `createSession`
- `clearSession`
- `getCurrentUser`
- `requireUser`
- `requireAdmin`
- `createUser`
- `authenticateUser`

What a junior should notice:

- authentication and authorization are not the same
- `getCurrentUser` identifies
- `requireAdmin` authorizes

Likely bug area:

- trusting presence of a cookie without validating DB state

## `src/app/actions.ts`

Purpose:

- server-side mutation entry points

Why it exists:

- forms need controlled mutation handlers

What it imports:

- auth helpers
- domain functions
- Zod
- Next.js revalidation/redirect helpers

What imports it:

- pages and forms

Public API:

- signup/login/logout actions
- review/favorite/report actions
- admin actions

What a junior should pay attention to:

- every action is a boundary
- input extraction, validation, auth, domain call, and revalidation should be visible in that order

Bad pattern to avoid:

- placing raw SQL or ranking math directly inside actions

## `src/app/page.tsx`

Purpose:

- home page composition

What it imports:

- top-level read functions and a presentational card

What it teaches:

- the page layer is thin when architecture is healthy

Junior mistake:

- assuming “thin page” means “simple app”

Better interpretation:

- thin pages often signal healthy separation of concerns

## `src/app/cities/[slug]/page.tsx`

Purpose:

- city browse, filtering, sorting, list rendering

Key lessons:

- route params and search params are translated here
- domain query happens elsewhere
- the page owns presentation and form controls

Questions while reading:

- which code is URL parsing?
- which code is UI rendering?
- which code should not be copied into other pages?

Notice also:

- the “map preview” is presentation-only and not a true map subsystem yet

That is a useful MVP tradeoff.

## `src/app/shops/[slug]/page.tsx`

Purpose:

- rich detail page

Why it matters:

- it combines read rendering, ranking transparency, review display, and write forms in one place

What to pay attention to:

- how many distinct workflows converge here
- how little of the true business logic is embedded directly here

Strong engineer question:

- if this page grows much more, which subcomponents would you extract, and which logic would remain in the page?

## `src/app/admin/page.tsx`

Purpose:

- overview dashboard

Why it matters:

- exposes operational perspective instead of user-facing perspective

Junior view:

- “another page with tables”

Stronger view:

- “a different product surface with different success criteria”

## Admin subpages

### `src/app/admin/shops/page.tsx`

Focus:

- listing inspection and featured toggling

### `src/app/admin/reviews/page.tsx`

Focus:

- moderation queue based on flags and hidden state

### `src/app/admin/sources/page.tsx`

Focus:

- editorial source visibility and trust context

### `src/app/admin/duplicates/page.tsx`

Focus:

- high-risk operational actions

This is one of the most important admin pages because it exposes destructive-but-necessary workflows.

### `src/app/admin/imports/page.tsx`

Focus:

- import history
- operational debugging

### `src/app/admin/ranking/page.tsx`

Focus:

- explainability and ranking inspection

This page exists because ranking systems need observability, not just output.

## `src/components/app-nav.tsx`

Purpose:

- route navigation + role-aware entry points

Teaching point:

- even navigation reflects authorization and system shape

## `src/components/shop-card.tsx`

Purpose:

- reusable display unit for shop summary information

What a junior should notice:

- display-focused component
- not a domain-logic component

That boundary is worth noticing.

## Questions To Ask While Reading Any File

Use this checklist repeatedly:

1. Why does this file exist?
2. What responsibility would be lost if this file disappeared?
3. What does it import, and what does that reveal about coupling?
4. What imports it, and what does that reveal about its role?
5. What assumptions are implicit?
6. Which future change would stress this file first?

## The Main Reading Lesson

A junior often reads code top to bottom.

A stronger engineer reads code by responsibility and by flow.

That means:

- start from boundaries
- identify stable APIs
- trace reads and writes across files
- note invariants and side effects

That is the habit this walkthrough is trying to train.

Next:

- Read [06-frontend-walkthrough.md](./06-frontend-walkthrough.md)
- Then read [07-backend-services-actions-and-data-layer.md](./07-backend-services-actions-and-data-layer.md)
