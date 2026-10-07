# Debugging, Failure Modes, And How To Think

Open while reading:

- `src/lib/data.ts`
- `src/lib/auth.ts`
- `src/app/actions.ts`
- admin imports, duplicates, and ranking pages

This document is about developing a debugging mindset, not memorizing a few bugs.

The most valuable debugging skill is not “knowing the answer.” It is forming good hypotheses and testing them efficiently.

## Core Debugging Principle

Do not jump from symptom to fix.

Go through:

1. symptom
2. possible causes
3. ranked hypotheses
4. evidence gathering
5. smallest safe fix
6. prevention

AI can help with that process, but only if you drive it carefully.

## Failure Scenario 1: Review Submitted But Ranking Did Not Change

Symptoms:

- user submits a new review
- review appears on the page
- shop ranking looks unchanged

Possible root causes:

- recomputation did not run
- recomputation ran but used hidden/stale data
- page was not revalidated
- ranking formula dampened the change more than expected

Debugging plan:

1. verify the review row exists
2. verify `submitReviewAction` calls `upsertReview`
3. verify `upsertReview` calls `recalculateRankings`
4. inspect latest `ranking_snapshots`
5. compare old and new score breakdowns

Likely fix:

- if recomputation or revalidation is missing, restore the call

Prevention:

- add tests around mutation side effects

## Failure Scenario 2: Import Ran But Created Junk Shops

Symptoms:

- new records appeared with poor names or bad city mapping
- duplicate clutter increased sharply

Possible root causes:

- city alias not normalized
- matching heuristic too weak
- low-quality input accepted too aggressively

Debugging plan:

1. inspect `import_jobs`
2. inspect `import_records`
3. compare raw and normalized payloads
4. inspect matching logic against known existing shops

Likely fix:

- strengthen canonicalization or matching rules

Prevention:

- add more edge-case seed records
- add a review queue for very low-confidence imports

## Failure Scenario 3: Wrong Duplicate Merge Damaged Data

Symptoms:

- reviews or favorites seem to disappear
- users report merged shops are incorrect

Possible root causes:

- false-positive duplicate candidate
- collision handling during remap deleted too much
- canonical selection heuristic picked poorly

Debugging plan:

1. inspect `merge_history`
2. inspect both original candidate shops if possible
3. trace `moveEdges`
4. compare review/favorite counts before and after

Likely fix:

- improve candidate review context
- improve remap collision handling

Prevention:

- add merge dry-run preview
- store richer pre-merge snapshots

## Failure Scenario 4: User Can Reach An Admin Write

Symptoms:

- suspicious action from non-admin user
- admin-only state changed unexpectedly

Possible root causes:

- missing `requireAdmin`
- action boundary too permissive
- UI assumption mistaken for real enforcement

Debugging plan:

1. inspect the action
2. confirm auth and role checks
3. verify whether the route itself or action is the actual boundary

Likely fix:

- enforce role check in action

Prevention:

- review all privileged actions with a security checklist

## Failure Scenario 5: Ranking Feels Unfair Even Though Code “Works”

Symptoms:

- users complain rankings feel wrong
- no exception or crash exists

This is important because many bugs are product bugs, not runtime errors.

Possible root causes:

- weights encode bad priorities
- trust penalties too weak
- recency too strong or too weak
- volume smoothing insufficient

Debugging plan:

1. compare concrete shop scenarios
2. inspect score breakdowns
3. ask whether the outcome matches product intent

Likely fix:

- adjust weighting or trust penalties

Prevention:

- maintain canonical comparison scenarios for ranking review

## Failure Scenario 6 (Real In This Code): A Merge Succeeds But Leaves No Trace

Symptoms:

- an admin merges a duplicate, and the losing shop disappears as expected
- the admin dashboard's recent activity never lists "duplicate merge completed"
- the merged candidate is gone from `/admin/duplicates` instead of showing as `MERGED`

Root cause (verified, not hypothetical):

- `merge_history.merged_shop_id` and both shop columns of `duplicate_candidates` are `ON DELETE CASCADE` (`src/lib/db.ts:214-215`, `227`)
- `mergeDuplicate` deletes the merged shop at the end of its transaction (`src/lib/data.ts:1239`), so SQLite deletes the history row and the candidates in the same statement

How to prove it before touching code:

- copy the `CREATE TABLE` text for `duplicate_candidates` and `merge_history` into an in-memory database (Node's built-in `node:sqlite` is enough), turn on `PRAGMA foreign_keys`, replay the merge's statements, and count rows. Both tables end at 0.

Fix direction:

- histories must not cascade from the thing they record. Use `ON DELETE SET NULL` with nullable columns, or soft-delete the merged shop. Then add a test that counts `merge_history` rows after a merge.

## What Logs Or Instrumentation Would Help More

If this app grew, useful additions would include:

- audit logs for admin actions
- before/after ranking diffs for recalculation
- import normalization reason logs
- duplicate merge previews

A stronger engineer thinks about what they will need before the incident happens.

## How AI Can Help Debugging

Good AI debugging use:

- generate ranked hypotheses
- suggest minimal instrumentation
- help trace a multi-file flow
- compare likely failure points

Bad AI debugging use:

- “fix this bug” with almost no context
- asking AI to guess without logs or a reproduction

AI is useful when it helps structure reasoning. It is dangerous when it replaces reasoning.

## Where AI Gives Weak Advice

AI often gives weak debugging advice when:

- the bug is really a product mismatch rather than a runtime error
- the issue involves subtle data integrity
- the issue depends on operational context not shown in the prompt

That is why human judgment still matters so much.

## The Main Debugging Habit To Build

Each time something breaks, ask:

1. what exactly is the symptom?
2. which layer is most likely responsible?
3. what are the top three plausible causes?
4. what evidence would distinguish them?

If you train that habit, you will get much stronger fast.

Next:

- Read [14-how-to-read-and-review-this-code-like-a-mid-senior-engineer.md](./14-how-to-read-and-review-this-code-like-a-mid-senior-engineer.md)
