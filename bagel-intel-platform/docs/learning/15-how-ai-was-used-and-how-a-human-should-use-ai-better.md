# How AI Was Used And How A Human Should Use AI Better

Open while reading:

- this entire docs folder
- `src/lib/data.ts`
- `src/app/actions.ts`
- one admin page

This document is not about “AI is useful.”

You already know that.

This document is about learning to use AI in a way that actually increases engineering ability rather than replacing thinking with fast guesses.

## The Most Important Rule

Do not ask AI to “build the app.”

Ask AI to help you think through one engineering problem at a time.

That difference is enormous.

## Where AI Was Useful In This Project

AI was useful for:

- decomposing the product into major subsystems
- choosing a pragmatic architecture
- generating deterministic seed data
- drafting implementation slices quickly
- reviewing its own output
- debugging integration issues
- writing docs

But usefulness depended on structured prompting and human judgment.

## Where AI Should Not Be Trusted Blindly

AI should not be trusted blindly for:

- auth boundaries
- ranking fairness
- merge safety
- subtle data integrity behavior
- architecture choices under ambiguous constraints

Why?

Because these are the kinds of areas where code can “look right” and still be wrong in important ways.

## Good AI Usage Starts With Decomposition

Before prompting, break the work down.

Bad:

```text
Build the whole bagel platform in Next.js.
```

Better:

```text
Design the domain entities and relationships for a bagel discovery app with:
- reviews
- editorial sources
- duplicate management
- ranking snapshots
- import jobs
For each entity explain why it exists.
```

Even better:

```text
I already chose Next.js + TypeScript.
Now help me design the relational schema.
Focus on invariants, uniqueness rules, and admin/operational workflows.
```

Notice what improved:

- scope narrowed
- constraints increased
- output quality likely improves

## Use Different Prompting Modes

This is one of the biggest upgrades you can make quickly.

AI should not always be used in the same mode.

### Mode 1: Architect

Use when:

- choosing modules
- choosing boundaries
- comparing designs

Prompt style:

- ask for options
- ask for tradeoffs
- ask for failure modes

### Mode 2: Implementer

Use when:

- the design is already chosen
- the task is bounded

Prompt style:

- be precise
- define the file or module
- define constraints

### Mode 3: Reviewer

Use when:

- code exists and now needs critique

Prompt style:

- findings first
- emphasize bugs, regressions, missing checks

### Mode 4: Debugger

Use when:

- the system behaves unexpectedly

Prompt style:

- symptoms
- logs
- likely root causes
- instrumentation to confirm

Using the right mode matters a lot.

## Ask AI For Tradeoffs, Not Just Answers

Weak prompt:

```text
What ranking formula should I use?
```

Stronger prompt:

```text
Compare three ranking approaches for shops:
- raw average
- Bayesian smoothing with review count
- weighted multi-signal scoring with trust/recency
For each explain:
- fairness
- explainability
- complexity
- likely failure modes
Recommend one for an MVP with admin operations.
```

The second prompt teaches you how to think, not just what to type.

## Good Prompt Versus Bad Prompt Examples

### Bad codebase-understanding prompt

```text
Explain this whole codebase.
```

Why bad:

- too broad
- likely shallow

### Good codebase-understanding prompt

```text
Trace the review submission flow across files.
Start from the shop detail page, then the server action, then auth, then data mutation, then ranking side effect.
For each step explain:
- what enters
- what changes
- what could fail
```

Why good:

- narrow
- multi-file
- asks for failure thinking

## How To Narrow Context

Give AI the smallest sufficient context.

Bad:

- entire codebase dump for a question about one mutation flow

Better:

- one page
- one action
- one service function
- one auth helper if needed

Why:

- smaller context often yields sharper answers
- you also learn to identify which code actually matters

That is an engineering skill in itself.

## How To Use AI For Code Review

A useful review prompt:

```text
Review this change like a strict senior engineer.
Findings first, sorted by severity.
Focus on:
- correctness
- data integrity
- auth/permissions
- regressions
- missing tests
```

Then do not stop there.

Ask follow-ups:

- “Which issue is most likely to cause production pain?”
- “Which issue is subtle enough that a junior might miss it?”
- “What minimal test would catch this?”

That second round is often where the value increases.

## How To Use AI For Debugging

Prompt pattern:

```text
Here is the symptom.
Here is the relevant code path.
Here are the logs.
Rank the likely causes.
Tell me the smallest evidence I should gather next.
Do not suggest broad refactors yet.
```

That is much better than:

```text
Why is this broken?
```

## How To Use AI To Understand A Codebase

Good exercises:

- trace a read flow
- trace a write flow
- identify invariants
- identify hidden coupling
- compare module responsibilities

Prompt example:

```text
Compare `src/lib/auth.ts` and `src/app/actions.ts`.
Explain:
- what each file owns
- what should not be moved between them
- common mistakes a junior might make when editing them
```

## How To Use AI Without Becoming Shallow

This is critical.

After AI helps you, do three things:

1. restate the answer in your own words
2. test the answer against the actual code
3. ask what assumptions it made

If you skip those steps, you are outsourcing judgment instead of improving it.

## Iterative Prompting Example

Round 1:

```text
Design ranking options for this app.
```

Round 2:

```text
Good. Now focus only on fairness problems with low-sample shops and stale data.
```

Round 3:

```text
Good. Now produce one recommended formula with explanations I can expose in an admin UI.
```

Round 4:

```text
Critique your own recommendation.
List the top three ways it could still mislead users.
```

That iterative narrowing is much stronger than hoping the first answer is perfect.

## Asking AI To Explain File Interactions

Prompt example:

```text
Explain how these files interact in the duplicate-merge flow:
- src/app/admin/duplicates/page.tsx
- src/app/actions.ts
- src/lib/data.ts
Show:
- control flow
- data flow
- side effects
- failure points
```

This is much more useful than “explain the duplicates feature.”

## Asking AI To Critique Architecture

Prompt example:

```text
Given this code structure, critique it as a staff engineer.
Focus on:
- cohesion
- coupling
- scaling pain points
- what should be split if the app doubles in size
```

That teaches you to move beyond implementation into design review.

## Asking AI To Generate Study Exercises

Prompt example:

```text
Create five exercises that force me to trace data flow, review permissions, and reason about ranking fairness in this codebase.
Include what a strong answer should mention.
```

That turns AI into a tutor rather than a generator.

## What A Junior Should Practice Repeatedly

Repeat these loops:

- decompose
- prompt narrowly
- inspect output skeptically
- verify against code
- ask for critique
- summarize in your own words

That repetition is how you become an effective AI-augmented engineer rather than a passive tool user.

## The Biggest AI Mistake To Avoid

Do not confuse speed with understanding.

AI can make you faster very quickly.

It can also make you superficially confident very quickly.

Your job is to make sure it does more of the first and less of the second.

Next:

- Read [16-exercises-and-rebuild-challenges.md](./16-exercises-and-rebuild-challenges.md)
