# Exercises And Rebuild Challenges

Use these after reading the earlier docs. Do not rush to them first.

Each exercise is here to force active learning.

## Reading Exercise 1: Trace A Read Flow

Difficulty:

- easy

Learning goal:

- understand how route params become rendered data

Files to inspect:

- `src/app/cities/[slug]/page.tsx`
- `src/lib/data.ts`

Task:

- trace what happens when a user opens a city page with a search query and rating filter

Good answer should mention:

- param parsing
- `ShopFilter`
- SQL condition building
- return-shape normalization

## Reading Exercise 2: Trace A Write Flow

Difficulty:

- easy to medium

Learning goal:

- understand mutation boundaries and side effects

Files to inspect:

- `src/app/shops/[slug]/page.tsx`
- `src/app/actions.ts`
- `src/lib/auth.ts`
- `src/lib/data.ts`

Task:

- trace review submission end to end

Good answer should mention:

- form
- action
- validation
- auth
- `upsertReview`
- ranking recomputation
- revalidation

## Bug Prediction Exercise 1

Difficulty:

- medium

Learning goal:

- practice spotting risk before failure

Task:

- identify three likely bugs in duplicate merge behavior before running anything

Files to inspect:

- `src/lib/data.ts`

Good answer should mention:

- collision handling
- false positives
- linked edge remapping risks

## Schema Design Exercise

Difficulty:

- medium

Learning goal:

- practice domain-first schema reasoning

Task:

- redesign the schema if user-curated public lists became a first-class feature

Good answer should mention:

- list visibility
- ownership
- item ordering
- relationship integrity

## Ranking Design Exercise

Difficulty:

- medium to hard

Learning goal:

- reason about fairness and trust

Task:

- propose a revised ranking formula that gives slightly more weight to source trust and slightly less to trend

Good answer should mention:

- tradeoffs
- sample-size concerns
- explainability

## Refactor Exercise

Difficulty:

- medium

Learning goal:

- improve cohesion

Task:

- split `src/lib/data.ts` into 4-6 service modules on paper

Good answer should mention:

- which functions belong together
- why
- migration order
- risk of splitting too early versus too late

## Extension Feature Exercise

Difficulty:

- medium

Learning goal:

- practice adding a feature without violating architecture

Task:

- design “open now” based on real hours rather than seeded boolean

Good answer should mention:

- schema changes
- data model changes
- read flow changes
- ranking implications

## Rebuild Challenge 1: Rebuild Ranking From Scratch

Difficulty:

- hard

Learning goal:

- prove deep system understanding

Task:

- rebuild only the ranking subsystem in a fresh mini project

Good answer should mention:

- inputs
- weighting
- snapshots
- trust penalties
- recalculation triggers

## Rebuild Challenge 2: Rebuild Import Pipeline

Difficulty:

- hard

Learning goal:

- practice messy-data thinking

Task:

- rebuild import jobs and per-record normalization

Good answer should mention:

- canonicalization
- partial failure
- confidence
- downstream effects

## Rebuild Challenge 3: Rebuild Duplicate Merge Flow

Difficulty:

- hard

Learning goal:

- practice graph-thinking and data integrity

Task:

- design a safe merge workflow preserving linked data

Good answer should mention:

- candidate scoring
- admin review
- edge remapping
- merge history
- recomputation

## How To Use These Exercises Well

Do not only answer in prose.

Do this:

1. write your answer
2. compare it to the code
3. ask AI to critique your answer
4. revise your answer

That revision loop is where real learning happens.

Next:

- Read [17-common-mistakes-a-junior-will-make-here.md](./17-common-mistakes-a-junior-will-make-here.md)
