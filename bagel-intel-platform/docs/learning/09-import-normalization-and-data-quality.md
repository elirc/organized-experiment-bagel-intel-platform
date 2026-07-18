# Import, Normalization, And Data Quality

Open while reading:

- search for `runMockImport` in `src/lib/data.ts`
- search for `normalizeCitySlug` in `src/lib/data.ts`
- search for `normalizeNeighborhood` in `src/lib/data.ts`
- open `src/app/admin/imports/page.tsx`

If you want to grow beyond junior quickly, spend real attention here.

Why?

Because many junior engineers are comfortable with clean, app-generated data but much less comfortable with messy external data.

Real systems do not get clean inputs by default.

## Why Imports Are Never As Clean As Expected

Imported data is often messy because:

- humans enter inconsistent names
- sources format locations differently
- some fields are missing
- some fields are outdated
- one source may refer to a chain while another refers to a location

Examples:

- `NYC`
- `New York`
- `New York City`

Those may all refer to the same city.

Another example:

- `Brooklyn Heights`
- `brooklyn heights`
- `BROOKLYN HEIGHTS`

Those should likely normalize to one canonical representation.

## Common Data Issues

This project intentionally models several:

- inconsistent city labels
- inconsistent neighborhood casing
- missing websites
- missing phone numbers
- ambiguous source mentions
- new records that may really be existing shops
- duplicate-like shop names

A junior often underestimates how quickly these issues damage product quality.

Bad imported data can lead to:

- poor browse UX
- misleading rankings
- duplicate clutter
- broken admin trust

## Normalization Strategy In This Project

The project’s import flow does a few important things:

1. creates an `ImportJob`
2. iterates raw records
3. normalizes city labels
4. normalizes names and formatting
5. attempts to match an existing shop
6. updates existing shop or creates a new one
7. stores an `ImportRecord`
8. updates job summary
9. refreshes duplicates and rankings

That is a solid MVP pipeline because it treats import as a workflow, not just as a file load.

## Why Confidence Scoring Matters

The system tracks source confidence because not all data is equally trustworthy.

That is a very strong design choice.

Without confidence tracking, the system is tempted to treat:

- an old, weak scraper result
- and a well-maintained trusted source

as if they were equal.

They are not equal.

Confidence lets the system:

- down-rank weak data
- surface records needing review
- avoid over-trusting thin evidence

## Example: Bad Import Cascading Into Bad UX

Suppose an import creates:

- duplicate shop name
- missing address
- no website
- weak source confidence

If the app ignores those weaknesses:

- users may see duplicate listings
- rankings may be distorted
- admins may not know which record is real

If the app tracks confidence and duplicate suspicion:

- weak records become visible operationally
- ranking can account for uncertainty

That is much more responsible system behavior.

## Example Inputs And Normalized Outputs

### Example 1

Input:

```text
rawCity = "NYC"
rawNeighborhood = "BROOKLYN HEIGHTS"
rawName = "LIBERTY BAGELS"
```

Normalized:

```text
citySlug = "new-york-city"
neighborhood = "Brooklyn Heights"
name = "Liberty Bagels"
```

### Example 2

Input:

```text
rawWebsite = "www.examplebagels.com"
rawPhone = "212 555 9000"
```

Normalized:

```text
website = "https://www.examplebagels.com"
phone = "(212) 555-9000"
```

### Example 3

Input:

```text
rawCity = "Philly"
```

Normalized:

```text
citySlug = "philadelphia"
```

These examples are simple, but the point is bigger:

- systems should preserve the idea of canonical internal representation

## Why Low-Confidence Data Should Be Surfaced, Not Hidden

A weak pattern is:

- pretend all data is equally clean

A stronger pattern is:

- expose low-confidence records operationally

Why?

Because uncertainty does not disappear when you ignore it. It just becomes invisible.

This project’s admin surfaces help make uncertainty inspectable.

That is how real systems stay maintainable.

## What A Junior Often Misunderstands

Common junior thought:

- “normalization is just string cleanup”

That is too shallow.

Normalization is also:

- identity preparation
- ranking hygiene
- filtering hygiene
- operational trust management

That is why it deserves its own mental bucket.

## How To Review Import Logic

Ask:

1. What are the canonical forms?
2. What happens when matching fails?
3. What happens when matching is weak?
4. What gets logged for later inspection?
5. Which downstream systems depend on this data quality?

If you ask only whether the import “works,” you are missing the real story.

## Stronger Engineering View

A stronger engineer does not say:

- “the import ran successfully”

They say:

- “the import processed records, but several outcomes are uncertain and should affect downstream trust and operations”

That is a much better way to think.

Next:

- Read [10-duplicate-detection-and-merge-workflow.md](./10-duplicate-detection-and-merge-workflow.md)
