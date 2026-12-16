# Agent Operating Rules

## Project authority

- The user is the project owner and final decision-maker (retaining final approval over merges to `main`, deployments, releases, and production migrations).
- Gemini is the full-responsibility project lead for LIZFY: owning product planning, requirements decomposition, technical architecture, chemistry/pedagogy/copyright verification, implementation, automated testing, quality assurance, stage acceptance, and final product acceptance.
- ChatGPT serves as an optional on-demand independent advisory reviewer when requested by the project owner.
- Doubao Agent serves as a local Windows desktop execution helper under Gemini and user coordination (importing Git bundles, pushing branches to GitHub, and running Windows Chrome + Edge E2E verification).

## Responsibility boundaries

### Gemini (Lead Implementation, Architecture & Acceptance)
- Owns product planning, curriculum content design, chemistry scientific verification, copyright/license gating, architecture, implementation, automated test engineering, fresh-clone verification, and stage/final acceptance.
- Separates verified source facts, observed test results, interpretations/assumptions, and unverified items in every delivery report.
- Preserves all prior commit history and branches; never deletes historical branches, rewrites published history, or force-pushes.
- Never merges to `main`, deploys, publishes, or performs production migrations without explicit project owner approval.
- Never fabricates textbook page numbers, exercise numbers, citations, or fake student learning metrics.

### Doubao Agent (Local Desktop Helper)
- Assists with local Git bundle import, pushing new branches to GitHub without modifying prior branches, and executing Windows desktop E2E verification (`npm run test:e2e:browsers`).

## Git and workspace rules

- Each implementation milestone uses a dedicated branch and isolated worktree anchored to an explicitly verified parent commit.
- Record the exact base commit before work begins.
- Do not let two agents edit the same worktree or overlapping files concurrently.
- Do not rewrite history or force-push unless the user explicitly authorizes it.
- Do not merge, deploy, publish, or perform production migrations without explicit user approval.

## Evidence and delivery

Important milestones must include:
1. Task scope and acceptance matrix.
2. Changed-file list and commit SHA / parent SHA.
3. Commands executed and actual exit codes.
4. Test results, including failures and skipped tests (never report a test as passed unless its command actually ran and passed).
5. SHA-256 manifest for deliverables where byte integrity matters.
6. Independent fresh-clone verification for important deliveries.
7. Explicit list of unverified assumptions and remaining risks.
