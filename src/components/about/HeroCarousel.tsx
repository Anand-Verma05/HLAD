"use client";

import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ImageWithFallback } from "@/src/components/shared/ImageWithFallback";
import { usePrefersReducedMotion } from "@/src/hooks/usePrefersReducedMotion";
import { aboutPage, heroHighlights } from "@/src/content/about";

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
    <div className="mx-auto w-full max-w-sm">
      <div
        className="relative overflow-hidden rounded-xl border border-border"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          ref={emblaRef}
          className="overflow-hidden"
          role="region"
          aria-roledescription="carousel"
          aria-label={aboutPage.carousel.label}
        >
          <div className="flex">
            {heroHighlights.map((item) => (
              <div key={item.title} className="relative aspect-4/5 min-w-0 shrink-0 grow-0 basis-full">
                <ImageWithFallback src={item.src} alt={item.alt} className="h-full w-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 bg-black/70 px-5 py-4">
                  <span className="inline-block rounded-full bg-primary px-3 py-1 text-xs font-medium text-white">
                    {item.tag}
                  </span>
                  <p className="mt-2 font-display text-lg text-white">{item.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          aria-label={aboutPage.carousel.previous}
          onClick={() => emblaApi?.scrollPrev()}
          className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white transition hover:bg-black/75 hover:scale-110 active:scale-90"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label={aboutPage.carousel.next}
          onClick={() => emblaApi?.scrollNext()}
          className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white transition hover:bg-black/75 hover:scale-110 active:scale-90"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 flex items-center justify-center gap-2">
        {heroHighlights.map((item, index) => (
          <button
            key={item.title}
            type="button"
            aria-label={aboutPage.carousel.showSlide(index + 1, item.title)}
            aria-current={index === selected}
            onClick={() => emblaApi?.scrollTo(index)}
            className={`h-1.5 rounded-full transition-all active:scale-90 ${
              index === selected ? "w-6 bg-primary" : "w-1.5 bg-border hover:bg-primary/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
