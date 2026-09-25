"use client";

import { useMemo, type ElementType } from "react";
import { motion, type Easing, type Variant } from "motion/react";
import { usePrefersReducedMotion } from "@/src/hooks/usePrefersReducedMotion";

type SplitTextProps = {
  text: string;
  /** Element to render, e.g. "p" or "h2". */
  tag?: ElementType;
  className?: string;
  /** Milliseconds between one character starting and the next. */
  delay?: number;
  /** Seconds each character takes to animate. */
  duration?: number;
  ease?: Easing | Easing[];
  /** Per-character state before / after the animation. */
  from?: Variant;
  to?: Variant;
  textAlign?: "left" | "center" | "right";
  /** Animate immediately on mount instead of when scrolled into view. */
  animateOnMount?: boolean;
};

/**
 * Splits `text` into graphemes (so Devanagari conjuncts stay whole) and animates them
 * in one after another. Usage: `<SplitText text="निज भाषा" className="text-2xl" />`.
 * Under reduced motion it renders the text plainly.
 */
export function SplitText({
  text,
  tag: Tag = "p",
  className = "",
  delay = 40,
  duration = 0.8,
  ease = "easeOut",
  from = { opacity: 0, y: 20, filter: "blur(8px)" },
  to = { opacity: 1, y: 0, filter: "blur(0px)" },
  textAlign = "left",
  animateOnMount = false,
}: SplitTextProps) {
  const reduced = usePrefersReducedMotion();
  const chars = useMemo(() => {
    const segmenter = new Intl.Segmenter("hi", { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }, [text]);

  const block = textAlign === "left" || textAlign === "right";
  const style = {
    textAlign,
    display: block ? "block" : "inline-block",
    width: block ? "100%" : undefined,
    whiteSpace: "normal" as const,
    wordWrap: "break-word" as const,
  };

  if (reduced) {
    return (
      <Tag className={className} style={style}>
        {text}
      </Tag>
    );
  }

  return (
    <motion.span
      variants={{ hidden: {}, visible: { transition: { staggerChildren: delay / 1000 } } }}
      initial="hidden"
      animate={animateOnMount ? "visible" : undefined}
      whileInView={animateOnMount ? undefined : "visible"}
      viewport={{ once: true, margin: "-60px" }}
    >
      <Tag className={`split-parent ${className}`} style={style}>
        {chars.map((char, i) => (
          <motion.span
            key={i}
            variants={{ hidden: from, visible: { ...to, transition: { duration, ease } } }}
            style={{ display: "inline-block", whiteSpace: char === " " ? "pre" : undefined }}
          >
            {char}
          </motion.span>
        ))}
      </Tag>
    </motion.span>
  );
}
