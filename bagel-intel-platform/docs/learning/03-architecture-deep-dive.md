# Architecture Deep Dive

Open while reading:

- `src/lib/db.ts`
- `src/lib/data.ts`
- `src/lib/auth.ts`
- `src/app/actions.ts`
- `src/app/page.tsx`
- `src/app/cities/[slug]/page.tsx`
- `src/app/shops/[slug]/page.tsx`

The goal of this document is to help you stop seeing “a bunch of files” and start seeing a layered system.

## Architecture Overview

At a high level, this application has four important layers:

1. Storage and schema layer
2. Domain/data service layer
3. Action/auth boundary layer
4. Route and UI layer

In this project those map roughly to:

- `src/lib/db.ts`
- `src/lib/data.ts`
- `src/lib/auth.ts` and `src/app/actions.ts`
- `src/app/**` and `src/components/**`

That separation is one of the most important design choices in the codebase.

## The Short Version Of Each Layer

### Storage and schema layer

Main file:

- `src/lib/db.ts`

Responsibility:

- open the SQLite database
- create tables and indexes
- enforce durable storage rules

This layer should not know about page rendering.

### Domain/data service layer

Main file:

- `src/lib/data.ts`

Responsibility:

- seed data
- read query composition
- write-side business logic
- ranking logic
- import normalization
- duplicate detection and merging

This layer is the heart of the system.

### Action/auth boundary layer

Main files:

- `src/lib/auth.ts`
- `src/app/actions.ts`

Responsibility:

- authenticate users
- enforce role boundaries
- validate inputs
- call domain logic
- revalidate affected pages

This layer is where requests become controlled mutations.

### Route and UI layer

Main files:

- `src/app/page.tsx`
- `src/app/cities/[slug]/page.tsx`
- `src/app/shops/[slug]/page.tsx`
- admin pages

Responsibility:

- gather parameters
- call read functions
- render UI
- submit actions

This layer should not contain heavy business rules.

## Why This Separation Matters

A junior often asks:

- why not just write the SQL inside the page?

Short answer:

- because that works only while the project is tiny

Longer answer:

- pages change for UI reasons
- business logic changes for product reasons
- storage logic changes for schema/performance reasons

If all of that is mixed together, small changes become risky.

Example:

If ranking math were embedded directly in the shop detail page, then:

- the city page and admin ranking page might each reimplement it differently
- bugs would be harder to find
- ranking changes would require touching multiple UI files

By centralizing ranking behavior in `src/lib/data.ts`, the app has one source of truth.

## ASCII Architecture Diagram

```text
Browser
  |
  v
Next.js route pages
  |
  | reads
  v
data service functions ------------------+
  |                                      |
  | writes                               | schema bootstraps
  v                                      v
server actions + auth helpers        SQLite database
  |
  v
revalidation + redirect back to UI
```

That is simplified, but it is enough to orient yourself.

## Request Lifecycle

Let’s trace a read request and a write request.

### Read lifecycle: City browse page

Path:

- request hits `src/app/cities/[slug]/page.tsx`
- page parses `searchParams`
- page builds a `ShopFilter`
- page calls `getCityShopResults(slug, filter)`
- `getCityShopResults` builds SQL based on the filter
- results are normalized and returned
- page renders them

Notice what the page is doing:

- interpreting URL inputs
- rendering

Notice what the page is not doing:

- raw DB setup
- ranking math
- normalization logic for stored arrays

That is good separation.

### Write lifecycle: Submit review

Path:

- user submits review form on shop page
- form posts to `submitReviewAction`
- action calls `requireUser`
- action validates with Zod
- action calls `upsertReview`
- `upsertReview` inserts or updates the review
- `recalculateRankings` runs
- action revalidates affected paths
- action redirects back to the shop page

This is a richer flow than a simple insert.

A junior might focus on:

- “the review got saved”

A stronger engineer notices:

- auth happened
- validation happened
- domain mutation happened
- ranking side effect happened
- stale UI was invalidated

That full chain is the real workflow.

## Write Flow Versus Read Flow

This distinction matters a lot.

### Read flow concerns

- shape data for the UI
- support filtering and sorting
- avoid leaking storage-specific quirks
- keep page logic understandable

