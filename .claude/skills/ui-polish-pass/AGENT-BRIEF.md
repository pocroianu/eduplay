# Shared agent brief (template)

Save this as `<scratch>/brief-common.md` and fill in the `<…>` placeholders. Every agent prompt starts with "Read `<scratch>/brief-common.md` and follow it exactly". The prompt then adds the agent's name, its file scope, and a numbered list of observed issues that name the screenshots.

---

Repo worktree: `<worktree>` (branch `<branch>`). The Next.js app is in `edu-play-core/`.

**Goal:** a UI quality pass on EduPlay. Keep the current identity (purple primary, Lexend, existing tokens). This is polish and bug-fixing, not a rebrand.

**Read first:** `.impeccable.md`, `edu-play-core/DESIGN.md`, `edu-play-core/AGENTS.md`, and `.claude/skills/ui-polish-pass/DESIGN-CHECKLIST.md`. Follow these rules:
- Use tokens only. No raw hex, arbitrary radii or arbitrary shadows.
- Import kit components via `@/shared/components/ui/kit`.
- Kid mode means 64px targets and 18px body text.
- Meet WCAG AA and use `focus-ring`.
- Keep motion reduced-motion aware.
- Write Romanian with correct diacritics, and use i18n wherever the file already does.

**Parallel work:**
- Other agents are editing this worktree at the same time. Only edit files inside your scope. If something outside your scope needs changing, report it instead.
- If an Edit fails because the file changed, re-read it and retry.
- Never commit, stash, checkout, or run `npm ci`/`npm install`. Don't start or stop dev servers.

**Visual check (mandatory):**
- A dev server is running at `<base url>` with hot reload.
- Capture with `ONLY=<roles> node .claude/skills/ui-polish-pass/scripts/capture.mjs <scratch>/after-<name>`.
- The "before" shots are in `<scratch>/before/`.
- Open your before and after images with the Read tool.

**Checks:**
- Run npm via `pwsh -Command '...'`.
- From `edu-play-core`, run `npx vitest run <paths>` on the tests next to the code you changed, then `npx tsc --noEmit -p .` and `npx eslint <files>`.
- Update tests that your intentional changes break. Don't delete coverage.

**Accounts:**
- Teacher: `teacher@test.eduplay.ro` / `TestPassword123!`
- Parent: `parinte@test.eduplay.ro` / `ParentPass123!`
- Student: `e2e.child.a`, PIN `1234`

**Final report (keep it short):**
- Files changed, with one line each on what changed and why.
- Test, tsc and eslint results, quoting any failures.
- Paths to your after screenshots.
- Any out-of-scope changes you recommend.
