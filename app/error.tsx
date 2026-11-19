"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/src/components/ui/button";
import { BreathingOrb } from "@/src/components/background-effects/BreathingOrb";
import { GhostGlyph } from "@/src/components/background-effects/GhostGlyph";
import { Header } from "@/src/components/layout/Header";
import { Footer } from "@/src/components/layout/Footer";

/**
 * Shown when something throws while a page is rendering. `reset` re-renders the page,
 * which is enough for a hiccup; "Back to home" is the way out if it keeps failing.
 * Like the 404, it renders under the root layout, so it brings its own header and footer.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Hook for an error tracker (e.g. Sentry) later; for now the browser console has it.
    console.error(error);
  }, [error]);

  return (
    <>
      <Header />
      <main className="relative isolate flex min-h-[80svh] flex-1 items-center justify-center overflow-hidden bg-gradient-to-b from-parchment via-parchment to-[var(--hero-to)] px-6 pt-32 pb-24">
        <BreathingOrb className="-right-40 -top-40 h-[520px] w-[520px]" color="rgba(255,153,51,0.18)" duration={9} />
        <GhostGlyph className="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-hindi-serif text-[18rem] leading-none md:text-[26rem]">
          !
        </GhostGlyph>

        <div role="alert" className="relative text-center">
          <h1 className="font-hindi-serif text-5xl leading-[1.15] text-foreground md:text-6xl">Something went wrong</h1>
          <p lang="hi" className="font-hindi-devanagari mt-2 text-2xl text-primary">
            कुछ गड़बड़ हो गई
          </p>
          <p className="font-body mx-auto mt-4 max-w-md text-muted-foreground">The page hit a problem while loading. Try again, or head back to the home page.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button variant="cta" onClick={reset}>
              Try again
            </Button>
            <Button asChild variant="ctaOutline">
              <Link href="/">Back to home</Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