### Write flow concerns

- validate input
- enforce permissions
- preserve invariants
- apply side effects
- keep linked data consistent

Example:

`getShopBySlug` is a read-side function. It returns a rich object for rendering.

`mergeDuplicate` is a write-side function. It must preserve linked entities and prevent data damage.

Those are very different responsibilities. Strong engineers do not treat them as interchangeable.

## Where State Lives

This app has several kinds of state.

### Durable application state

Lives in SQLite:

- users
- sessions
- shops
- reviews
- favorites
- sources
- imports
- duplicates
- ranking snapshots

### Request-derived state

Lives in route params and search params:

- city slug
- search query
- filter toggles
- sort order

### Session state

Lives in:

- DB `sessions` table
- cookie token in browser

### UI-only transient state

This project keeps very little client-side interactive state because pages are server-rendered and form-driven.

That is a deliberate simplification choice.

Junior view:

- less fancy frontend

Stronger engineering view:

- fewer state synchronization problems
- simpler mutation model
- easier tracing of reads and writes

## Module Boundaries

Let’s describe the main boundaries more precisely.

### `db.ts` boundary

Should own:

- database connection lifecycle
- schema creation
- indexes

Should not own:

- feature behavior
- ranking logic
- auth decisions

### `data.ts` boundary

Should own:

- feature and domain logic over stored data
- query composition
- ranking
- imports
- duplicates

Should not own:

- cookie management
- redirects
- visual rendering

### `auth.ts` boundary

Should own:

- password hashing and verification
- session issuance and clearing
- current-user resolution
- role gates

Should not own:

- review logic
- ranking logic
- admin data dashboards

### `actions.ts` boundary

Should own:

- input extraction from forms
- validation
- auth guard calls
- domain function invocation
- path revalidation
- redirect behavior

Should not own:

- deep business rules
- hand-written SQL

### page/component boundary

Should own:

- route params
- data display
- forms
- user-facing composition

Should not own:

- hard ranking formulas
- permission rules
- import normalization logic

## Coupling And Cohesion Analysis

These are two concepts you need to get comfortable with.

### Cohesion

Ask:

- do the responsibilities in this module belong together?

`auth.ts` has good cohesion. It is about authentication and session management.

`data.ts` has mixed cohesion. It is still the domain center, but it carries many responsibilities:

- seeding
- read queries
- ranking
- imports
- duplicates
- admin metrics

For this project size that is acceptable, but if the app doubled, this would be a refactor target.

### Coupling

Ask:

- how much does one part of the system depend on details of another part?

Good example here:

- pages depend on the return shape of domain read functions, not on SQL details

Less ideal example:

- `data.ts` is a very broad dependency hub

A senior engineer notices this and thinks:

- “fine for MVP”
- “needs splitting when team size or feature count increases”

## What Would Be Refactored If The App Doubled In Size

This is a very important thought exercise.

If this app became materially larger, likely refactors would include:

### Split `src/lib/data.ts`

Possible modules:

- `shop-service.ts`
- `review-service.ts`
- `ranking-service.ts`
- `import-service.ts`
- `duplicate-service.ts`
- `admin-service.ts`

Why:

- improve cohesion
- reduce accidental coupling
- make review and testing easier

### Introduce stronger typed DTOs

Why:

- return shapes are currently practical but somewhat ad hoc

### Move long-running writes to jobs

Examples:

- import processing
- ranking recalculation

Why:

- synchronous execution is fine for MVP
- not ideal for larger data or concurrency

### Add audit logging

Especially for:

- admin merges
- moderation actions
- manual ranking triggers

## The Most Important Architecture Lesson

This codebase is not teaching “perfect architecture.”

It is teaching something more useful:

- a pragmatic architecture with meaningful boundaries

That is closer to real engineering work.

You are not looking for perfection. You are looking for sensible separation, manageable complexity, and a structure that can be improved as the product grows.

Next:

- Read [04-domain-model-and-data-flow.md](./04-domain-model-and-data-flow.md)
- Then read [05-file-by-file-codebase-walkthrough.md](./05-file-by-file-codebase-walkthrough.md)
