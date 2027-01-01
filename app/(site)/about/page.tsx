import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Feather, Play } from "lucide-react";
import { ImageWithFallback } from "@/src/components/shared/ImageWithFallback";
import { Reveal } from "@/src/components/shared/Reveal";
import { SectionHeader } from "@/src/components/shared/SectionHeader";
import { AuroraGlow } from "@/src/components/background-effects/AuroraGlow";
import { BreathingOrb } from "@/src/components/background-effects/BreathingOrb";
import { GhostGlyph } from "@/src/components/background-effects/GhostGlyph";
import { LetterMarquee } from "@/src/components/background-effects/LetterMarquee";
import { JoinLink } from "@/src/components/about/JoinLink";
import { HeroCarousel } from "@/src/components/about/HeroCarousel";
import { Button } from "@/src/components/ui/button";
import { instagram, kavyanjali, pillars, socialPosts, teams } from "@/src/data/about";


export const metadata: Metadata = {
  title: "About — HLAD",
  description:
    "HLAD is the official cultural club of NIT Kurukshetra — the Hindi voice on the college's stages, the home of Kavyanjali, and five teams for oratory, debating, writing, video editing and media.",
};

const DEVANAGARI_BAND = "क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म";

const eyebrow = "font-body text-xs font-semibold uppercase tracking-[0.2em]";

