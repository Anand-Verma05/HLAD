import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Play } from "lucide-react";
import { ImageWithFallback } from "@/src/components/shared/ImageWithFallback";
import { Reveal } from "@/src/components/shared/Reveal";
import { HeroCarousel } from "@/src/components/about/HeroCarousel";
import { TypewriterWord } from "@/src/components/about/TypewriterWord";
import { activities, wings, benefits, instagram, socialPosts } from "@/src/data/about";

const DEVANAGARI_BAND = "क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म";

export const metadata: Metadata = {
  title: "About — HLAD",
  description:
    "Who we are, what we do, and why to join HLAD — the Hindi Literary and Debating Club: oratory, debating, writing and social media teams.",
};

// LAYOUT DRAFT — placement and information only. Colours, effects and polish come later.
// Sections run in the order a newcomer asks: who → what → which team → why → proof → join.
export default function AboutPage() {
  return (
    <main>
      {/* 1 ── HERO + WHO WE ARE, combined: the hero's asymmetric layout (text one side,
             carousel the other, aurora glow, drifting letter band) now carries the "who we
             are" introduction directly — one headline, one story paragraph, one set of
             buttons, instead of two separate sections saying similar things back to back.
             Stays a plain server component: the marquee and aurora are CSS-only
             (theme.css); only the typewriter word and the carousel need a client
             boundary, each its own small island. */}
      <section className="relative isolate overflow-hidden bg-muted px-6 pt-28 pb-14 md:px-12 md:pt-32 md:pb-16">
        {/* Aurora glow */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="animate-aurora absolute left-1/2 top-1/4 h-105 w-105 -translate-x-[70%] rounded-full bg-primary/25 blur-[110px]" />
          <div
            className="animate-aurora absolute left-1/2 top-1/3 h-95 w-95 -translate-x-[10%] rounded-full bg-gold/25 blur-[110px]"
            style={{ animationDelay: "-5s" }}
          />
        </div>

        <div className="relative mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.15fr_0.85fr] md:items-center md:gap-12">
          {/* Text */}
          <div className="text-center md:text-left">
            <p className="inline-block rounded-full border border-border bg-card px-4 py-1.5 text-xs uppercase tracking-[0.15em]">
              Who We Are
            </p>

            <h1 className="mt-6 font-display text-5xl leading-tight text-foreground md:text-7xl">
              HLAD is <TypewriterWord />
            </h1>

            <p
              className="animate-fade-up mx-auto mt-6 max-w-xl font-body text-lg leading-relaxed text-foreground/80 md:mx-0"
              style={{ animationDelay: "0.6s" }}
            >
              Founded in 2020, the Hindi Literary and Debating Club (HLAD) is the official
              cultural club of NIT Kurukshetra (NIT KKR) — born from a passionate vision to
              create a vibrant literary community that celebrates the richness of Hindi
              language and culture.
            </p>
            <div
              className="animate-fade-up mt-8 flex flex-wrap justify-center gap-4 md:justify-start"
              style={{ animationDelay: "0.9s" }}
            >
              <Link
                href="/register"
                className="rounded-lg bg-primary px-8 py-3 font-display font-medium text-white shadow-md transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-95"
              >
                Join HLAD
              </Link>
              <a
                href="#what-we-do"
                className="rounded-lg border-2 border-foreground/80 px-8 py-3 font-display font-medium text-foreground transition-transform duration-200 hover:-translate-y-0.5 hover:bg-foreground/5 active:translate-y-0 active:scale-95"
              >
                See what we do
              </a>
            </div>
          </div>

          <HeroCarousel />
        </div>

        {/* Drifting letter band — content is duplicated back-to-back so the -50% loop is seamless */}
        <div
          aria-hidden
          className="relative mx-auto mt-12 w-full max-w-7xl overflow-hidden border-y border-border py-4"
        >
          <div className="animate-marquee flex w-max gap-16 whitespace-nowrap font-hindi text-3xl tracking-[0.5em] text-primary/50">
            <span>{DEVANAGARI_BAND}</span>
            <span>{DEVANAGARI_BAND}</span>
          </div>
        </div>
      </section>

      {/* 2 ── WHAT WE DO: 3 × 2 grid of six activity cards (1 column on phones) */}
      <section id="what-we-do" className="bg-background px-6 py-20 md:px-12 md:py-28">
        <div className="mx-auto max-w-7xl">
          <Reveal className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="font-display text-4xl text-foreground md:text-5xl">What We Do</h2>
            <p className="mt-4 font-body text-lg text-muted-foreground">
              A rich calendar of activities designed to nurture every dimension of literary talent
            </p>
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {activities.map(({ icon: Icon, title, titleHindi, description }, index) => (
              <Reveal key={title} delay={index * 0.06}>
                <div className="group rounded-xl border border-border bg-muted/50 p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-lg active:scale-[0.98] active:duration-100">
                  <div className="mb-4 flex items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-card transition-colors duration-300 group-hover:bg-primary/15">
                      <Icon className="h-7 w-7 text-primary transition-transform duration-300 group-hover:scale-110" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg text-foreground">{title}</h3>
                      <p lang="hi" className="font-hindi text-sm text-primary">
                        {titleHindi}
                      </p>
                    </div>
                  </div>
                  <p className="font-body text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3 ── OUR TEAMS: four cards in a row (2 × 2 on tablets, 1 column on phones) */}
      <section className="bg-muted px-6 py-20 md:px-12 md:py-28">
        <div className="mx-auto max-w-7xl">
          <Reveal className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="font-display text-4xl text-foreground md:text-5xl">Our Teams</h2>
            <p lang="hi" className="mt-4 font-hindi text-lg text-muted-foreground">
              हमारी टीमें — Four pillars, one vision
            </p>
          </Reveal>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {wings.map(({ icon: Icon, name, nameHindi, subtitle, description, tags }, index) => (
              <Reveal key={name} delay={index * 0.08}>
                <div className="group relative rounded-2xl border border-border bg-card p-8 transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-lg active:scale-[0.98] active:duration-100">
                  <span className="absolute right-5 top-4 font-display text-5xl text-foreground/10">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/15 transition-colors duration-300 group-hover:bg-primary/25">
                    <Icon className="h-7 w-7 text-primary transition-transform duration-300 group-hover:scale-110" />
                  </div>
                  <h3 className="font-display text-2xl text-foreground">{name}</h3>
                  <p lang="hi" className="font-hindi text-sm text-primary">
                    {nameHindi}
                  </p>
                  <p className="mb-4 font-body text-xs italic text-muted-foreground">{subtitle}</p>
                  <p className="mb-6 font-body text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mx-auto mt-10 max-w-3xl text-center font-body text-sm text-muted-foreground">
            When you join HLAD, you choose a team that matches your passion. Each team is guided by
            senior members and participates in inter-college events.
          </p>
        </div>
      </section>

      {/* 4 ── WHY JOIN: three benefit cards, each with a short checklist */}
      <section className="bg-background px-6 py-20 md:px-12 md:py-28">
        <div className="mx-auto max-w-7xl">
          <Reveal className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="font-display text-4xl text-foreground md:text-5xl">Why Join HLAD?</h2>
            <p className="mt-4 font-body text-lg text-muted-foreground">
              Transform your literary journey with a community that challenges and celebrates you
            </p>
          </Reveal>
          <div className="grid gap-8 md:grid-cols-3">
            {benefits.map(({ icon: Icon, title, description, points }, index) => (
              <Reveal key={title} delay={index * 0.1}>
                <div className="group rounded-2xl border border-border bg-muted/60 p-8 transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-lg active:scale-[0.98] active:duration-100">
                  <div className="mb-6 flex justify-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-card transition-colors duration-300 group-hover:bg-primary/15">
                      <Icon className="h-8 w-8 text-primary transition-transform duration-300 group-hover:scale-110" />
                    </div>
                  </div>
                  <h3 className="mb-3 text-center font-display text-2xl text-foreground">{title}</h3>
                  <p className="mb-6 text-center font-body text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                  <ul className="space-y-2.5">
                    {points.map((point) => (
                      <li key={point} className="flex items-center gap-2.5 font-body text-sm text-foreground">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5 ── INSTAGRAM: profile numbers, then a 3 × 3 grid of hand-picked posts and reels */}
      <section className="bg-background px-6 py-20 md:px-12 md:py-28">
        <div className="mx-auto max-w-3xl">
          <Reveal className="mx-auto mb-8 max-w-2xl text-center">
            <h2 className="font-display text-4xl text-foreground md:text-5xl">Follow Our Story</h2>
            <p className="mt-4 font-body text-lg text-muted-foreground">
              Glimpses from our events, workshops, and everyday literary life
            </p>
          </Reveal>
          <Reveal
            delay={0.1}
            className="mb-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 rounded-2xl border border-border bg-card px-8 py-4 text-center sm:mx-auto sm:w-fit"
          >
            <div>
              <p className="font-display text-2xl text-foreground">{instagram.followers}</p>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Followers</p>
            </div>
            <div>
              <p className="font-display text-2xl text-foreground">{instagram.posts}</p>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Posts</p>
            </div>
            <div>
              <p className="font-body text-base text-primary">@{instagram.handle}</p>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Handle</p>
            </div>
          </Reveal>
          <div className="grid grid-cols-3 gap-2 md:gap-3">
            {socialPosts.map((post, index) => (
              <Reveal key={post.caption} delay={index * 0.04} y={16}>
                <a
                  href={post.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${post.isReel ? "Reel" : "Post"} on Instagram: ${post.caption}`}
                  className="group relative block aspect-square overflow-hidden rounded-lg bg-muted active:scale-95"
                >
                  <ImageWithFallback
                    src={post.src}
                    alt={post.alt}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/20"
                  />
                  {post.isReel && (
                    <Play className="absolute right-2 top-2 h-4 w-4 text-white" fill="white" aria-hidden />
                  )}
                </a>
              </Reveal>
            ))}
          </div>
          <div className="mt-8 text-center">
            <a
              href={instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-secondary px-8 py-3 font-display text-secondary-foreground transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-95"
            >
              Follow @{instagram.handle} on Instagram
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 6 ── CALL TO ACTION */}
      <section className="bg-muted px-6 py-20 md:px-12 md:py-28">
        <Reveal className="mx-auto max-w-3xl rounded-3xl border border-border bg-card p-10 text-center md:p-14">
          <h2 className="font-display text-4xl text-foreground md:text-5xl">Ready to find your voice?</h2>
          <p className="mx-auto mt-4 max-w-xl font-body text-lg text-muted-foreground">
            No experience needed and no fluency required — just curiosity. Join a community that
            celebrates every word.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              href="/register"
              className="group inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-8 py-3 font-display font-medium text-white transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-95"
            >
              Join HLAD
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <Link
              href="/#events"
              className="inline-flex items-center justify-center rounded-lg border-2 border-foreground/80 px-8 py-3 font-display font-medium text-foreground transition-transform duration-200 hover:-translate-y-0.5 hover:bg-foreground/5 active:translate-y-0 active:scale-95"
            >
              Explore Events
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
