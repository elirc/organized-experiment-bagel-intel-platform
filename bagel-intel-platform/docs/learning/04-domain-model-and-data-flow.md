# Domain Model And Data Flow

Open while reading:

- `src/lib/db.ts`
- `src/lib/data.ts`
- `src/lib/seed.ts`

This document teaches two related skills:

1. how to understand the core entities of the system
2. how to trace data as it moves through major workflows

Both skills are essential.

A junior often learns tables and pages separately.

A stronger engineer learns to ask:

- what real-world thing does this entity represent?
- what invariants should hold?
- which workflows depend on it?
- what damage happens if the model is weak?

## The Major Entities

## `User`

What it represents:

- a person who can log in and perform actions in the system

Why it exists:

- reviews, favorites, flags, and admin actions all need an actor

What depends on it:

- `sessions`
- `reviews`
- `favorites`
- `review_flags`
- `merge_history` via admin attribution

Important invariants:

- email should be unique
- role should be valid
- password hash should never be stored in plain text

Common junior mistake:

- thinking of `User` only as a login object

Stronger view:

- `User` is also an accountability object
- many sensitive actions need a trustworthy actor

## `Session`

What it represents:

- a login session tied to a user and expiry

Why it exists:

- auth must persist across requests

What depends on it:

- `getCurrentUser`
- `requireUser`
- `requireAdmin`

Invariant:

- a session must refer to a real user
- expired sessions should stop working

Common mistake:

- treating cookie presence as equivalent to valid session

This code avoids that by checking DB-backed session validity.

## `City`

What it represents:

- a supported geographic market in the product

Why it exists:

- city is a first-class browsing boundary
- city page is a major route
- sources and shops are city-scoped

What depends on it:

- shops
- editorial sources
- city browse pages

Common mistake:

- storing city only as unstructured text on `Shop`

Why that is weaker:

- harder to normalize
- harder to filter consistently
- harder to join with city-level content

## `Shop`

What it represents:

- the core business entity being ranked and displayed

Why it exists:

- almost every major workflow touches it

What depends on it:

- reviews
- favorites
- source mentions
- duplicate candidates
- ranking snapshots
- admin operations

Important invariants:

- should have a stable identity
- slug should be unique
- should belong to a valid city
- ranking fields should be recomputable from source inputs

What a junior often misses:

- `Shop` is not just profile data
- it is also a trust object and a ranking object

Notice the fields:

- `source_confidence`
- `source_count`
- `duplicate_flag`
- `last_verified_at`
- ranking fields like `overall_score`

Those fields tell you the product cares about data quality, not just display.

## `Review`

What it represents:

- one user’s opinion of one shop

Why it exists:

- public sentiment
- ranking input
- moderation target

Important invariant:

- one active review per user per shop

Why this invariant matters:

- prevents obvious inflation or duplication
- simplifies ranking interpretation

Common junior mistake:

- thinking reviews are only content

Stronger view:

- reviews are content, moderation targets, and ranking signals

## `ReviewFlag`

What it represents:

- a user report against a review

Why it exists:

- moderation needs a queue input

What depends on it:

- admin review moderation page

Common mistake:

- hiding reviews directly without preserving report state

This code keeps a separate flag table, which is closer to a real moderation model.

## `Favorite`

What it represents:

- a saved user-to-shop relationship

Why it exists:

- personalization
- lightweight popularity signal

Notice this:

- favorites are not only a user feature
- they also indirectly affect ranking via popularity

That is a good example of one entity serving multiple product concerns.

## `UserList` And `UserListItem`

What they represent:

- curated collections of shops for a user

Why they exist:

- extensibility for saved plans and collections

Even if not heavily surfaced in the current UI, they show forward-thinking domain modeling. To be precise: no code in `src/` ever inserts into `user_lists` or `user_list_items`. The only statements that touch them are the two remap statements in the merge path (`src/lib/data.ts:1194-1195`), so today the tables are always empty.

## `EditorialSource`

What it represents:

- an external article, list, or publication referencing shops

Why it exists:

- rankings should not rely only on direct user reviews

What depends on it:

- `SourceMention`
- editorial signals in ranking

Junior mistake:

- treating “source” as just a URL string on `Shop`

Stronger model:

- sources are independent records with trust weights and dates

## `SourceMention`

What it represents:

- a mention of a shop-like entity within a source

Why it exists:

