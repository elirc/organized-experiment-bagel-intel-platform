# How To Recreate The Project Step By Step

Open while reading:

- `src/lib/db.ts`
- `src/lib/data.ts`
- `src/lib/auth.ts`
- `src/app/actions.ts`

This is one of the most important documents in the entire set.

Why?

Because being able to read code is good, but being able to rebuild the system from scratch is a much stronger test of understanding.

If you can rebuild the major slices of this project in the right order, you are no longer just following code. You are thinking like an engineer.

## The Core Principle: Build In Dependency Order

A common junior mistake is building in visible order:

- home page
- city page
- detail page
- login page

That feels natural because it matches the UI.

A stronger engineering order is:

- requirements
- domain model
- schema
- data layer
- seed data
- business logic
- auth
- public pages
- admin tools
- hardening

Why is this better?

Because the visible UI depends on invisible domain decisions. If the domain is weak, the UI becomes a shell around bad assumptions.

## Phase 1: Clarify Product Requirements

Goal:

- decide what kind of product this actually is

Build first:

- a written product outline
- user roles
- major workflows
- acceptance criteria

Do not build yet:

- components
- forms
- visual design

Why that order matters:

- if you cannot state the workflows clearly, your implementation order will be random

Example AI prompts:

```text
Act as a staff product-minded engineer. Turn this app idea into:
- user roles
- top workflows
- major entities
- operational concerns
- top 10 edge cases
Do not suggest UI yet.
```

```text
Given this product idea, identify which parts are toy CRUD and which parts are real-world complexity.
```

A junior often makes this mistake:

- writing “bagel discovery app” and thinking requirements are done

A mid-level engineer thinks:

- what are the write paths?
- what data is trusted?
- what admin tasks exist?

A senior engineer thinks:

- what can go wrong in ranking, ingestion, moderation, and merge operations?

## Phase 2: Identify Domain Entities

Goal:

- decide what real things the system needs to represent

Build first:

- a domain entity list
- relationships
- invariants

Do not build yet:

- DB tables
- API endpoints

Why that order matters:

- schema design is downstream from domain design

Examples from this project:

- `User`
- `City`
- `Shop`
- `Review`
- `Favorite`
- `EditorialSource`
- `SourceMention`
- `ImportJob`
- `ImportRecord`
- `DuplicateCandidate`
- `MergeHistory`
- `RankingSnapshot`

Example AI prompt:

```text
List the domain entities for this product.
For each entity explain:
- what it represents
- what data it owns
- what other entities depend on it
- which invariants matter
```

Junior mistake:

- modeling only obvious UI objects

Example:

- a junior may include `Shop` and `Review` but forget `DuplicateCandidate` or `RankingSnapshot`

Why that is dangerous:

- those “supporting” entities often carry the real operational logic

## Phase 3: Design The Schema

Goal:

- choose how those domain entities are stored and linked

Build first:

- tables
- primary keys
- foreign keys
- uniqueness rules
- indexes for major query paths

Do not build yet:

- page code
- mutation handlers

Why that order matters:

- schema choices constrain everything above them

What this project does:

- stores most entities as relational tables
- stores some flexible arrays like bagel styles as JSON text columns
- enforces important uniqueness constraints such as one review per user per shop

Junior view:

- “a table is just where data goes”

Stronger view:

- “a schema encodes rules and performance assumptions”

Senior view:

- “a schema is a set of long-lived promises to the application and future migrations”

Prompt example:

```text
Given these entities and workflows, design a relational schema.
For each table include:
- keys
- relationships
- uniqueness rules
- likely indexes
- why each index matters
```

## Phase 4: Set Up Base App Structure

Goal:

- create a folder structure that reflects domain boundaries

Build first:

- app shell
- `src/lib`
- page folders
- component folders
- action layer

Do not build yet:

- fully styled pages
- complex filtering UI

Why that order matters:

- layout and boundaries should reflect responsibilities early

In this project:

- `src/lib` contains DB, auth, domain logic, utilities, and seeds
- `src/app` contains route pages and server actions
- `src/components` contains reusable UI pieces

Junior mistake:

- putting business logic directly into page files because it feels faster

Why that hurts later:

- logic becomes hard to test, reuse, or reason about

## Phase 5: Build The Data Access Layer

Goal:

- create stable primitives for reading and writing data

Build first:

- DB bootstrap
- schema initialization
- reusable query functions

Do not build yet:

- forms that depend on those reads and writes

Why that order matters:

- your pages need stable data contracts

Example from this project:

- `getCities`
- `getTopShops`
- `getCityShopResults`
- `getShopBySlug`
- `getUserFavorites`

Prompt example:

```text
Design the first set of data-layer functions for this app.
Separate:
- read queries for pages
- mutation helpers for domain operations
Explain what each function should return and why.
```

A junior often misses:

- shaping the data for the consumer

