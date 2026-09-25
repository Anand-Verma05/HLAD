"use client";

import { motion } from "motion/react";
import { usePrefersReducedMotion } from "@/src/hooks/usePrefersReducedMotion";

type BreathingOrbProps = {
  /** Size and position, e.g. "h-[500px] w-[500px] -right-32 -top-32". */
  className: string;
  /** Any CSS colour, e.g. "rgba(255,153,51,0.20)". */
  color: string;
  /** Seconds per breath. */
  duration?: number;
  /** Seconds before the first breath, to offset several orbs from each other. */
  delay?: number;
};

/**
 * A large blurred colour blob that slowly swells and fades — ink-wash atmosphere.
 * Place inside a `relative overflow-hidden` section, behind the content.
 * Under reduced motion it holds still.
 */
export function BreathingOrb({ className, color, duration = 7, delay = 0 }: BreathingOrbProps) {
  const reduced = usePrefersReducedMotion();
  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none absolute rounded-full blur-[90px] ${className}`}
      style={{ background: color }}
      animate={
        reduced
          ? { scale: 1, opacity: 0.7 }
          : {
              scale: [1, 1.22, 0.92, 1.18, 1],
              opacity: [0.55, 0.85, 0.45, 0.78, 0.55],
            }
      }
      transition={
        reduced
          ? { duration: 0 }
          : { duration, delay, repeat: Infinity, ease: "easeInOut", times: [0, 0.3, 0.55, 0.78, 1] }
      }
    />
  );
}