// Who we are → what we do → the one night we're known for → the teams → proof on the feed → join.
// Like the home page: English leads, Hindi follows in saffron, and the sections alternate
// white (bg-background) and beige (bg-muted) after the parchment hero.
export default function AboutPage() {
  return (
    <main>
      {/* 1 ── HERO: the club in one line, on the home hero's parchment */}
      <section className="relative isolate overflow-hidden bg-linear-to-b from-parchment to-hero-to px-6 pt-28 pb-14 md:px-12 md:pt-36 md:pb-16">
        <AuroraGlow />

        <div className="relative mx-auto grid max-w-6xl gap-12 md:grid-cols-[1.1fr_0.9fr] md:items-center md:gap-14">
          <div className="text-center md:text-left">
            <p className={`${eyebrow} text-primary`}>
              About HLAD · <span lang="hi" className="font-hindi text-sm tracking-normal">परिचय</span>
            </p>
            <h1
              lang="hi"
              className="animate-fade-up mt-5 font-hindi-serif text-[clamp(2.75rem,6.5vw,5rem)] leading-[1.25] text-foreground"
            >
              हर मंच पर <span className="text-primary">हिंदी</span> की आवाज़
            </h1>
            <p
              className="animate-fade-up mt-3 font-display text-xl text-foreground/80 md:text-2xl"
              style={{ animationDelay: "0.15s" }}
            >
              The Hindi voice on every stage of NIT Kurukshetra.
            </p>
            <p
              className="animate-fade-up mx-auto mt-6 max-w-xl font-body text-lg leading-relaxed text-muted-foreground md:mx-0"
              style={{ animationDelay: "0.3s" }}
            >
              The Hindi Literary and Debating Club is the official cultural club of NIT Kurukshetra.
              We speak, write and celebrate Hindi — from the college&apos;s biggest stages to your
              Instagram feed.
            </p>
            <div
              className="animate-fade-up mt-8 flex flex-wrap justify-center gap-4 md:justify-start"
              style={{ animationDelay: "0.45s" }}
            >
              <Button asChild variant="cta">
                <JoinLink>Join HLAD</JoinLink>
              </Button>
              <Button asChild variant="ctaOutline">
                <a href="#what-we-do">What we do</a>
              </Button>
            </div>
          </div>

          <HeroCarousel />
        </div>

        <LetterMarquee text={DEVANAGARI_BAND} className="mx-auto mt-14 max-w-7xl" />
      </section>

      {/* 2 ── WHAT WE DO: the home About section's layout — a saffron badge panel and a note
             on the left, a "what we offer"-style list on the right */}
      <section id="what-we-do" className="relative overflow-hidden bg-background px-6 py-24 md:px-12">
        <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
          <BreathingOrb className="h-[500px] w-[500px] -right-32 -top-32" color="rgba(255,153,51,0.20)" duration={8} />
          <BreathingOrb className="h-[380px] w-[380px] -left-24 -bottom-24" color="rgba(196,95,24,0.20)" duration={9} delay={2.5} />
          <div className="absolute bottom-0 left-0 h-28 w-28 rounded-bl-3xl border-b-2 border-l-2 border-primary/20" />
          <div className="absolute right-0 top-0 h-28 w-28 rounded-tr-3xl border-r-2 border-t-2 border-primary/20" />
        </div>

        <div className="container relative z-30 mx-auto max-w-7xl">
          <SectionHeader
            icon={Feather}
            title="What We Do"
            description="On stage, on paper and together — everything HLAD does comes down to these three"
          />

          <div className="grid items-start gap-12 md:grid-cols-2">
            <Reveal x={-30} y={0} className="space-y-6">
              <div className="rounded-lg bg-primary p-8 shadow-xl">
                <p lang="hi" className="font-hindi-serif text-2xl leading-[1.4] text-white sm:text-4xl md:text-5xl">
                  मंच · कलम · महफ़िल
                </p>
                <p className="mt-2 font-body text-white/85">Stage · Pen · Gathering</p>
              </div>

              <div className="rounded-lg border-l-4 border-primary bg-muted p-8">
                <h3 className="mb-4 font-display text-2xl text-foreground">The stage comes first</h3>
                <p className="mb-4 font-body leading-relaxed text-foreground/80">
                  Most members join HLAD for one reason: a mic, an audience and the chance to anchor the
                  college&apos;s biggest events in Hindi.
                </p>
                <p className="font-body leading-relaxed text-foreground/80">
                  Many of them stay for the rest — the writing, the debates and the evenings with books
                  and people who care about the language.
                </p>
              </div>
            </Reveal>

            <Reveal x={30} y={0}>
              <div className="rounded-lg border border-primary/20 bg-card p-8 shadow-lg">
                <div className="pb-4">
                  <h3 className="font-display text-2xl text-foreground">Three things, one club</h3>
                  <p lang="hi" className="mt-0.5 font-hindi text-base text-saffron">
                    हम क्या करते हैं
                  </p>
                </div>

                <div className="space-y-6">
                  {pillars.map(({ icon: Icon, title, hindi, description, examples, accent }, i) => (
                    <Reveal key={title} x={16} y={0} delay={0.08 * i} duration={0.45} className="group flex gap-4">
                      <div
                        className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg border border-primary/10 bg-gradient-to-br ${accent} transition-transform duration-200 group-hover:scale-105`}
                      >
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-baseline gap-2">
                          <h4 className="font-display text-lg text-foreground">{title}</h4>
                          <span lang="hi" className="font-hindi text-xs text-saffron/70">
                            {hindi}
                          </span>
                        </div>
                        <p className="mt-0.5 font-body text-base leading-relaxed text-muted-foreground">{description}</p>
                        <p className="mt-1 font-body text-xs text-muted-foreground/80">{examples.join(" · ")}</p>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3 ── KAVYANJALI: the flagship event — a big title, the audience, the past guests */}
      <section className="bg-muted px-6 py-24 md:px-12">
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:gap-20">
          <div>
            <p className={`${eyebrow} text-primary`}>Our flagship event</p>
            <h2 className="mt-4 font-hindi-serif text-[clamp(3.5rem,11vw,8rem)] leading-[1.1] text-foreground">
              Kavyanjali
            </h2>
            <p lang="hi" className="mt-2 font-hindi text-xl text-primary md:text-2xl">
              काव्यांजलि — एक शाम, पाँच हज़ार श्रोता
            </p>
            <p className="mt-6 max-w-lg font-body text-lg leading-relaxed text-muted-foreground">
              One evening, five thousand listeners. Our mushaira and kavi sammelan brings renowned poets
              and shayars to campus — and it is planned, funded and run by students, down to the
              sponsorships.
            </p>
            <Link
              href="/kavyanjali"
              className="group mt-8 inline-flex items-center gap-2 font-display text-lg text-foreground underline decoration-primary underline-offset-8 hover:text-primary"
            >
              Step into Kavyanjali
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>

          <div>
            <p className="font-hindi-serif text-7xl leading-none text-primary md:text-8xl">
              {kavyanjali.audience.toLocaleString("en-IN")}+
            </p>
            <p className={`${eyebrow} mt-3 text-muted-foreground`}>in the audience</p>

            <p className={`${eyebrow} mt-12 text-muted-foreground`}>Past guests</p>
            <ul className="mt-3 grid gap-x-8 border-t border-foreground/15 sm:grid-cols-2">
              {kavyanjali.guests.map(({ name, role }) => (
                <li
                  key={name}
                  className="flex items-baseline justify-between gap-3 border-b border-foreground/15 py-3"
                >
                  <span className="font-display text-lg text-foreground">{name}</span>
                  <span className="font-body text-sm text-muted-foreground">{role}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 4 ── TEAMS: heading stays put on the left while the teams run down the right */}
      <section className="bg-background px-6 py-24 md:px-12">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className={`${eyebrow} text-primary`}>Our teams</p>
            <h2 className="mt-4 font-hindi-serif text-5xl leading-tight text-foreground md:text-6xl">
              Five teams, one voice
            </h2>
            <p lang="hi" className="mt-2 font-hindi text-xl text-primary">
              पाँच दल, एक आवाज़
            </p>
            <p className="mt-5 max-w-sm font-body text-lg leading-relaxed text-muted-foreground">
              Every member joins one or more of five teams — no hierarchy between them. The sponsorship and EP
              teams work behind the scenes.
            </p>
            <Link
              href="/team"
              className="group mt-8 inline-flex items-center gap-2 font-display text-lg text-foreground underline decoration-primary underline-offset-8 hover:text-primary"
            >
              Meet the people
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>

          <ul className="border-t border-border">
            {teams.map(({ id, name, nameHindi, line }, i) => (
              <li key={id}>
                <Link
                  href={`/team#team-${id}`}
                  className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 gap-y-2 border-b border-border py-6 md:grid-cols-[3rem_14rem_1fr_auto] md:gap-x-6 md:py-8"
                >
                  <span className="font-display text-lg text-muted-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="block font-hindi-serif text-3xl leading-snug text-foreground transition-colors group-hover:text-primary md:text-4xl">
                      {name}
                    </span>
                    <span lang="hi" className="font-hindi text-primary">
                      {nameHindi}
                    </span>
                  </span>
                  <span className="col-start-2 col-end-4 row-start-2 font-body leading-relaxed text-muted-foreground md:col-start-3 md:col-end-4 md:row-start-1">
                    {line}
                  </span>
                  <ArrowUpRight className="col-start-3 row-start-1 h-5 w-5 self-center text-primary transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 md:col-start-4" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5 ── SOCIAL: the feed is the proof — one featured reel, a few posts, the numbers */}
      <section className="bg-muted px-6 py-24 md:px-12">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16">
          <div>
            <p className={`${eyebrow} text-primary`}>Instagram · @{instagram.handle}</p>
            <h2 className="mt-4 font-hindi-serif text-5xl leading-tight text-foreground md:text-6xl">
              Poetry on your feed
            </h2>
            <p lang="hi" className="mt-2 font-hindi text-xl text-primary">
              रोज़ की कविता, आपके फ़ीड में
            </p>
            <p className="mt-5 max-w-md font-body text-lg leading-relaxed text-muted-foreground">
              Reels from the stage, poems by members, coverage of every event. If you want to know
              what HLAD is like, this is where it shows.
            </p>

            <dl className="mt-8 flex gap-10">
              <div>
                <dt className={`${eyebrow} text-muted-foreground`}>Followers</dt>
                <dd className="mt-1 font-hindi-serif text-4xl text-foreground">{instagram.followers}</dd>
              </div>
              <div>
                <dt className={`${eyebrow} text-muted-foreground`}>Posts</dt>
                <dd className="mt-1 font-hindi-serif text-4xl text-foreground">{instagram.posts}</dd>
              </div>
            </dl>

            <Button asChild variant="cta" className="mt-8">
              <a href={instagram.url} target="_blank" rel="noopener noreferrer">
                Follow @{instagram.handle}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </Button>
          </div>

          {/* Mosaic: the first (featured) reel spans two rows; four posts fill the rest. */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {socialPosts.map((post, i) => (
              <a
                key={post.caption}
                href={post.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${post.isReel ? "Reel" : "Post"} on Instagram: ${post.caption}`}
                className={`group relative block overflow-hidden rounded-xl bg-card ${
                  i === 0 ? "row-span-2" : "aspect-square"
                }`}
              >
                <ImageWithFallback
                  src={post.src}
                  alt={post.alt}
                  sizes="(min-width: 768px) 25vw, 50vw"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {post.isReel && (
                  <Play className="absolute right-3 top-3 h-4 w-4 text-white drop-shadow" fill="white" aria-hidden />
                )}
                {i === 0 && (
                  <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent p-4 pt-12">
                    <p className="font-body text-sm text-white">{post.caption}</p>
                  </div>
                )}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 6 ── JOIN: a short, open close */}
      <section className="relative overflow-hidden bg-background px-6 py-24 md:px-12 md:py-32">
        <GhostGlyph className="top-8 right-4 font-hindi md:right-24">अ</GhostGlyph>
        <Reveal className="relative mx-auto max-w-3xl text-center">
          <h2 className="font-hindi-serif text-5xl leading-tight text-foreground md:text-6xl">
            Ready to find your voice?
          </h2>
          <p lang="hi" className="mt-2 font-hindi text-xl text-primary">
            आपकी आवाज़ का इंतज़ार है
          </p>
          <p className="mx-auto mt-5 max-w-xl font-body text-lg leading-relaxed text-muted-foreground">
            No experience and no fluency needed — just the wish to speak, write or listen.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Button asChild variant="cta" className="group">
              <JoinLink>
                Join HLAD
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </JoinLink>
            </Button>
            <Button asChild variant="ctaOutline">
              <Link href="/team">Meet the team</Link>
            </Button>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
