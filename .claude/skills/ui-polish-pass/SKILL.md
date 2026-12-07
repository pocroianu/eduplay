---
name: ui-polish-pass
description: Runs an evidence-driven, app-wide UI quality pass on EduPlay. It screenshots every role's surfaces, audits them with axe-core and tap-target checks, fans fixes out to parallel agents with disjoint file scopes, re-verifies, and produces before/after side-by-side comparisons. Use when asked to make the UI better or polish the UI, to do a design or visual pass, an a11y sweep or a UI audit, or to show before/after screenshots of UI changes.
---

# UI polish pass

Fix what screenshots and audits prove is wrong. Never restyle blind. Follow `edu-play-core/DESIGN.md` and `.impeccable.md` for EduPlay's visual tokens and rules. Read them first; they win over any outside guidance.

## Setup

1. Ask which area (kids, teacher, parent/public, or the whole app) and which base branch, if either is unclear. Branch from that base.
2. `npm ci` and `npm run build:shared` via `pwsh -Command '...'` (npm version pin). Copy `edu-play-core/.env.local` from the main checkout if it's missing.
3. Check that local Supabase is up (`docker ps`) and that its last migration matches `edu-play-core/supabase/migrations`.
4. Start the dev server in the background: from `edu-play-core`, `npx next dev --webpack -p 3100`. Ports 3000/3001 are often taken. Background commands die after 2h, so restart it if needed.

## Workflow

Scripts live in `scripts/` (Node scripts resolve Playwright and axe from `edu-play-core`). Keep outputs in the session scratchpad, not the repo.

```bash
node .claude/skills/ui-polish-pass/scripts/capture.mjs <scratch>/before   # ONLY=teacher,student BASE_URL=...
node .claude/skills/ui-polish-pass/scripts/capture.mjs <scratch>/after --serve --routes=/login/elev,/student,/student/rewards --before=<scratch>/before --compare=<scratch>/compare
node .claude/skills/ui-polish-pass/scripts/audit.mjs   <scratch>/a11y-before.json
```

1. **Audit.** Look at the shots with Read (desktop and 390px mobile). Write a concrete issue list per surface: real bugs first (raw i18n keys, broken layout, overlap, hidden content), then hierarchy, density and consistency. Also run [DESIGN-CHECKLIST.md](DESIGN-CHECKLIST.md).
2. **Fan out.** Write one shared brief from [AGENT-BRIEF.md](AGENT-BRIEF.md), then launch one agent per surface in parallel, each with a disjoint file scope:
   - shell/tokens/kit
   - student plus `/login/elev`
   - teacher
   - parent/public/auth

   Each prompt lists that area's observed issues by screenshot name. Shared kit files belong to exactly one agent; others report needed changes instead of editing.
3. **Verify yourself.** Don't trust the reports. From `edu-play-core`, run `npx tsc --noEmit -p .`, `npx vitest run`, `npm run lint`, `npm run check:css-classes` and `npx tsx scripts/check-agent-guardrails.ts`. Grep for damage from regex sweeps (e.g. `font-bold[a-z]`). Then capture `after` and re-run the audit.
4. **Second pass.** Send a11y findings (contrast, targets, focusable regions) and leftovers to one agent. Send mechanical checklist sweeps to another, scoped so they don't overlap. Verify again.
   For the public landing page, also run the vendored taste-skill checker (`.claude/skills/design-taste-frontend`, see its `NOTICE.md`) against the dev server, from a scratch folder:
   ```bash
   node <repo>/.claude/skills/design-taste-frontend/scripts/consistency.mjs http://localhost:3100/ --widths 1440,390 --rhythm-widths 1440,390 --profile ./.taste-skill/chrome-check --page software --category "jocuri educaționale pentru școli primare" --primary "Începe gratuit"
   ```
   Dev-mode noise to ignore: `shader-lint` on webpack bundles, `focus-ring`/`focus-visible` on Mantine classes and `nextjs-portal`, and `cut-text`/`spill` inside the Stageshow demo. The skill's "one system" rules (one button pair, one card style, two boxes deep at most, one link look) apply to app screens too.
5. **Compare.**
   ```bash
   python .claude/skills/ui-polish-pass/scripts/compare.py <scratch>/before <scratch>/after <scratch>/compare [names...]
   ```
   This writes `*_compare.png` (BEFORE | AFTER, long pages cropped to 2400px). Show the user the strongest pairs inline with absolute paths.
6. **Ship when asked.** Commit, then open the PR with the `pr` skill.

## Gotchas

- Full-page captures make a sticky 100dvh sidebar look cut off at 900px. Confirm with a scrolled viewport shot before "fixing" it.
- Scroll-reveal content that starts at `opacity: 0` shows as blank in full-page captures. Content must be visible by default.
- Mantine `UnstyledButton` backgrounds beat Tailwind `bg-*`. Use a plain `<button>` or Mantine styles.
- The audit flags card links that use an `after:inset-0` overlay, and inputs with 44px+ labels. Check these by hand before changing them.
- `nextjs-portal` (the dev "N" badge) is excluded from audits and isn't a bug.
- Admin signs in through the teacher email form; its routes are in `surfaces.mjs`.
- When generating multi-pose mascot or asset sets via `image-generator`, run calls sequentially (1 pose at a time) to avoid HTTP 503 capacity errors and preserve character consistency against the reference image.
