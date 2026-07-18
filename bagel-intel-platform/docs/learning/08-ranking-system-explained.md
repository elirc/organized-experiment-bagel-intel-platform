# Ranking System Explained

Open while reading:

- search for `computeScores` in `src/lib/data.ts`
- search for `recalculateRankings` in `src/lib/data.ts`
- open `src/app/shops/[slug]/page.tsx`
- open `src/app/admin/ranking/page.tsx`

Ranking systems look simple from far away and become tricky as soon as you care about fairness, trust, and explainability.

This project includes a lightweight but serious ranking model for exactly that reason.

## Why Ranking Is Deceptively Hard

A junior often thinks:

- “sort by average review rating”

That seems reasonable until you test realistic scenarios.

Scenario:

- Shop A has one 5-star review
- Shop B has 100 reviews averaging 4.4

If you sort by average only, Shop A wins.

Does that feel trustworthy?

Usually no.

Why?

- sample size matters
- confidence matters
- recency matters
- source quality matters

Ranking is not just a math problem. It is a trust problem.

## The Business Problem Being Solved

The ranking system tries to answer:

- which shops should appear strongest to a user right now

But that question includes many hidden subquestions:

- how do we prevent low-data outliers from dominating?
- how do we reward well-reviewed places without ignoring volume?
- how do editorial mentions matter?
- should stale or low-confidence records rank lower?
- how do we explain the result to users and admins?

Those are product questions, not only statistical questions.

## Why Naive Averaging Is Bad

Let’s compare:

- Shop A: average 5.0 from 1 review
- Shop B: average 4.4 from 100 reviews

Naive average says:

- A > B

But stronger reasoning says:

- Shop A has almost no evidence
- Shop B has substantial evidence

This project uses a Bayesian-style smoothing step to reduce the distortion from tiny samples.

That is a more senior move than simple averaging.

## What Signals This System Uses

The ranking model combines:

- review quality
- review volume confidence
- editorial mention score
- popularity
- recency
- trust adjustments

The final weighted score emphasizes:

- user rating quality
- volume confidence
- editorial score
- recency
- trust

The exact code is in `computeScores`.

## Why Each Signal Exists

### Review quality

Purpose:

- represent user satisfaction

But:

- raw average is not enough

### Volume confidence

Purpose:

- reward shops with stronger evidence

This helps prevent tiny samples from dominating.

### Editorial score

Purpose:

- allow trusted external mention signals to matter

Why this matters:

- some shops may be genuinely notable even if user review volume is still growing

### Popularity

Purpose:

- reflect some amount of user engagement beyond rating

In this system, favorites contribute here.

### Recency

Purpose:

- keep the ranking current

A great shop with no recent evidence may still be good, but the product may want to reflect momentum and freshness.

### Trust score

Purpose:

- penalize weak or suspicious data
- reward stronger confidence and curated trust

This is very important for real product credibility.

## Sample Scenario With Numbers

### Shop A

- average rating: 5.0
- review count: 1
- no editorial mentions
- new record
- decent source confidence

### Shop B

- average rating: 4.4
- review count: 100
- several trusted mentions
- recently active
- strong source confidence

A naive system:

- ranks A above B

This system:

- smooths A toward a global average
- rewards B’s evidence volume
- rewards B’s editorial support
- likely ranks B above A

Why that is better:

- it better matches user trust expectations

## Another Scenario: Stale But Famous Shop

Imagine:

- historically strong shop
- high review count
- great editorial mentions
- no recent activity
- verification date is very old

What should happen?

A simplistic system might keep it permanently near the top.

A stronger system says:

- still likely strong
- but freshness should matter somewhat
- stale verification should reduce trust

This project includes that kind of downward pressure.

## Another Scenario: Suspicious Duplicate Data

Imagine:

- shop appears multiple times due import issues
- source counts are artificially inflated
- duplicate flag is on

A weak system might reward the inflated data.

A stronger system applies trust penalties so suspicious entities do not dominate unfairly.

This is a big product-trust lesson.

## What “Explainable Ranking” Means

Explainable ranking means:

- the system can say more than “this shop ranked first”

It can also say:

- its review quality is strong
- it has high review volume confidence
- it has solid editorial support
- it has recent activity
- its trust score is decent

That is why this project stores `ranking_snapshots`.

Without that, ranking becomes harder to inspect and defend.

## What Could Go Wrong With A Poorly Designed Ranking System

Many things:

- low-sample outliers dominate
- stale but famous records never move
- junk imports distort outcomes
- editorial bias overwhelms user sentiment
- opaque results reduce trust

A senior engineer worries about all of those.

A junior often notices only whether the numbers “look okay.”

## What A Stronger Engineer Notices Immediately

A stronger engineer asks:

- which signals are easiest to game?
- which signals are likely noisy?
- which weights encode product values?
- where do we need auditability?

That is a more mature framing than “what formula should I use?”

## A Product Trust Perspective

Ranking is not neutral.

Every choice says something about what the product values.

Examples:

- valuing volume more says “evidence matters”
- valuing recency more says “freshness matters”
- valuing editorial more says “expert curation matters”
- valuing trust penalties more says “data quality matters”

Good engineers understand they are not only choosing math. They are choosing product behavior.

## Where To Review Ranking Code

When reviewing ranking logic, ask:

1. Are low-sample outliers handled well?
2. Are stale records penalized reasonably?
3. Are trust penalties real, not decorative?
4. Are weights understandable?
5. Can admins inspect results?
6. Do writes that affect ranking actually trigger recomputation?

Those questions are much more valuable than “does the function compile?”

Next:

- Read [09-import-normalization-and-data-quality.md](./09-import-normalization-and-data-quality.md)
