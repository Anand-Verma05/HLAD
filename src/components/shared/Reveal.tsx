"use client";

import { useRef, type ReactNode } from "react";
import { motion, useInView } from "motion/react";
import { usePrefersReducedMotion } from "@/src/hooks/usePrefersReducedMotion";

type RevealProps = {
  children: ReactNode;
  /** Seconds to wait before starting — use `index * 0.06` to stagger a grid. */
  delay?: number;
  /** Horizontal offset (px) the element slides in from. Negative = from the left. */
  x?: number;
  /** Vertical offset (px) the element rises from. */
  y?: number;
  /** Seconds the reveal takes. */
  duration?: number;
  className?: string;
};

/**
 * The one "fade + slide into view, once" wrapper for the whole site. Use it for
 * section headers, grid cards, columns — anything that should ease in on scroll —
 * so the useInView / reduced-motion plumbing lives in a single place.
 *
 * `initial`/`animate` stay plain objects (never `false`/`undefined`) on
 * purpose: a literal `initial={false}` combined with a later prop flip once
 * the reduced-motion effect resolves can leave an element stuck invisible —
 * a real bug caught here before. Reduced motion instead collapses to a
 * zero-duration transition, so content still appears via the same `animate`
 * target, just with no perceptible motion.
 */
export function Reveal({
  children,
  delay = 0,
  x = 0,
  y = 20,
  duration = 0.6,
  className,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const show = reduced || inView;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x, y }}
      animate={{ opacity: show ? 1 : 0, x: show ? 0 : x, y: show ? 0 : y }}
      transition={{
        duration: reduced ? 0 : duration,
        delay: reduced ? 0 : delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
