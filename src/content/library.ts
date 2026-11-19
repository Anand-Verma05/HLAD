// ─────────────────────────────────────────────────────────────────────────────
// LIBRARY PAGE TEXT (/library) — the heading, the numbers row, the tabs and the
// "service offline" notice. The books themselves come from the library service.
// ─────────────────────────────────────────────────────────────────────────────

export const libraryPage = {
  header: {
    titleHindi: "पुस्तकालय",
    title: "HLAD Book Exchange",
    description:
      "Discover, borrow and share Hindi literature, poetry, academic books and rare classics with fellow HLAD members.",
    /** Badge for logged-in members; gets "Good"/"Active" and the score. */
    standing: (score: number) => `Member standing: ${score >= 80 ? "Good" : "Active"} (${score})`,
    shareButton: "Share a book",
    loginButton: "Log in to borrow & share",
    refreshButton: "Refresh bookshelf",
  },

  /** The numbers row under the heading. The last two only show when logged in. */
  stats: {
    total: "Books on the shelf",
    available: "Available now",
    reading: "Currently reading",
    shared: "Books I've shared",
  },

  tabs: {
    catalog: { label: "Explore Books", hi: "पुस्तक सूची" },
    borrowed: { label: "My Reading List", hi: "पढ़ रहा हूँ" },
    owner: { label: "My Shared Books & Requests", hi: "मेरी साझा शेल्फ़" },
    /** Small note to the right of the tabs. */
    note: "Community book sharing for HLAD members",
  },

  offline: {
    title: "Library Service Temporarily Offline",
    text: "The community bookshelf is currently unreachable. Please check your connection or retry in a moment.",
    retry: "Retry Connection",
  },

  loginToBorrow: "Log in to borrow books",
};
