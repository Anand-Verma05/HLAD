"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { sizedUrl } from "@/src/lib/api";
import { photoViewer } from "@/src/content/gallery";

export type Photo = { id: string; url: string; width: number | null; height: number | null; caption?: string; album?: string };

export function PhotoGrid({ photos }: { photos: Photo[] }) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <div className="columns-2 gap-3 sm:gap-4 md:columns-3 lg:columns-4">
        {photos.map((p, i) => (
          <motion.button
            key={p.id}
            type="button"
            onClick={() => setOpen(i)}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: (i % 8) * 0.04, ease: [0.16, 1, 0.3, 1] }}
            className="group relative mb-3 block w-full overflow-hidden rounded-lg bg-muted sm:mb-4 focus-visible:outline-2 focus-visible:outline-saffron"
            style={{ aspectRatio: p.width && p.height ? `${p.width} / ${p.height}` : "4 / 3" }}
            aria-label={photoViewer.openPhoto(i + 1, p.caption)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sizedUrl(p.url, 700)}
              alt={p.caption || p.album || photoViewer.defaultAlt}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {p.caption && (
              <span className="font-body absolute bottom-0 left-0 right-0 bg-black/65 px-3 py-2 text-left text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
                {p.caption}
              </span>
            )}
          </motion.button>
        ))}
      </div>

      <Lightbox photos={photos} index={open} onIndex={setOpen} />
    </>
  );
}

export function Lightbox({ photos, index, onIndex }: { photos: Photo[]; index: number | null; onIndex: (i: number | null) => void }) {
  const touchX = useRef<number | null>(null);
  const go = useCallback(
    (d: number) => index !== null && onIndex((index + d + photos.length) % photos.length),
    [index, onIndex, photos.length]
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onIndex(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, go, onIndex]);

  const photo = index !== null ? photos[index] : null;

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => onIndex(null)}
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
          role="dialog"
          aria-modal="true"
          aria-label={photoViewer.viewerLabel}
        >
          <AnimatePresence mode="wait">
            <motion.figure
              key={photo.id}
              className="flex max-h-[88vh] max-w-[92vw] flex-col items-center"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sizedUrl(photo.url, 1800)} alt={photo.caption || photoViewer.defaultAlt} className="max-h-[80vh] max-w-full rounded-lg object-contain shadow-2xl" />
              {(photo.caption || photo.album) && (
                <figcaption className="font-body mt-3 text-center text-sm text-white/80">{photo.caption || photo.album}</figcaption>
              )}
            </motion.figure>
          </AnimatePresence>

          <div className="font-body absolute left-4 top-4 rounded-full bg-white/10 px-3 py-1 text-xs text-white/80">
            {index! + 1} / {photos.length}
          </div>
          <button type="button" aria-label={photoViewer.close} onClick={() => onIndex(null)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2.5 text-white transition-colors hover:bg-white/20">
            <X className="h-5 w-5" />
          </button>
          {photos.length > 1 && (
            <>
              <button type="button" aria-label={photoViewer.previous} onClick={(e) => { e.stopPropagation(); go(-1); }}
                className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition-colors hover:bg-white/20 sm:block">
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button type="button" aria-label={photoViewer.next} onClick={(e) => { e.stopPropagation(); go(1); }}
                className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition-colors hover:bg-white/20 sm:block">
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
