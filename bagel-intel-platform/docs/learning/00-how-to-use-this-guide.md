# How To Use This Guide

This guide is for a smart, motivated junior engineer who wants to grow into a stronger mid-level and eventually senior engineer by studying a real codebase and by learning how to use AI well while doing that work.

If that is you, the most important thing to understand is this: do not read this guide like a blog post. Read it like an apprenticeship workbook.

That means:

- Read a section.
- Open the files it mentions.
- Trace the code yourself.
- Pause and explain it back in your own words.
- Ask where the risks are.
- Ask what would break if one assumption changed.

If you only read passively, you will feel like you understood it, but you will not actually build the habits that make you stronger.

## Who This Guide Is For

This guide is especially useful if you are:

- comfortable with JavaScript/TypeScript basics
- familiar with React at a beginner or junior level
- able to read SQL and server-side code, even if slowly
- already using AI tools, but mostly for code generation rather than structured engineering thinking

This guide is less useful if you want only a quick summary. It is intentionally long because the goal is skill development, not convenience.

## What This Guide Is Trying To Teach

There are really two parallel goals here.

Goal one:

- understand this specific Bagel Intelligence Platform codebase deeply enough that you could explain it to another engineer, review changes safely, and rebuild major parts from scratch

Goal two:

- learn the engineering habits that transfer to many other systems:
- decomposition
- domain modeling
- tracing data flow
- separating concerns
- thinking about edge cases
- reviewing code skeptically
- using AI as a strong assistant instead of as an untrusted autopilot

If you only learn the codebase, that is helpful but limited.

If you learn the patterns behind the codebase, you improve as an engineer.

## The Right Reading Order

For a first serious pass, use this order:

1. `00-how-to-use-this-guide.md`
2. `01-project-overview.md`
3. `03-architecture-deep-dive.md`
4. `04-domain-model-and-data-flow.md`
5. `05-file-by-file-codebase-walkthrough.md`
6. `06-frontend-walkthrough.md`
7. `07-backend-services-actions-and-data-layer.md`
8. `08-ranking-system-explained.md`
9. `09-import-normalization-and-data-quality.md`
10. `10-duplicate-detection-and-merge-workflow.md`
11. `11-auth-permissions-and-security-boundaries.md`
12. `12-admin-system-and-operational-thinking.md`
13. `13-debugging-failure-modes-and-how-to-think.md`
14. `14-how-to-read-and-review-this-code-like-a-mid-senior-engineer.md`
15. `15-how-ai-was-used-and-how-a-human-should-use-ai-better.md`
16. `16-exercises-and-rebuild-challenges.md`
17. `17-common-mistakes-a-junior-will-make-here.md`
18. `18-glossary-of-concepts-used-in-this-project.md`

Use `02-how-to-recreate-the-project-step-by-step.md` in parallel if you want to rebuild as you learn.

## How To Alternate Between Docs And Code

The best way to read this project is not:

- read 40 pages of docs
- close the docs
- then open the code

That creates the illusion of understanding.

A much better rhythm is:

1. read one section of a doc
2. open the files that section mentions
3. locate the exact function or flow
4. trace the code by hand
5. write 3-5 notes in your own words

Example:

- Read the architecture doc section on read flow.
- Open `src/app/cities/[slug]/page.tsx`.
- Find where `getCityShopResults` is called.
- Jump to `src/lib/data.ts`.
- Read the query-building logic.
- Ask: which parts are page concerns, and which are domain/data concerns?

That small loop is much more powerful than reading ten pages quickly.

## How To Use AI While Studying

Use AI in guided, narrow, high-signal ways.

Good uses:

- “Explain the read flow from city page to SQL query in plain language.”
- “What invariants should hold for review submission in this file?”
- “Show me where ranking logic could produce unfair results.”
- “Give me five code review questions to ask while reading `mergeDuplicate`.”

Bad uses:

- “Summarize this whole project for me.”
- “Explain everything in this file.”
- “Tell me if this code is good.”

Why are those bad?

Because vague prompts encourage vague thinking. You want to learn to drive AI with intent.

## How To Avoid Passive Reading

Every time you read a section, answer these questions before moving on:

1. What problem is this part of the codebase solving?
2. Why does that logic live here and not somewhere else?
3. What assumptions does it depend on?
4. What could go wrong?
5. If I had to rebuild this piece tomorrow, what order would I use?

If you cannot answer those, you probably need one more pass.

## A Good Study Habit: Explain One Level Deeper

Junior engineers often stop at:

- “This function gets shop data.”

Stronger explanation:

- “This function gets shop data, but it also normalizes booleans, parses JSON-like text fields into arrays, and acts as a translation layer between raw DB shape and UI shape.”

Senior explanation:

- “This function is a boundary object. It prevents presentation code from having to understand storage encoding details, which reduces coupling and makes later schema evolution easier.”

That progression matters. This guide will repeatedly show you how to move from the first explanation to the second and third.

## Recommended Study Plans

### 1-Day Crash Pass

Use this if you want a high-value overview quickly.

Morning:

1. Read `01-project-overview.md`
2. Read `03-architecture-deep-dive.md`
3. Open `src/lib/db.ts`, `src/lib/data.ts`, `src/app/actions.ts`

Afternoon:

1. Read `05-file-by-file-codebase-walkthrough.md`
2. Read `08-ranking-system-explained.md`
3. Read `11-auth-permissions-and-security-boundaries.md`

End-of-day output:

- Write your own one-page architecture summary
- Trace one read flow
- Trace one write flow
- Write down three risks you noticed

### 1-Week Deep Dive

Day 1:
- `00`, `01`, `03`

Day 2:
- `04`, `05`

Day 3:
- `06`, `07`

Day 4:
- `08`, `09`, `10`

Day 5:
- `11`, `12`, `13`

Day 6:
- `14`, `15`

Day 7:
- `16`, `17`, `18`
- then do a small rebuild challenge

### 2-4 Week Rebuild Path

Week 1:
- understand the architecture
- read the code carefully
- trace all major flows

Week 2:
- rebuild schema, data layer, and read flows from scratch

Week 3:
- rebuild ranking, imports, and duplicate handling

Week 4:
- rebuild admin tooling and compare your design to the original

If you do that honestly, you will improve much more than by reading alone.

## Final Advice Before You Start

Notice this early:

- juniors often want to understand everything at once
- stronger engineers narrow the problem and build understanding layer by layer

This guide is intentionally layered the same way the project was built.

Do not rush. Slow, precise understanding compounds.