Example:

- `getShopBySlug` does not only fetch raw DB rows
- it also joins related data, parses JSON-like fields, and returns a UI-friendly structure

That is not accidental. It is boundary design.

## Phase 6: Seed Data

Goal:

- create enough data that the app behaves like a product, not an empty template

Build first:

- realistic cities
- shops
- reviews
- editorial sources
- duplicates
- messy import records

Do not build yet:

- advanced analytics

Why that order matters:

- without realistic data, you cannot evaluate search, ranking, duplicates, or moderation well

Prompt example:

```text
Generate deterministic seed data for 6 cities with:
- realistic shop variation
- inconsistent imported names
- stale records
- low-confidence entries
- suspicious reviews
- duplicate-like entities
No runtime randomness.
```

Junior mistake:

- clean seed data

Why it is a mistake:

- clean seed data hides the exact problems your system is supposed to handle

## Phase 7: Implement Auth And Roles

Goal:

- enforce who can do what

Build first:

- user creation
- login
- sessions
- `requireUser`
- `requireAdmin`

Do not build yet:

- every admin screen

Why that order matters:

- write flows depend on permission boundaries

Prompt example:

```text
Design simple auth for a Next.js server-action app with:
- session cookie
- user/admin roles
- helpers to guard routes and actions
Keep it simple but safe enough for an MVP.
```

Junior mistake:

- checking only whether a button is hidden in the UI

Stronger mindset:

- permissions must be checked server-side at the action boundary

## Phase 8: Build Public Browse Flows

Goal:

- make the main read paths usable

Build first:

- home page
- city browse page
- shop detail page

Do not build yet:

- every secondary feature

Why that order matters:

- public browse proves the read model

Junior mistake:

- overbuilding styling before data flow is stable

Mid-level thinking:

- first make sure the pages correctly map user intent to data queries

## Phase 9: Build Reviews And Favorites

Goal:

- add user write behavior

Build first:

- review submission/update
- favorite toggle
- flag review

Do not build yet:

- complex profile features

Why that order matters:

- these flows validate auth + mutations + ranking side effects

Example:

- adding or updating a review should not stop at writing a row
- it should trigger ranking recomputation because review data affects scoring

That kind of side effect is a product-level concern, not just a DB concern.

## Phase 10: Build The Ranking System

Goal:

- order shops fairly and explainably

Build first:

- score inputs
- weighting logic
- snapshot storage

Do not build yet:

- over-optimized ranking infra

Why that order matters:

- correctness and trust matter before performance tuning

Prompt example:

```text
Design an explainable ranking algorithm for shops.
Prevent low-sample outliers from dominating.
Include trust and recency considerations.
Show the formula and explain tradeoffs.
```

Junior mistake:

- sort by average review rating only

Senior mindset:

- ranking is a product contract, not just a sort function

## Phase 11: Build The Import Pipeline

Goal:

- handle messy external data

Build first:

- import job record
- per-record processing
- normalization rules
- partial failure handling

Do not build yet:

- full async worker system if not necessary for MVP

Why that order matters:

- even a synchronous import flow can still model real-world concerns if the domain is correct

## Phase 12: Build Duplicate Detection And Merge Flows

Goal:

- identify and safely resolve probable duplicate listings

Build first:

- duplicate scoring
- candidate queue
- dismiss flow
- merge flow with edge remapping

Do not build yet:

- fully automatic silent merges

Why that order matters:

- merge operations are risky and deserve reviewable workflows

Junior mistake:

- deleting one duplicate row and calling it done

Why that is dangerous:

- linked reviews, favorites, and mentions can be orphaned or overwritten

## Phase 13: Build Admin Tools

Goal:

- expose operational controls

Build first:

- overview metrics
- moderation queue
- duplicate queue
- import history
- ranking insights

Do not build yet:

- advanced charts before core workflows exist

Senior thinking:

- admin tooling is where maintainability and supportability show up

## Phase 14: Harden, Validate, And Refactor

Goal:

- move from “it works” to “it is structurally respectable”

Build first:

- lint
- type-check/build
- review pass
- separation-of-concerns cleanup

Do not build yet:

- unnecessary abstraction layers for hypothetical scale

Prompt example:

```text
Review this project as a senior engineer.
Prioritize:
- correctness
- auth/security
- data integrity
- hidden coupling
- operational risk
Then recommend the smallest set of improvements with highest value.
```

## Reconstruction Advice

If you actually rebuild this project, keep a log for every phase:

- what assumptions you made
- what changed
- where AI helped
- where AI misled you
- what you would do differently next time

That reflective loop is one of the fastest ways to get stronger.

Next:

- Read [03-architecture-deep-dive.md](./03-architecture-deep-dive.md)
- Use [16-exercises-and-rebuild-challenges.md](./16-exercises-and-rebuild-challenges.md) after your first pass
