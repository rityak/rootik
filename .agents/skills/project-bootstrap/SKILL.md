---
name: project-bootstrap
description: >-
  Universal project orientation workflow. Use at the start of a session, when
  switching to a new stage, or before proposing architecture and code changes in
  any repository that maintains AGENTS.md and a docs/ knowledge base.
---

# Project Bootstrap

Establish accurate project context before proposing solutions or writing code.

## Steps

1. **Read root instructions:** Read `AGENTS.md` (and `GEMINI.md` if present) at the repository root to learn the stack, commands, directory layout, and workflow expectations.
2. **Read core project documents** in `docs/` (skip any that do not exist yet, and note what is missing):
   - `docs/decisions.md` — permanent architectural and product decisions. Never silently contradict them.
   - `docs/rules.md` — development rules and environment/workflow rules.
   - `docs/memory.md` — active stage context, reusable building blocks, and open questions.
   - `docs/todo.md` — active stage tasks and backlog.
3. **Check supporting folders when relevant to the task:**
   - `docs/plans/` — active stage plan for detailed scope and acceptance criteria.
   - `docs/reference/` — visual or technical references before making design proposals.
   - `docs/scripts/` — existing helper or verification scripts before writing new ones.
4. **Align before acting:**
   - If the request starts a new stage or changes architecture, activate `stage-planning` before writing implementation code.
   - If the request touches code directly within an active planned stage, follow `docs/rules.md` and `docs/decisions.md` strictly.
   - Briefly state the active stage, relevant constraints, and next concrete step to the user.
