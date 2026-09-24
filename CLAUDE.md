@AGENTS.md

# HLAD Website

Website for HLAD (Hindi Literature and Debating Club). Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, Radix UI (shadcn-style components), `motion` for animation, `next-themes` for day/night mode. Backend is Next route handlers + MongoDB (Mongoose) with JWT auth.

## Commands

- `npm run dev` — dev server on http://localhost:3000
- `npm run build` — production build (run before finishing non-trivial changes; catches type and hydration-adjacent errors)
- `npm run lint` — ESLint
- No test runner is configured.

## Layout

- `app/(site)/` — public pages (`page.tsx` home, `about/`) sharing `app/(site)/layout.tsx`
- `app/login`, `app/register` — auth pages; `app/api/auth/*`, `app/api/users/*` — route handlers (register, login, logout, me, users, promote, demote)
- `src/components/` — page sections (Hero, About, Events, Gallery, Team, FAQ, Footer, Header); `about/` for About-page pieces, `shared/` for cross-page helpers (`Reveal`, `ImageWithFallback`, `theme-provider`), `ui/` for shadcn/Radix primitives
- `src/data/*.ts` — static content (events, faqs, team, gallery, navigation, about). Edit copy here, not inside components.
- `lib/db.js`, `models/user.js`, `utils/verifyToken.js` — backend (root level, JS). `src/models`, `src/lib`, `src/types` are currently empty.
- Import alias: `@/*` maps to the repo root, so imports look like `@/src/components/...`, not `@/components/...`.

## Styling conventions

- Use semantic theme tokens (`bg-primary`, `text-foreground`, `bg-muted`, `text-muted-foreground`), never hardcoded hex/rgb in components. Tokens and brand palette live in `app/theme.css`; dark mode is `.dark` variable overrides.
- Homepage section backgrounds are chained (`--hero-to` → `--about-from`, etc. in `theme.css`); if you change one section's colors, keep adjacent edges matching.
- Fonts come from `next/font` in `app/layout.tsx` and are used through `font-display`, `font-body`, `font-hindi-serif`, `font-hindi-devanagari`. Content contains Devanagari text — always check it renders with the Hindi font classes.
- Respect reduced motion (`src/hooks/usePrefersReducedMotion.ts`) for any new animation.
- Prefer existing `src/components/ui/*` primitives over new Radix wiring.
- Some older components are `.jsx` (`GallerySection`, `ScrollReveal`, `SplitText`, `HeroRotatingQuote`); new code should be `.tsx`.

## Gotchas

- Hydration: a multi-line template literal in `app/layout.tsx` caused a mismatch and is intentionally kept on one line. Avoid `Date.now()`/`Math.random()`/`window` checks during render in components that SSR; use effects.
- This Next.js is newer than training data (see AGENTS.md). Check `node_modules/next/dist/docs/` before using routing, metadata, caching, or middleware/proxy APIs.
- Auth: JWT carries role, email, and id so role checks need no DB call. Register does not set a cookie (user must log in after registering). Owner role is set manually in the DB.
- `log.md` is the author's personal scratch notes (partly Hinglish) — treat as reference for API routes, not as a spec.

## Workflow

- Verify UI changes in the running dev server (light and dark themes, mobile width) rather than only reading the diff.
- Keep changes scoped; don't reformat unrelated files.
- Don't commit unless asked. Work is on feature branches (currently `ram0609`); `main` is the PR base.
