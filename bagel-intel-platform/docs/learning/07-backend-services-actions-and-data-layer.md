# Backend Services, Actions, And Data Layer

Open while reading:

- `src/lib/db.ts`
- `src/lib/data.ts`
- `src/lib/auth.ts`
- `src/app/actions.ts`

Even though this project does not have a separate backend repo, it absolutely does have backend concerns.

That is an important lesson for junior engineers.

A Next.js app with server actions is still a backend-bearing system.

## What The Data Layer Is Doing

In this project, the data layer is mostly:

- DB access
- query composition
- shape translation
- persistence of derived state

Examples:

- `getCityShopResults`
- `getShopBySlug`
- `getUserFavorites`

Those functions are not just SQL wrappers. They are domain-aware data access functions.

They:

- know which joins matter
- know which fields need parsing
- know what the UI expects back

This is already more than “raw persistence.”

## What The Service / Domain Layer Is Doing

The service/domain layer is where business behavior lives.

Examples in `src/lib/data.ts`:

- `upsertReview`
- `recalculateRankings`
- `runMockImport`
- `refreshDuplicateCandidates`
- `mergeDuplicate`

These are not just data access helpers. They encode rules and side effects.

Example:

`upsertReview` is not just:

- insert review row

It is:

- enforce one-review-per-user-per-shop by update-or-insert behavior
- then trigger rank recomputation

That is business logic.

## What Server Actions Are Doing

Server actions are the mutation boundary.

They should do a very specific job:

1. read form input
2. validate it
3. enforce auth/role boundary
4. call the right domain function
5. trigger UI revalidation
6. redirect or return

This project mostly follows that pattern.

That pattern is worth learning because it scales conceptually even when frameworks change.

## What Should Never Be Mixed Together

This is worth being very explicit about.

Pages should not:

- build ranking formulas
- enforce admin role checks manually as their main protection
- write raw SQL

Actions should not:

- own deep ranking logic
- implement duplicate merge internals
- contain complex import normalization logic

Auth helpers should not:

- know about review moderation or ranking

DB bootstrap should not:

- know anything about UI or route params

When those get mixed, the code becomes harder to understand and change safely.

## Example Of Good Separation

Good separation in this project:

- `submitReviewAction` handles validation and authorization
- `upsertReview` handles mutation behavior
- `recalculateRankings` handles downstream derived state updates
- the shop page renders the outcome

That is a clean stack of responsibility.

## Example Of Bad Separation

Bad version would look like:

- shop page reads form data directly
- page checks if user exists
- page opens DB connection
- page updates review table
- page recomputes ranking inline
- page redirects

That might work initially, but it becomes fragile quickly.

Why it is bad:

- permission logic is duplicated
- page grows too broad
- ranking logic becomes coupled to a single route
- reuse becomes harder

## Validation And Mutation Flow

This is the pattern to internalize:

### Input validation

Why it matters:

- user input is not trustworthy
- malformed values should stop early

In this code:

- Zod schemas in `src/app/actions.ts` validate signup, login, and review input

### Authorization

Why it matters:

- authenticated action is not the same as authorized action

Examples:

- `requireUser()` for normal authenticated writes
- `requireAdmin()` for operational actions

### Domain mutation

Why it matters:

- the system’s real rules belong here

Examples:

- update-or-insert review
- feature toggle
- duplicate dismissal
- duplicate merge

### Derived side effects

Why it matters:

- some writes change more than one user-visible outcome

Examples:

- reviews change ranking
- moderation changes ranking
- imports affect duplicates and rankings
- merges affect linked entities and rankings

### Revalidation

Why it matters:

- server-rendered pages need stale data invalidation after mutation

This is a subtle but important part of the write model.

## What A Junior Often Misses

A junior may think:

- “the action is the backend”

That is incomplete.

The action is only the entry point.

The stronger mental model is:

- action = mutation boundary
- auth = identity and permission boundary
- data/service layer = business behavior boundary
- DB layer = storage boundary

That layered framing will help you design cleaner systems in many stacks, not just this one.

## Senior Tradeoff View

A senior engineer looking at this project would likely say:

- good job keeping business logic out of the pages
- good job using actions as thin boundaries
- `data.ts` is carrying a lot and should be split if the project grows

That is a realistic, balanced review.

Not:

- “perfect architecture”

And not:

- “needs a huge rewrite immediately”

Strong engineering judgment is often about proportional response.

## Before/After Separation Example

### Bad

```text
Page parses input, checks role, updates DB, recalculates ranking, and redirects.
```

### Better

```text
Page renders form.
Action validates input and checks permissions.
Service performs mutation and side effects.
Page re-renders with fresh data.
```

That simpler decomposition makes systems easier to reason about.

## The Most Important Backend Lesson Here

You are not trying to memorize file names.

You are trying to internalize a durable engineering rule:

- business logic should be centralized enough to stay consistent
- presentation logic should stay focused on presentation
- mutation boundaries should be explicit

That pattern will make you stronger in any full-stack environment.

Next:

- Read [08-ranking-system-explained.md](./08-ranking-system-explained.md)
- Then read [09-import-normalization-and-data-quality.md](./09-import-normalization-and-data-quality.md)
