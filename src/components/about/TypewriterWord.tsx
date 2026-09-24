"use client";

import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/src/hooks/usePrefersReducedMotion";

const WORDS = ["Face", "Voice"];

/**
 * Types out "Face", pauses, deletes it, types "Voice", pauses, deletes it,
 * repeats — a plain setTimeout loop (the string itself changes every frame,
 * so this can't be a CSS keyframe the way the rest of the page's motion is).
 * Under reduced motion it renders the first word once, with no cursor and no
 * timer at all.
 */
export function TypewriterWord() {
  const reduced = usePrefersReducedMotion();
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const current = WORDS[wordIndex];
    let delay = deleting ? 55 : 110;
    if (!deleting && text === current) delay = 1500;
    if (deleting && text === "") delay = 300;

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
        setWordIndex((i) => (i + 1) % WORDS.length);
      }
    }, delay);
    return () => clearTimeout(timeout);
  }, [text, deleting, wordIndex, reduced]);

  if (reduced) {
    return <span className="text-primary">{WORDS[0]}</span>;
  }

  return (
    <span className="text-primary">
      {text}
      <span
        aria-hidden
        className="animate-caret-blink ml-0.5 inline-block w-[3px] translate-y-[0.1em] self-stretch bg-primary align-middle"
        style={{ height: "0.85em" }}
      />
      <span className="sr-only">Face. Voice.</span>
    </span>
  );
}
