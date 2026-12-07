# Rehearsal: EduPlay hero demo (`EduPlayDemo`)

Gold: `examples/device-pair` (a window with a phone straddling its right edge), framed as "stage with gutters" on a colored (primary-soft) ground tile. Kept: window pinned top-left and bleeding off the bottom, phone over the window's margin, kit parts (Window, Phone, Card, Row, Badge, Button, Meter, Count, Roll). Changed: product, EduPlay tokens/fonts (Nunito, Baloo 2) mapped in `eduplay-demo.css`, Phosphor icons (the product's own pack), a clay-style kid app on the phone, a touch cursor, a second design for 358px.

Story (loop about 14s): 1 the teacher taps "Trimite" on the Numere activity for Clasa I (button turns "Trimis" with a tick) -> 2 on Maria's phone the Numere node wakes up (locked -> current, "Nou") -> 3 she taps it: node completes, star badge pops, "Bravo!", star counter 12 -> 13 -> 4 teacher view rolls up: Maria "În curs" -> "Terminat", class 17 -> 18 din 24, meter fills. Payoff holds 3s, then everything is put back in a quick reverse stagger (last change first, 120ms apart).
Poster (reduced motion / thumbnail): the end state, result on screen, nothing mid-change.

Captured: widths 1280 (stage 700x460) and 390 (compact 358x660), loop, `--states`, reduced-motion still; real landing page at 1440 and 390.

Gate (run in the Stageshow playground, `?capture=eduplay`, via `examples/eduplay/sync.mjs`, which copies this demo there):
- wide loop: `rehearsal passed`
- `--width 390` loop: `rehearsal passed`
- `--states --gate` at 1280 and at 390: `rehearsal passed`

Film: on the real Next page the `kit override:` lines (6) appear on every run. Cause: film's check skips stylesheets whose URL contains `/kit/`; Next bundles the kit CSS into hashed chunks, so the kit's own rules are read as the demo's. In the playground, where the kit CSS keeps its path, the same demo passes with 0 such lines; `eduplay-demo.css` never targets a `.ss-row`, `.ss-avatar` etc. Other lines fixed: gutter, overflow, near-aligned heading/url, lopsided "Trimis" button (kit Icon), icon pops (stacked cross-fading glyphs), will-change on moving cards, desktop window proportions at 358.
Remaining non-gate lines: `appears with no entrance: ss-count` (the Count's digit strip at loop start, snapped while the reset values land), `handoff shift` on a Roll item (sub-pixel), Maria-row `jump` of 2px when the badge rolls. Playground fonts are fetched from Google Fonts for the film; sampling gaps are the headless clock.

Review: no separate fresh-eye reviewer was run; I read the sheets and stills myself.

Assumptions: the phone stands for the child's tablet; illustrative numbers (24 elevi, 17 -> 18) are marked as a demo only by the surrounding page, the demo has an `aria-label` and screen-reader description.
Unresolved: the star could fly to the counter (it pops on the node and the counter rolls); the 2px Maria-row jump.
Not checked: real device frame rate, touch input, Safari/Firefox, tab hidden / offscreen resume, a dark theme (the landing is light only), the page at widths between 560 and 1000 (stage scales to fit), a fresh load under slow network (poster shows first under SSR).
