"use client";

// The profile page's top section: a bento grid of photo, name, batch, designation and the
// member's chosen verse. It reads the form's live values, so edits preview here as they're typed.
// Phone and tablet: photo | batch over designation, then name, then verse.
// Desktop (lg+): photo tall on the left; name + batch on top; designation + verse (wide) below.
// Long names, titles and verses step down a size; very long words wrap instead of overflowing.

import { Camera, Loader2, PenLine } from "lucide-react";
import { SocialIcons } from "@/src/components/shared/SocialIcons";
import { profilePage as t } from "@/src/content/account";

export type ProfileView = {
  name: string;
  nameHindi: string;
  position: string;
  positionHindi: string;
  verseText: string;
  photo: string;
  email: string;
  roleLabel: { en: string; hi: string };
  batch: string;
  branch: string;
  /** Club team names, already joined for display. */
  teams: string;
  linkedin: string;
  instagram: string;
};

type Props = {
  p: ProfileView;
  uploading: boolean;
  onPhoto: () => void;
  onEdit: () => void;
};

const graphemes = new Intl.Segmenter("hi", { granularity: "grapheme" });
const firstLetter = (s: string) => graphemes.segment(s)[Symbol.iterator]().next().value?.segment?.toUpperCase() ?? "";

/** linkedin.com/in/x → https://…, @handle → instagram URL, so the shared icons link somewhere real. */
const socialFor = (p: ProfileView) => ({
  name: p.name,
  social: {
    linkedin: p.linkedin && (p.linkedin.startsWith("http") ? p.linkedin : `https://${p.linkedin}`),
    instagram:
      p.instagram &&
      (p.instagram.startsWith("http")
        ? p.instagram
        : p.instagram.includes("instagram.com")
          ? `https://${p.instagram}`
          : `https://instagram.com/${p.instagram.replace(/^@/, "")}`),
    email: p.email,
  },
});

const tile =
  "relative overflow-hidden rounded-2xl p-4 shadow-xl shadow-primary/15 transition-transform duration-300 sm:p-6 md:rounded-[1.75rem] md:p-8 md:hover:-translate-y-1 dark:shadow-primary/10";
const kicker = "font-body text-[10px] font-semibold uppercase tracking-[0.25em] md:text-[11px] md:tracking-[0.3em]";

