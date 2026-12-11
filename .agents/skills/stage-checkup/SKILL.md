---
name: stage-checkup
description: >-
  Universal post-stage verification and environment hygiene runbook. Use after
  completing a stage, milestone, or substantial batch of tasks to verify builds,
  close todos, promote durable knowledge, and clean temporary stage clutter.
---

# Stage Checkup

Run a full hygiene and verification pass at the end of every stage so the codebase and `docs/` stay lean and trustworthy.

## Steps

1. **Verify code and build health:**
   - Run the verification commands listed in `AGENTS.md` (e.g., typecheck, lint, library build, dist verification, storybook/preview build).
   - Run the clean command (e.g., `bun run clean`) if build outputs should not stay in the working tree.
   - Fix any regressions before closing the stage.
2. **Audit `docs/todo.md`:**
   - Mark completed items `[x]`.
   - Remove obsolete scratch items and move unfinished follow-ups cleanly to the next stage or Backlog.
   - For a Rootik component milestone, apply `.agents/plugins/rootik-agents/agents/component-auditor.md` to the changed components/compositions. Reuse the actual source/browser/consumer evidence; distinguish confirmed findings from missing AT/zoom/contrast verification. Use API/CSS specialists only for unresolved specialist questions. Do not substitute catalogue counts for quality acceptance.
   - For a skills/docs-only milestone, validate the changed skill metadata, links and executable helpers as well as project-required baseline checks; do not pretend a new whole-kit accessibility audit ran.
3. **Prune and promote `docs/memory.md`:**
   - Promote permanent architectural choices to `docs/decisions.md`.
   - Promote recurring engineering or workflow constraints to `docs/rules.md`.
   - Keep concise notes only for reusable primitives/helpers/tokens that upcoming stages still need to know about.
   - Delete finished-stage scratch notes, resolved questions, and stale context.
   - Update the "Active stage" header to reflect readiness for the next stage.
4. **Audit `docs/plans/` and `docs/scripts/`:**
   - Mark finished plans in `docs/plans/` with `Status: Done`.
   - Delete one-off temporary scripts in `docs/scripts/` that are no longer needed; keep only scripts with clear ongoing value.
5. **Check repository cleanliness:**
   - Inspect `git status` to verify no stray plans, scripts, screenshots, or build artifacts leaked into the repo root or `src/`.
   - Present a short checkup report summarizing verification results, promotions to `decisions.md`/`rules.md`, and what was cleaned up.
