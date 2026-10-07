# Duplicate Detection And Merge Workflow

Open while reading:

- search for `refreshDuplicateCandidates` in `src/lib/data.ts`
- search for `moveEdges` in `src/lib/data.ts`
- search for `mergeDuplicate` in `src/lib/data.ts`
- open `src/app/admin/duplicates/page.tsx`

This topic is one of the most important places to train your engineering judgment.

Why?

Because duplicate detection is not only a data problem. It is a risk-management problem.

## Why Entity Resolution Is Hard

Two records can look similar but not be the same.

Two records can look different but really be the same.

That is the core challenge.

Examples:

- “Liberty Bagels”
- “Liberty Bagels Bagels”

These might be the same place or a bad import variant.

Another example:

- two shops with similar names in the same city but different addresses

Those may be distinct and should not be merged.

## False Positives And False Negatives

### False positive

- system thinks two records are duplicates, but they are not

Risk:

- destructive merge
- incorrect review/favorite remapping
- lost trust

### False negative

- system misses a real duplicate

Risk:

- duplicate clutter remains
- rankings may be distorted
- admin workload grows later

Silent automation is risky because both error types matter.

## Why This Project Uses Candidate Review Instead Of Silent Auto-Merge

Because merge operations are high-risk.

The system generates `DuplicateCandidate` rows with:

- pair of shops
- confidence score
- reason summary

Then admin decides.

That is a safer product pattern than:

- background job silently merges based on heuristic confidence alone

## How Candidate Detection Works Here

The code considers:

- name similarity
- same address
- same phone
- same website
- close geolocation

Those contribute to a confidence score.

This is heuristic matching, not perfect matching.

That is normal.

The important thing is not pretending certainty where there is only probability.

## Why Merging Data Is Risky

If you merge badly, you are not only changing one row.

You may affect:

- reviews
- favorites
- list items
- source mentions
- ranking signals

That is why the merge flow needs to preserve linked relationships carefully.

## What Must Be Preserved During Merge

This project explicitly remaps:

- reviews
- favorites
- list items
- source mentions

That is a good minimum set.

A junior often misses this because they focus on the primary table.

A stronger engineer sees the graph of relationships.

### Verified defect: the merge erases its own history

The graph includes the foreign keys, and here they work against the merge. `mergeDuplicate` (`src/lib/data.ts:1199-1244`) does four things inside one transaction:
1. inserts a `merge_history` row whose `merged_shop_id` is the losing shop
2. marks the candidate `MERGED`
3. dismisses the losing shop's other open candidates
4. runs `DELETE FROM shops WHERE id = merged` (`1239`)

But `merge_history.merged_shop_id` is declared `REFERENCES shops(id) ON DELETE CASCADE` (`src/lib/db.ts:227`), and so are both shop columns of `duplicate_candidates` (`214-215`). With `foreign_keys = ON` (`db.ts:17`), the final delete therefore also removes the history row it just wrote, the `MERGED` candidate, and the losing shop's dismissed candidates.

Reproduced with Node's built-in `node:sqlite`, using the exact `CREATE TABLE` text from `db.ts:205-229`: after the four steps, both `merge_history` and `duplicate_candidates` had 0 rows. As a result, the "duplicate merge completed" entries that `getRecentActivity()` reads from `merge_history` (`data.ts:1288-1296`) can never appear. The fix is a schema decision: `ON DELETE SET NULL` (with nullable columns) or no foreign key on history columns, so the audit trail outlives the row it describes.

### Verified detail: what counts as "similar names"

`similarity()` (`data.ts:751-761`) returns `0.9` whenever one slug is a prefix of the other. That is above the `0.8` cut-off (`787`), and is worth `+0.55`. "Russ" and "Russ & Daughters" (`russ` and `russ-daughters`) therefore count as similar names. Two shops whose coordinates differ by less than `0.004` degrees on both axes add `+0.2`, which reaches the `0.75` threshold (`809`) with no address, phone or website in common. This is exactly the "Dangerous False Positive" case below, and it is why the human review step matters.

## Example Duplicate Case 1: Clear Duplicate

Record A:

- same name
- same address
- same phone

Record B:

- minor formatting difference only

This is a strong merge candidate.

Why?

- multiple identity signals agree

## Example Duplicate Case 2: Dangerous False Positive

Record A:

- similar name
- same city

Record B:

- different address
- different website
- different neighborhood

This should probably not auto-merge.

Why?

- one weak signal is not enough for destructive action

## Example Duplicate Case 3: Chain Versus Location

Suppose one source refers to a chain name and another refers to a specific branch.

If your model treats them carelessly, you may merge too aggressively or fragment too much.

That is the kind of thing stronger engineers ask early.

## Merge Safety Thinking

Before approving a merge, ask:

1. Are these really the same entity?
2. Which record should become canonical?
3. What linked data needs remapping?
4. Could I accidentally create duplicate reviews for the same user and canonical shop?
5. Could I lose favorites or list memberships?

Notice how these are not UI questions. They are data integrity questions.

## How This Project Chooses A Canonical Record

The merge logic chooses based on a simple heuristic around:

- review count
- overall score

This is practical for MVP, but it is not perfect.

A senior engineer reviewing this would likely ask:

- should canonical selection also consider source confidence, completeness, and verification freshness?

That is a good extension question.

## What A Junior Often Misses

A junior may say:

- “we merged the duplicate”

A stronger engineer says:

- “we selected a canonical entity, remapped edges, resolved collisions, preserved history, and then refreshed downstream derived state”

That second sentence reflects actual system understanding.

## Why Admin Review Is Safer Than Automation

Because duplicates live in the zone between:

- probable
- and certain

Systems should often automate candidate generation before they automate destructive resolution.

That is a very transferable lesson.

## Review Checklist For Duplicate Code

When reviewing this area, ask:

1. What signals feed candidate confidence?
2. Are reasons visible to admins?
3. Are relationship remaps complete?
4. Are collisions handled when moving edges?
5. Is history preserved?
6. Are downstream systems refreshed after merge?

If you train yourself to ask these questions, you are already moving toward stronger engineering habits.

Next:

- Read [11-auth-permissions-and-security-boundaries.md](./11-auth-permissions-and-security-boundaries.md)
