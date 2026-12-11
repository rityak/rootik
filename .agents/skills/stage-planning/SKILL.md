---
name: stage-planning
description: >-
  Universal discuss-then-plan workflow for starting a new project stage,
  subsystem, or architectural change. Use when designing a feature, starting a
  new milestone, or making decisions before writing implementation code.
---

# Stage Planning

Follow a disciplined **Discuss → Plan → Tasks → Implement** loop so architecture stays coherent and `docs/` remains the source of truth.

## Steps

1. **Load current context:** Ensure `AGENTS.md`, `docs/decisions.md`, `docs/rules.md`, `docs/memory.md`, and `docs/todo.md` have been read. Inspect `docs/reference/` if the stage has visual or UX requirements.
2. **Discuss first (do not jump to code):**
   - Clarify goals, visual/technical constraints, edge cases, and non-goals with the user.
   - Present concrete options with honest trade-offs when an architectural choice is needed.
   - Check every proposal against `docs/decisions.md` and `docs/rules.md`; explicitly flag any conflict instead of overriding silently.
3. **Write the stage plan:**
   - Save the agreed plan to `docs/plans/<nn>-<topic>.md` (numbered sequentially, e.g. `01-backgrounds-and-surfaces.md`).
   - Include: Goal, Non-Goals, Design / Technical Approach, File Structure, Verification Criteria, and `Status: Active`.
4. **Update project tracking documents:**
   - **`docs/decisions.md`** — record any permanent architectural choices made during discussion as new `DEC-XXX` entries.
   - **`docs/rules.md`** — add any new recurring development or workflow constraint.
   - **`docs/todo.md`** — break the plan into small, verifiable checklist items under the current stage.
   - **`docs/memory.md`** — set the active stage summary, key contracts, and open notes needed while executing this stage.
5. **Confirm and begin implementation:** Once the plan and tasks are recorded and approved by the user, execute tasks in order and keep `docs/todo.md` and `docs/memory.md` up to date as reusable pieces are created.
