@AGENTS.md

# HLAD Website

Website for HLAD (Hindi Literature and Debating Club). Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, Radix UI (shadcn-style components), `motion` for animation, `next-themes` for day/night mode. Backend is Next route handlers + MongoDB (Mongoose) with JWT auth.

## Commands

- `npm run dev` — dev server on http://localhost:3000
- `npm run build` — production build (run before finishing non-trivial changes; catches type and hydration-adjacent errors)
- `npm run lint` — ESLint (passes with 0 problems; `src/components/ui/**` is exempt from the `any` / React-compiler rules in `eslint.config.mjs`)
- `npm run test:api` — end-to-end API checks against the running dev server and the REAL database in `.env.local` (needs `TEST_OWNER_EMAIL` / `TEST_OWNER_PASSWORD`; creates and deletes its own test records). No unit-test runner is configured.
- `npm run migrate:teams` — one-off: copies the old `department` of each user into `teams` (safe to re-run)
- `npm run seed:events` — adds the core events to MongoDB (skips slugs that exist)

## Layout

- `app/(site)/` — public pages (`page.tsx` home, `about/`, `team/`, `alumni/`, `login/`, `register/`) sharing `app/(site)/layout.tsx`
- `app/kavyanjali/` — the Kavyanjali experience page. Deliberately outside `(site)` (no site header/footer; it links back to `/`). Ignores the site's light/dark toggle: it alternates three tones — charcoal (`--tone-ink`), parchment (`--tone-paper`) and black — via `data-scene` (night/paper/ink), using the fixed `--tone-*` tokens in `theme.css` (which `.dark` never overrides) and the `next/font` variables; black is the only page-specific colour. Code in `src/components/kavyanjali/` (markup `KavyanjaliPage.tsx`, behaviour `kavyanjali-motion.ts` with GSAP + Lenis, canvas `night-sky.ts`, styles `kavyanjali.css` scoped under `.kv`), yearly content in `src/data/kavyanjali.ts`, media in `public/kavyanjali/media/`. `startKavyanjali()` must keep returning a full cleanup (tickers, listeners, Lenis, ScrollTriggers) or client navigation away will leak.
- `app/(site)/login`, `app/(site)/register` — auth pages on the home hero's backdrop via `src/components/auth/AuthShell` (headline + desktop-only aside left, form card inside the hero's two tilted frames right); `LoginForm`/`RegisterForm` call the auth API (register → `/login?registered=1`); `AuthField` = label + `ui/input` + password show/hide. `app/not-found.tsx` uses the same backdrop. `app/api/auth/*`, `app/api/users/*` — route handlers (register, login, logout, me, users, promote, demote)
- `src/components/` — organised as a component library: `ui/`, `shared/`, `text-effects/`, `background-effects/`, `layout/`, `home/`, `about/` (see "Component library" below)
- `src/data/*.ts` — static content (team, faqs, navigation, about, quotes…). Edit content here, not inside components. Section headings are design and stay inline in the section (passed to `SectionHeader`).
- `app/(site)/events`, `gallery`, `library`, `profile`, `admin` (+ `admin/events`, `admin/gallery`, `admin/alumni`) — DB-backed pages. `/team` and the home "Meet Our Team" read members from MongoDB via `src/lib/team.ts` (secretaries = position mentions Secretary/सचिव; then one row per club team, heads first; a Committee Head has exactly one team (`teamsProblem` in `lib/profile-options.js`), everyone else appears in every team they chose; no team = "Members"); `/events` and `/gallery` read `lib/queries.js`. Alumni are their own collection (`models/alumnus.js`, not accounts, personal emails only), added by the owner in `/admin/alumni`; `/alumni`, `/team` and `GET /api/alumni` read them through `src/lib/alumni.ts`, which never returns email or phone. A page whose title is a `SectionHeader` passes `as="h1"`. New public pages go in `app/sitemap.ts`. The home page reads the same database: featured events (all if none is featured) and the 6 newest albums. Album thumbnails are `gallery/PhotoStack` (tilted pile of the album's first photos). Profile: `position` is one of `POSITIONS` and `teams` a list of `CLUB_TEAMS` (`lib/profile-options.js`); the name fields fill each other through `GET /api/transliterate`.
- `/library` talks to the separate HLAD Library FastAPI service through `app/api/library/[...slug]` (allow-listed roots: books, user, request, ledger, health; only GET is retried; needs `FASTAPI_URL` in production). Book covers are stored by that service (`cover_url`).
- Backend (root level, JS): `lib/` (db, auth, roles, rate-limit, cloudinary, queries…; files marked `server-only` must not be imported by client components), `models/` (user, event, album, alumnus). `src/lib` holds client/server helpers (`api.ts`, `libraryApi.ts`, `team.ts`…), `src/types` the shared TS types.
- Import alias: `@/*` maps to the repo root, so imports look like `@/src/components/...`, not `@/components/...`.

## Styling conventions

- Use semantic theme tokens (`bg-primary`, `text-foreground`, `bg-muted`, `text-muted-foreground`), never hardcoded hex/rgb in components. Tokens and brand palette live in `app/theme.css`; dark mode is `.dark` variable overrides.
- Homepage section backgrounds are chained (`--hero-to` → `--about-from`, etc. in `theme.css`); if you change one section's colors, keep adjacent edges matching.
- Fonts come from `next/font` in `app/layout.tsx` and are used through `font-display`, `font-body`, `font-hindi-serif`, `font-hindi-devanagari`. Content contains Devanagari text — always check it renders with the Hindi font classes.
- Respect reduced motion (`src/hooks/usePrefersReducedMotion.ts`) for any new animation.
- Prefer existing `src/components/ui/*` primitives over new Radix wiring.
- Components are `.tsx`; keep it that way.

## Gotchas

- Hydration: a multi-line template literal in `app/layout.tsx` caused a mismatch and is intentionally kept on one line. Avoid `Date.now()`/`Math.random()`/`window` checks during render in components that SSR; use effects.
- This Next.js is newer than training data (see AGENTS.md). Check `node_modules/next/dist/docs/` before using routing, metadata, caching, or middleware/proxy APIs.
- Auth: httpOnly JWT cookie (`token`, 7 days) carrying sub/id, email and role. The website always re-reads the role from the DB; the library service trusts the token's role. New accounts need an `@nitkkr.ac.in` address (`lib/college-email.js`), by emailed code (`lib/signup.js`, `lib/mailer.js`, `models/signup-otp.js`) or Google; older non-college accounts can still log in. `personalEmail` is optional, private and never used for login. Register DOES set the cookie (the user is logged in and sent to `/`). Login and register are rate-limited in memory (`lib/rate-limit.js`). Owner role is set manually in the DB. Only admins/owner may hold a Secretary position.
- `log.md` is the author's personal scratch notes (partly Hinglish) — treat as reference for API routes, not as a spec.

## Component library

The owner wants components reusable across pages with minimal inputs — but **without over-engineering**. Extract a component only when it removes real duplication, has a second use, or is a generic effect that doesn't belong to one page. Do not wrap Tailwind class strings, do not move design copy into data files, do not add thin wrappers (`Section`, `Container`, `Bilingual`, `sectionCopy` were built and rejected). Import directly (`@/src/components/text-effects/Typewriter`); no barrel files.

Where does a new component go?
| It… | Goes in |
|---|---|
| draws/animates text passed in as props | `text-effects/` |
| is purely decorative, no content | `background-effects/` |
| is reusable structure/UI with no HLAD data | `shared/` |
| is a Radix/shadcn primitive (or a Button variant) | `ui/` |
| is site chrome (header, footer, theme toggle) | `layout/` |
| imports `src/data` or exists for one page | `home/` (home page) or `about/` (About page) |

Effects contract: self-contained; take content via props (types from `src/data` are fine, data imports are not); handle reduced motion themselves (via `usePrefersReducedMotion` or CSS keyframes from `theme.css`); decorative ones are `aria-hidden` + `pointer-events-none` and are placed inside a `relative overflow-hidden` section *before* the content. Content that must paint above them needs `position: relative` (z-index does nothing without it — this once let the About orbs paint over the cards).

`text-effects/` (all take className where relevant)
- `Typewriter` — `<Typewriter words={["Face","Voice"]} className="text-primary" />` (opt: `typeMs deleteMs holdMs gapMs`). Caret uses `currentColor`. Reduced motion: first word, no caret.
- `CountUp` — `<CountUp to={500} suffix="+" />` (opt: `prefix`). Springs up on first scroll into view; reduced motion: final number.
- `SplitText` — `<SplitText text="…" className="text-2xl" />` (opt: `tag delay duration ease from to textAlign animateOnMount`). Grapheme-aware (Devanagari-safe). Reduced motion: plain text.
- `RotatingQuote` — `<RotatingQuote quotes={heroQuotes} />` (opt: `intervalMs`). Quotes live in `src/data/quotes.ts` (`Quote = {hindi, english}`). Reduced motion: first quote, no rotation.

`background-effects/`
- `BreathingOrb` — `<BreathingOrb className="h-[500px] w-[500px] -right-32 -top-32" color="rgba(255,153,51,0.20)" />` (opt: `duration delay`).
- `BrushStrokes` — `<BrushStrokes />`, no props: drifting calligraphy strokes in two corners + a faint bloom.
- `AuroraGlow` — `<AuroraGlow />`, no props: two drifting saffron/gold blobs (CSS; put in a `relative isolate` hero).
- `LetterMarquee` — `<LetterMarquee text="क ख ग …" className="mx-auto mt-12 max-w-7xl" />`. CSS-only.
- `GhostGlyph` — `<GhostGlyph className="top-0 right-0 font-hindi">क</GhostGlyph>`. One giant 5%-opacity character.
- `PlusPattern` — `<PlusPattern />` (opt: `className="opacity-10"`). Faint plus-sign grid.

`shared/`
- `Reveal` — the only scroll-reveal wrapper: `delay x y duration className`; respects reduced motion.
- `SectionHeader` — `<SectionHeader icon title accent? eyebrow? description descriptionLang? spacing="sm|md|lg" />`: the centred heading block every section repeated; reveals on scroll. Props passed inline at the call site.
- `Portrait` — `<div className="h-16 w-16 overflow-hidden rounded-full"><Portrait member={m} /></div>`: fills its parent with the member's photo, or their Devanagari initial when `image` is missing. The parent sets shape/size. Used by home `MemberCard` and `/team`.
- `ImageWithFallback` — every photo that isn't in `public/` too; pass `sizes`. Cloudinary/Unsplash photos are resized by those hosts through its loader; other hosts are shown as they are.
- `theme-provider`.

`ui/button` — besides the shadcn variants: `<Button asChild variant="cta">` (saffron pill) and `variant="ctaOutline"`; they set their own padding/size (`px-8 py-3`, 10px radius, `font-display`), also with an icon child. Use `asChild` with `Link`/`a`.

Step log:
- [x] Step 0 — baseline. `npm run build` passes; `npm run lint` fails with 14 problems (11 errors, 3 warnings) all in `ui/` (carousel, chart, sidebar, use-mobile), `src/context/NavigationContext.jsx` and API routes — none in section components. Don't count these as regressions.
- [x] Step 1 — `SectionHeader` + one `Reveal` (replaced `ScrollReveal` and ~10 hand-written `whileInView` blocks); About page's CTA panel heading stays hand-written (card title, not a section header).
- [x] Step 2 — folder reorganisation + library extraction: sections → `home/`, chrome → `layout/`; `Typewriter` (generalised from `about/TypewriterWord`), `CountUp` (from `AboutSection`), `SplitText` + `RotatingQuote` (from `.jsx`; quotes moved to `src/data/quotes.ts`), `BreathingOrb`, `BrushStrokes` (from Gallery), `AuroraGlow` + `LetterMarquee` (from the About page hero), `GhostGlyph` (4 uses in FAQ/Team), `PlusPattern` (Events); CTA variants on `ui/button` replaced 6 hand-rolled button class strings (FAQ and 404 buttons now share the About-page hover style); About "what we offer" list and stats moved to `src/data/about.ts`; dead `ScrollReveal.jsx` and the `index.ts` barrel deleted. Orbs and brush strokes now hold still under reduced motion. Verified: tsc clean, build passes, lint identical, 8 screenshots vs the pre-move baseline pass (only sub-12-level differences where the orb/strokes are now static), and browser tests of every extracted component with motion on and off.
- [x] Step 3 — `/team` page (`app/(site)/team/page.tsx`, server component, page-specific markup inline like `about/`), designed as an anthology: roll-call hero (`SplitText` "हाज़िर हैं" + contents list that is the page nav) → saffron core-team band with arch-framed portraits → one chapter per wing (sticky Hindi title, members as ruled rows, each with their chosen couplet from `member.line`) → alumni roll of honour by batch in Devanagari numerals (section is hidden when `alumni` is empty) → developers as a colophon. Data in `src/data/team.ts` (`teamGroups`, `coreTeam`, `developers`, `alumni`); home Team section shows `coreTeam` + a link; nav Team has `route: "/team"`. No shirorekha (owner rejected it) and no scroll-reveal on every card. **All wing/alumni/developer entries and every `line` are placeholders** (public-domain Kabir/Rahim/Bharatendu couplets); the 4 core members keep their stock data. Verified: tsc clean, build passes, lint unchanged, light/dark/mobile screenshots.
- [x] Step 4 — `/team` rebuilt on the real hierarchy: 2 **Secretaries** + 17 equal **Committee Heads** (titles can be shared) + 2–3 developers. Data in `src/data/team.ts`: `secretaries`, `heads` (keep same-title people adjacent), `headTeams` (heads grouped by title, each with an anchor `id`), `developers`, `coreTeam` (= secretaries + first 2 heads, feeds the home section). Page (`app/(site)/team/page.tsx`, server): hero — big Hindi "हाज़िर हैं" (Rozha) with the home-hero gradient/orb/rings, a faint ❀ and a contents list with one row per team (links to each team's anchor) → saffron Secretaries band (arch portraits; on desktop photo 1 high-left with its info at the top of the middle, photo 2 low-right with its info at the bottom, right-aligned) → Committee Heads (`PlusPattern` background) → Developers on a plain section. `team/TeamCards.tsx` (one client file) holds `LeafPhoto` (internal), `MemberCard`, `Colonnade` (one row per team; on desktop the Hindi team title — Rozha, saffron, English small beneath — is sticky under the header until the next team replaces it) and `DeveloperCards`. Heads and developers share the look: leaf frame (opposite corners rounded; the arch is the Secretaries' own), black-and-white photo with an offset saffron outline that turns to colour with a saffron glow on hover or tap. Headings are Hindi-first for team titles, English-first elsewhere; couplets stay Hindi. `SocialIcons` renders instagram/linkedin/github/email (mailto), each only when set; `http` links open in a new tab. **All names, photos (i.pravatar.cc stand-ins), couplets (public-domain Kabir/Rahim/Bharatendu), `#` links and example emails are placeholders.** Alumni (100+ people) live on their own page, `/alumni`, reached only from an Alumni strip on `/team` (not in the header or footer): the newest batch is sent with the page, other batches are fetched on pick from `GET /api/alumni?batch=YYYY`, and the search box calls `GET /api/alumni?q=…` across all batches (debounced, capped at 24, cached in memory and by HTTP headers); cards render 12 at a time via `team/AlumniBrowser.tsx` and the shared `MemberCard` in `TeamCards.tsx`. Data comes from the database (`src/lib/alumni.ts`; client components may import only its types). Rejected: night-stage spotlight, attendance register, yearbook wall, newspaper, book, playing cards, name index, jharokha wall, doha spotlight, arch frames for heads. Verified: tsc clean, build passes, lint unchanged (14), light/dark/mobile screenshots.
- [ ] Next — ideas not yet built: featured event + Upcoming/Past tabs, gallery lightbox, debate-motion card, word of the day. Extract `EventCard`/`MemberCard`/`FaqList` only when real `/events`, `/team` pages exist (the nav already reserves those routes).

Known issues: section backgrounds differing per section is an intentional contrast choice. Scroll-spy (`Header`) already exists; reuse, don't rebuild. All `motion` elements follow the OS reduced-motion setting through `<MotionConfig reducedMotion="user">` in `shared/theme-provider.tsx`. Open problems are tracked in `FIX-LIST.txt`.

### Visual regression check for refactor steps

Moves/extractions should look identical. Capture full-page screenshots of `/` and `/about` (light/dark × 1440px/390px) before and after, then pixel-diff. To be deterministic: emulate `reducedMotion: 'reduce'`; install Playwright's fake clock and advance it manually; after scrolling, force lazy images to eager and wait until every `<img>` is complete (remote Unsplash images otherwise race); pause all `document.getAnimations()` at a fixed `currentTime`; hide the Next dev badge. Same-code noise floor is ≤ ~2.6k px above diff 8 and ≤ ~760 px above diff 24 per image, so treat FAIL as > 6000 px above 8 or > 2000 px above 24. The home hero (first viewport) is animation-heavy and non-deterministic — the dark hero varies by ~18k px between identical runs — so the compare ignores it on `home-*` images; review the hero by eye. Also `await img.decode()` on every image before shooting, otherwise remote images can be blank. Limits: it will not catch subtle colour shifts (< 8 levels) or tiny icon-sized changes — eyeball the affected section too. Scripts currently live in the session scratchpad (Playwright-core + the cached Chromium in `~/Library/Caches/ms-playwright`); they are not in the repo yet. Also run `npm run build` and compare `npm run lint` against the baseline above.

## Workflow

- Verify UI changes in the running dev server (light and dark themes, mobile width) rather than only reading the diff.
- Keep changes scoped; don't reformat unrelated files.
- Don't commit unless asked. Work is on feature branches (currently `integrate-backend`); `main` is the PR base.
- Windows: if `npm run dev`/`build` fail with ENOENT or "could not acquire the lockfile" in `.next`, Defender's Controlled Folder Access is blocking node.exe in `Documents` — allow node.exe (and git.exe) under Windows Security → Ransomware protection.
