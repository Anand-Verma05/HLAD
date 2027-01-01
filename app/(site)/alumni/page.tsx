import type { Metadata } from "next";
import { connection } from "next/server";
import { BreathingOrb } from "@/src/components/background-effects/BreathingOrb";
import { PlusPattern } from "@/src/components/background-effects/PlusPattern";
import { AlumniBrowser } from "@/src/components/team/AlumniBrowser";
import { getAlumniBatch, getAlumniBatches } from "@/src/lib/alumni";

export const metadata: Metadata = {
  title: "Alumni — HLAD",
  description: "Everyone who has been part of HLAD, batch by batch. Pick a year or search by name.",
};

// The newest batch is sent with the page; every other batch loads when it is picked.
async function loadAlumni() {
  const batches = await getAlumniBatches();
  const members = batches.length ? await getAlumniBatch(batches[0].year) : [];
  return { batches, members };
}

export default async function AlumniPage() {
  await connection(); // always fresh from the database
  const { batches, members } = await loadAlumni().catch((err) => {
    console.error("Alumni page: could not load alumni", err);
    return { batches: [], members: [] };
  });

  return (
    <main>
      <section className="relative overflow-hidden bg-gradient-to-b from-parchment via-parchment to-[var(--hero-to)] px-6 pb-14 pt-32 md:px-12 md:pb-20 md:pt-40">
        <BreathingOrb className="-right-40 -top-40 h-[520px] w-[520px]" color="rgba(255,153,51,0.18)" duration={9} />
        <div className="relative mx-auto max-w-7xl">
          <h1 className="mt-8">
            <span lang="hi" className="block font-hindi-serif text-[clamp(4rem,11vw,8rem)] leading-[1.2] text-primary">
              पूर्व सदस्य
            </span>
            <span className="mt-1 block font-display text-xl text-muted-foreground">Alumni</span>
          </h1>
          <p className="mt-6 max-w-md font-body text-lg leading-relaxed text-muted-foreground">
            Everyone who has been part of HLAD, batch by batch.
          </p>
        </div>
      </section>

      <section className="section-about relative overflow-clip px-6 pb-24 pt-4 md:px-12">
        <PlusPattern />
        <div className="relative mx-auto max-w-7xl">
          <h2 className="sr-only">Alumni by batch</h2>
          {batches.length > 0 ? (
            <AlumniBrowser batches={batches} initial={{ members, total: members.length }} />
          ) : (
            <p className="py-16 text-center font-body text-lg text-muted-foreground">
              Our alumni list is being put together — check back soon.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
