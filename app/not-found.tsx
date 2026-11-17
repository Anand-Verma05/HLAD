import Link from "next/link";
import { Header } from "@/src/components/layout/Header";
import { Footer } from "@/src/components/layout/Footer";
import { Button } from "@/src/components/ui/button";
import { BreathingOrb } from "@/src/components/background-effects/BreathingOrb";
import { GhostGlyph } from "@/src/components/background-effects/GhostGlyph";

/**
 * Root 404. Unmatched URLs render against the root layout, which has no chrome,
 * so this page pulls in the header and footer itself — a 404 with no navigation
 * is a dead end.
 */
export default function NotFound() {
  return (
    <>
      <Header />
      {/* The home hero's backdrop: parchment gradient, saffron glow, faint rings. */}
      <main className="relative isolate flex min-h-[80svh] flex-1 items-center justify-center overflow-hidden bg-gradient-to-b from-parchment via-parchment to-[var(--hero-to)] px-6 pt-32 pb-24">
        <BreathingOrb className="-right-40 -top-40 h-[520px] w-[520px]" color="rgba(255,153,51,0.18)" duration={9} />
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07]">
          <div className="absolute left-[8%] top-[22%] h-72 w-72 rounded-full border border-charcoal" />
          <div className="absolute bottom-[8%] right-[12%] h-48 w-48 rounded-full border border-charcoal" />
        </div>
        <GhostGlyph className="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-hindi-serif text-[18rem] leading-none md:text-[26rem]">
          ४०४
        </GhostGlyph>

        <div className="relative text-center">
          <p className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            404
          </p>
          <h1 className="font-hindi-serif mt-4 text-5xl leading-[1.15] text-foreground md:text-6xl">
            Page not found
          </h1>
          <p lang="hi" className="font-hindi-devanagari mt-2 text-2xl text-primary">
            यह पृष्ठ नहीं मिला
          </p>
          <p className="font-body mx-auto mt-4 max-w-md text-muted-foreground">
            The page you are looking for may have been moved, or it does not exist yet.
          </p>
          <Button asChild variant="cta" className="mt-8">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </>
  );
}
