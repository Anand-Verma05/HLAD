import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import { BreathingOrb } from "@/src/components/background-effects/BreathingOrb";
import { GhostGlyph } from "@/src/components/background-effects/GhostGlyph";
import { PlusPattern } from "@/src/components/background-effects/PlusPattern";
import { Portrait } from "@/src/components/shared/Portrait";
import { SocialIcons } from "@/src/components/shared/SocialIcons";
import { Colonnade, DeveloperCards } from "@/src/components/team/TeamCards";
import { SplitText } from "@/src/components/text-effects/SplitText";
import { Button } from "@/src/components/ui/button";
import { developers, type HeadTeam, type TeamMember } from "@/src/data/team";
import { getAlumniBatch, getAlumniBatches, type AlumniBatch, type Alumnus } from "@/src/lib/alumni";
import { getTeamSections } from "@/src/lib/team";

export const metadata: Metadata = {
  title: "Team — HLAD",
  description:
    "Meet the people behind HLAD — our secretaries, the committee heads and members of each team, and the developers who built this site.",
};

// The contents list in the hero: the secretaries, each team, and the rest, with how many people are in each.
// Sections with nobody in them yet are left out.
const contentsFor = (secretaries: TeamMember[], teams: HeadTeam[], alumniCount: number) => [
  ...(secretaries.length
    ? [{ id: "secretaries", name: "Secretaries", nameHindi: "सचिव", count: secretaries.length }]
    : []),
  ...teams.map(({ id, role, roleHindi, members }) => ({
    id,
    name: role,
    nameHindi: roleHindi,
    count: members.length,
  })),
  ...(alumniCount ? [{ id: "alumni", name: "Alumni", nameHindi: "पूर्व सदस्य", count: alumniCount }] : []),
  { id: "developers", name: "Developers", nameHindi: "रचनाकार", count: developers.length },
];

// A few faces from the newest batch for the Alumni strip; the full list lives on /alumni.
async function getAlumniStrip() {
  const batches = await getAlumniBatches();
  return { batches, faces: batches.length ? (await getAlumniBatch(batches[0].year)).slice(0, 6) : [] };
}

const sectionTitle = "font-hindi-serif text-6xl leading-[1.25] md:text-7xl";
// The Hindi name that follows an English title, as on the home page.
const hindiSub = "mt-1 font-hindi-devanagari text-2xl text-primary";

