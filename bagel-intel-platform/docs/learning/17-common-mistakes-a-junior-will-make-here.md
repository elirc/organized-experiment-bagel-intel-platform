# Common Mistakes A Junior Will Make Here

This document is intentionally repetitive and direct.

The goal is not to sound elegant. The goal is to help you avoid predictable traps.

## Mistake 1: Overfocusing On UI First

Why it happens:

- UI is visible and satisfying

Why it is dangerous:

- you build on weak domain assumptions

Stronger approach:

- model entities, workflows, and invariants first

## Mistake 2: Not Modeling Entities Deeply Enough

Why it happens:

- beginners often model only what the current page needs

Why it is dangerous:

- operational workflows get bolted on awkwardly later

Stronger approach:

- include entities like import jobs, duplicate candidates, and ranking snapshots early

## Mistake 3: Putting Business Logic In The Wrong Place

Why it happens:

- page files feel convenient

Why it is dangerous:

- logic duplicates
- reuse drops
- reviews become harder

Stronger approach:

- keep heavy logic in service/domain functions

## Mistake 4: Trusting Averages Too Much In Ranking

Why it happens:

- average rating feels intuitive

Why it is dangerous:

- low-sample outliers dominate unfairly

Stronger approach:

- use smoothing and multiple signals

## Mistake 5: Not Thinking Through Merge Side Effects

Why it happens:

- juniors focus on primary entities, not relationship graphs

Why it is dangerous:

- data loss
- duplicate relationship collisions

Stronger approach:

- trace every linked edge before deleting anything

## Mistake 6: Missing Auth Boundary Checks

Why it happens:

- hidden buttons feel like protection

Why it is dangerous:

- privilege escalation

Stronger approach:

- enforce permissions at the action boundary

## Mistake 7: Ignoring Stale Data

Why it happens:

- stale data is less obvious than missing data

Why it is dangerous:

- rankings become misleading

Stronger approach:

- track freshness and let it influence trust

## Mistake 8: Not Tracing Reads And Writes End To End

Why it happens:

- it takes effort

Why it is dangerous:

- you misunderstand how side effects happen

Stronger approach:

- trace from page to action to service to DB and back

## Mistake 9: Using AI Too Passively

Why it happens:

- AI gives fast, fluent responses

Why it is dangerous:

- shallow understanding
- false confidence

Stronger approach:

- decompose first, prompt narrowly, verify, then critique

## Mistake 10: Equating “Build Passes” With “System Is Good”

Why it happens:

- static checks feel definitive

Why it is dangerous:

- product bugs and trust bugs still remain possible

Stronger approach:

- review correctness, fairness, permissions, and operational safety too

## Final Reminder

Most junior mistakes are not about intelligence.

They are about where attention is placed.

This guide keeps trying to move your attention toward:

- invariants
- side effects
- trust
- safety
- maintainability

That attention shift is a big part of growth.
