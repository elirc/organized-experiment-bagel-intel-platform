# Glossary Of Concepts Used In This Project

This glossary is intentionally plain-language and project-focused.

## Domain model

The set of entities and relationships that represent the real problem space.

Example:

- shops, reviews, sources, duplicate candidates, and import jobs are all part of the domain model.

## Invariant

A rule that should always hold true if the system is healthy.

Example:

- one review per user per shop

## Normalization

The process of turning inconsistent external data into canonical internal form.

Example:

- converting `NYC` into `new-york-city`

## Ranking signal

An input used to influence rank ordering.

Examples:

- review quality
- review volume
- recency
- trust

## Confidence score

A value representing how trustworthy or certain some data is.

Example:

- a shop with weak imported data may have low `source_confidence`

## Stale data

Data that may no longer reflect reality because it has not been verified recently.

Example:

- a shop record with very old `last_verified_at`

## Duplicate candidate

A probable duplicate pair, not a confirmed duplicate pair.

Why that wording matters:

- the system is expressing uncertainty

## Merge safety

The idea that merging records must preserve important linked data and avoid destructive mistakes.

## Server action

A server-side mutation entry point used by forms in this Next.js app.

## Service layer

The part of the code where business/domain behavior lives.

In this project, much of that is in `src/lib/data.ts`.

## Coupling

How strongly one part of the code depends on details of another.

High hidden coupling usually increases risk.

## Cohesion

How well the responsibilities inside a module belong together.

## Authorization

Deciding whether an identified user is allowed to perform an action.

## Explainability

The ability of a system to show why an output happened.

Example:

- ranking snapshots help explain why a shop ranked highly

## Operational tooling

Internal tools used to inspect, maintain, and repair product state.

Examples:

- duplicate queue
- import jobs page
- ranking insights page

## Edge case

A case that is valid or possible but less common, and often easier to overlook.

Example:

- one imported record refers to a city using an alias not expected by the main path

## Idempotency

A property where repeating an action does not keep changing the system in unintended ways.

Example:

- a safe import or merge process often tries to be as idempotent as practical

## Derived state

State computed from other state instead of entered directly.

Example:

- `overall_score` is derived from reviews, sources, recency, and trust inputs

## Canonical record

The chosen “main” record when duplicates are resolved.

## Entity resolution

Figuring out whether two records represent the same real-world entity.

## Partial failure

A situation where a broader operation succeeds in some parts and fails in others.

Example:

- an import job where most records process but some fail normalization
