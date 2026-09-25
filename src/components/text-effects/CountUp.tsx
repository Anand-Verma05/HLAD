"use client";

import { useEffect, useRef } from "react";
import { motion, useInView, useMotionValue, useSpring, useTransform } from "motion/react";
import { usePrefersReducedMotion } from "@/src/hooks/usePrefersReducedMotion";

type CountUpProps = {
  /** The number to count up to. */
  to: number;
  prefix?: string;
  suffix?: string;
  className?: string;
};

/**
 * A number that springs from 0 up to `to` the first time it scrolls into view.
 * Usage: `<CountUp to={500} suffix="+" />`. Under reduced motion it shows the final
 * number straight away.
 */
export function CountUp({ to, prefix = "", suffix = "", className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const raw = useMotionValue(0);
  const smooth = useSpring(raw, { stiffness: 60, damping: 18 });
  const display = useTransform(smooth, (v) => `${prefix}${Math.round(v)}${suffix}`);

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      raw.jump(to);
      smooth.jump(to);
    } else {
      raw.set(to);
    }
  }, [inView, reduced, to, raw, smooth]);

  return (
    <motion.span ref={ref} className={className}>
      {display}
    </motion.span>
  );
}
