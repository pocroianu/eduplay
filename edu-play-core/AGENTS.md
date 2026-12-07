# Agent Instructions

Canonical guide for coding agents in `edu-play-core/`.

## Source Of Truth

Use the active GitHub issue, PR description, and linked docs as the workflow source of truth. If local docs drift from the active issue or PR, update the docs or call out the drift in the PR.

| Need | Source |
| --- | --- |
| Coding, architecture, UI, DB, security & testing standards | `../CODING_STANDARDS.md` |
| Architecture, feature ownership, data flow | `ARCHITECTURE.md` |
| Design system, tokens, UI implementation rules | `DESIGN.md` |
| Branches, commits, reviews, merge process | `CONTRIBUTING.md` |
| Product requirements | Feature PRDs in `docs/prd/` |
| API request/response details | `docs/api.md` |
| Game iframe protocol | `public/games/README.md` |
| Privacy, DPIA, data processors | Documentation missing; restore before production readiness claims |
| CI implementation | `Jenkinsfile` and `.github/workflows/README.md` |

`CLAUDE.md` is a compatibility shim pointing here; add canonical rules here or in `../CODING_STANDARDS.md`.

## Default Verification Gate

- Run `npm run check:agent-guardrails` early after edits under `src/**`, `supabase/**`, `scripts/**`, or tests. If guardrails fail on pre-existing or unrelated files, report the exact violations and ask before claiming verified.
- Run `npm run verify:agent` as the final local gate (runs lint, typecheck, unit tests, changed-file guardrails, and Supabase type drift when migrations change). Full Playwright (`npm run test:e2e`) remains a heavier gate.

## Working Rules

- Keep issue, PR, and documentation links up to date, and document important follow-up work in the relevant GitHub issue or PR before ending the session.
- Run `npm run lint` and `npm run check:agent-guardrails` after code changes and fix or explicitly report violations before handoff.
- Do not use `--no-verify`.
- Do not revert changes you did not make unless explicitly asked.
- Opportunistically run a `simplify` pass (`../.agents/skills/simplify/SKILL.md`) when a task introduces unnecessary complexity, preserving behavior and public interfaces.
