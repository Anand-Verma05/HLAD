@AGENTS.md

# HLAD Website

Website for HLAD (Hindi Literature and Debating Club). Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, Radix UI (shadcn-style components), `motion` for animation, `next-themes` for day/night mode. Backend is Next route handlers + MongoDB (Mongoose) with JWT auth.

## Commands

- `npm run dev` — dev server on http://localhost:3000, via `scripts/dev.mjs`: it first stops any leftover dev-server processes of this project (launcher, `start-server.js`, `.next/dev` PostCSS workers — nothing else), then runs `next dev` and kills its whole process tree on exit. Plain `next dev` on Windows left orphaned workers after crashes/killed terminals, which piled up into hundreds and filled RAM. `npm run dev:stop` = cleanup only; `npm run dev:raw` = plain `next dev`.
- `npm run build` — production build (run before finishing non-trivial changes; catches type and hydration-adjacent errors)
- `npm run lint` — ESLint
- No test runner is configured.

## Layout

- `app/(site)/` — public pages (`page.tsx` home, `about/`, `team/`, `events/`, `gallery/`, `library/`, `profile/`, `admin/`) sharing `app/(site)/layout.tsx`. Design is from `ram0609`; functionality was ported from `main` (events, gallery/albums, library exchange via the FastAPI service, profile, admin, Google sign-in).
- `app/login`, `app/register` — auth pages (share `src/components/auth/AuthFrame.tsx`); `app/api/*` — route handlers (auth incl. google, users, events, albums, upload/sign, team, library proxy, health)
- `src/components/` — organised as a component library: `ui/`, `shared/`, `text-effects/`, `background-effects/`, `layout/`, `home/`, `about/` (see "Component library" below)
- `src/content/*.ts` — **all website text** (owner's rule: to change any wording, edit only these files). One file per page/area: `site.ts` (club name, contact, header, footer, 404, default title), `navigation.ts`, `home.ts` (hero, hero quill words, every home section), `about.ts`, `team.ts`, `events.ts`, `gallery.ts`, `library.ts`, `auth.ts` (login/register/Google), `account.ts` (profile + admin panel headings/messages), plus lists `faqs.ts`, `quotes.ts`. Pages and components import from here and only lay text out — never write user-visible copy (headings, paragraphs, button/link labels, empty states, toasts on public pages, aria-labels, page metadata) inline. Text that depends on a number is a small function in the content file (e.g. `teamPage.intro(members, teams)`). Exception: form field labels/validation inside the admin tools, profile form and library dashboards stay next to their inputs. Events, albums, photos and team members are data in MongoDB, edited through the admin panel / profile, not here. The old `src/data/` folder is unused and should be deleted.
- `lib/*.js`, `models/*.js` — backend (root level, JS); `lib/auth.js` handles JWT sessions. `src/lib` (client API helpers), `src/types` (content/library types). Env vars are listed in `.env.example` (template only — real values live in the gitignored `.env`).
- Import alias: `@/*` maps to the repo root, so imports look like `@/src/components/...`, not `@/components/...`.

## Styling conventions

- **No gradients, glass or glow.** No `bg-gradient-*`/`linear-gradient`/`radial-gradient`, no blurred colour blobs, no `backdrop-blur` cards, no coloured `shadow-saffron`. Flat fills, hairline `border-border`, saffron (`bg-primary`) as the only accent. Text over photos goes on a solid band (`bg-black/65`), not a scrim. Auth/profile/admin pages use the flat tokens in `src/components/shared/styles.ts`.
- Use semantic theme tokens (`bg-primary`, `text-foreground`, `bg-muted`, `text-muted-foreground`), never hardcoded hex/rgb in components. Tokens and brand palette live in `app/globals.css` (the only stylesheet — keep it free of relative `@import`/`@source` paths; see the Gotchas); dark mode is `.dark` variable overrides.
- Homepage section backgrounds are flat fills (`.section-*` in `globals.css` use the `--*-mid` colours).
- Fonts come from `next/font` in `app/layout.tsx` and are used through `font-display`, `font-body`, `font-hindi-serif`, `font-hindi-devanagari`. Content contains Devanagari text — always check it renders with the Hindi font classes.
- Respect reduced motion (`src/hooks/usePrefersReducedMotion.ts`) for any new animation.
- Prefer existing `src/components/ui/*` primitives over new Radix wiring.
- Components are `.tsx`; keep it that way.

## Gotchas

- CSS: everything is in `app/globals.css` with only package imports (`tailwindcss`, `tw-animate-css`) and Tailwind's automatic source detection. A relative `@import './x.css'` or `@source '../**'` broke `npm run dev` on Windows ("Can't resolve './tailwind.css' in <project root>") and left hundreds of orphaned `postcss.js` workers — don't reintroduce them.

- Hydration: a multi-line template literal in `app/layout.tsx` caused a mismatch and is intentionally kept on one line. Avoid `Date.now()`/`Math.random()`/`window` checks during render in components that SSR; use effects.
- This Next.js is newer than training data (see AGENTS.md). Check `node_modules/next/dist/docs/` before using routing, metadata, caching, or middleware/proxy APIs.
- `GET /api/auth/me` returns 200 `{ user: null }` for visitors (not 401) — it's called on every page, and a 401 spammed the dev terminal and browser console. Other routes still use `requireUser` → 401.
- `<html data-scroll-behavior="smooth">` in `app/layout.tsx` is required by Next 16 because `globals.css` sets smooth scrolling; removing it brings back a dev warning on every navigation.
- Auth: JWT carries role, email, and id so role checks need no DB call. Owner role is set manually in the DB. Who may manage events and the gallery is set by `EVENT_MANAGERS` / `GALLERY_MANAGERS` in `lib/roles.js` (both admin + owner); every API route, the upload signer and the admin tabs read those lists.
- `log.md` is the author's personal scratch notes (partly Hinglish) — treat as reference for API routes, not as a spec.

## Component library

The owner wants components reusable across pages with minimal inputs — but **without over-engineering**. Extract a component only when it removes real duplication, has a second use, or is a generic effect that doesn't belong to one page. Do not wrap Tailwind class strings, do not add thin wrappers (`Section`, `Container`, `Bilingual` were built and rejected). All copy goes in `src/content/` (see Layout) — that rule replaced the earlier "keep design copy inline". Import directly (`@/src/components/text-effects/Typewriter`); no barrel files.

Where does a new component go?
| It… | Goes in |
|---|---|
| draws/animates text passed in as props | `text-effects/` |
| is purely decorative, no content | `background-effects/` |
| is reusable structure/UI with no HLAD data | `shared/` |
| is a Radix/shadcn primitive (or a Button variant) | `ui/` |
| is site chrome (header, footer, theme toggle) | `layout/` |
| imports `src/content` or exists for one page | `home/` (home page) or `about/` (About page) |

Effects contract: self-contained; take content via props (types from `src/content` are fine, content imports are not); handle reduced motion themselves (via `usePrefersReducedMotion` or CSS keyframes from `globals.css`); decorative ones are `aria-hidden` + `pointer-events-none` and are placed inside a `relative overflow-hidden` section *before* the content. Content that must paint above them needs `position: relative` (z-index does nothing without it — this once let the About orbs paint over the cards).

`text-effects/` (all take className where relevant)
- `Typewriter` — `<Typewriter words={["Face","Voice"]} className="text-primary" />` (opt: `typeMs deleteMs holdMs gapMs`). Caret uses `currentColor`. Reduced motion: first word, no caret.
- `CountUp` — `<CountUp to={500} suffix="+" />` (opt: `prefix`). Springs up on first scroll into view; reduced motion: final number.
- `SplitText` — `<SplitText text="…" className="text-2xl" />` (opt: `tag delay duration ease from to textAlign animateOnMount`). Grapheme-aware (Devanagari-safe). Reduced motion: plain text.
- `RotatingQuote` — `<RotatingQuote quotes={heroQuotes} />` (opt: `intervalMs`). Quotes live in `src/content/quotes.ts` (`Quote = {hindi, english}`). Reduced motion: first quote, no rotation.

`background-effects/`
- `BrushStrokes` — `<BrushStrokes />`, no props: drifting calligraphy strokes in two corners.
- `LetterMarquee` — `<LetterMarquee text="क ख ग …" className="mx-auto mt-12 max-w-7xl" />`. CSS-only.
- `GhostGlyph` — `<GhostGlyph className="top-0 right-0 font-hindi">क</GhostGlyph>`. One giant 5%-opacity character.
- `PlusPattern` — `<PlusPattern />` (opt: `className="opacity-10"`). Faint plus-sign grid.

`shared/`
- `Reveal` — the only scroll-reveal wrapper: `delay x y duration className`; respects reduced motion.
- `SectionHeader` — `<SectionHeader icon title accent? eyebrow? description descriptionLang? spacing="sm|md|lg" />`: the centred heading block every section repeated; reveals on scroll. Props passed inline at the call site.
- `Portrait` — `<div className="h-16 w-16 overflow-hidden rounded-full"><Portrait member={m} /></div>`: fills its parent with the member's photo, or their Devanagari initial when `image` is missing. The parent sets shape/size. Used by home `MemberCard` and `/team`.
- `ImageWithFallback`, `theme-provider`.

`ui/button` — besides the shadcn variants: `<Button asChild variant="cta">` (saffron pill) and `variant="ctaOutline"`; they set their own padding/size (`px-8 py-3`, 10px radius, `font-display`), also with an icon child. Use `asChild` with `Link`/`a`.

Step log:
- [x] Step 0 — baseline. `npm run build` passes; `npm run lint` fails with 14 problems (11 errors, 3 warnings) all in `ui/` (carousel, chart, sidebar, use-mobile), `src/context/NavigationContext.jsx` and API routes — none in section components. Don't count these as regressions.
- [x] Step 1 — `SectionHeader` + one `Reveal` (replaced `ScrollReveal` and ~10 hand-written `whileInView` blocks); About page's CTA panel heading stays hand-written (card title, not a section header).
- [x] Step 2 — folder reorganisation + library extraction: sections → `home/`, chrome → `layout/`; `Typewriter` (generalised from `about/TypewriterWord`), `CountUp` (from `AboutSection`), `SplitText` + `RotatingQuote` (from `.jsx`; quotes moved to `src/data/quotes.ts`), `BreathingOrb`, `BrushStrokes` (from Gallery), `AuroraGlow` + `LetterMarquee` (from the About page hero), `GhostGlyph` (4 uses in FAQ/Team), `PlusPattern` (Events); CTA variants on `ui/button` replaced 6 hand-rolled button class strings (FAQ and 404 buttons now share the About-page hover style); About "what we offer" list and stats moved to `src/data/about.ts`; dead `ScrollReveal.jsx` and the `index.ts` barrel deleted. Orbs and brush strokes now hold still under reduced motion. Verified: tsc clean, build passes, lint identical, 8 screenshots vs the pre-move baseline pass (only sub-12-level differences where the orb/strokes are now static), and browser tests of every extracted component with motion on and off.
- [x] Step 3 — `/team` page (`app/(site)/team/page.tsx`, server component, page-specific markup inline like `about/`), designed as an anthology: roll-call hero (`SplitText` "हाज़िर हैं" + contents list that is the page nav) → saffron core-team band with arch-framed portraits → one chapter per wing (sticky Hindi title, members as ruled rows, each with their chosen couplet from `member.line`) → alumni roll of honour by batch in Devanagari numerals (section is hidden when `alumni` is empty) → developers as a colophon. Data in `src/data/team.ts` (`teamGroups`, `coreTeam`, `developers`, `alumni`); home Team section shows `coreTeam` + a link; nav Team has `route: "/team"`. No shirorekha (owner rejected it) and no scroll-reveal on every card. **All wing/alumni/developer entries and every `line` are placeholders** (public-domain Kabir/Rahim/Bharatendu couplets); the 4 core members keep their stock data. Verified: tsc clean, build passes, lint unchanged, light/dark/mobile screenshots.
- [x] Step 4 — merged `main`'s functionality into the ram design: all `main` pages under `app/(site)/`, backend/API identical to `main` plus Team-page profile fields (`nameHindi`, `position`, `positionHindi`, `verse`). Home hero uses `main`'s GSAP quill scene (`src/components/hero/HeroInkScene.tsx`). Removed every gradient/glow (deleted `AuroraGlow`, `BreathingOrb`, `corner-glow`, `cross-pattern`); auth pages rebuilt on `AuthFrame`; library header in the roll-call style. Verified: tsc clean, build passes, light/dark/mobile screenshots against live MongoDB/Cloudinary/FastAPI.
- [x] Step 5 — all website text moved into `src/content/` (one file per page/area, see Layout); old `src/data/` superseded (could not be deleted from the sandbox — delete it). Admins (not just the owner) can now add/edit/delete events (`EVENT_MANAGERS` in `lib/roles.js`); gallery management was already admin + owner. The 16 placeholder team members were dropped — the Team page and home preview read members from MongoDB. Verified: tsc clean, build passes, pages render.
- [ ] Next — ideas not yet built: featured event + Upcoming/Past tabs, gallery lightbox, debate-motion card, word of the day. Extract `EventCard`/`MemberCard`/`FaqList` only when real `/events`, `/team` or `/faq` pages exist (the nav already reserves those routes).

Known issues (not yet fixed): `HeroSection`'s own `motion` pieces and a few raw `motion` elements (e.g. `AboutSection` progress bar) still need a reduced-motion check. `.section-events`, `.section-team`, `.section-faq` in `globals.css` are unused (FAQ uses `.section-about`); section backgrounds differing per section is an intentional contrast choice. Scroll-spy (`Header`) already exists; reuse, don't rebuild. "Learn More" on event cards is a button with no action.

### Visual regression check for refactor steps

Moves/extractions should look identical. Capture full-page screenshots of `/` and `/about` (light/dark × 1440px/390px) before and after, then pixel-diff. To be deterministic: emulate `reducedMotion: 'reduce'`; install Playwright's fake clock and advance it manually; after scrolling, force lazy images to eager and wait until every `<img>` is complete (remote Unsplash images otherwise race); pause all `document.getAnimations()` at a fixed `currentTime`; hide the Next dev badge. Same-code noise floor is ≤ ~2.6k px above diff 8 and ≤ ~760 px above diff 24 per image, so treat FAIL as > 6000 px above 8 or > 2000 px above 24. The home hero (first viewport) is animation-heavy and non-deterministic — the dark hero varies by ~18k px between identical runs — so the compare ignores it on `home-*` images; review the hero by eye. Also `await img.decode()` on every image before shooting, otherwise remote images can be blank. Limits: it will not catch subtle colour shifts (< 8 levels) or tiny icon-sized changes — eyeball the affected section too. Scripts currently live in the session scratchpad (Playwright-core + the cached Chromium in `~/Library/Caches/ms-playwright`); they are not in the repo yet. Also run `npm run build` and compare `npm run lint` against the baseline above.

## Workflow

- Verify UI changes in the running dev server (light and dark themes, mobile width) rather than only reading the diff.
- Keep changes scoped; don't reformat unrelated files.
- Don't commit unless asked. Work is on feature branches (currently `ram0609`); `main` is the PR base.