// The page reads like an anthology: a roll call up front, the secretaries on a saffron page of
// their own, one row per club team, a pointer to the alumni page, and the developers
// at the back.
export default async function TeamPage() {
  await connection(); // always fresh from the database
  // Secretaries and teams are the real members in the database (see src/lib/team.ts).
  const [{ secretaries, teams }, alumni] = await Promise.all([
    getTeamSections().catch((err) => {
      console.error("Team page: could not load members", err);
      return { secretaries: [] as TeamMember[], teams: [] as HeadTeam[] };
    }),
    getAlumniStrip().catch((err) => {
      console.error("Team page: could not load alumni", err);
      return { batches: [] as AlumniBatch[], faces: [] as Alumnus[] };
    }),
  ]);
  const alumniCount = alumni.batches.reduce((sum, { count }) => sum + count, 0);
  const contents = contentsFor(secretaries, teams, alumniCount);

  return (
    <main>
      {/* 1 ── ROLL CALL: the headline, and a contents list that doubles as the page's navigation.
              The gradient, glow and faint rings are the home hero's. */}
      <section className="relative overflow-hidden bg-gradient-to-b from-parchment via-parchment to-[var(--hero-to)] px-6 pt-32 pb-20 md:px-12 md:pt-44 md:pb-28">
        <BreathingOrb className="-right-40 -top-40 h-[520px] w-[520px]" color="rgba(255,153,51,0.18)" duration={9} />
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07]">
          <div className="absolute right-[6%] top-[14%] h-96 w-96 rounded-full border border-charcoal" />
          <div className="absolute bottom-[8%] left-[38%] h-48 w-48 rounded-full border border-charcoal" />
        </div>
        <GhostGlyph className="-bottom-14 left-6 text-[14rem] leading-none md:left-12">❀</GhostGlyph>

        <div className="relative mx-auto grid max-w-7xl gap-16 lg:grid-cols-[1fr_24rem] lg:items-center lg:gap-20">
          <div>
            <div lang="hi">
              <SplitText
                tag="h1"
                text="हाज़िर हैं"
                animateOnMount
                delay={70}
                className="font-hindi-serif text-[clamp(6rem,14vw,11rem)] leading-[1.2] text-foreground"
              />
            </div>
          </div>

          <nav aria-label="On this page">
            <ul>
              {contents.map(({ id, name, nameHindi, count }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="group flex items-baseline gap-3 border-b border-border py-3 transition-colors hover:text-primary"
                  >
                    <span className="font-display text-xl">{name}</span>
                    <span lang="hi" className="font-hindi-devanagari text-sm text-primary">
                      {nameHindi}
                    </span>
                    <span
                      aria-hidden
                      className="mb-1 min-w-4 flex-1 border-b border-dotted border-foreground/30"
                    />
                    <span className="font-display text-xl tabular-nums">{count}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      {/* 2 ── SECRETARIES: a full saffron page; the two arch portraits flank their info, one high and one low */}
      {secretaries.length > 0 && (
      <section
        id="secretaries"
        className="scroll-mt-20 overflow-hidden bg-primary px-6 py-14 text-secondary md:px-12 md:py-16"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className={sectionTitle}>Secretaries</h2>
              <p lang="hi" className="mt-1 font-hindi-devanagari text-2xl text-secondary/80">
                सचिव
              </p>
            </div>
            <p className="max-w-sm font-body text-lg leading-relaxed text-secondary/80">
              The people who steer the club, plan the year and hold every committee together.
            </p>
          </div>

          {/* Desktop: the first secretary sits high on the left with their info at the top of the
              middle, close to their photo; the second sits low on the right with their info at the
              bottom, right-aligned towards their photo. Below lg each photo stacks above its info. */}
          <div className="mx-auto grid max-w-3xl gap-x-8 gap-y-16 sm:grid-cols-2 lg:max-w-[65rem] lg:grid-cols-[19.5rem_minmax(0,1fr)_19.5rem] lg:grid-rows-2 lg:gap-x-8 lg:gap-y-6">
            {secretaries.map((member, i) => {
              const second = i % 2 === 1;
              return (
                <div key={member.id} className="group lg:contents">
                  <div
                    className={`relative max-w-72 lg:row-span-2 lg:row-start-1 lg:w-full lg:max-w-none ${second ? "lg:col-start-3 lg:mt-48 lg:self-end" : "lg:col-start-1 lg:self-start"}`}
                  >
                    <div
                      aria-hidden
                      className="absolute inset-0 translate-x-3 translate-y-3 rounded-t-full border-2 border-secondary/50 transition-transform duration-300 group-hover:translate-x-4 group-hover:translate-y-4"
                    />
                    <div className="relative aspect-[3/4] overflow-hidden rounded-t-full bg-secondary">
                      <Portrait
                        member={member}
                        className="transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  </div>
                  <div
                    className={`mt-8 max-w-72 lg:col-start-2 lg:mt-0 lg:max-w-md ${second ? "lg:row-start-2 lg:self-end lg:justify-self-end lg:text-right" : "lg:row-start-1 lg:self-start lg:justify-self-start lg:pt-6"}`}
                  >
                    <h3 className="font-display text-2xl">{member.name}</h3>
                    <p lang="hi" className="font-hindi-devanagari text-lg">
                      {member.nameHindi}
                    </p>
                    <p className="mt-1 font-body text-sm text-secondary/80">{member.role}</p>
                    {member.line && (
                      <blockquote
                        lang="hi"
                        className={`mt-5 border-l-2 border-secondary/40 pl-4 font-hindi-devanagari leading-relaxed ${second ? "lg:border-l-0 lg:border-r-2 lg:pl-0 lg:pr-4" : ""}`}
                      >
                        <p className="whitespace-pre-line">{member.line.text}</p>
                        {member.line.poet && (
                          <cite className="mt-1 block text-sm not-italic opacity-70">— {member.line.poet}</cite>
                        )}
                      </blockquote>
                    )}
                    <SocialIcons
                      member={member}
                      tone="saffron"
                      className={`mt-4 ${second ? "lg:justify-end" : ""}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* 3 ── TEAMS: one row per club team, its committee heads first */}
      {teams.length > 0 && (
      <section id="teams" className="section-about relative overflow-clip scroll-mt-20 px-6 py-20 md:px-12 md:py-28">
        <PlusPattern />
        <div className="relative mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <h2 className={`${sectionTitle} text-foreground`}>Our Teams</h2>
            <p lang="hi" className={hindiSub}>
              हमारी टीमें
            </p>
          </div>
          <Colonnade teams={teams} />
        </div>
      </section>
      )}

    
      {/* 4 ── DEVELOPERS: the people who built this site */}
      <section id="developers" className="scroll-mt-20 bg-background px-6 py-24 md:px-12 md:py-32">
        <div className="mx-auto max-w-5xl text-center">
          <h2 className={`${sectionTitle} text-foreground`}>Developers</h2>
          <p lang="hi" className={hindiSub}>
            रचनाकार
          </p>
          <p className="mx-auto mt-3 max-w-md font-body text-lg text-muted-foreground">
            This website was designed and built by
          </p>

          <div className="mt-16">
            <DeveloperCards developers={developers} />
          </div>
        </div>
      </section>

      {/* 5 ── ALUMNI: only a pointer here; the full list is its own page */}
      {alumniCount > 0 && (
      <section id="alumni" className="scroll-mt-20 bg-muted px-6 py-20 md:px-12 md:py-24">
        <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
          <h2 className={`${sectionTitle} text-foreground`}>Alumni</h2>
          <p lang="hi" className={hindiSub}>
            पूर्व सदस्य
          </p>
          <ul aria-hidden className="mt-10 flex -space-x-3">
            {alumni.faces.map((alumnus) => (
              <li key={alumnus.id} className="h-14 w-14 overflow-hidden rounded-full ring-2 ring-muted">
                <Portrait member={alumnus} />
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-md font-body text-lg leading-relaxed text-muted-foreground">
            {alumniCount} {alumniCount === 1 ? "person" : "people"} from{" "}
            {alumni.batches.length === 1
              ? `the batch of ${alumni.batches[0].year}`
              : `${alumni.batches.length} batches, ${alumni.batches.at(-1)!.year} to ${alumni.batches[0].year}`}
            . Open a batch or search by name.
          </p>
          <Button asChild variant="cta" className="group mt-8">
            <Link href="/alumni">
              Browse alumni
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>
      </section>
      )}

    </main>
  );
}
