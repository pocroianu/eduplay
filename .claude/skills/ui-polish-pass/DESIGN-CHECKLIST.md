# Design checklist

This adapts Google's `gemini-frontend-design` skill (github.com/google-gemini/demolab) and Chrome's `a11y-debugging` skill (github.com/ChromeDevTools/chrome-devtools-mcp) to a product app with an established design system. When an item conflicts with `.impeccable.md` or `DESIGN.md`, those files win.

## Typography and labels

- Use sentence-case labels, eyebrows, stat labels and table headers. Don't use tracked ALL-CAPS micro-labels.
  - Keep caps for initials, PINs, codes, acronyms (XP, AI, UE) and genuine status badges.
- Drop eyebrows that repeat the heading or add nothing.
- Headings are 700. Don't use `font-extrabold`/`font-black`/`fw={800}` in components.
- Tighten tracking on large display sizes.
- No text under 12px. Adult body text is 14px or more; kid body text is 18px or more.
- Use `tabular-nums` on numbers that update or line up: stats, scores, XP, tables, timers. Don't add a monospace font for them.

## Layout and hierarchy

- Dashboards open straight into content, with no marketing hero.
- One primary action per section. Page-level primary actions go in the page header, not in fake stat cards.
- Use a segmented control or tabs for modes and filters, not a cluster of bordered buttons. Never show two controls with the same name meaning different things (e.g. "Active" tab vs "Active" stat).
- Group with whitespace, dividers or tint. Avoid nested card cages and big wrapper cards around a few items.
- Fill rows evenly at 1440, avoid lonely left-packed items, and make cards in a row equal height.
- Check 390x844: nothing hidden behind the bottom nav, no horizontal overflow, and kid flows fit without scrolling where possible.
- Show empty states as calm sentence-case text, not all-caps headings.
- Broken media (missing previews) gets a compact fallback, not a blank box.

## Motion

- Name transition properties explicitly (`transition-[color,background-color,...]`), never `transition-all`.
- Interaction transitions run 140–240ms ease-out, animating only transform and opacity.
- Respect `prefers-reduced-motion`.
- Content is visible without JS. Reveals are an enhancement only. Before writing motion code, load the `modern-web-guidance` skill.

## Accessibility (verify with `scripts/audit.mjs`)

- Text contrast is at least 4.5:1, including muted tokens on `--color-surface` as well as on white. Fix it at the token or tone level, not per usage.
- Tap targets are at least 44px on adult surfaces and at least 64px for kid primary targets. Text links get a `min-h-11` inline-flex hit area.
- Scroll containers must be focusable (`tabIndex=0`, `role="region"`, label) or not scroll at all.
- Every visible string goes through i18n with the right namespace. A raw key like `feed.badgeArtifact` on screen is a bug.
- Focus ring is the `focus-ring` utility, and skip links work.
