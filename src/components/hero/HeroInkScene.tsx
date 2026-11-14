"use client";

/**
 * शिरोरेखा — the Devanagari headline bar.
 * A quill draws the headline in saffron ink; the letters of a word "hang" from it as the nib passes,
 * the wet ink dries to the text colour, then the word dissolves and the next one is written.
 * Background: the varnamala drifting like ink in water, a slowly turning mandala, mouse parallax.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { usePrefersReducedMotion } from "@/src/hooks/usePrefersReducedMotion";

gsap.registerPlugin(useGSAP);

// Words are pre-split into grapheme clusters so conjuncts and matras never break apart.
const WORDS = [
  { parts: ["सा", "हि", "त्य"], en: "Literature" },
  { parts: ["क", "वि", "ता"], en: "Poetry" },
  { parts: ["सं", "वा", "द"], en: "Dialogue" },
  { parts: ["अ", "भि", "व्य", "क्ति"], en: "Expression" },
  { parts: ["श", "ब्द"], en: "The Word" },
];

const VARNAMALA = "अ आ इ ई उ ऊ ए ऐ ओ औ क ख ग घ च छ ज झ ट ठ ड ढ त थ द ध न प फ ब भ म य र ल व श ष स ह".split(" ");

// Deterministic pseudo-random so server and client render the same positions.
const rand = (i: number, salt: number) => {
  const n = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
// Round so server- and client-computed numbers serialise identically (avoids hydration mismatches).
const r2 = (n: number) => Math.round(n * 100) / 100;

const INK = "#d8691f"; // wet saffron ink

type Headline = { offset: number; thickness: number }; // both as a fraction of font-size, offset relative to baseline

/**
 * Find where the font draws its शिरोरेखा: render a few letters on a canvas and look for the
 * row band with the most ink. Returns offsets relative to the alphabetic baseline.
 */
async function measureHeadline(el: HTMLElement): Promise<Headline> {
  const fallback = { offset: -0.62, thickness: 0.07 };
  try {
    const cs = getComputedStyle(el);
    const size = 200;
    const font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
    await document.fonts.load(font, "कमल");
    const canvas = document.createElement("canvas");
    canvas.width = size * 3;
    canvas.height = size * 2;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return fallback;
    const baseline = size * 1.3;
    ctx.font = font;
    ctx.textBaseline = "alphabetic";
    ctx.fillText("कमलन", 10, baseline);

    const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const rows = new Array(height).fill(0);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3] > 128) rows[y]++;
    }
    const max = Math.max(...rows);
    if (!max) return fallback;
    const peak = rows.indexOf(max);
    let top = peak, bottom = peak;
    while (top > 0 && rows[top - 1] > max * 0.6) top--;
    while (bottom < height - 1 && rows[bottom + 1] > max * 0.6) bottom++;
    return { offset: (top - baseline) / size, thickness: (bottom - top + 1) / size };
  } catch {
    return fallback;
  }
}

