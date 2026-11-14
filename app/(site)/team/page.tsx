import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Portrait } from "@/src/components/shared/Portrait";
import { SocialIcons } from "@/src/components/shared/SocialIcons";
import { MemberPortraitCard } from "@/src/components/team/MemberPortraitCard";
import { SplitText } from "@/src/components/text-effects/SplitText";
import { TeamFilters } from "@/src/components/team/TeamFilters";
import { alumni, developers, teamGroups, type TeamGroup, type TeamMember } from "@/src/data/team";
import { getTeam } from "@/lib/queries";
import { byRank, toTeamMember } from "@/src/lib/team";
import type { PublicMember } from "@/src/types/content";

export const metadata: Metadata = {
  title: "Team — HLAD",
  description:
    "Meet the people behind HLAD — the core team, the oratory, debating, writing and social media wings, our alumni and the developers who built this site.",
};

// Group headings and descriptions are Ram's copy from src/data/team.ts; the people in each
// group now come from the database (owner/admins → core team, everyone else by department).
type GroupMeta = Omit<TeamGroup, "members">;
const GROUP_META: Record<string, GroupMeta> = {
  ...Object.fromEntries(teamGroups.map(({ members: _m, ...meta }) => [meta.id, meta])), // eslint-disable-line @typescript-eslint/no-unused-vars
  editing: {
    id: "editing",
    name: "Editing",
    nameHindi: "संपादन दल",
    description: "Every word in its place — editing, proofreading and the club's publications.",
  },
  members: {
    id: "members",
    name: "Members",
    nameHindi: "सदस्य",
    description: "The readers, writers and speakers who fill every HLAD evening.",
  },
};
/** Profile department → wing on this page. */
const WING_FOR_DEPARTMENT: Record<string, string> = {
  oratory: "oratory",
  debating: "debating",
  writing: "writing",
  editing: "editing",
  media: "social-media",
};
const GROUP_ORDER = ["core", "oratory", "debating", "writing", "editing", "social-media", "members"];

function buildGroups(members: PublicMember[]): TeamGroup[] {
  const buckets: Record<string, TeamMember[]> = {};
  for (const m of [...members].sort(byRank)) {
    const id =
      m.role === "owner" || m.role === "admin" ? "core" : WING_FOR_DEPARTMENT[m.department] ?? "members";
    (buckets[id] ??= []).push(toTeamMember(m));
  }
  return GROUP_ORDER.filter((id) => buckets[id]?.length).map((id) => ({ ...GROUP_META[id], members: buckets[id] }));
}

/** 2020–24 → २०२०–२४ */
const deva = (text: string | number) => String(text).replace(/\d/g, (d) => "०१२३४५६७८९"[+d]);

// Alumni grouped by batch, newest batch first.
const alumniByBatch = Object.entries(
  alumni.reduce<Record<string, typeof alumni>>((acc, person) => {
    (acc[person.batch] ??= []).push(person);
    return acc;
  }, {}),
).sort(([a], [b]) => b.localeCompare(a));

const sectionTitle = "font-hindi-serif text-6xl leading-[1.25] md:text-7xl";
const link = "text-sm underline decoration-primary underline-offset-4 hover:text-primary";

/** A member's chosen couplet, set as two half-lines. */
function Verse({ member, className }: { member: TeamMember; className: string }) {
  if (!member.line) return null;
  return (
    <blockquote lang="hi" className={className}>
      <p className="whitespace-pre-line">{member.line.text}</p>
      <cite className="mt-1 block text-sm not-italic opacity-70">— {member.line.poet}</cite>
    </blockquote>
  );
}

// The page reads like an anthology: a roll call up front, the core team on a saffron
// page of their own, one chapter per wing (each member represented by a line of verse),
// the alumni as a roll of honour, and the developers in the colophon at the back.
type TeamPageProps = { searchParams: Promise<{ batch?: string; branch?: string; q?: string }> };

