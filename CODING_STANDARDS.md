# Coding Standards

Review-time engineering standards for EduPlay (`edu-play-core/`). Applies to code reviews, architecture checks, and feature work.

## Architecture & Boundaries

- **App Router & Server Components**: Routes live in `src/app/`; feature logic lives in `src/features/{feature}/`. Default to Server Components; add `'use client'` only for hooks, event handlers, browser APIs, or client-only libraries.
- **Feature barrel imports**: Client code imports from `@/features/{name}`; server code imports from `@/features/{name}/server`. Keep imports at feature boundaries rather than deep internal paths.
- **Routes**: Use `ROUTES` from `@/shared/lib/constants/routes` instead of hardcoding internal route strings.
- **API v1**: Handlers live under `src/app/api/v1/**`, validate input with Zod via `parseBody` / `parseQuery`, throw `ApiError`, and wrap handlers with `handleRoute()`.
- **Supabase queries**: Accept a client parameter, avoid N+1 loops, and validate DB rows at boundaries where schemas exist.
- **Game iframe protocol**: Games are iframe-hosted and communicate via `public/games/README.md`. Validate `event.origin` before trusting game messages and target explicit origins (never `'*'`) from the shell.

## UI & Copy Standards

- **Design authority**: `DESIGN.md` is the design authority. Use the EduPlay design system across all routes.
- **Kid vs. adult density**: Student routes keep 64px minimum primary touch targets, 18px minimum body text, larger spacing, and reduced-motion-aware animation. Teacher, parent, and admin routes use denser layouts, sidebar-led navigation where established, and calmer motion.
- **Component kit & Mantine**: Use primitives from `@/shared/components/ui/kit` and icons from `@/shared/components/ui/Icon`. Use Mantine as the foundation for reusable DOM UI; extend Mantine-backed kit components rather than creating parallel native controls, while preserving native layout semantics, hidden form inputs, SVG artwork, and canvas rendering where appropriate (`npm run audit:mantine` reports adoption).
- **Styling**: Use token-based Tailwind classes from `src/app/globals.css`; avoid raw hex values, arbitrary shadows, and arbitrary radii in production UI.
- **Romanian copy & formatters**: User-facing copy is Romanian, informal where appropriate, using correct comma-below diacritics (`ș`, `ț`). Use centralized i18n/date/number formatters rather than calling locale formatters directly in UI code.

## Database & Migrations

- **Raw SQL source of truth**: Migrations live in `supabase/migrations/` (no Prisma or Drizzle). Use one unique `YYYYMMDDHHMMSS_descriptive_name.sql` prefix per migration; migrations are forward-only once shared or applied.
- **Vertical slices**: Prefer vertical domain-slice migrations containing schema, constraints, indexes, RLS, grants/RPCs, triggers, comments, and required schema-coupled backfills together. Follow `docs/adr/0003-database-migration-discipline.md`.
- **RLS**: New tables require RLS enabled and explicit policies in the same migration. Avoid blanket `USING (true)` policies and `IS NULL` visibility shortcuts. Use `SECURITY DEFINER` helpers for cross-table policies to avoid recursion.
- **`SECURITY DEFINER` RPCs**: Must set `search_path = public`, use explicit least-privilege grants, and validate caller role/ownership on mutating operations.
- **Safe evolution**: Use expand → compatible read/write (or dual-write) → backfill → tighten → contract for risky schema changes.
- **Correctness vs. seed**: Required DB correctness belongs in migrations; demo/local baseline data and external renderer/catalog imports belong in TypeScript seed/import scripts.
- **Schema verification**: Schema changes require `npx supabase db reset`, `npm run generate:types`, `npm run check:types-drift`, and `npm run test:unit` before handoff.

## Security & Privacy Gates

- **Role-gating**: Every dashboard prefix must be role-gated in `src/lib/supabase/middleware.ts`.
- **Rate limiting**: Student PIN auth and password reset flows must keep rate limiting, failing open if the limiter itself errors.
- **Child privacy**: Zero third-party analytics on child-accessible routes (`/student/**`, `/play/**`, `/games/**`, and feature modules rendered there).
- **Error handling**: Never expose raw framework, Supabase, or secret-bearing errors to users.
- **Subprocessors**: New subprocessors or data-processing services must update privacy docs and confirm an EU data path before production use.

## Testing Standards

- **Unit/component tests**: Use Vitest, colocated with source files when practical.
- **E2E tests**: Use Playwright page objects under `tests/e2e/pages` and specs under `tests/e2e/specs`.
- **Test maintenance**: Update tests when changing DOM structure, labels, text, routes, validation, or user-visible behavior. Use focused tests for narrow changes and broader E2E/manual verification for auth, RLS, privacy, route protection, game iframe, and critical workflows.
