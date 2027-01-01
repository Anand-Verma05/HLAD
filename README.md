# HLAD website

The website of **HLAD, the Hindi Literary and Debating Club of NIT Kurukshetra**. It is a Next.js site
(App Router, React 19, TypeScript, Tailwind CSS v4) with a light and a dark theme.

Pages: **Home** `/`, **About** `/about`, **Team** `/team`, **Alumni** `/alumni`, **Kavyanjali** `/kavyanjali`,
**Events** `/events`, **Gallery** `/gallery`, **Library** `/library`, plus `/login`, `/register`, `/profile`
and the admin pages `/admin`, `/admin/events`, `/admin/gallery`.

Club members, events and gallery albums live in **MongoDB** and are edited on the site (profile page and admin
pages). Other content — about-page text, Kavyanjali, home-page samples, links and contact details —
lives in `src/data/`.
Paragraphs, headings, buttons and short labels are part of each page and are edited in its component.

---

## 1. Run it

You need Node.js 20 or newer.

```bash
npm install        # once
npm run dev        # http://localhost:3000, reloads as you edit
npm run build      # production build; run this before every deploy
npm run start      # serve the production build locally
npm run lint       # code checks (should report 0 problems)
npm run test:api   # API checks against the running dev server — see section 7
npm run seed:events  # add the core events to the database (safe to re-run)
```

Before the first `npm run dev`, copy `.env.example` to `.env.local` and fill it in (section 7).

`npm run build` must pass before you deploy. It prints the list of pages: pages that read the database
(`/`, `/team`, `/events`, `/gallery`) show `ƒ` (rendered on each request); the rest show `○` (static).

On Windows, if `npm run dev` or `npm run build` fails with `ENOENT` or "could not acquire the lockfile",
Windows Security's Controlled Folder Access is blocking Node in `Documents`: allow `node.exe` (and `git.exe`)
under Windows Security → Virus & threat protection → Ransomware protection → Allow an app.

---

## 2. Where the content lives

Every file below is in `src/data/`. Open the file, change it, save.

| To change…                                               | Edit                                                              |
| -------------------------------------------------------- | ----------------------------------------------------------------- |
| Address, email, phone                                    | `navigation.ts` → `contactDetails`                                |
| Footer social icons                                      | `navigation.ts` → `socialLinks` (add or delete an entry)          |
| Menu items and footer "Quick Links"                      | `navigation.ts`                                                   |
| Quotes that rotate in the home hero                      | `quotes.ts`                                                       |
| Home "What We Offer" and numbers                         | `about.ts` → `whatWeProvide`, `clubStats`                         |
| About page lists (what we do, teams, Instagram, guests)  | `about.ts` → `pillars`, `teams`, `instagram`, `socialPosts`, `kavyanjali` |
| Secretaries, committee heads, developers                 | `team.ts`                                                         |
| Kavyanjali line-up each year, past guests, numbers       | `kavyanjali.ts` (`lineups`, `highlights`, `partnerStats`, …)      |
| Page titles and search-engine descriptions               | the `metadata` block at the top of each `page.tsx` in `app/`      |

Notes:

- **All names, numbers, photos and links in the data files are placeholders right now.** Replace them before
  launch. In particular, check `about.ts` (`instagram`, `kavyanjali.guests`) and `team.ts`.
- Events and gallery albums (home page included) come from the database: edit them in `/admin`.
- Wherever a person or poet has no `image`, a letter or silhouette is shown instead. That is fine.
- For a heading, button label or other short wording, search the code for the text you see on screen.

### Adding a Kavyanjali year

In `src/data/kavyanjali.ts`, add a year to `lineups`:

```ts
2027: [{ name: "…", img: "/kavyanjali/media/poets/2027-1.webp" }, …],
```

Poet photos are transparent waist-up cut-outs saved in `public/kavyanjali/media/poets/`. Set `lead: true` on
the headliner.

---

## 3. Photos and other images

- **Keep images under about 300 KB.** Phone photos are 4–8 MB; resize them (about 1600 px wide) and save as
  WebP or JPEG first. Tools: squoosh.app, or macOS Preview → Export.
