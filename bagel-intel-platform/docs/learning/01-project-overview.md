# Project Overview

Open while reading:

- `src/app/page.tsx`
- `src/lib/db.ts`
- `src/lib/data.ts`
- `src/app/actions.ts`
- `src/app/admin/page.tsx`

Before you study details, you need a strong mental model of what this product is actually trying to do.

This project is not “a site about bagels.” That description is too shallow to be useful.

This project is better described as:

- a public discovery product for bagel shops
- plus an internal operations system for managing messy business data
- plus a ranking engine
- plus a lightweight data ingestion pipeline

That combination is what makes it interesting.

## Product Purpose

On the surface, the public product helps users answer questions like:

- Which bagel shops are best in a city?
- Which ones are trending recently?
- Which shops match a style or specialty I care about?
- What do people actually think of this place?

Under the surface, the system also has to answer operational questions:

- Is this listing trustworthy?
- Is this shop duplicated?
- Did a low-quality import create junk data?
- Why is one shop ranked above another?
- Which records need admin attention?

That second set of questions is where real product complexity often lives.

A junior developer often sees:

- a browse page
- a detail page
- an admin page

A mid-level engineer starts to see:

- a set of read and write workflows
- a set of domain invariants
- a few subsystems with different responsibilities

A senior engineer quickly sees:

- the public app is only part of the system
- the harder problem is data trust, ranking fairness, and operational safety

That framing matters because it affects where you spend engineering effort.

## User Roles

There are three major roles.

### Guest

A guest can:

- browse shops
- open city pages
- inspect rankings
- read reviews

A guest cannot:

- submit reviews
- save favorites
- perform admin actions

This matters because guest flows should be simple reads.

### Registered User

A registered user can:

- do everything a guest can do
- log in
- submit or update one review per shop
- save favorites
- mark “want to try”
- report suspicious reviews

The important constraint here is not the UI. The important constraint is the write model.

Example:

- one active review per user per shop

That is a domain rule, not just a UI behavior.

### Admin

An admin can:

- review data quality
- moderate flagged reviews
- feature shops
- inspect ranking outputs
- trigger imports
- view duplicate candidates
- merge or dismiss duplicates

This is a very different class of product behavior. Admin tools are not decorative. They are operational controls.

## Core Workflows

To understand the app, think in workflows, not screens.

The most important workflows are:

1. Browse shops by city with filters and sorting.
2. View shop details and understand ranking context.
3. Submit or update a review.
4. Save or unsave a favorite.
5. Recalculate rankings after important changes.
6. Import messy external data and normalize it.
7. Detect duplicate candidates.
8. Merge duplicates safely.
9. Moderate suspicious reviews.

If you can explain each of those from input to final side effects, you understand the system much better than someone who only knows the page structure.

## Why This Is Not A Toy CRUD App

If this were a toy CRUD app, it would mostly be:

- create shop
- read shop
- update shop
- delete shop

That is not the main challenge here.

The real difficulty comes from:

- ranking logic that tries to be fair
- non-trivial data quality concerns
- duplicated or low-confidence entities
- admin workflows that must preserve data integrity
- explainability requirements
- role-based write permissions

Example:

If one shop has a single 5-star review and another has 100 reviews averaging 4.4, a naive CRUD mindset might say “just sort by average rating.”

A stronger product mindset says:

- that ranking is misleading
- review volume changes confidence
- editorial signals may matter
- stale data should matter
- suspicious duplicate data should probably reduce trust

That is not CRUD thinking. That is product + trust + operations thinking.

## Where The True Complexity Lives

This project’s complexity is not evenly distributed.

The hardest areas are:

### Ranking logic

Why it is hard:

- simple averages are unfair
- recency matters
- confidence matters
- explainability matters
- any ranking decision affects user trust

### Messy data

Why it is hard:

- imports do not arrive clean
- names vary
- cities and neighborhoods are inconsistent
- websites and phone numbers may be missing or malformed

### Admin operations

Why it is hard:

- admin actions often have stronger side effects than public actions
- a bad merge can destroy trust or orphan relationships
- moderation changes ranking indirectly

### Duplicate handling

Why it is hard:

- false positives are dangerous
- false negatives create clutter and ranking distortion
- merging must preserve linked data

### Trust and confidence

Why it is hard:

- not all data sources are equal
- not all records should be treated as equally reliable
- low-confidence data can pollute user-facing rankings

### Explainability

Why it is hard:

- users and admins need to understand why outcomes happened
- opaque ranking systems create mistrust

## What Makes This Feel More Real-World

Real-world apps often become difficult because of “boring” problems:

- bad data
- edge cases
- admin support
- permissions
- maintenance
- recovery from mistakes

This project includes those on purpose.

Examples:

- `duplicate_candidates` exists because real data pipelines often produce probable duplicates rather than certain ones.
- `ranking_snapshots` exists because ranking output should be inspectable over time, not just recomputed invisibly.
- `review_flags` exists because user-generated content requires moderation paths.
- `source_confidence` exists because imported data should not be treated as equally trustworthy.

A junior often underestimates these concerns because they are less exciting than UI.

A stronger engineer notices immediately that these are exactly the concerns that separate demos from maintainable products.

## The Most Important Mental Shift

Do not think:

- “This app has some extra features.”

Think:

- “This app combines product behavior, internal operations, and data trust management.”

That is the correct lens for the rest of the guide.

Next:

- Read [03-architecture-deep-dive.md](./03-architecture-deep-dive.md)
- Then read [04-domain-model-and-data-flow.md](./04-domain-model-and-data-flow.md)
