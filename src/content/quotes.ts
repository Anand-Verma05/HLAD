// ─────────────────────────────────────────────────────────────────────────────
// QUOTES — the Hindi lines that rotate in the card on the home-page hero.
// ─────────────────────────────────────────────────────────────────────────────

/** A Hindi line with its English translation, shown by `text-effects/RotatingQuote`. */
export type Quote = {
  hindi: string;
  english: string;
};

/** Quotes cycled in the home-page hero card. */
export const heroQuotes: Quote[] = [
  {
    hindi: "निज भाषा उन्नति अहै, सब उन्नति को मूल ।",
    english: "Progress of one's own language is the root of all progress.",
  },
  {
    hindi: "साहित्य समाज का दर्पण है।",
    english: "Literature is the mirror of society.",
  },
  {
    hindi: "विचारों की स्वतंत्रता ही सृजन है।",
    english: "Freedom of thought is creation itself.",
  },
  {
    hindi: "शब्द आत्मा की अभिव्यक्ति हैं।",
    english: "Words are the expression of the soul.",
  },
];