- **Photos in `public/`** (for example `public/gallery/open-mic.jpg`, referenced as `"/gallery/open-mic.jpg"`)
  work with no further setup. This is the simplest option.
- **Photos on another website** (the placeholders are from Unsplash and pravatar.cc) are shown exactly as
  they are, not resized. They only display if the host is also in the `img-src` line of the security policy in
  `next.config.ts`. Replace them with real photos in `public/` and delete those two hosts.
- Photos in `public/` are served through `next/image` (resized, converted to modern formats, lazy-loaded) by the
  shared `ImageWithFallback` component. If a picture fails to load, a grey placeholder shows instead.
- Every meaningful image needs an honest `alt` text in the data file.

---

## 4. How the code is organised

```text
app/                 routes (one folder per page) and the root layout
  (site)/            pages that have the header and footer: home, about, team, alumni, login, register
  kavyanjali/        its own full-screen page, no site header
  error.tsx          shown if a page crashes · not-found.tsx is the 404
  api/               backend routes (see section 7)
src/data/            content that changes: people, events, links, paragraphs (section 2)
src/components/
  ui/                shadcn/ui primitives (button, input, accordion…)
  shared/            reusable pieces: Reveal, SectionHeader, Portrait, ImageWithFallback, SocialIcons
  text-effects/      Typewriter, CountUp, SplitText, RotatingQuote
  background-effects/ BreathingOrb, GhostGlyph, PlusPattern…
  layout/            Header, Footer, ThemeToggle
  home/ about/ team/ kavyanjali/ auth/   components for one page each
app/theme.css        colours for light and dark; use these tokens, not raw hex colours
```

Styling rules: use the theme tokens (`bg-primary`, `text-foreground`, `bg-muted`…) so dark mode keeps working;
the fonts are `font-display`, `font-body`, `font-hindi-serif`, `font-hindi-devanagari`. Never put raw colours
in a section component.

---

## 5. Security and safety nets

- **Security headers** are set in `next.config.ts` (anti-clickjacking, no MIME sniffing, referrer policy,
  HTTPS-only, permissions). Check a live site at securityheaders.com.
- The **Content-Security-Policy** is in *report-only* mode, so it can never break the site. After deploying,
  open each page with the browser console open; if there are no "Content Security Policy" warnings, rename
  `Content-Security-Policy-Report-Only` to `Content-Security-Policy` in `next.config.ts` to enforce it. If you
  add a new external service (analytics, a font, a video host), add it to that policy.
- **Error handling:** `app/error.tsx` (a page crashed), `app/global-error.tsx` (the layout crashed) and
  `app/not-found.tsx` (404) are styled to match the site.

---

## 6. Deploying

The site is static apart from the API routes, so it deploys easily to **Vercel** (recommended), Netlify or
Cloudflare.

1. `npm run lint` and `npm run build` locally; fix anything that fails.
2. Connect the GitHub repository to the host. Every push to a branch gets a **preview URL** to check before
   anything goes live; pushes to `main` go to the real site.
3. Set environment variables in the host's dashboard, never in the code. Every variable in `.env.example` is
   needed in production (section 7), including `FASTAPI_URL` and `NEXT_PUBLIC_SITE_URL`.
4. Add the custom domain in the host's dashboard and follow its DNS instructions. HTTPS and the `www`
   redirect are automatic on Vercel.

### Before the first launch

- [ ] Replace every placeholder in `src/data/` with real content (section 2) and real photos (section 3).
- [ ] Set the real `contactDetails` and `socialLinks` in `navigation.ts`.
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the real domain (used by the sitemap, robots.txt and the share image `app/opengraph-image.png`),
      so links look right on WhatsApp, LinkedIn and Discord. Test at opengraph.xyz.
- [ ] Add an `app/icon.png` / `apple-icon.png`.
- [ ] Turn the Content-Security-Policy from report-only to enforced (section 5).
- [ ] Look at every page on a real phone, and in Safari and Firefox, in both light and dark mode.
- [ ] Run Lighthouse / PageSpeed Insights on the live URL (aim for mobile LCP under 2.5 s).
- [ ] Submit the site to Google Search Console.

---

## 7. Backend

