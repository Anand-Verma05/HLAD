import { BookOpen, Heart, Mic2, PenLine, Sparkles, Users, type LucideIcon } from "lucide-react";

// All About-page content. Names, counts, links and photos are PLACEHOLDERS.

/** "What we do" — three things HLAD is about, each with its Hindi word. */
export type Pillar = {
  icon: LucideIcon;
  title: string;
  hindi: string;
  description: string;
  examples: string[];
  /** Tailwind gradient classes for the icon tile. */
  accent: string;
};

export const pillars: Pillar[] = [
  {
    icon: Mic2,
    accent: "from-primary/10 to-primary/5",
    title: "On Stage",
    hindi: "मंच",
    description:
      "We are the Hindi voice on the college's stages — anchoring its events and fests, formal and informal, in pure Hindi. Most members join for this: a stage, a mic and an audience.",
    examples: ["Anchoring", "Recitation", "Debates", "Quizzes"],
  },
  {
    icon: PenLine,
    accent: "from-amber-500/10 to-saffron/5",
    title: "On Paper",
    hindi: "कलम",
    description:
      "Poems, stories and essays written by members, sharpened in workshops and taken to literary competitions through the year.",
    examples: ["Poetry", "Stories", "Essays", "Competitions"],
  },
  {
    icon: Users,
    accent: "from-saffron/10 to-amber-400/5",
    title: "Together",
    hindi: "महफ़िल",
    description:
      "Book discussions, casual literary evenings and our own events at Confluence — quizzes, debates and Adhikari, our mock UPSC.",
    examples: ["Book discussions", "Workshops", "Confluence"],
  },
];

/** Kavyanjali, the flagship mushaira and kavi sammelan. */
export const kavyanjali: { audience: number; guests: { name: string; role: string }[] } = {
  audience: 5000,
  // Past guest poets — replace with real names.
  guests: [
    { name: "Guest Poet 1", role: "Poet" },
    { name: "Guest Shayar 2", role: "Shayar" },
    { name: "Guest Poet 3", role: "Poet" },
    { name: "Guest Poet 4", role: "Poet" },
    { name: "Guest Shayar 5", role: "Shayar" },
    { name: "Guest Poet 6", role: "Poet" },
  ],
};

/** The teams members join (sponsorship and EP aren't listed). `id` matches CLUB_TEAMS in lib/profile-options.js; /team has the anchor `team-<id>`. */
export const teams: { id: string; name: string; nameHindi: string; line: string }[] = [
  { id: "oratory", name: "Oratory", nameHindi: "वाकपटुता", line: "Anchoring and recitation — the stage, every time the college needs a voice." },
  { id: "debating", name: "Debating", nameHindi: "वाद-विवाद", line: "Debates and quizzes — for people who like an argument." },
  { id: "writing", name: "Writing", nameHindi: "लेखन", line: "Poetry, stories and essays, and the competitions they go to." },
  { id: "editing", name: "Video Editing", nameHindi: "वीडियो संपादन", line: "Reels and event films, cut and finished." },
  { id: "media", name: "Media", nameHindi: "मीडिया", line: "Posts, photos and coverage — HLAD on your feed." },
];

// Hero carousel: event and club highlights.
export const heroHighlights: { src: string; alt: string; title: string; tag: string }[] = [
  {
    src: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=900&q=80",
    alt: "Kavyanjali audience",
    title: "Kavyanjali",
    tag: "Flagship",
  },
  {
    src: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=900&q=80",
    alt: "Anchoring on the Confluence stage",
    title: "Confluence",
    tag: "Oratory",
  },
  {
    src: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=900&q=80",
    alt: "Debate in session",
    title: "Vaad-Vivaad",
    tag: "Debating",
  },
  {
    src: "https://images.unsplash.com/photo-1544717297-fa95b6ee9643?w=900&q=80",
    alt: "Writing workshop",
    title: "Writing Workshop",
    tag: "Writing",
  },
  {
    src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&q=80",
    alt: "Hindi Diwas celebration",
    title: "Hindi Diwas",
    tag: "Annual Highlight",
  },
];

export const instagram = {
  handle: "hlad_official",
  url: "https://instagram.com/hlad_official",
  followers: "2.4K",
  posts: "120+",
};

// The first post is shown large (ideally a reel). `href` should be each post's own URL.
export const socialPosts: {
  src: string;
  alt: string;
  caption: string;
  isReel: boolean;
  href: string;
}[] = [
  { src: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=900&q=80", alt: "Performance on stage", caption: "Kavyanjali — the night in sixty seconds", isReel: true, href: instagram.url },
  { src: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&q=80", alt: "Open book with poetry", caption: "कविता में जीवन है, जीवन में कविता", isReel: false, href: instagram.url },
  { src: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=600&q=80", alt: "Writing session", caption: "Our writing circle — where stories are born", isReel: true, href: instagram.url },
  { src: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=600&q=80", alt: "Debate in progress", caption: "शब्द हमारे हथियार हैं — debate finals", isReel: false, href: instagram.url },
  { src: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80", alt: "Book discussion", caption: "Book discussion — Dharamvir Bharati's Andha Yug", isReel: false, href: instagram.url },
];

// Home-page About section: the "What We Offer" list and the stats bar.
export const whatWeProvide: {
  icon: LucideIcon;
  title: string;
  hindi: string;
  desc: string;
  /** Tailwind gradient classes for the icon tile. */
  accent: string;
}[] = [
  {
    icon: BookOpen,
    title: "Literary Workshops",
    hindi: "साहित्यिक कार्यशालाएँ",
    desc: "Master the art of Hindi poetry and prose with expert guidance.",
    accent: "from-amber-500/10 to-saffron/5",
  },
  {
    icon: Users,
    title: "Community Events",
    hindi: "सामुदायिक कार्यक्रम",
    desc: "Connect with fellow literature enthusiasts at our regular meetups.",
    accent: "from-primary/10 to-primary/5",
  },
  {
    icon: Sparkles,
    title: "Poetry Slams",
    hindi: "काव्य प्रतियोगिताएँ",
    desc: "Showcase your talent in our vibrant open-mic sessions.",
    accent: "from-saffron/10 to-amber-400/5",
  },
  {
    icon: Heart,
    title: "Cultural Preservation",
    hindi: "सांस्कृतिक संरक्षण",
    desc: "Archiving and celebrating the timeless works of Hindi masters.",
    accent: "from-rose-400/10 to-primary/5",
  },
];

export const clubStats: { value: number; suffix: string; label: string; hindiLabel: string }[] = [
  { value: 500, suffix: "+", label: "Members", hindiLabel: "सदस्य" },
  { value: 100, suffix: "+", label: "Events", hindiLabel: "कार्यक्रम" },
  { value: 50, suffix: "+", label: "Publications", hindiLabel: "प्रकाशन" },
];
