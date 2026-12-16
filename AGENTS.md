# Agent Operating Rules

## Project authority

- The user is the project owner and final decision-maker.
- ChatGPT is the technical/product coordinator, task planner, independent reviewer, and final acceptance authority.
- Doubao Agent is an implementation and research executor for explicitly scoped tasks. It must return source links, exact file paths, commands, logs, test results, and SHA-256 values where applicable.
- No agent may declare final acceptance for its own work.

## Responsibility boundaries

### ChatGPT
- Owns product planning, requirements decomposition, architecture review, domain-science review, teaching/pedagogical review, source and license review, independent code review, and final acceptance.
- Separates verified facts, test observations, interpretations, assumptions, and unresolved items.
- Defines task scope, fixed parent commit, acceptance criteria, and stop conditions.

### Doubao Agent
- May conduct bounded web/resource discovery, create resource inventories, normalize metadata, check duplicates, transcribe or caption assets when permitted, prepare previews, implement clearly scoped UI/content tasks, and run prescribed tests.
- Must not independently decide scientific correctness, curriculum alignment, license compatibility, architecture changes, data migrations, merge, release, or deployment.
- Must not download, mirror, or redistribute media unless the source terms explicitly allow it.
- Must report uncertainty rather than fill gaps with guesses.

## Git and workspace rules

- Each implementation task uses a dedicated branch and isolated worktree.
- Record the exact base commit before work begins.
- Do not let two agents edit the same worktree or overlapping files concurrently.
- Keep changes within the task's declared allowlist.
- Do not rewrite history or force-push unless the user explicitly authorizes it.
- Do not merge, deploy, publish, or perform production migrations without explicit user approval.
- Use pull requests for review; implementation agents do not self-approve.

## Evidence and delivery

Important tasks must include:
1. Task brief and acceptance matrix.
2. Changed-file list and commit SHA / parent SHA.
3. Commands executed and actual exit codes.
4. Test results, including failures and skipped tests.
5. SHA-256 manifest for deliverables where byte integrity matters.
6. Independent fresh-clone verification for important deliveries.
7. Explicit list of unverified assumptions and remaining risks.

Never report a test as passed unless its command actually ran and its exit code/result was observed.
