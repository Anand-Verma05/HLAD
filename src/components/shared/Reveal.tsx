"use client";

import { useRef, type ReactNode } from "react";
import { motion, useInView } from "motion/react";
import { usePrefersReducedMotion } from "@/src/hooks/usePrefersReducedMotion";

type RevealProps = {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
};

/**
 * Generic "fade + rise into view, once" wrapper — the same reveal
 * WhoWeAreReveal used to hand-roll, pulled out so every grid on the About
 * page (What We Do, Our Teams, Why Join, Instagram) can stagger its cards in
 * on scroll without re-deriving the same useInView/reduced-motion plumbing.
 *
 * `initial`/`animate` stay plain objects (never `false`/`undefined`) on
 * purpose: a literal `initial={false}` combined with a later prop flip once
 * the reduced-motion effect resolves can leave an element stuck invisible —
 * a real bug caught here before. Reduced motion instead collapses to a
 * zero-duration transition, so content still appears via the same `animate`
 * target, just with no perceptible motion.
 */
export function Reveal({ children, delay = 0, y = 20, className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const show = reduced || inView;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={{ opacity: show ? 1 : 0, y: show ? 0 : y }}
      transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
