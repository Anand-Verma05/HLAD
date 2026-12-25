// ─────────────────────────────────────────────────────────────────────────────
// GALLERY TEXT — the /gallery page, and single album pages. Albums and photos themselves are managed in the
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
