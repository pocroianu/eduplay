---
version: alpha
name: EduPlay Design System
description: >
  Single-system design spec for EduPlay product UI (Juice visual system):
  Roboto typography, crisp white page ground (#FFFFFF), warm whisper-gray
  sidebar and wells (#FAF8F8), butter yellow (#FFF4B3) and sunny gold (#FFDC55)
  highlight bands, emerald play green (#00B578), ink dark CTAs (#222222),
  and joyful yellow/blue/pink board accents.
---

# DESIGN.md — EduPlay Design System

> Single-system spec for EduPlay product UI (Juice anchors: Landing
> `gen_9pF-lZvAXpG1K2WkmHZjmPE_`, Teacher `gen_XsKtmFhS2ux1ZEfYYlACqulI`,
> Student `gen_RYN1jhzBgiGIfRTPsvSYRqFL`). Crisp white ground, warm whisper
> sidebar/wells (`#FAF8F8`), butter & sunny yellow banners (`#FFF4B3` / `#FFDC55`),
> emerald play green (`#00B578`), ink dark CTAs (`#222222`), and `Roboto`.

## Design Direction

EduPlay is developing its own design identity. The tokens and components below
are the current implementation baseline, not a requirement to imitate another
product. Evolve them intentionally around learner needs, teacher workflows,
and an original EduPlay voice.

## 1. Source Of Truth

Production implementation authority lives in:

- `src/app/globals.css` — Tailwind 4 token source of truth.
- `src/shared/components/ui/kit/` — primitive implementations and prop contracts.
- `src/shared/components/ui/Icon.tsx` and `Icon.registry.ts` — approved icon wrapper and glyph registry.
- `docs/ui-kit.md` — import and extension rules.

Keep imports stable through `@/shared/components/ui/kit`. Component names such
as `DuoCard`, `DuoProgress`, and `DuoAvatar` are compatibility names, not design
system branding.

## 2. Modes

| Mode | Surfaces | Rules |
| --- | --- | --- |
| Standard (flat-soft) | Teacher, parent, admin, auth, and public surfaces. | Baloo 2 headings + Nunito body, blue primary, 12-16px radii, 1px borders, single light shadows (`shadow-soft*`), calm motion, no chunky press, and denser route-appropriate spacing. Primary touch targets follow the primitive contract for non-child dashboards. |
| Kid mode (clay) | Student routes, `/login/elev`, play routes, games, and child-facing rewards/errors. | Same palette, fonts and tokens, in a soft-3D clay style: `clay` utility (`--radius-clay` 22px, 3px `--border-clay`, `--shadow-clay` = outer shadow + inner top highlight + inner bottom shade) and `clay-press` (scale .97, 200ms, `--shadow-clay-pressed`; no scale under reduced motion). Plus 64px minimum primary touch targets, 18px minimum body text, larger spacing, reduced-motion-aware animation, and simpler choices for children. Use kit props such as `Button mode="kid" size="lg"` rather than parallel styling. |

There is no runtime theme switch. Routes and primitives use the same EduPlay token spine with surface-specific sizing.

## 3. Tokens

Use `focus-ring` for keyboard focus. CSS modules use `:focus-visible` with
`outline: 2px solid var(--color-primary); outline-offset: 2px;`.

### Focus ring convention

Every interactive control shows the same ring: `2px solid var(--color-primary)`
with a `2px` offset, on `:focus-visible` only.

- Tailwind/kit markup: use the `focus-ring` utility. Do not hand-roll
  `focus-visible:outline ...` class strings (they drop the offset).
- CSS modules: `:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }`.
- Mantine components: the theme keeps `focusRing: 'auto'`, and `globals.css`
  pins `html .mantine-focus-auto:focus-visible` to the same declaration, so
  Mantine and kit controls are visually identical.

### Fonts

`src/app/fonts.ts` exposes next/font variables `--font-baloo` (Baloo 2, 500/600/700),
`--font-nunito` (Nunito, 400/600/700/800) and `--font-jetbrains-mono` on `<html>`,
all `latin` + `latin-ext` (Romanian ș ț ă î â). Do not use Comic Neue (no Romanian diacritics). The theme tokens `--font-display`,
`--font-body`, `--font-headline` and `--font-mono` reference those variables
with system fallbacks; use the theme tokens (`font-mono`, `--font-body`), not the
next/font variables, in new code.

### Colour scheme

EduPlay ships **light only**. There is no dark mode and no runtime theme switch;
this is a deliberate, documented gap, not an oversight. Adding one requires:

1. A dark value for every colour token (surfaces, `on-*`, outlines, primary
   tints, status colours, shadows) declared under
   `[data-mantine-color-scheme="dark"]` in `globals.css`, re-checked for WCAG AA.
2. Mantine's `ColorSchemeScript` in `src/app/layout.tsx` (plus a
   `defaultColorScheme`), so the attribute is set before paint.
3. A Mantine dark palette/`colors` review in `src/shared/theme/mantine-theme.ts`
   (the blue tuple is light-tuned) and `color-scheme` on `html`.
4. Replacing literal light-only values (`rgba(255,255,255,…)` in `.glass-card`,
   hard-coded white fills) with tokens, and a dark pass over Vulpita and game art.

### Legacy aliases (do not use in new code)

These exist only because existing code still references them. Prefer the
canonical token on the right.

| Alias | Use instead |
| --- | --- |
| `--color-purple`, `-dim`, `-deep`, `-soft`, `-wash` (and `bg-purple-*`, `text-purple-*`) | `--color-primary`, `-dim`, `-deep`, `-soft`, `-wash` |
| `--color-fun-purple` | `--color-primary` |
| `--ep-purple-600` | `--color-primary` (kept only because `tests/unit/shared/design-tokens.test.ts` asserts it) |
| `--shadow-soft-md` | `--shadow-soft` |
| `--color-tertiary-container`, `--color-on-tertiary-container` | `--color-success-soft` / `--color-primary-deep` |

Removed: `--color-tertiary` (no usages), `.bg-ep-page`, `.bg-ep-green`,
`.bg-ep-purple`, `.bg-ep-blue`, `.text-ep-purple` (no usages).

Use token classes from `src/app/globals.css`. Do not put raw hex values,
arbitrary radii, or arbitrary shadows in production UI components.

### Standard palette

| Token | Use |
| --- | --- |
| `--color-primary` / `bg-primary` | Learning blue `#2563EB` spine (white text 5.17:1): primary CTAs, active nav, focus ring. `-dim` #1D4ED8 hover, `-deep` #1E3A8A, `-soft` #DBEAFE, `-wash` #EFF6FF. |
| `--color-gold*` (play amber) | Secondary `#F59E0B`, text on it `--color-on-gold` #0F172A; `-deep` #92400E text on `-soft` #FEF3C7. Names stay `gold` for compatibility. |
| `--color-accent`, `-soft`, `-deep`, `--color-on-accent` (fun pink) | `#EC4899` with slate-900 text (5.06:1; white fails at 3.53:1). Celebrations/highlights only, never the main CTA. Same value as `--color-pink*`. |
| `--color-surface` / `--color-surface-kid` | Page canvas `#F1F5FB`; kid canvas `#EFF6FF`. Cards are `#FFFFFF`. |
| `--color-on-surface-muted` | `#475569`, >=4.5:1 on white and on page surfaces. |
| `--color-class-header` / `bg-class-header` | Deep class-context header and dark standard chrome. |
| `--color-success-journal` | Post-to-journal / saved-work accent. |
| `--color-notification` | Notification dots and destructive attention only. |
| `--color-surface` | App/page canvas. |
| `--color-surface-container-lowest` | White cards and controls. |
| `--color-surface-container` | Inset panels, hover fills, skeletons. |
| `--color-on-surface` | Primary text. |
| `--color-on-surface-variant` | Secondary text and resting nav labels. |
| `--color-outline` / `--color-outline-variant` | 1px borders and dividers. |
| `--color-outline-strong` | Form control borders with at least 3:1 contrast on white. |
| `--color-error-container`, `--color-error-soft` | Error surfaces. |
| `--color-gold-container`, `--color-gold-fixed`, `--color-warning` | Reward surfaces and warning text, derived from the gold palette. |
| `--shadow-inner-soft`, `--shadow-modal` | Inset surfaces and modal elevation. |

Legacy `--color-purple*` steps and `--color-fun-purple` alias the corresponding primary
tokens; `--shadow-soft-md` aliases `--shadow-soft`. Run `npm run
check:css-classes` after changing tokens or utility classes; it checks missing
classes, unresolved custom properties, and declaration drift.

```yaml
colors:
  primary: "#00B578"
  primary-dim: "#009B65"
  primary-deep: "#007A4F"
  primary-soft: "#E6F7F0"
  primary-wash: "#F2FBF7"
  on-primary: "#FFFFFF"
  btn-dark: "#222222"
  btn-dark-hover: "#111111"
  gold: "#FFDC55"
  gold-dim: "#F4D03F"
  gold-deep: "#7A5C00"
  gold-soft: "#FFF4B3"
  gold-wash: "#FFFBE6"
  on-gold: "#202020"
  blue: "#4C9EF7"
  blue-dim: "#32A1D8"
  blue-deep: "#1D5CA8"
  blue-soft: "#EAF3FF"
  blue-wash: "#F4F9FF"
  coral: "#D63B3B"
  coral-dim: "#B83C3C"
  coral-deep: "#7A1F1F"
  coral-soft: "#FBE3E3"
  coral-wash: "#FFF1F1"
  coral-bright: "#FF6B6B"
  on-coral: "#FFFFFF"
  success: "#42A544"
  success-dim: "#338B35"
  success-deep: "#1E6420"
  success-soft: "#E8F6E8"
  on-success: "#FFFFFF"
  accent: "#ECA8C7"
  accent-dim: "#F88CC5"
  accent-deep: "#8C2D5A"
  accent-soft: "#FDF0F6"
  accent-wash: "#FEF7FA"
  on-accent: "#202020"
  error: "#DC2626"
  error-container: "#FEE2E2"
  on-error: "#FFFFFF"
  on-error-container: "#991B1B"
  surface: "#FFFFFF"
  surface-alt: "#FAF8F8"
  surface-kid: "#FFFFFF"
  surface-container-lowest: "#FFFFFF"
  surface-container: "#FAF8F8"
  surface-container-high: "#F7F6F7"
  surface-hover: "#F2F2F2"
  on-surface: "#202020"
  on-surface-variant: "#666666"
  on-surface-muted: "#666666"
  on-surface-faint: "#999999"
  outline: "#ECECEC"
  outline-strong: "#CCCCCC"
  outline-variant: "#ECECEC"
  vulpita-fur: "#FF8C42"
  vulpita-fur-light: "#F89A5E"
  vulpita-cream: "#FFE1CC"
  vulpita-mouth: "#BC2C2C"
  status-done: "#42A544"
  status-active: "#FFDC55"
  status-locked: "#DCDCDC"
```

### Typography

- Headings/display use Baloo 2 (`--font-display`, `--font-headline`); body and UI use Nunito (`--font-body`, the default family). JetBrains Mono is for code and numeric readouts only.
- Standard body weight is 400; labels/buttons use 600; headings use 700
  (`--font-weight-bold` is 700; there is no 800 step). Large headings track
  slightly tight (-0.015em).
- Sentence case is default for buttons, nav, cards, eyebrows, and menu items.
- Eyebrows and stat labels are small (12-14px), medium weight, muted
  `on-surface-variant`, and sentence case. Do not combine uppercase with wide
  tracking; the `tracking-wide/wider/widest` tokens are deliberately soft
  (0.01-0.03em).

```yaml
typography:
  display-4xl:
    fontFamily: Baloo 2
    fontSize: 2.75rem
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.015em
  display-3xl:
    fontFamily: Baloo 2
    fontSize: 2.125rem
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.015em
  display-2xl:
    fontFamily: Baloo 2
    fontSize: 1.75rem
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.01em
  display-sm:
    fontFamily: Baloo 2
    fontSize: 1.5rem
    fontWeight: 700
    lineHeight: 1.2
  title:
    fontFamily: Baloo 2
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.3
  body-kid:
    fontFamily: Nunito
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: Nunito
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: Nunito
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: Baloo 2
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.3
  mono:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.4
```

### Shapes & Spacing

```yaml
rounded:
  sm: 6px
  md: 8px
  lg: 12px
  xl: 16px
  2xl: 20px
  kid-button: 18px
  clay: 22px
  pill: 999px
spacing:
  layout-max: 1440px
  nav-rail: 64px
  nav-rail-wide: 240px
  touch-target-standard: 44px
  touch-target-kid: 64px
```

## 4. Layout

- Standard app shell uses a fixed desktop sidebar (`--nav-rail-wide`, 240px)
  and mobile bottom navigation where already established.
- Page headers are white strips on top of a quiet `bg-surface` canvas.
- Cards sit on the canvas; they do not rely on colored border accents.
- Class drill-in surfaces may use a deep `bg-class-header` context band.
- Avoid backdrop blur in teacher/admin/parent chrome.

## 5. Primitives

Mantine is the foundation for reusable DOM controls, cards, overlays, tables,
fields, progress, and status components. Keep EduPlay APIs in the shared kit;
implement their behavior with Mantine rather than building parallel native
controls. The Mantine Styles API and token classes preserve EduPlay's own visual
identity. Use `MantineBoundary` for standalone components that need a themed
fallback; the application already supplies the provider.

Native semantic layout elements, hidden form inputs, SVG brand artwork, drawing
canvases, and Phaser game objects remain appropriate. A component that composes
Mantine-backed kit primitives does not need a redundant direct Mantine import.
Run `npm run audit:mantine` to inspect direct and indirect adoption and remaining
visible native controls. Import counts measure dependencies, not visual quality.

- Use `Button` or `ChunkyButton` for actions. Both render EduPlay chrome
  with soft shadows; student/play callsites keep larger sizing via props.
- Use `Card` or `DuoCard` for card surfaces. Both render white cards,
  12-16px radii, and `shadow-soft-sm` / `shadow-soft`.
- Use `TextField`, `SelectField`, and `TextareaField` for form controls. They
  are rectangular, labeled, keyboard-focusable, and error-aware.
- Use `Badge`, `Pill`, and `SubjectPill` for labels/chips.
- Use `DashboardShell`, `TopAppBar`, and `SideNavBar` for dashboard chrome.
- Use `Icon`; do not use emoji as icons or raw icon-font names.

```yaml
components:
  button-standard:
    background: "{colors.primary}"
    color: "{colors.on-primary}"
    radius: "{rounded.lg}"
    minHeight: "{spacing.touch-target-standard}"
    typography: "{typography.label}"
  button-kid:
    background: "{colors.primary}"
    color: "{colors.on-primary}"
    radius: "{rounded.clay}"
    minHeight: "{spacing.touch-target-kid}"
    typography: "{typography.body-kid}"
  card:
    background: "{colors.surface-container-lowest}"
    borderColor: "{colors.outline}"
    radius: "{rounded.xl}"
  focus-ring:
    color: "{colors.primary}"
    width: 2px
    offset: 2px
```

### shadcn/ui and Magic UI

`components.json` configures the shadcn CLI (new-york, RSC, aliases `@/shared/components/ui/shadcn`). Copied shadcn and Magic UI source lives only in `src/shared/components/ui/shadcn/`; app code imports the kit wrappers from `@/shared/components/ui/kit`, never that folder directly. That folder is exempt from the raw-token guardrail but must still pass `check:css-classes`. The shadcn variable layer (`--background`, `--card`, `--muted-foreground`, `--ring`, ...) in `globals.css` only references EduPlay tokens. `accent` is the exception: `bg-accent` is fun pink, so replace `bg-accent text-accent-foreground` in copied components with `bg-primary-soft text-primary-deep`. `cn()` (`@/shared/lib/utils/cn`) is clsx + a tailwind-merge configured for EduPlay tokens.

## 6. Motion

- Use the `motion` package (`import { motion } from 'motion/react'`); `framer-motion` is not a direct dependency. Stagger 30-60ms, entrances 300-450ms, transform/opacity only; gentle overshoot only on kid surfaces, never on data tables. The app-wide `MotionConfig reducedMotion="user"` must be honoured.
- Standard easing is `cubic-bezier(0.4, 0, 0.2, 1)`.
- Standard transitions are 120-200ms for color/shadow and 300ms for layout.
- Standard hover raises or softens shadow; it does not bounce or scale.
- Respect `prefers-reduced-motion` for all non-essential motion.

```yaml
motion:
  interaction:
    duration: 150ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.4, 0, 0.2, 1)"
  press:
    duration: 200ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.2, 0.8, 0.2, 1)"
  base:
    duration: 240ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.4, 0, 0.2, 1)"
  layout:
    duration: 300ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.4, 0, 0.2, 1)"
```

## 7. Copy

- User-facing copy is Romanian, informal where appropriate, and uses correct
  comma-below diacritics (`ă â î ș ț`).
- Teacher surfaces are encouraging but not cheerleading. Avoid exclamation marks
  in chrome unless the product moment genuinely needs one.
- Buttons use short imperatives; status copy is declarative.
- No emoji in product chrome.

## 8. Review Blocks

- Raw hex in production components.
- Arbitrary Tailwind radii/shadows when a token exists.
- New deep imports from `src/shared/components/ui/kit/*` in feature code.
- Emoji-as-icon or icon-font usage outside the approved `Icon` wrapper.
- New Duo-branded API names, comments, or docs except when documenting retained
  compatibility exports.
- Chunky 3D offset shadows or uppercase CTA copy.
- Student/play routes with touch targets below 64px for primary actions.
