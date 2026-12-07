# Vendored: emilkowalski/skills (web design engineering subset)

- Source: https://github.com/emilkowalski/skills (`skills/*`)
- Commit: f2a50de0df80919bea4a498af1c7d2b38bce5ebf (2026-12-02)
- Licence: MIT (see `LICENSE`)
- Included (17 web-applicable skills): `emil-design-eng`, `animate`, `animation-performance`, `animation-vocabulary`, `apple-design`, `ask-emil`, `break-ui`, `choreograph`, `find-animation-opportunities`, `fix-layout-shift`, `gestures`, `improve-animations`, `learn-taste`, `mobile-native`, `pick-ui-library`, `remove-animations`, `review-animations`.
- Omitted: `write-swift`, `animate-expo`, `ask-sonner` (not applicable to EduPlay's Next.js + Mantine web stack), and `prototype` (already exists as a repo skill).
- Unmodified. To update, re-copy the listed `skills/*` folders from upstream and bump the commit above.

## Using them in EduPlay

Pair with EduPlay's `motion/react` setup, `MotionConfig reducedMotion="user"`, `edu-play-core/DESIGN.md`, and `.impeccable.md`. EduPlay's tokens, WCAG AA floor, and kid-mode >= 64px target rules always win where they conflict.
