import { BookOpen, Users, Sparkles, Heart, type LucideIcon } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// HOME PAGE TEXT (/) — the hero, and every section below it, top to bottom.
// The FAQ questions themselves are in faqs.ts; the rotating hero quotes are in quotes.ts.
// ─────────────────────────────────────────────────────────────────────────────

/** First screen: club name, full name, the button and the scroll hint. */
export const homeHero = {
  title: "HLAD",
  subtitle: "Hindi Literary and Debating Club",
  button: "Explore Events",
  scrollHint: "Scroll",
};

/**
 * The words the quill writes in the hero animation, in order. Each word is split into its
 * letter clusters (so conjuncts and matras stay whole) — keep that split when adding words.
 * `en` is the small English meaning shown under the word.
 */
export const heroInkWords: { parts: string[]; en: string }[] = [
  { parts: ["सा", "हि", "त्य"], en: "Literature" },
  { parts: ["क", "वि", "ता"], en: "Poetry" },
  { parts: ["सं", "वा", "द"], en: "Dialogue" },
  { parts: ["अ", "भि", "व्य", "क्ति"], en: "Expression" },
  { parts: ["श", "ब्द"], en: "The Word" },
];

/** Letters that drift in the background of the hero animation. */
export const heroAlphabet =
  "अ आ इ ई उ ऊ ए ऐ ओ औ क ख ग घ च छ ज झ ट ठ ड ढ त थ द ध न प फ ब भ म य र ल व श ष स ह".split(" ");

/** "About HLAD" section. */
export const homeAbout = {
  title: "About HLAD",
  /** The part of the title shown in saffron italics. */
  titleAccent: "HLAD",
  description: "Where tradition meets contemporary expression",
  image: {
    src: "https://images.unsplash.com/photo-1720701574961-320111f1181c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoaW5kaSUyMGNhbGxpZ3JhcGh5JTIwbWFudXNjcmlwdCUyMGFuY2llbnR8ZW58MXx8fHwxNzcyMDI0MDcwfDA&ixlib=rb-4.1.0&q=80&w=1080",
    alt: "Ancient Hindi manuscripts",
  },
  /** Saffron label on the corner of the photo. */
  imageBadge: "संस्कृति",
  heritageTitle: "Our Heritage",
  heritageParagraphs: [
    "Founded in 2020, HLAD has been a beacon for Hindi literature enthusiasts. We celebrate the rich tapestry of Hindi literary tradition while embracing contemporary voices and experimental forms.",
    "Our mission is to preserve, promote, and evolve the beautiful Hindi language through poetry, prose, and passionate discourse.",
  ],
  offerTitle: "What We Offer",
  offerTitleHindi: "हमारी सेवाएँ",
};

/** The "What We Offer" list in the About section. */
export const whatWeProvide: { icon: LucideIcon; title: string; hindi: string; desc: string }[] = [
  {
    icon: BookOpen,
    title: "Literary Workshops",
    hindi: "साहित्यिक कार्यशालाएँ",
    desc: "Master the art of Hindi poetry and prose with expert guidance.",
  },
  {
    icon: Users,
    title: "Community Events",
    hindi: "सामुदायिक कार्यक्रम",
    desc: "Connect with fellow literature enthusiasts at our regular meetups.",
  },
  {
    icon: Sparkles,
    title: "Poetry Slams",
    hindi: "काव्य प्रतियोगिताएँ",
    desc: "Showcase your talent in our vibrant open-mic sessions.",
  },
  {
    icon: Heart,
    title: "Cultural Preservation",
    hindi: "सांस्कृतिक संरक्षण",
    desc: "Archiving and celebrating the timeless works of Hindi masters.",
  },
];

/** The dark stats bar in the About section (placeholder numbers). */
export const clubStats: { value: number; suffix: string; label: string; hindiLabel: string }[] = [
  { value: 500, suffix: "+", label: "Members", hindiLabel: "सदस्य" },
  { value: 100, suffix: "+", label: "Events", hindiLabel: "कार्यक्रम" },
  { value: 50, suffix: "+", label: "Publications", hindiLabel: "प्रकाशन" },
];

/** Events carousel (the events themselves come from the admin panel). */
export const homeEvents = {
  title: "Recent Updates & Events",
  description: "Join us in celebrating the art of Hindi literature",
  empty: "Events will be announced soon.",
  button: "Explore all events",
  scrollLeft: "Scroll left",
  scrollRight: "Scroll right",
};

/** Gallery collage (albums come from the admin panel; the fallback collage is in gallery.ts). */
export const homeGallery = {
  eyebrow: "Visual archive",
  title: "Gallery",
  description: "Masonry collage of evenings, artefacts, and textures from our literary life together.",
  photoCount: (n: number) => `${n} photos`,
  button: "Open the gallery",
};

/** Team preview (the people come from the database). */
export const homeTeam = {
  title: "Meet Our Team",
  description: "Dedicated individuals preserving and promoting Hindi literature",
  empty: "Our team is being assembled — check back soon.",
  button: "Meet the full team",
};

/** FAQ section heading and the "still have questions" box under it. */
export const homeFaq = {
  eyebrow: "FAQ",
  title: "Frequently Asked Questions",
  description: "Everything you need to know about HLAD",
  contactTitle: "Still Have Questions?",
  contactText: "We're here to help! Reach out to us and we'll get back to you promptly.",
  contactButton: "Contact Us",
};
