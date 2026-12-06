// ─────────────────────────────────────────────────────────────────────────────
// LIBRARY PAGE TEXT (/library) — the heading, the numbers row, the tabs and the
// "service offline" notice. The books themselves come from the library service.
// ─────────────────────────────────────────────────────────────────────────────

export const libraryPage = {
  header: {
    eyebrow: "HLAD Book Exchange",
    titleHindi: "किताबें, जो साथ चलें",
    title: "A shared shelf for every reader",
    description:
      "Discover, borrow and share Hindi literature, poetry, stories and classics with fellow HLAD members.",
    /** Badge for logged-in members; gets "Good"/"Active" and the score. */
    standing: (score: number) => `Trust Score: ${score} · ${score >= 80 ? "बढ़िया" : "ठीक"}`,
    shareButton: "Share a book",
    shareButtonHi: "किताब जोड़ें",
    guideButton: "How it works",
    guideButtonHi: "कैसे काम करता है?",
    loginButton: "Log in to borrow & share",
    refreshButton: "Refresh shelf",
  },

  /** The numbers row under the heading. The last two only show when logged in. */
  stats: {
    total: "Books on the shelf",
    available: "Available now",
    reading: "Currently reading",
    shared: "Books I've shared",
  },

  tabs: {
    catalog: { label: "Explore Books", hi: "सब किताबें" },
    borrowed: { label: "My Reading List", hi: "पढ़ रहा हूँ" },
    owner: { label: "My Shared Books", hi: "मेरी बाँटी किताबें" },
    /** Small note to the right of the tabs. */
    note: "किताबें पढ़िए, दोस्तों संग बाँटिए",
  },

  offline: {
    title: "Library Service Temporarily Offline",
    text: "अभी किताबों की शेल्फ़ से जुड़ने में दिक्कत आ रही है। थोड़ी देर में फिर से कोशिश करें।",
    retry: "Retry Connection",
  },

  loginToBorrow: "Log in to borrow books",
};
