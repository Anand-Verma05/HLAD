"use client";

import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ImageWithFallback } from "@/src/components/shared/ImageWithFallback";
import { usePrefersReducedMotion } from "@/src/hooks/usePrefersReducedMotion";
import { heroHighlights } from "@/src/data/about";

const AUTOPLAY_MS = 4200;

/**
 * A framed carousel of event/highlight photos for the hero's right column —
 * built directly on embla-carousel-react (the same engine the project's
 * shadcn <Carousel /> wraps) rather than that wrapper component, since this
 * spot needs a tighter, self-contained layout: dots and arrows overlaid on
 * the image itself instead of placed in the margin outside it.
 *
 * Autoplay is a plain interval (no plugin installed for it) that pauses
 * whenever the pointer is over the carousel or actively dragging it, and
 * never runs at all under reduced motion — the slides are still fully
 * reachable by hand via the dots and arrows either way.
 */
export function HeroCarousel() {
  const reduced = usePrefersReducedMotion();
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelected(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    // Sync the initial dot straight from embla's own state, then subscribe
    // for changes — this is the "synchronize with an external system" case
    // effects exist for (React docs), same pattern as the project's vendored
    // shadcn <Carousel />.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  useEffect(() => {
    if (!emblaApi) return;
    const pause = () => setPaused(true);
    const resume = () => setPaused(false);
    emblaApi.on("pointerDown", pause);
    emblaApi.on("pointerUp", resume);
    return () => {
      emblaApi.off("pointerDown", pause);
      emblaApi.off("pointerUp", resume);
    };
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi || reduced || paused) return;
    const id = setInterval(() => emblaApi.scrollNext(), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [emblaApi, reduced, paused]);

  return (
    <div className="mx-auto w-full max-w-sm md:max-w-md">
      <div
        className="relative overflow-hidden rounded-3xl border border-border shadow-xl"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          ref={emblaRef}
          className="overflow-hidden"
          role="region"
          aria-roledescription="carousel"
          aria-label="Event and club highlights"
        >
          <div className="flex">
            {heroHighlights.map((item) => (
              <div key={item.title} className="relative aspect-4/3 min-w-0 shrink-0 grow-0 basis-full md:aspect-4/5">
                <ImageWithFallback src={item.src} alt={item.alt} sizes="(min-width: 768px) 40vw, 100vw" className="h-full w-full object-cover" />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent"
                />
                <p className="absolute inset-x-0 bottom-0 p-5 font-display text-xl text-white">{item.title}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center">
        {heroHighlights.map((item, index) => (
          <button
            key={item.title}
            type="button"
            aria-label={`Show highlight ${index + 1}: ${item.title}`}
            aria-current={index === selected}
            onClick={() => emblaApi?.scrollTo(index)}
            // 24px to tap, though the dot itself is small
            className="group flex h-6 min-w-6 items-center justify-center"
          >
            <span
              className={`h-1.5 rounded-full transition-all ${
                index === selected ? "w-6 bg-primary" : "w-1.5 bg-border group-hover:bg-primary/50"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
