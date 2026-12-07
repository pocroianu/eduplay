# Vendored: taste-skill (design-taste-frontend)

- Source: https://github.com/Leonxlnx/taste-skill (`skills/taste-skill`)
- Commit: 952435f63acece7d2fcb4b4d3c1786c1c43603e0 (2026-11-27)
- Licence: MIT (see `LICENSE`)
- Installed under its frontmatter name `design-taste-frontend` so its Stop hook finds `scripts/gate.mjs` at `$CLAUDE_PROJECT_DIR/.claude/skills/design-taste-frontend/`.
- Unmodified. To update, re-copy `skills/taste-skill` from upstream and bump the commit above.

## Using it in EduPlay

EduPlay is a Next.js app, not a static site. Use the skill on the public landing page (`edu-play-core/src/components/home/**`), kind `software`, checked against the dev server URL. Its working folder `.taste-skill/` is gitignored. EduPlay's own `DESIGN.md` and `.impeccable.md` win over the skill's palette and photo rules (the blue/amber/pink system and the Stageshow hero demo stay).