export function ProfileBento({ p, uploading, onPhoto, onEdit }: Props) {
  // With no club position, fall back to the member's role (Member, Admin…).
  const title = p.position || p.roleLabel.en;
  const titleHindi = p.position ? p.positionHindi : p.roleLabel.hi;
  const studies = [p.teams, p.branch].filter(Boolean).join(" · ");

  const nameSize =
    p.name.length > 28
      ? "text-[clamp(1.6rem,6vw,2.75rem)] lg:text-[clamp(2rem,3.2vw,2.75rem)]"
      : p.name.length > 16
        ? "text-[clamp(1.9rem,7vw,3.25rem)] lg:text-[clamp(2.25rem,3.8vw,3.25rem)]"
        : "text-[clamp(2rem,8vw,3.6rem)] lg:text-[clamp(2.5rem,4.6vw,3.6rem)]";
  const titleSize = title.length > 24 ? "text-base sm:text-lg lg:text-xl" : "text-lg sm:text-xl lg:text-2xl";
  const verseSize = p.verseText.length > 120 ? "text-base sm:text-lg lg:text-xl" : "text-lg lg:text-2xl";

  return (
    <section className="relative isolate min-h-svh overflow-hidden bg-gradient-to-b from-parchment via-parchment to-[var(--hero-to)] px-3 pt-24 pb-16 sm:px-4 md:px-8 md:pt-36 md:pb-28 dark:from-background dark:via-background dark:to-card">
      <div className="relative mx-auto grid max-w-6xl grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {/* Soft glows behind the grid that show through the gaps between boxes. */}
        <span aria-hidden className="animate-aurora pointer-events-none absolute left-1/2 top-1/2 h-[37.5%] w-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/25 blur-3xl" />
        <span aria-hidden className="animate-aurora pointer-events-none absolute left-[20%] top-[10%] h-1/4 w-1/6 rounded-full bg-gold/30 blur-3xl [animation-delay:-4s]" />
        <span aria-hidden className="animate-aurora pointer-events-none absolute bottom-[10%] right-[15%] h-1/4 w-1/6 rounded-full bg-primary/20 blur-3xl [animation-delay:-7s]" />

        {/* Photo: leaf corners, black and white until hovered. Fills whatever height its two rows get. */}
        <div className="group relative col-start-1 row-span-2 row-start-1 min-h-56 overflow-hidden rounded-tl-[3rem] rounded-tr-2xl rounded-br-[3rem] rounded-bl-2xl bg-muted shadow-xl shadow-primary/15 sm:min-h-80 md:rounded-tl-[5rem] md:rounded-tr-[1.75rem] md:rounded-br-[5rem] md:rounded-bl-[1.75rem] lg:min-h-[22rem] dark:shadow-primary/10">
          <div className="absolute inset-0">
            {p.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.photo}
                alt={p.name}
                className="h-full w-full object-cover grayscale contrast-125 transition-[transform,filter] duration-500 group-hover:scale-105 group-hover:grayscale-0 group-hover:contrast-100"
              />
            ) : (
              <div
                aria-hidden
                lang="hi"
                className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/25 to-muted font-hindi-devanagari text-primary"
                style={{ containerType: "size" }}
              >
                <span style={{ fontSize: "55cqmin" }}>{firstLetter(p.nameHindi || p.name)}</span>
              </div>
            )}
          </div>
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary to-transparent opacity-0 mix-blend-multiply transition-opacity duration-500 group-hover:opacity-70"
          />
          <button
            type="button"
            onClick={onPhoto}
            disabled={uploading}
            aria-label={t.changePhoto}
            className="absolute bottom-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition-transform hover:scale-105 disabled:opacity-70 md:h-11 md:w-11 lg:bottom-5 lg:right-5"
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
          </button>
        </div>

        <div className={`${tile} col-start-2 row-start-1 flex flex-col justify-between border border-border bg-card lg:col-start-4`}>
          <p className={`${kicker} text-muted-foreground`}>Batch</p>
          <div className="mt-3 lg:mt-4">
            <p className="font-hindi-serif text-4xl leading-none text-foreground lg:text-5xl">{p.batch || "—"}</p>
            <p className="mt-2 font-body text-xs text-muted-foreground lg:text-sm">{studies}</p>
          </div>
        </div>

        <div className={`${tile} col-start-2 row-start-2 flex flex-col justify-between bg-primary text-primary-foreground shadow-primary/30 lg:col-start-2`}>
          <span aria-hidden className="absolute -bottom-8 -right-3 font-hindi-serif text-[6rem] leading-none text-white/15 lg:text-[9rem]">❀</span>
          <p className={`${kicker} opacity-80`}>Designation</p>
          <div className="relative mt-4 lg:mt-10">
            <p className={`font-display leading-tight [overflow-wrap:anywhere] ${titleSize}`}>{title}</p>
            {titleHindi && <p lang="hi" className="mt-1 font-hindi-devanagari text-sm opacity-90 lg:text-lg">{titleHindi}</p>}
          </div>
        </div>

        {/* Name: a saffron glow in one corner, a faint giant Hindi initial, and a saffron rule before the Hindi name. */}
        <div className={`${tile} col-span-2 row-start-3 border border-border bg-gradient-to-br from-card via-card to-primary/10 lg:col-start-2 lg:row-start-1 lg:py-6`}>
          <span aria-hidden lang="hi" className="pointer-events-none absolute -bottom-14 right-3 select-none font-hindi-devanagari text-[9rem] leading-none text-primary/[0.09] lg:-bottom-20 lg:right-6 lg:text-[13rem] dark:text-primary/[0.06]">
            {firstLetter(p.nameHindi || p.name)}
          </span>
          <h1 className={`relative font-hindi-serif leading-[1.08] text-foreground [overflow-wrap:anywhere] ${nameSize}`}>{p.name}</h1>
          {p.nameHindi && (
            <p lang="hi" className="relative mt-1 flex items-center gap-3 font-hindi-devanagari text-xl text-primary lg:text-2xl">
              <span aria-hidden className="h-px w-8 bg-primary/60" />
              {p.nameHindi}
            </p>
          )}
          <div className="relative mt-4 flex flex-wrap items-center gap-2">
            <SocialIcons member={socialFor(p)} />
            <button
              type="button"
              onClick={onEdit}
              className="ml-auto inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 font-display text-sm text-primary-foreground shadow-lg shadow-primary/40 transition hover:-translate-y-0.5 hover:shadow-primary/60 hover:brightness-105"
            >
              <PenLine className="h-4 w-4" /> Edit profile
            </button>
          </div>
        </div>

        <div className={`${tile} col-span-2 row-start-4 bg-secondary text-secondary-foreground lg:col-span-2 lg:col-start-3 lg:row-start-2`}>
          <span aria-hidden className="absolute right-5 top-1 font-hindi-serif text-[5rem] leading-none text-primary/40 lg:right-6 lg:top-2 lg:text-[7rem]">“</span>
          {p.verseText.trim() ? (
            <blockquote lang="hi" className={`relative mt-10 font-hindi-devanagari leading-relaxed sm:mt-6 sm:pr-16 lg:pr-20 ${verseSize}`}>
              <p className="whitespace-pre-line">{p.verseText}</p>
            </blockquote>
          ) : (
            <button type="button" onClick={onEdit} className="relative font-body text-sm opacity-70 hover:opacity-100">
              Add the line you live by →
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
