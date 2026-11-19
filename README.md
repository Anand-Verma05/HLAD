# HLAD website

The website of **HLAD, the Hindi Literary and Debating Club of NIT Kurukshetra**. It is a Next.js site
(App Router, React 19, TypeScript, Tailwind CSS v4) with a light and a dark theme.

Pages: **Home** `/`, **About** `/about`, **Team** `/team`, **Alumni** `/alumni`, **Kavyanjali** `/kavyanjali`,
plus `/login` and `/register` (these need the backend, which is being built separately).

Content that changes — people, events, photos, links and contact details — lives in `src/data/`.
Paragraphs, headings, buttons and short labels are part of each page and are edited in its component.

---

## 1. Run it

You need Node.js 20 or newer.

```bash
npm install        # once
npm run dev        # http://localhost:3000, reloads as you edit
npm run build      # production build; run this before every deploy
npm run start      # serve the production build locally
npm run lint       # code checks
```

`npm run build` must pass before you deploy. It prints the list of pages; every public page should show `○`
(static).

---

## 2. Where the content lives

Every file below is in `src/data/`. Open the file, change it, save.

| To change…                                               | Edit                                                              |
| -------------------------------------------------------- | ----------------------------------------------------------------- |
| Address, email, phone                                    | `navigation.ts` → `contactDetails`                                |
| Footer social icons                                      | `navigation.ts` → `socialLinks` (add or delete an entry)          |
| Menu items and footer "Quick Links"                      | `navigation.ts`                                                   |
| Events (cards on the home page)                          | `events.ts`                                                       |
| Gallery pictures and captions                            | `gallery.ts`                                                      |
| Questions and answers                                    | `faqs.ts`                                                         |
| Quotes that rotate in the home hero                      | `quotes.ts`                                                       |
| Home "What We Offer" and numbers                         | `about.ts` → `whatWeProvide`, `clubStats`                         |
| About page lists (what we do, teams, Instagram, guests)  | `about.ts` → `pillars`, `teams`, `instagram`, `socialPosts`, `kavyanjali` |
| Secretaries, committee heads, developers                 | `team.ts`                                                         |
| Alumni, by batch                                         | `alumni.ts`                                                       |
| Kavyanjali line-up each year, past guests, numbers       | `kavyanjali.ts` (`lineups`, `highlights`, `partnerStats`, …)      |
| Page titles and search-engine descriptions               | the `metadata` block at the top of each `page.tsx` in `app/`      |

Notes:

- **All names, numbers, photos and links in the data files are placeholders right now.** Replace them before
  launch. In particular, check `about.ts` (`instagram`, `kavyanjali.guests`), `events.ts` and `team.ts`.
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
3. Set environment variables in the host's dashboard, never in the code (none are needed for the front end;
   the backend will need some, see section 7).
4. Add the custom domain in the host's dashboard and follow its DNS instructions. HTTPS and the `www`
   redirect are automatic on Vercel.

### Before the first launch

- [ ] Replace every placeholder in `src/data/` with real content (section 2) and real photos (section 3).
- [ ] Set the real `contactDetails` and `socialLinks` in `navigation.ts`.
- [ ] Set `metadataBase` to the real domain in `app/layout.tsx` and add a 1200×630 share image
      (`app/opengraph-image.png`), so links look right on WhatsApp, LinkedIn and Discord. Test at opengraph.xyz.
- [ ] Add `app/sitemap.ts`, `app/robots.ts` and an `app/icon.png` / `apple-icon.png`.
- [ ] Turn the Content-Security-Policy from report-only to enforced (section 5).
- [ ] Look at every page on a real phone, and in Safari and Firefox, in both light and dark mode.
- [ ] Run Lighthouse / PageSpeed Insights on the live URL (aim for mobile LCP under 2.5 s).
- [ ] Submit the site to Google Search Console.

---

## 7. Backend (not part of the front end yet)

`app/api/`, `lib/`, `models/` and `utils/` hold the sign-in code (MongoDB + JWT) written separately. The login
and register pages call it. Until it is merged, reviewed and given its environment variables
(`MONGODB_URI`, `JWT_SECRET`…), treat `/login` and `/register` as not ready. If the site launches without
accounts, point the "Join" links (Header, Footer "Membership", About page) at a form URL instead of `/register` and delete the
two pages. `/api/alumni` is front-end code and stays.

Known things for the backend owner to review before it goes live: role checks in `api/users/promote`, cookie
flags (`secure`) and token expiry in `api/auth/login`, input validation and rate limiting, and
`npm audit` findings in `mongoose`.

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