function Quill() {
  // Nib at (6,124) in this viewBox.
  return (
    <svg viewBox="0 0 64 128" className="h-full w-full overflow-visible" aria-hidden>
      <path
        d="M6 124 C 14 96, 22 70, 36 44 C 44 28, 52 14, 62 2 C 60 22, 55 40, 47 58 C 39 76, 26 98, 6 124 Z"
        fill="#e0782c"
        opacity="0.95"
      />
      <path d="M6 124 C 24 90, 42 50, 62 2" stroke="#7a3410" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      {[34, 50, 66, 82].map((y, i) => (
        <path key={y} d={`M${38 - i * 6} ${y} l ${10 - i} -${6 + i}`} stroke="#fff" strokeOpacity="0.45" strokeWidth="1" />
      ))}
      <path d="M6 124 l 4 -10" stroke="#3a1a08" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function HeroInkScene() {
  const reduced = usePrefersReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const baselineRef = useRef<HTMLSpanElement>(null);
  const [index, setIndex] = useState(0);
  const [headline, setHeadline] = useState<Headline | null>(null);
  const word = WORDS[index];

  const letters = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        char: VARNAMALA[(i * 7) % VARNAMALA.length],
        left: r2(4 + rand(i, 1) * 88),
        top: r2(4 + rand(i, 2) * 88),
        size: r2(1.1 + rand(i, 3) * 2.2),
        rot: r2((rand(i, 4) - 0.5) * 40),
        depth: 0.3 + rand(i, 5) * 0.9,
      })),
    []
  );

  // Measure the font's headline once fonts are ready.
  useEffect(() => {
    let alive = true;
    if (wordRef.current) measureHeadline(wordRef.current).then((h) => alive && setHeadline(h));
    return () => { alive = false; };
  }, []);

  // ── Ambient: mandala rotation, drifting varnamala, mouse parallax ──
  useGSAP(
    () => {
      if (reduced) return;
      gsap.to(".hs-ring-slow", { rotation: 360, duration: 140, repeat: -1, ease: "none", transformOrigin: "50% 50%" });
      gsap.to(".hs-ring-fast", { rotation: -360, duration: 90, repeat: -1, ease: "none", transformOrigin: "50% 50%" });

      gsap.utils.toArray<HTMLElement>(".hs-letter").forEach((el, i) => {
        gsap.to(el, {
          x: `random(-24, 24)`,
          y: `random(-30, 30)`,
          rotation: `+=${(rand(i, 6) - 0.5) * 30}`,
          opacity: `random(0.05, 0.22)`,
          duration: `random(6, 12)`,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: rand(i, 7) * 3,
        });
      });

      const layers = gsap.utils.toArray<HTMLElement>(".hs-parallax");
      const setters = layers.map((el) => ({
        depth: Number(el.dataset.depth || 1),
        x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3.out" }),
        y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3.out" }),
      }));
      const onMove = (e: PointerEvent) => {
        const r = root.current!.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        setters.forEach((s) => { s.x(dx * 30 * s.depth); s.y(dy * 30 * s.depth); });
      };
      const onLeave = () => setters.forEach((s) => { s.x(0); s.y(0); });
      const section = root.current!.closest("section") ?? root.current!;
      section.addEventListener("pointermove", onMove as EventListener);
      section.addEventListener("pointerleave", onLeave);
      return () => {
        section.removeEventListener("pointermove", onMove as EventListener);
        section.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: root, dependencies: [reduced] }
  );

  // ── The writing: one timeline per word ──
  useGSAP(
    () => {
      const el = wordRef.current;
      if (!el || !headline) return;
      gsap.set(".hs-stage", { autoAlpha: 1 });

      const fontSize = parseFloat(getComputedStyle(el).fontSize);
      const baselineY = baselineRef.current!.offsetTop;
      const barTop = baselineY + headline.offset * fontSize;
      const barH = Math.max(2, headline.thickness * fontSize);
      const width = el.scrollWidth;
      const dryColor = getComputedStyle(el).color;

      const parts = gsap.utils.toArray<HTMLElement>(".hs-part");
      gsap.set(".hs-bar", { top: barTop, height: barH, width: width + barH, left: -barH / 2 });
      gsap.set(".hs-quill", { top: barTop + barH / 2 - 124 * (fontSize / 110), left: -6 * (fontSize / 110), height: 128 * (fontSize / 110), width: 64 * (fontSize / 110) });
      gsap.set(".hs-drops", { top: barTop + barH / 2, left: width });

      if (reduced) {
        gsap.set(parts, { clearProps: "all" });
        gsap.set([".hs-bar", ".hs-quill", ".hs-drop"], { autoAlpha: 0 });
        gsap.set(".hs-meaning", { autoAlpha: 1 });
        return;
      }

      const writeDur = 0.45 * word.parts.length + 0.5;
      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        onComplete: () => setIndex((i) => (i + 1) % WORDS.length),
      });

      // reset
      tl.set(parts, { clipPath: "inset(-40% -40% 100% -40%)", y: -fontSize * 0.06, color: INK, filter: "blur(3px)", opacity: 1 })
        .set(".hs-bar", { scaleX: 0, autoAlpha: 1, transformOrigin: "left center" })
        .set(".hs-quill", { x: 0, y: -fontSize * 0.25, rotation: 8, autoAlpha: 0, transformOrigin: "9% 97%" })
        .set(".hs-meaning", { autoAlpha: 0, y: 10, letterSpacing: "0.6em" })
        .set(".hs-drop", { autoAlpha: 0, x: 0, y: 0, scale: 1 })
        .set(".hs-ripple", { scale: 0.3, autoAlpha: 0.6 });

      // ink ripple + quill touches down
      tl.to(".hs-ripple", { scale: 1.6, autoAlpha: 0, duration: 2.2, ease: "power2.out" }, 0)
        .to(".hs-quill", { autoAlpha: 1, y: 0, rotation: 0, duration: 0.5, ease: "back.out(2)" }, 0.1);

      // the stroke: quill travels, bar grows behind it
      const start = 0.55;
      tl.to(".hs-quill", { x: width, duration: writeDur, ease: "power1.inOut" }, start)
        .to(".hs-quill", { rotation: -6, duration: writeDur / 4, yoyo: true, repeat: 3, ease: "sine.inOut" }, start)
        .to(".hs-bar", { scaleX: 1, duration: writeDur, ease: "power1.inOut" }, start);

      // each letter hangs down from the headline as the nib passes over it
      parts.forEach((p) => {
        const t = start + ((p.offsetLeft + p.offsetWidth * 0.35) / width) * writeDur;
        tl.to(p, { clipPath: "inset(-40% -40% -40% -40%)", y: 0, filter: "blur(0px)", duration: 0.9, ease: "power3.out" }, t)
          .to(p, { color: dryColor, duration: 1.6, ease: "sine.inOut" }, t + 0.6);
      });

      // quill lifts away, flicking ink drops
      const end = start + writeDur;
      tl.to(".hs-quill", { x: `+=${fontSize * 0.4}`, y: -fontSize * 0.6, rotation: 22, autoAlpha: 0, duration: 0.8, ease: "power2.in" }, end)
        .to(".hs-drop", {
          autoAlpha: 1, duration: 0.15, stagger: 0.08,
        }, end - 0.05)
        .to(".hs-drop", {
          x: (i) => fontSize * (0.15 + i * 0.12), y: (i) => fontSize * (0.35 + i * 0.18),
          scale: 0.4, autoAlpha: 0, duration: 1.1, ease: "power2.in", stagger: 0.08,
        }, end + 0.05)
        // ink settles into the letters' own headline
        .to(".hs-bar", { autoAlpha: 0, duration: 1.2, ease: "sine.inOut" }, end + 0.6)
        .to(".hs-meaning", { autoAlpha: 1, y: 0, letterSpacing: "0.32em", duration: 1.2, ease: "power3.out" }, end + 0.2);

      // hold, then dissolve back into ink
      tl.to(parts, {
        y: fontSize * 0.12, filter: "blur(8px)", opacity: 0, color: INK,
        duration: 0.9, ease: "power2.in", stagger: { each: 0.08, from: "end" },
      }, "+=2.6")
        .to(".hs-meaning", { autoAlpha: 0, y: -8, duration: 0.6 }, "<");
    },
    { scope: root, dependencies: [index, headline, reduced], revertOnUpdate: true }
  );

  return (
    <div ref={root} className="relative mx-auto aspect-square w-full max-w-[560px] select-none" aria-hidden>
      {/* Mandala */}
      <svg viewBox="0 0 400 400" className="hs-parallax absolute inset-0 h-full w-full" data-depth="0.25">
        <g className="hs-ring-slow">
          <circle cx="200" cy="200" r="186" fill="none" stroke="var(--saffron)" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="2 7" />
          {Array.from({ length: 48 }, (_, i) => {
            const a = (i / 48) * Math.PI * 2;
            const r1 = i % 4 === 0 ? 168 : 174;
            return (
              <line key={i} x1={r2(200 + Math.cos(a) * r1)} y1={r2(200 + Math.sin(a) * r1)} x2={r2(200 + Math.cos(a) * 180)} y2={r2(200 + Math.sin(a) * 180)}
                stroke="var(--gold)" strokeOpacity="0.35" strokeWidth={i % 4 === 0 ? 1.4 : 0.7} />
            );
          })}
        </g>
        <g className="hs-ring-fast">
          <circle cx="200" cy="200" r="150" fill="none" stroke="var(--saffron)" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="40 14 4 14" />
        </g>
        <circle cx="200" cy="200" r="122" fill="none" stroke="var(--charcoal)" strokeOpacity="0.06" strokeWidth="1" />
      </svg>

      {/* Ink ripple */}
      <div className="hs-ripple pointer-events-none absolute inset-[20%] rounded-full border border-saffron/40 opacity-0" />

      {/* Drifting varnamala */}
      <div className="hs-parallax absolute inset-0" data-depth="0.7">
        {letters.map((l, i) => (
          <span
            key={i}
            className="hs-letter font-hindi absolute text-charcoal"
            style={{ left: `${l.left}%`, top: `${l.top}%`, fontSize: `${l.size}rem`, transform: `rotate(${l.rot}deg)`, opacity: 0.1 }}
          >
            {l.char}
          </span>
        ))}
      </div>

      {/* The word */}
      <div className="hs-parallax absolute inset-0 flex flex-col items-center justify-center" data-depth="0.15">
        <div className={`hs-stage flex flex-col items-center ${reduced ? "" : "invisible"}`}>
          <div className="relative">
            <div
              ref={wordRef}
              className="font-hindi-serif whitespace-nowrap text-[clamp(3.6rem,10vw,7.25rem)] leading-[1.45] text-charcoal"
            >
              {word.parts.map((p, i) => (
                <span key={`${index}-${i}`} className="hs-part inline-block will-change-transform">{p}</span>
              ))}
              <span ref={baselineRef} className="inline-block h-0 w-0 align-baseline" />
            </div>

            <div
              className="hs-bar pointer-events-none absolute rounded-full opacity-0"
              style={{ background: INK }}
            />
            <div className="hs-quill pointer-events-none absolute opacity-0 drop-shadow-[0_6px_10px_rgba(168,74,16,0.35)]">
              <Quill />
            </div>
            <div className="hs-drops pointer-events-none absolute h-0 w-0">
              {[0, 1, 2].map((i) => (
                <span key={i} className="hs-drop absolute -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0"
                  style={{ width: 7 - i * 1.5, height: 7 - i * 1.5, background: INK }} />
              ))}
            </div>
          </div>

          <p className="hs-meaning font-display -mt-1 text-xs uppercase tracking-[0.32em] text-charcoal-muted opacity-0 sm:text-sm">
            {word.en}
          </p>
        </div>
      </div>
    </div>
  );
}
