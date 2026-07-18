# How To Read And Review This Code Like A Mid/Senior Engineer

Open while reading:

- `src/lib/data.ts`
- `src/lib/auth.ts`
- `src/app/actions.ts`
- one public page
- one admin page

This is one of the most important documents in the set because it teaches a transferable skill:

- how to read code with engineering judgment rather than only with syntax comprehension

## What Juniors Often Focus On Too Much

Juniors often focus heavily on:

- syntax
- whether the UI renders
- whether a function “works”
- whether they can follow the line-by-line flow

Those are necessary, but not sufficient.

If you stop there, you understand the code at a surface level only.

## What Stronger Engineers Notice Quickly

Stronger engineers scan for:

- boundaries
- invariants
- side effects
- hidden coupling
- risky assumptions
- where state is derived versus primary
- where operational risk lives

That is a different level of reading.

Example:

A junior sees:

- `mergeDuplicate` updates several tables

A stronger engineer sees:

- this is a high-risk multi-entity mutation and should be reviewed as a data-integrity hotspot

## How To Review A File

Use this sequence:

1. Why does this file exist?
2. What responsibility does it own?
3. What should not be in this file?
4. What imports it?
5. What does it import?
6. What are the dangerous paths?
7. What assumptions are not written down?

That sequence works much better than reading top-to-bottom once and hoping understanding appears.

## How To Review A Feature Slice Across Multiple Files

Let’s use review submission as an example.

Files involved:

- `src/app/shops/[slug]/page.tsx`
- `src/app/actions.ts`
- `src/lib/auth.ts`
- `src/lib/data.ts`

Questions:

- where does user intent begin?
- where is input validated?
- where is permission enforced?
- where is the domain mutation performed?
- where do downstream side effects happen?
- where does the UI get refreshed?

If you can answer those, you are reading across the system rather than staring at isolated files.

## How To Identify Hidden Coupling

Hidden coupling is when one part of the system depends on details of another part in a way that is easy to miss.

Examples in this project:

- ranking freshness depends on mutations calling `recalculateRankings`
- some page rendering assumes read helpers parse stored JSON-like fields into arrays
- admin workflows assume merge logic preserves related edges

Questions to ask:

- if this function changes, which other files quietly rely on its exact behavior?
- is that dependency obvious or hidden?

That is a mid-level habit.

## How To Spot Risky Assumptions

Look for assumptions like:

- imported data is mostly clean
- duplicate detection is good enough
- a user can only reach this action through the intended page
- ranking weights feel fair

Strong engineers do not accept assumptions just because they are convenient.

They surface them and test them.

## Code Review Checklist: Frontend

Ask:

1. Is this page mostly presentation and orchestration, or is business logic leaking in?
2. Are params/search params translated clearly?
3. Are forms wired to the correct actions?
4. Is authorization enforced server-side, not only reflected in UI?
5. Does the component structure reflect real responsibilities?

## Code Review Checklist: Backend / Service Logic

Ask:

1. Are invariants preserved?
2. Are side effects explicit?
3. Are reads and writes too mixed together?
4. Is raw storage detail leaking into UI-facing return shapes?
5. Would future scaling or feature growth make this module hard to maintain?

## Code Review Checklist: Auth / Security

Ask:

1. Is the actor identified from trusted session state?
2. Is role enforcement present at the mutation boundary?
3. Could a user trigger this action directly even if the UI hides it?
4. Is user input validated before mutation?
5. Which operations are dangerous if misused?

## Code Review Checklist: Data Modeling

Ask:

1. Does the schema represent real business entities or just UI screens?
2. Are uniqueness constraints appropriate?
3. Are link tables preserving the right relationships?
4. Are operational entities modeled, or hidden inside ad hoc fields?

## Code Review Checklist: Admin Features

Ask:

1. Does the operator have enough context to make a safe decision?
2. Are risky actions obvious?
3. Are failures visible?
4. Is uncertainty exposed instead of hidden?

## Code Review Checklist: Imports And Normalization

Ask:

1. What are canonical forms?
2. How are low-confidence cases surfaced?
3. What happens on partial failure?
4. How could junk data affect downstream ranking or UX?

## Code Review Checklist: Ranking Logic

Ask:

1. Are low-sample outliers handled?
2. Is recency balanced?
3. Are trust/confidence penalties meaningful?
4. Is the outcome explainable?
5. Are ranking-affecting writes triggering recomputation?

## Junior View, Mid-Level View, Senior View

### Junior view

- “Can I follow this code?”

### Mid-level view

- “Which responsibilities and invariants are here?”

### Senior view

- “What breaks if this changes, and what is the right tradeoff given current product scope?”

That three-step progression is worth revisiting often.

## The Reading Habit To Practice

When reading any non-trivial function, force yourself to write:

- what it does
- what it assumes
- what it changes
- what depends on it
- what could go wrong

If you do that repeatedly, your code reading skill will improve fast.

Next:

- Read [15-how-ai-was-used-and-how-a-human-should-use-ai-better.md](./15-how-ai-was-used-and-how-a-human-should-use-ai-better.md)
