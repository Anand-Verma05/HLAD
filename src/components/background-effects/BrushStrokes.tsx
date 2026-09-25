"use client";

import type { CSSProperties } from "react";
import { motion } from "motion/react";
import { usePrefersReducedMotion } from "@/src/hooks/usePrefersReducedMotion";

type StrokeProps = {
  d: string;
  style: CSSProperties;
  animated: boolean;
  duration?: number;
  delay?: number;
  xRange?: number[];
  yRange?: number[];
};

function DriftingStroke({
  d,
  style,
  animated,
  duration = 18,
  delay = 0,
  xRange = [0, 12, -6, 10, 0],
  yRange = [0, -8, 4, -6, 0],
}: StrokeProps) {
  return (
    <motion.path
      d={d}
      animate={animated ? { x: xRange, y: yRange } : undefined}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
      style={style}
    />
  );
}

const INK_DOTS = [
  [290, 28],
  [250, 55],
  [180, 90],
];

/**
 * Calligraphy brush strokes that drift gently in the top-right and bottom-left corners,
 * with a faint bloom behind the content. No props — drop it into any
 * `relative overflow-hidden` section, before the content. Under reduced motion the
 * strokes stay still.
 */
export function BrushStrokes() {
  const reduced = usePrefersReducedMotion();
  const animated = !reduced;

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {/* Top-right — saffron and gold strokes */}
      <svg
        viewBox="0 0 320 260"
        className="absolute -right-8 -top-8 w-64 md:w-80 opacity-[0.13] dark:opacity-[0.07]"
        fill="none"
      >
        <DriftingStroke
          animated={animated}
          d="M20 200 C 60 140, 140 80, 300 30"
          style={{ stroke: "var(--saffron)", strokeWidth: 2.5, strokeLinecap: "round" }}
          duration={16}
          xRange={[0, 10, -5, 8, 0]}
          yRange={[0, -12, 5, -9, 0]}
        />
        <DriftingStroke
          animated={animated}
          d="M50 240 C 100 170, 190 100, 310 55"
          style={{ stroke: "var(--gold)", strokeWidth: 1.5, strokeLinecap: "round" }}
          duration={20}
          delay={1.5}
          xRange={[0, 7, -4, 6, 0]}
          yRange={[0, -8, 3, -6, 0]}
        />
        <DriftingStroke
          animated={animated}
          d="M0 160 C 50 100, 130 50, 280 10"
          style={{ stroke: "var(--saffron-soft)", strokeWidth: 1, strokeLinecap: "round", opacity: 0.6 }}
          duration={14}
          delay={3}
          xRange={[0, 12, -6, 10, 0]}
          yRange={[0, -10, 4, -8, 0]}
        />
        {INK_DOTS.map(([cx, cy], i) => (
          <motion.circle
            key={i}
            cx={cx}
            cy={cy}
            r={2.5}
            fill="var(--saffron)"
            animate={
              animated
                ? { opacity: [0.4, 0.9, 0.3, 0.8, 0.4], scale: [1, 1.4, 0.8, 1.2, 1] }
                : undefined
            }
            transition={{ duration: 5 + i * 1.5, delay: i * 0.8, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </svg>

      {/* Bottom-left — mirrored, cooler gold tones */}
      <svg
        viewBox="0 0 320 260"
        className="absolute -left-8 -bottom-8 w-56 md:w-72 opacity-[0.10] dark:opacity-[0.06]"
        style={{ transform: "rotate(180deg)" }}
        fill="none"
      >
        <DriftingStroke
          animated={animated}
          d="M20 200 C 60 140, 140 80, 300 30"
          style={{ stroke: "var(--gold)", strokeWidth: 2, strokeLinecap: "round" }}
          duration={19}
          delay={2}
          xRange={[0, -8, 5, -7, 0]}
          yRange={[0, 10, -4, 8, 0]}
        />
        <DriftingStroke
          animated={animated}
          d="M60 245 C 110 175, 200 105, 310 60"
          style={{ stroke: "var(--saffron)", strokeWidth: 1.2, strokeLinecap: "round" }}
          duration={22}
          delay={0.5}
          xRange={[0, -6, 3, -5, 0]}
          yRange={[0, 7, -3, 6, 0]}
        />
      </svg>

      {/* Ambient centre bloom */}
      <motion.div
        className="absolute left-1/2 top-1/3 h-[300px] w-[500px] -translate-x-1/2 rounded-full blur-[80px]"
        style={{ background: "rgba(255,153,51,0.04)" }}
        animate={animated ? { scale: [1, 1.1, 0.95, 1.08, 1] } : undefined}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}