- extracted names may not map perfectly to canonical shops
- you need to preserve ambiguity

This is subtle and important.

If the system stored only “source boosts shop X,” it would lose the uncertainty and matching process.

A stronger engineer notices:

- `SourceMention` is part of explainability and part of data quality

## `ImportJob`

What it represents:

- a run of imported external data

Why it exists:

- imports need history, status, and auditability

What depends on it:

- admin imports page
- error inspection

## `ImportRecord`

What it represents:

- one raw imported record and its processing outcome

Why it exists:

- import pipelines fail at record granularity, not only job granularity

This is a very real-world design choice.

Junior mistake:

- storing only “import succeeded/failed”

Stronger view:

- you need per-record visibility to debug bad data

## `DuplicateCandidate`

What it represents:

- a probable duplicate pair, not a guaranteed one

Why it exists:

- entity resolution is uncertain
- admins need a review queue, not silent destructive automation

Important invariant:

- a candidate should identify two shops and a confidence score

## `MergeHistory`

What it represents:

- a record that one shop was merged into another

Why it exists:

- traceability
- operational accountability

Senior engineers love histories like this because production data changes should be explainable later.

In this code the history does not survive, though. `merged_shop_id` is declared `ON DELETE CASCADE` (`src/lib/db.ts:227`), and the merge deletes the merged shop in the same transaction, so the row is removed as soon as it is written. The reproduction is in `10-duplicate-detection-and-merge-workflow.md`.

## `RankingSnapshot`

What it represents:

- a point-in-time score breakdown for a shop

Why it exists:

- rankings should be inspectable and explainable

This is another strong real-world decision.

Without snapshots, ranking changes become harder to explain or debug.

## Data Flow Example 1: Browsing Shops

Flow:

1. user opens `/cities/[slug]`
2. page parses search params
3. page builds `ShopFilter`
4. page calls `getCityShopResults`
5. service builds SQL conditions
6. DB returns raw rows
7. service parses stored JSON-like fields and booleans
8. page renders user-facing cards

Key lesson:

- read flows often include shaping and normalization, not just retrieval

Junior focus:

- “the page gets data”

Stronger focus:

- “the service translates storage shape into presentation shape”

## Data Flow Example 2: Leaving A Review

Flow:

1. logged-in user submits form
2. server action validates and authorizes
3. `upsertReview` inserts or updates
4. ranking recomputation runs
5. affected pages are revalidated
6. user sees updated detail page

Key lesson:

- write flows have side effects beyond the immediate row write

If you miss that, you miss most of the engineering.

## Data Flow Example 3: Recomputing Rank

Flow:

1. some event changes inputs
2. `recalculateRankings` iterates shops
3. `computeScores` derives weighted metrics
4. shop aggregate fields are updated
5. ranking snapshot is written

Key lesson:

- ranking is derived state, not purely source state

Derived state is common in product systems. It makes reads faster and explainability easier, but you must know how it gets refreshed.

## Data Flow Example 4: Importing Messy Data

Flow:

1. admin triggers import
2. import job row is created
3. each raw record is normalized
4. city alias is resolved
5. matching logic tries to find an existing shop
6. existing shop is updated or a new shop is created
7. import record row is stored
8. job summary is updated
9. duplicate candidates and rankings are refreshed

Key lesson:

- imports are not isolated from the rest of the system
- they affect trust, duplicates, and ranking

## Data Flow Example 5: Merging Duplicates

Flow:

1. admin picks a duplicate candidate
2. system chooses canonical shop
3. reviews are remapped or deduplicated
4. favorites are remapped or deduplicated
5. list items are remapped
6. source mentions are remapped
7. merge history is written
8. merged shop is deleted, and the cascade deletes the history row from step 7 along with the merged shop's duplicate candidates
9. duplicate candidates are refreshed
10. rankings are recalculated

This is one of the best examples in the project of multi-entity side effects.

Junior mistake:

- thinking the merge is just “delete one row”

Stronger engineer:

- traces every linked edge that must survive

## The Biggest Domain Modeling Lesson

Good modeling is not about having many tables.

It is about representing the real business and operational truths of the system clearly enough that:

- workflows make sense
- bugs are easier to prevent
- future changes have somewhere reasonable to live

Next:

- Read [05-file-by-file-codebase-walkthrough.md](./05-file-by-file-codebase-walkthrough.md)
