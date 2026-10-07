# Bagel Intelligence Platform

A production-style TypeScript app for discovering, ranking, and operating bagel shop data across multiple cities.

This project is intentionally more than a directory app. It includes:

- public discovery flows
- user reviews and favorites
- admin operations
- import normalization
- duplicate detection and merge workflows
- explainable ranking
- realistic messy seed data

## Stack

- Next.js 16
- React 19
- TypeScript
- `better-sqlite3`
- Zod
- bcryptjs

## Running The App

Install dependencies:

```bash
npm install
```

Run locally:

```bash
npm run dev
```

Quality checks:

```bash
npm run lint
npm run build
```

Open:

```text
http://localhost:3000
```

## Demo Access

- Seeded password: `Password123!`
- Example admin: `eva.ross@example.com`
- Or use the **Demo Admin Login** button on the home page.

The demo button is a public server action that signs *any* visitor in as that admin (`src/app/actions.ts:189-200`). Do not deploy it as-is (see `docs/learning/11-auth-permissions-and-security-boundaries.md`).

## Data Notes (Verified)

- In this repository the app lives in the `bagel-intel-platform/` subfolder. Run the commands above from there.
- The database is `data/bagel.db`, relative to the working directory (`src/lib/db.ts:5-6`). It is created on first access, and `ensureAppData()` seeds it whenever the `cities` table is empty (`src/lib/data.ts:87-97`). The `.db` file itself is not committed.
- `data/bagel.db-wal` and `data/bagel.db-shm` *are* committed, without their database. They are leftover runtime files. In a scratch test with Node's built-in SQLite, opening a fresh `bagel.db` next to them found no tables and discarded the WAL. Treat them as noise, not as seed data.
- Known data-integrity issues are documented with file:line evidence in `docs/learning/10-duplicate-detection-and-merge-workflow.md` (merge history is erased by an `ON DELETE CASCADE`) and `docs/learning/08-ranking-system-explained.md` (the exact scoring formula: favorites do not affect `overall_score`).

## Main Routes

- `/`
- `/cities/[slug]`
- `/shops/[slug]`
- `/favorites`
- `/admin`
- `/admin/shops`
- `/admin/reviews`
- `/admin/sources`
- `/admin/duplicates`
- `/admin/imports`
- `/admin/ranking`
- `/api/health`

## Key Code Areas

- `src/lib/db.ts`
- `src/lib/seed.ts`
- `src/lib/data.ts`
- `src/lib/auth.ts`
- `src/app/actions.ts`

## How To Learn This Project

Do not start by skimming files randomly. This repository now includes a full apprenticeship-style learning curriculum in [docs/learning/README.md](./docs/learning/README.md).

Recommended starting order:

1. [How To Use This Guide](./docs/learning/00-how-to-use-this-guide.md)
2. [Project Overview](./docs/learning/01-project-overview.md)
3. [Architecture Deep Dive](./docs/learning/03-architecture-deep-dive.md)
4. [Domain Model And Data Flow](./docs/learning/04-domain-model-and-data-flow.md)
5. [File-By-File Walkthrough](./docs/learning/05-file-by-file-codebase-walkthrough.md)

If you want to rebuild the app rather than only understand it, use [How To Recreate The Project Step By Step](./docs/learning/02-how-to-recreate-the-project-step-by-step.md) alongside the architecture and file walkthrough docs.

If your goal is specifically becoming stronger at AI-assisted engineering, make sure to read:

- [How AI Was Used And How A Human Should Use AI Better](./docs/learning/15-how-ai-was-used-and-how-a-human-should-use-ai-better.md)
- [How To Read And Review This Code Like A Mid/Senior Engineer](./docs/learning/14-how-to-read-and-review-this-code-like-a-mid-senior-engineer.md)
- [Exercises And Rebuild Challenges](./docs/learning/16-exercises-and-rebuild-challenges.md)

## Notes

- The earlier single-file learning note at `docs/AI_LEARNING_PACKAGE.md` has been replaced by the deeper `docs/learning/` curriculum.
- The current implementation uses direct SQLite access through `better-sqlite3`. A Prisma-based path was attempted earlier, but environment/tooling issues made that a poor fit for this build.
