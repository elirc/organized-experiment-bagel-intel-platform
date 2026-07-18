# Learning Curriculum

This folder replaces the earlier single-file learning note with a full study path.

If you are junior, motivated, and trying to become more effective at both software engineering and AI-assisted development, do not read these files randomly. Read them in order first, then revisit them out of order as you study the code.

Recommended first pass:

1. [00-how-to-use-this-guide.md](./00-how-to-use-this-guide.md)
2. [01-project-overview.md](./01-project-overview.md)
3. [03-architecture-deep-dive.md](./03-architecture-deep-dive.md)
4. [04-domain-model-and-data-flow.md](./04-domain-model-and-data-flow.md)
5. [05-file-by-file-codebase-walkthrough.md](./05-file-by-file-codebase-walkthrough.md)
6. [06-frontend-walkthrough.md](./06-frontend-walkthrough.md)
7. [07-backend-services-actions-and-data-layer.md](./07-backend-services-actions-and-data-layer.md)
8. [08-ranking-system-explained.md](./08-ranking-system-explained.md)
9. [09-import-normalization-and-data-quality.md](./09-import-normalization-and-data-quality.md)
10. [10-duplicate-detection-and-merge-workflow.md](./10-duplicate-detection-and-merge-workflow.md)
11. [11-auth-permissions-and-security-boundaries.md](./11-auth-permissions-and-security-boundaries.md)
12. [12-admin-system-and-operational-thinking.md](./12-admin-system-and-operational-thinking.md)
13. [13-debugging-failure-modes-and-how-to-think.md](./13-debugging-failure-modes-and-how-to-think.md)
14. [14-how-to-read-and-review-this-code-like-a-mid-senior-engineer.md](./14-how-to-read-and-review-this-code-like-a-mid-senior-engineer.md)
15. [15-how-ai-was-used-and-how-a-human-should-use-ai-better.md](./15-how-ai-was-used-and-how-a-human-should-use-ai-better.md)
16. [16-exercises-and-rebuild-challenges.md](./16-exercises-and-rebuild-challenges.md)
17. [17-common-mistakes-a-junior-will-make-here.md](./17-common-mistakes-a-junior-will-make-here.md)
18. [18-glossary-of-concepts-used-in-this-project.md](./18-glossary-of-concepts-used-in-this-project.md)

If you want to rebuild the project from scratch rather than only read it, jump early to [02-how-to-recreate-the-project-step-by-step.md](./02-how-to-recreate-the-project-step-by-step.md), but still read [03-architecture-deep-dive.md](./03-architecture-deep-dive.md) before you start coding.

Important:

- The old `docs/AI_LEARNING_PACKAGE.md` was useful as a retrospective summary, but it was not enough for apprenticeship-style learning.
- These docs are intentionally repetitive. Repetition is part of the teaching strategy.
- Keep the codebase open while reading. These docs are designed to be read with files on screen.

Suggested pairings:

- While reading `03`, open `src/lib/db.ts`, `src/lib/data.ts`, `src/lib/auth.ts`, and `src/app/actions.ts`.
- While reading `05`, keep your editor split into docs on one side and code on the other.
- While reading `08`, search for `computeScores` in `src/lib/data.ts`.
- While reading `09` and `10`, search for `runMockImport`, `refreshDuplicateCandidates`, `moveEdges`, and `mergeDuplicate` in `src/lib/data.ts`.
- While reading `11`, open `src/lib/auth.ts` and `src/app/actions.ts` together.

If you only have one hour:

1. Read `00`, `01`, and `03`.
2. Open `src/lib/data.ts`.
3. Trace one read flow and one write flow.
4. Write down what still feels fuzzy.

That is already much better study behavior than passively reading summaries.