export default async function TeamPage({ searchParams }: TeamPageProps) {
  await connection(); // always fresh from the database
  const filters = await searchParams;
  const { members, batches } = (await getTeam(filters).catch(() => ({ members: [], batches: [] }))) as {
    members: PublicMember[];
    batches: number[];
  };
  const groups = buildGroups(members);
  const core = groups.find((group) => group.id === "core");
  const wings = groups.filter((group) => group.id !== "core");
  const memberCount = members.length;
  const isFiltered = Boolean(filters.batch || filters.branch || filters.q);

  // The contents list in the hero: every section of the page, with how many people are in it.
  const contents = [
    ...groups.map(({ id, name, nameHindi, members }) => ({ id, name, nameHindi, count: members.length })),
    ...(alumni.length
      ? [{ id: "alumni", name: "Alumni", nameHindi: "पूर्व सदस्य", count: alumni.length }]
      : []),
    { id: "developers", name: "Developers", nameHindi: "रचनाकार", count: developers.length },
  ];

  return (
    <main>
      {/* 1 ── ROLL CALL: the headline, and a contents list that doubles as the page's navigation */}
      <section className="px-6 pt-32 pb-20 md:px-12 md:pt-44 md:pb-28">
        <div className="mx-auto grid max-w-7xl gap-16 lg:grid-cols-[1fr_24rem] lg:items-end lg:gap-20">
          <div>
            <div lang="hi">
              <SplitText
                tag="h1"
                text="हाज़िर हैं"
                animateOnMount
                delay={70}
                className="font-hindi-serif text-[clamp(4.5rem,15vw,11rem)] leading-[1.2] text-foreground"
              />
            </div>
            <p className="mt-6 max-w-md font-body text-lg leading-relaxed text-muted-foreground">
              {memberCount} {memberCount === 1 ? "member" : "members"} across {groups.length}{" "}
              {groups.length === 1 ? "team" : "teams"}, each with a line of Hindi verse they chose to stand behind.
            </p>
            <Suspense fallback={null}>
              <TeamFilters batches={batches} />
            </Suspense>
          </div>

          <nav aria-label="On this page">
            <ul>
              {contents.map(({ id, name, nameHindi, count }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="group flex items-baseline gap-3 border-b border-border py-3 transition-colors hover:text-primary"
                  >
                    <span lang="hi" className="font-hindi-devanagari text-xl">
                      {nameHindi}
                    </span>
                    <span className="font-body text-sm text-muted-foreground">{name}</span>
                    <span
                      aria-hidden
                      className="mb-1 min-w-4 flex-1 border-b border-dotted border-foreground/30"
                    />
                    <span lang="hi" className="font-hindi-devanagari text-xl tabular-nums">
                      {deva(count)}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      {memberCount === 0 && (
        <section className="border-t border-border px-6 py-24 text-center md:px-12">
          <p lang="hi" className="font-hindi-serif text-5xl text-foreground">{isFiltered ? "कोई नहीं मिला" : "जल्द आ रहे हैं"}</p>
          <p className="mt-4 font-body text-muted-foreground">
            {isFiltered ? "No members match these filters." : "Our team is being assembled — check back soon."}
          </p>
        </section>
      )}

      {/* 2 ── CORE TEAM: a full saffron page; portraits sit in arch frames, alternate ones dropped */}
      {core && (
      <section
        id={core.id}
        className="scroll-mt-20 overflow-hidden bg-primary px-6 py-20 text-secondary md:px-12 md:py-28"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 lang="hi" className={sectionTitle}>
              {core.nameHindi}
            </h2>
            <p className="max-w-sm font-body text-lg leading-relaxed text-secondary/80">
              {core.description}
            </p>
          </div>

          <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4 lg:pb-16">
            {core.members.map((member, i) => (
              <div key={member.id} className={`group ${i % 2 ? "lg:translate-y-16" : ""}`}>
                <div className="relative max-w-72">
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
                <div className="mt-8 max-w-72">
                  <h3 className="font-display text-2xl">{member.name}</h3>
                  <p lang="hi" className="font-hindi-devanagari text-lg">
                    {member.nameHindi}
                  </p>
                  <p className="mt-1 font-body text-sm text-secondary/80">{member.role}</p>
                  <Verse
                    member={member}
                    className="mt-5 border-l-2 border-secondary/40 pl-4 font-hindi-devanagari leading-relaxed"
                  />
                  <SocialIcons member={member} tone="saffron" className="mt-4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 3 ── THE WINGS: the wing's name stays put on the left while its members scroll past */}
      {wings.map(({ id, name, nameHindi, description, members }) => (
        <section
          key={id}
          id={id}
          className="scroll-mt-20 border-t border-border px-6 py-20 md:px-12 md:py-28"
        >
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 lang="hi" className={`${sectionTitle} text-foreground`}>
                {nameHindi}
              </h2>
              <p className="mt-2 font-display text-2xl italic text-foreground/70">{name}</p>
              <p className="mt-4 max-w-sm font-body leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>

            <ul className="grid gap-6 sm:grid-cols-2">
              {members.map((member) => (
                <li key={member.id}>
                  <MemberPortraitCard member={member} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      {/* 4 ── ALUMNI: a quiet roll of honour, one row per batch. Hidden when there are none. */}
      {alumni.length > 0 && (
        <section id="alumni" className="scroll-mt-20 bg-muted px-6 py-20 md:px-12 md:py-28">
          <div className="mx-auto max-w-7xl">
            <h2 lang="hi" className={`${sectionTitle} text-foreground`}>
              पूर्व सदस्य
            </h2>
            <p className="mt-2 font-display text-2xl italic text-foreground/70">Alumni</p>
            <p className="mt-4 max-w-md font-body leading-relaxed text-muted-foreground">
              Those who built HLAD before us, and carry it with them wherever they go.
            </p>

            <div className="mt-14 border-t border-foreground/20">
              {alumniByBatch.map(([batch, people]) => (
                <div
                  key={batch}
                  className="grid gap-6 border-b border-foreground/20 py-8 md:grid-cols-[14rem_1fr]"
                >
                  <p lang="hi" className="font-hindi-serif text-4xl text-primary">
                    {deva(batch)}
                  </p>
                  <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                    {people.map((person) => (
                      <li key={person.name}>
                        <h3 className="font-display text-lg text-foreground">{person.name}</h3>
                        <p lang="hi" className="font-hindi-devanagari text-primary">
                          {person.nameHindi}
                        </p>
                        <p className="mt-2 font-body text-sm text-foreground">{person.role}</p>
                        {person.now && (
                          <p className="font-body text-sm text-muted-foreground">
                            Now: {person.now}
                          </p>
                        )}
                        {person.linkedin && (
                          <a href={person.linkedin} className={`${link} mt-2 inline-block`}>
                            LinkedIn
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5 ── COLOPHON: the credits page at the back of the book */}
      <section id="developers" className="scroll-mt-20 px-6 py-24 md:px-12 md:py-32">
        <div className="mx-auto max-w-5xl text-center">
          <h2 lang="hi" className={`${sectionTitle} text-foreground`}>
            रचनाकार
          </h2>
          <p className="mx-auto mt-3 max-w-md font-body text-lg text-muted-foreground">
            This website was designed and built by
          </p>

          <div className="mt-14 grid gap-14 md:grid-cols-2 md:gap-0 md:divide-x md:divide-border">
            {developers.map((dev) => (
              <div key={dev.name} className="md:px-10">
                <h3 className="font-display text-3xl text-foreground">{dev.name}</h3>
                {dev.nameHindi && (
                  <p lang="hi" className="font-hindi-devanagari text-lg text-primary">
                    {dev.nameHindi}
                  </p>
                )}
                <p className="mt-2 font-body italic text-muted-foreground">{dev.role}</p>
                <p className="mx-auto mt-5 max-w-xs font-body leading-relaxed text-foreground/80">
                  {dev.bio}
                </p>
                <p className="mx-auto mt-4 max-w-xs font-body text-sm text-muted-foreground">
                  Built with {dev.stack.join(", ")}.
                </p>
                {(dev.github || dev.linkedin) && (
                  <div className="mt-5 flex justify-center gap-6">
                    {dev.github && (
                      <a href={dev.github} className={link}>
                        GitHub
                      </a>
                    )}
                    {dev.linkedin && (
                      <a href={dev.linkedin} className={link}>
                        LinkedIn
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          <p className="mt-20 font-body text-sm italic text-muted-foreground">
            Set in Playfair Display, Lora, Rozha One and Tiro Devanagari Hindi.
          </p>
        </div>
      </section>
    </main>
  );
}
