"use client";

import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/src/hooks/usePrefersReducedMotion";

type TypewriterProps = {
  /** Words typed out in turn, e.g. ["Face", "Voice"]. */
  words: string[];
  /** Milliseconds per typed character. */
  typeMs?: number;
  /** Milliseconds per deleted character. */
  deleteMs?: number;
  /** How long a finished word stays before it is deleted. */
  holdMs?: number;
  /** Pause on the empty line before the next word starts. */
  gapMs?: number;
  /** Colour/size classes for the word; the caret follows the text colour. */
  className?: string;
};

/**
 * Types each word, holds it, deletes it, then moves to the next — looping forever.
 * Usage: `<Typewriter words={["Face", "Voice"]} className="text-primary" />`
 *
 * A plain setTimeout loop (the string itself changes every step, so this can't be a
 * CSS keyframe). Under reduced motion it renders the first word once, with no caret
 * and no timer. Screen readers get the full word list once instead of every partial state.
 */
export function Typewriter({
  words,
  typeMs = 110,
  deleteMs = 55,
  holdMs = 1500,
  gapMs = 300,
  className,
}: TypewriterProps) {
  const reduced = usePrefersReducedMotion();
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const count = words.length;
  const current = words[wordIndex % count] ?? "";

  useEffect(() => {
    if (reduced || count === 0) return;
    let delay = deleting ? deleteMs : typeMs;
    if (!deleting && text === current) delay = holdMs;
    if (deleting && text === "") delay = gapMs;

    const timeout = setTimeout(() => {
      if (!deleting) {
        if (text.length < current.length) {
          setText(current.slice(0, text.length + 1));
        } else {
          setDeleting(true);
        }
      } else if (text.length > 0) {
        setText(text.slice(0, -1));
      } else {
        setDeleting(false);
        setWordIndex((i) => (i + 1) % count);
      }
    }, delay);
    return () => clearTimeout(timeout);
  }, [text, deleting, wordIndex, reduced, current, count, typeMs, deleteMs, holdMs, gapMs]);

  if (count === 0) return null;
  if (reduced) return <span className={className}>{words[0]}</span>;

  return (
    <span className={className}>
      <span aria-hidden>
        {text}
        <span
          className="animate-caret-blink ml-0.5 inline-block w-[3px] translate-y-[0.1em] self-stretch bg-current align-middle"
          style={{ height: "0.85em" }}
        />
      </span>
      <span className="sr-only">{words.join(". ")}.</span>
    </span>
  );
}
