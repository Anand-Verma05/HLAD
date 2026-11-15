// ─────────────────────────────────────────────────────────────────────────────
// GALLERY TEXT — the /gallery page, single album pages, and the fallback collage shown on
// the home page before any albums exist. Albums and photos themselves are managed in the
// admin panel (/admin/gallery).
// ─────────────────────────────────────────────────────────────────────────────

export const galleryPage = {
  meta: {
    title: "Gallery — HLAD",
    description: "Moments from HLAD's events — Kavyanjali, Kavi Sammelan, Aap Ki Sansad and more.",
  },
  eyebrow: "Visual archive",
  title: "Gallery",
  description: "स्मृतियाँ — evenings of poetry, afternoons of debate, the moments that make HLAD.",
  empty: "Albums are on their way — check back soon.",
};

/** A single album page (/gallery/<album>). */
export const albumPage = {
  /** Browser-tab title, e.g. "Kavyanjali 2025 — HLAD Gallery". */
  metaTitle: (albumTitle: string) => `${albumTitle} — HLAD Gallery`,
  notFoundTitle: "Album not found — HLAD",
  backLink: "All albums",
  /** Small label above the title when the album isn't linked to an event. */
  fallbackEyebrow: "Album",
  photoCount: (n: number) => `${n} photos`,
  empty: "No photos in this album yet.",
};

/** Photo viewer (lightbox) labels. */
export const photoViewer = {
  openPhoto: (n: number, caption?: string) => `Open photo ${n}${caption ? `: ${caption}` : ""}`,
  defaultAlt: "HLAD moment",
  viewerLabel: "Photo viewer",
  close: "Close",
  previous: "Previous photo",
  next: "Next photo",
};

export type GalleryItem = {
  id: string;
  /** Tailwind height class controlling the masonry tile size */
  height: string;
  label: string;
  src: string;
};

/** Home-page collage shown only while no albums have been created (placeholder photos). */
export const galleryItems: GalleryItem[] = [
  { id: "ink-wash", height: "h-52", label: "Ink wash studies", src: "/gallery.jpg" },
  { id: "open-mic", height: "h-72", label: "Open mic, monsoon", src: "/gallery.jpg" },
  { id: "periodicals", height: "h-64", label: "Rare periodicals", src: "/gallery.jpg" },
  { id: "calligraphy", height: "h-44", label: "Calligraphy lab", src: "/gallery.jpg" },
  { id: "archive", height: "h-56", label: "Community archive", src: "/gallery.jpg" },
  { id: "festival", height: "h-68", label: "Festival of letters", src: "/gallery.jpg" },
];
