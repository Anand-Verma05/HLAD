"use client";

import { useCallback, useRef } from "react";
import { motion, useSpring, useTransform } from "motion/react";
import { RotatingQuote } from "@/src/components/text-effects/RotatingQuote";
import { HeroInkScene } from "@/src/components/hero/HeroInkScene";
import { heroQuotes } from "@/src/content/quotes";
import { homeHero } from "@/src/content/home";
import { usePrefersReducedMotion } from "@/src/hooks/usePrefersReducedMotion";

export function HeroSection() {
  const reduced = usePrefersReducedMotion();
  const heroRef = useRef<HTMLElement>(null);

  const mx = useSpring(0.5, { stiffness: 70, damping: 30 });
  const my = useSpring(0.5, { stiffness: 70, damping: 30 });

  const onMove = useCallback((e: React.MouseEvent) => {
    if (!heroRef.current || reduced) return;
    const r = heroRef.current.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    mx.set(x); my.set(y);
  }, [mx, my, reduced]);

  const onLeave = useCallback(() => {
    mx.set(0.5); my.set(0.5);
  }, [mx, my]);

  const parallaxX = useTransform(mx, [0, 1], reduced ? [0, 0] : [-10, 10]);
  const parallaxY = useTransform(my, [0, 1], reduced ? [0, 0] : [-8, 8]);

  return (
    <section
      id="hero"
      ref={heroRef}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative min-h-[100svh] overflow-hidden bg-parchment pt-28 pb-16 md:pt-32"
    >
      {/* Decorative rings */}
      <div className="pointer-events-none absolute inset-0 z-0 opacity-[0.07]">
        <div className="absolute left-[5%]   top-[20%]   h-72 w-72 rounded-full border border-charcoal" />
        <div className="absolute right-[8%]  top-[12%]   h-96 w-96 rounded-full border border-charcoal" />
        <div className="absolute bottom-[10%] left-[30%] h-48 w-48 rounded-full border border-charcoal" />
      </div>
      <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center opacity-[0.12]">
        <div className="h-[min(70vh,620px)] w-[min(88vw,520px)]  rotate-6 rounded-3xl border border-charcoal" />
        <div className="absolute h-[min(65vh,560px)] w-[min(82vw,480px)] -rotate-3 rounded-3xl border border-charcoal" />
      </div>

      {/* Content grid */}
      <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center gap-5 px-4 pb-4 sm:gap-7 md:grid md:grid-cols-2 md:items-center md:gap-6 md:px-6 md:pb-0 lg:gap-10">

        {/* Right: शिरोरेखा ink animation (GSAP) — replaces the feather illustration */}
        <motion.div
          className="order-1 relative flex w-full min-h-[220px] max-w-sm items-center justify-center overflow-visible sm:min-h-[260px] sm:max-w-md md:order-2 md:max-w-none md:min-h-[520px]"
          style={{ x: parallaxX, y: parallaxY }}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        >
          <HeroInkScene />

          {/* Scroll indicator */}
          <motion.button
            type="button"
            className="font-body absolute -bottom-1 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 border-0 bg-transparent text-[10px] font-semibold uppercase tracking-[0.25em] text-charcoal-muted md:bottom-0 md:flex"
            animate={reduced ? undefined : { y: [0, 6, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })}
          >
            {homeHero.scrollHint}
            <span className="flex h-9 w-6 items-start justify-center rounded-full border border-charcoal/25 bg-background p-1">
              <span className="mt-1 block h-1.5 w-1 rounded-full bg-saffron" />
            </span>
          </motion.button>
        </motion.div>

        {/* Left: text content */}
        <motion.div
          className="order-2 flex w-full max-w-xl flex-col items-center justify-center text-center md:order-1 md:max-w-none md:items-start md:text-left"
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.09, delayChildren: 0.12 } },
          }}
        >
          <motion.h1
            variants={{ hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } } }}
            className="font-display text-[clamp(2.8rem,8vw,4.5rem)] font-bold leading-none tracking-tight text-saffron"
          >
            {homeHero.title}
          </motion.h1>

          <motion.p
            variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] } } }}
            className="font-display mx-auto mt-4 max-w-md text-lg font-medium leading-snug text-charcoal md:mx-0 md:text-xl"
          >
            {homeHero.subtitle}
          </motion.p>

          <motion.div
            variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] } } }}
            className="relative mx-auto mt-6 w-full max-w-lg md:mx-0 md:mt-8"
          >
            <RotatingQuote quotes={heroQuotes} />
          </motion.div>

          <motion.div
            variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } } }}
            className="mt-6 flex flex-wrap justify-center gap-4 md:mt-8 md:justify-start"
          >
            <motion.div whileHover={reduced ? undefined : { y: -1 }} whileTap={reduced ? undefined : { scale: 0.99 }}>
              <a
                href="#events"
                className="font-body inline-flex items-center gap-2 rounded-[10px] border-2 border-foreground bg-transparent px-7 py-3.5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                {homeHero.button}
              </a>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
