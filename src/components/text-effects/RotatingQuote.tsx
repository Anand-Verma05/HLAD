"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { usePrefersReducedMotion } from "@/src/hooks/usePrefersReducedMotion";
import type { Quote } from "@/src/data/quotes";
import { SplitText } from "./SplitText";

type RotatingQuoteProps = {
  quotes: Quote[];
  /** Milliseconds each quote stays before the next one replaces it. */
  intervalMs?: number;
};

/**
 * A glass card that cycles through Hindi quotes (letters blur in one by one) with an
 * English translation under each. Usage: `<RotatingQuote quotes={heroQuotes} />`.
 * Under reduced motion it shows the first quote and never rotates.
 */
export function RotatingQuote({ quotes, intervalMs = 5500 }: RotatingQuoteProps) {
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduced || quotes.length < 2) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % quotes.length), intervalMs);
    return () => clearInterval(id);
  }, [reduced, quotes.length, intervalMs]);

  const quote = quotes[index];
  if (!quote) return null;

  return (
    <div className="relative flex w-full flex-col items-stretch overflow-hidden rounded-2xl border border-saffron/30 dark:border-saffron/40 border-l-4 border-l-saffron bg-white/75 dark:bg-zinc-800/80 px-6 py-6 text-left shadow-[0_20px_60px_rgba(42,34,28,0.1)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.35)] ring-1 ring-saffron/15 dark:ring-saffron/20 backdrop-blur-xl sm:px-7 sm:py-7">
      {/* Ambient glow blobs — slightly stronger in dark for warmth */}
      <div
        className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br from-saffron/25 dark:from-saffron/20 to-transparent blur-2xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-4 -left-4 h-20 w-20 rounded-full bg-gradient-to-tr from-gold-soft/20 dark:from-saffron/10 to-transparent blur-xl"
        aria-hidden
      />

      <div className="relative min-h-[4rem] w-full sm:min-h-[4.5rem]">
        <AnimatePresence mode="wait">
          <motion.div
            key={`hindi-${index}`}
            className="w-full text-left"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <SplitText
              key={`split-${index}`}
              text={quote.hindi}
              tag="p"
              className="font-hindi block w-full text-left text-xl leading-[1.75] text-foreground sm:text-2xl"
              delay={40}
              duration={0.8}
              ease={[0.16, 1, 0.3, 1]}
              textAlign="left"
              animateOnMount
              from={{ opacity: 0, y: 30, filter: "blur(10px)" }}
              to={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={`en-${index}`}
          className="font-display relative mt-4 max-w-full text-left text-sm leading-relaxed text-muted-foreground italic sm:text-base"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        >
          &ldquo;{quote.english}&rdquo;
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
