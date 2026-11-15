// ─────────────────────────────────────────────────────────────────────────────
// EVENTS TEXT — the /events page, the event cards, and each event's own page.
// The events themselves (names, dates, descriptions, covers) are added, edited and removed
// by admins in the admin panel (/admin/events); category names are in lib/event-options.js.
// ─────────────────────────────────────────────────────────────────────────────

export const eventsPage = {
  meta: {
    title: "Events — HLAD",
    description: "Kavyanjali, Kavi Sammelan, Aap Ki Sansad and more — explore HLAD's events.",
  },
  eyebrow: "What we do",
  title: "Our Events",
  description:
    "From the grand stage of Kavyanjali to the benches of Aap Ki Sansad — every event celebrates the Hindi word.",
  empty: "Events will be announced soon.",
  /** First filter chip, before the category chips. */
  allFilter: { label: "All", hi: "सभी" },
};

/** Event card (home carousel and /events grid). */
export const eventCard = {
  button: "Learn More",
};

/** A single event's page (/events/<event>). */
export const eventPage = {
  notFoundTitle: "Event not found — HLAD",
  metaTitle: (eventName: string) => `${eventName} — HLAD`,
  backLink: "All events",
  aboutHeading: "About the event",
  highlightsHeading: "Highlights",
  photosTitle: (eventName: string) => `From ${eventName}`,
  photosDescription: "Moments from past editions",
  photosEmpty: (eventName: string) => `Photos from ${eventName} will appear here soon.`,
  albumsHeading: "Albums",
  galleryButton: "Open the gallery",
};