`app/api/` (route handlers), `lib/` (database, auth, roles, rate limiting, Cloudinary, queries) and `models/`
(user, event, album) are the backend: MongoDB + an httpOnly JWT cookie. The library at `/library` is a separate
FastAPI service reached through `app/api/library/[...slug]`.

**Environment** — copy `.env.example` to `.env.local`: `MONGODB_URI`, `JWT_SECRET` (shared with the library
service), the Cloudinary keys, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` (the library's book-cover account),
`FASTAPI_URL` (required in production), `NEXT_PUBLIC_SITE_URL`, and optionally `MONGODB_DNS_SERVERS` and
`NEXT_PUBLIC_GOOGLE_CLIENT_ID`. `SMTP_USER` and `SMTP_PASS` (a Gmail app password) send the sign-up codes; without
them `npm run dev` prints the code in the terminal and production email sign-up is off.

**Roles** — user < member < admin < owner. The owner is set by hand in the database. Rules are in
`lib/roles.js`; only admins/owner may hold a Secretary position (it puts them in the Secretaries section of
`/team`). Login (failed attempts only) and register are rate-limited per IP and per email (`lib/rate-limit.js`, in memory).

**API routes**

| Method | Route | Who |
| --- | --- | --- |
| POST | `/api/auth/register/send-otp` | anyone (step 1 of sign-up: emails a code to the college address) |
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout` | anyone (register needs the emailed code; register/login rate-limited) |
| POST | `/api/auth/google` | anyone (needs `NEXT_PUBLIC_GOOGLE_CLIENT_ID`) |
| GET / PATCH | `/api/auth/me` | GET anyone (`user: null` when logged out); PATCH logged in |
| GET | `/api/users`, PATCH `/api/users/promote`, `/api/users/demote` | admin, owner |
| GET | `/api/transliterate?to=hi\|en&text=…` | logged in (fills the other name field on `/profile`) |
| POST | `/api/users/lookup` | logged in (names for the library's "shared by"; an email only for people who asked to borrow your book) |
| GET | `/api/team` | public (members/admins/owner, no phone or email) |
| GET | `/api/events` · POST `/api/events` · PATCH/DELETE `/api/events/:id` | GET public (`?all=1` admins); writes admin, owner |
| GET | `/api/albums`, `/api/albums/:id` · POST/PATCH/DELETE, `/api/albums/:id/photos` | GET public (`?all=1` admins); writes admin, owner |
| POST | `/api/upload/sign` `{ folder: "avatars" \| "events" \| "gallery" \| "alumni" \| "library" }` | logged in; events/gallery admins only, alumni owner only, library = book covers |
| GET | `/api/alumni?batch=` / `?q=` · POST `/api/alumni` · PATCH/DELETE `/api/alumni/:id` | GET public, no email or phone (`?all=1` owner); writes owner |
| any | `/api/library/{books,user,request,ledger,health}/…` | proxied to the library service with the login token |
| GET | `/api/health` | dev only: checks MongoDB + Cloudinary |

**Testing** — with the dev server running, set `TEST_OWNER_EMAIL` and `TEST_OWNER_PASSWORD` (an owner account)
and run `npm run test:api`. It uses the real database in `.env.local`, creates its own test accounts, events,
albums and images, and deletes them at the end.

Open problems and what is left to do are listed in `FIX-LIST.txt`.

---

## 8. Handing the site over (read this every year)

Club sites usually die when their builder graduates. To stop that:

- The **GitHub repository, domain and hosting account must belong to a club account or a GitHub organisation**,
  not to one person.
- Keep a list here of who holds which account, and when the **domain renews**:

  | What            | Owner / login email | Renews / notes |
  | --------------- | ------------------- | -------------- |
  | Domain          |                     |                |
  | Hosting (Vercel)|                     |                |
  | GitHub org      |                     |                |
  | Instagram       |                     |                |

- Most content changes are edits in `src/data/` (section 2).
- Update dependencies once a term: `npm outdated`, `npm audit`, then `npm run build`. Next.js has had serious
  security fixes, so do not let it fall far behind.
- Update the team, events and alumni each year, and delete events that have passed.
