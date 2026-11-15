import {
  Mic,
  Mic2,
  MessageCircle,
  MessageSquare,
  BookMarked,
  PenTool,
  PenLine,
  Share2,
  Calendar,
  Users,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// ABOUT PAGE TEXT (/about) — every heading, paragraph, button and list on the page.
// Names, counts, links and photos marked as placeholders should be replaced with real ones.
// ─────────────────────────────────────────────────────────────────────────────

export const aboutPage = {
  meta: {
    title: "About — HLAD",
    description:
      "Who we are, what we do, and why to join HLAD — the Hindi Literary and Debating Club: oratory, debating, writing and social media teams.",
  },

  /** Top of the page: headline, story paragraph and two buttons. */
  hero: {
    eyebrow: "Who We Are",
    /** The headline reads "<headlineStart> <one of typewriterWords>". */
    headlineStart: "HLAD is",
    typewriterWords: ["Face", "Voice"],
    story:
      "Founded in 2020, the Hindi Literary and Debating Club (HLAD) is the official cultural club of NIT Kurukshetra (NIT KKR) — born from a passionate vision to create a vibrant literary community that celebrates the richness of Hindi language and culture.",
    primaryButton: "Join HLAD",
    secondaryButton: "See what we do",
  },

  /** Letters that drift across the band under the hero. */
  letterBand: "क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म",

  whatWeDo: {
    title: "What We Do",
    description: "A rich calendar of activities designed to nurture every dimension of literary talent",
  },

  ourTeams: {
    title: "Our Teams",
    description: "हमारी टीमें — Four pillars, one vision",
    footnote:
      "When you join HLAD, you choose a team that matches your passion. Each team is guided by senior members and participates in inter-college events.",
  },

  whyJoin: {
    title: "Why Join HLAD?",
    description: "Transform your literary journey with a community that challenges and celebrates you",
  },

  instagramSection: {
    title: "Follow Our Story",
    description: "Glimpses from our events, workshops, and everyday literary life",
    followersLabel: "Followers",
    postsLabel: "Posts",
    handleLabel: "Handle",
    /** Button text; the handle is added after it, e.g. "Follow @hlad_official on Instagram". */
    followButton: (handle: string) => `Follow @${handle} on Instagram`,
    reelLabel: "Reel",
    postLabel: "Post",
  },

  callToAction: {
    title: "Ready to find your voice?",
    text: "No experience needed and no fluency required — just curiosity. Join a community that celebrates every word.",
    primaryButton: "Join HLAD",
    secondaryButton: "Explore Events",
  },

  carousel: {
    label: "Event and club highlights",
    previous: "Previous highlight",
    next: "Next highlight",
    showSlide: (n: number, title: string) => `Show highlight ${n}: ${title}`,
  },
};

/** "What We Do" — six activity cards. */
export const activities: { icon: LucideIcon; title: string; titleHindi: string; description: string }[] = [
  {
    icon: Mic,
    title: "Poetry Recitations",
    titleHindi: "कविता पाठ",
    description:
      "Express yourself through the power of spoken word in our regular poetry slam events and open mic nights.",
  },
  {
    icon: MessageCircle,
    title: "Literary Debates",
    titleHindi: "साहित्यिक वाद-विवाद",
    description:
      "Engage in thought-provoking discussions on classical and contemporary literary themes.",
  },
  {
    icon: BookMarked,
    title: "Book Discussions",
    titleHindi: "पुस्तक चर्चा",
    description:
      "Deep dive into masterpieces of Hindi literature with fellow enthusiasts and scholars.",
  },
  {
    icon: PenTool,
    title: "Creative Writing Workshops",
    titleHindi: "लेखन कार्यशाला",
    description:
      "Hone your writing skills under the guidance of experienced authors and poets.",
  },
  {
    icon: Calendar,
    title: "Cultural Events",
    titleHindi: "सांस्कृतिक कार्यक्रम",
    description:
      "Celebrate Hindi language and culture through festivals, competitions, and performances.",
  },
  {
    icon: Users,
    title: "Networking Sessions",
    titleHindi: "सामाजिक समागम",
    description:
      "Connect with like-minded individuals and build lasting literary relationships.",
  },
];

/** "Our Teams" — the four wings. */
export const wings: {
  icon: LucideIcon;
  name: string;
  nameHindi: string;
  subtitle: string;
  description: string;
  tags: string[];
}[] = [
  {
    icon: Mic2,
    name: "Oratory",
    nameHindi: "वाकपटुता दल",
    subtitle: "The Voice of HLAD",
    description:
      "Our oratory wing trains members in the art of spoken word — from classical recitations to modern spoken poetry. We participate in inter-college elocutions and host our signature open-mic nights.",
    tags: ["Open Mic", "Elocution", "Recitation", "Competitions"],
  },
  {
    icon: MessageSquare,
    name: "Debating",
    nameHindi: "वाद-विवाद दल",
    subtitle: "Arguments. Ideas. Impact.",
    description:
      "The debate wing fosters rigorous literary and social discourse. We run structured debate sessions, participate in MUNs, and conduct 'Vichar Manthan' — our internal intellectual tournament.",
    tags: ["Literary Debates", "MUN", "Vichar Manthan", "Argumentation"],
  },
  {
    icon: PenLine,
    name: "Writing",
    nameHindi: "लेखन दल",
    subtitle: "Words That Endure",
    description:
      "The writing team is the creative engine of HLAD. From poetry to short stories to critical essays, our members contribute to the club's annual anthology and digital literary journal.",
    tags: ["Poetry", "Short Stories", "Anthology", "Workshops"],
  },
  {
    icon: Share2,
    name: "Social Media",
    nameHindi: "डिजिटल दल",
    subtitle: "Literature, Amplified",
    description:
      "Our digital team brings Hindi literature to modern platforms — crafting reels, quote graphics, event coverage, and behind-the-scenes stories that grow our community far beyond the campus.",
    tags: ["Reels", "Content", "Photography", "Design"],
  },
];

/** "Why Join HLAD?" — three benefit cards. */
export const benefits: { icon: LucideIcon; title: string; description: string; points: string[] }[] = [
  {
    icon: Mic,
    title: "Speaking Skills",
    description:
      "Develop confidence and eloquence through poetry recitations, debates, and public speaking opportunities.",
    points: ["Stage presence", "Articulation", "Confidence building"],
  },
  {
    icon: PenTool,
    title: "Writing Skills",
    description:
      "Master the craft of creative writing with guidance from experienced mentors and published authors.",
    points: ["Creative expression", "Technical craft", "Publication opportunities"],
  },
  {
    icon: TrendingUp,
    title: "Leadership",
    description:
      "Take charge of events, mentor juniors, and develop organizational and leadership abilities.",
    points: ["Event management", "Team leadership", "Networking"],
  },
];

// Hero carousel: a mix of flagship events and general club highlights —
// the four wings each get at least one slide so no team feels left out. (Placeholder photos.)
export const heroHighlights: { src: string; alt: string; title: string; tag: string }[] = [
  {
    src: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=900&q=80",
    alt: "Sahityotsav festival crowd",
    title: "Sahityotsav 2025",
    tag: "Flagship Fest",
  },
  {
    src: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=900&q=80",
    alt: "Debate finals in session",
    title: "Vichar Manthan Finals",
    tag: "Debating Wing",
  },
  {
    src: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=900&q=80",
    alt: "Open mic poetry night",
    title: "Kavya Sandhya",
    tag: "Oratory Wing",
  },
  {
    src: "https://images.unsplash.com/photo-1544717297-fa95b6ee9643?w=900&q=80",
    alt: "Editing the annual anthology",
    title: "Anthology Launch",
    tag: "Writing Wing",
  },
  {
    src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&q=80",
    alt: "Hindi Diwas celebration",
    title: "Hindi Diwas Celebration",
    tag: "Annual Highlight",
  },
];

/** Instagram profile numbers (placeholders). */
export const instagram = {
  handle: "hlad_official",
  url: "https://instagram.com/hlad_official",
  followers: "2.4K",
  posts: "120+",
};

// `href` should be each post's / reel's own Instagram URL. (Placeholders.)
export const socialPosts: {
  src: string;
  alt: string;
  caption: string;
  tag: string;
  isReel: boolean;
  href: string;
}[] = [
  { src: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&q=80", alt: "Open book with poetry", caption: "कविता में जीवन है, जीवन में कविता — शब्दों की दुनिया", tag: "#HLAD", isReel: false, href: instagram.url },
  { src: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=600&q=80", alt: "Writing session", caption: "Our weekly writing circle — where stories are born ✍️", tag: "#WritingTeam", isReel: true, href: instagram.url },
  { src: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=80", alt: "Literary event group", caption: "साहित्योत्सव 2025 — A night to remember", tag: "#Sahityotsav", isReel: false, href: instagram.url },
  { src: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&q=80", alt: "Cultural performance", caption: "Kavya Sandhya — Spoken word under the stars 🌙", tag: "#OratoryTeam", isReel: true, href: instagram.url },
  { src: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=600&q=80", alt: "Poetry words page", caption: "शब्द हमारे हथियार हैं — Vichar Manthan Finals", tag: "#DebatingTeam", isReel: false, href: instagram.url },
  { src: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80", alt: "Book club discussion", caption: "Pustak Charcha — this month: Dharamvir Bharati's Andha Yug", tag: "#BookClub", isReel: false, href: instagram.url },
  { src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80", alt: "Festive celebration event", caption: "हिंदी दिवस 2025 — Let's celebrate our language 🇮🇳", tag: "#HindiDiwas", isReel: true, href: instagram.url },
  { src: "https://images.unsplash.com/photo-1544717297-fa95b6ee9643?w=600&q=80", alt: "Writing desk with notebook", caption: "Behind the scenes — editing our annual anthology 📖", tag: "#WritingTeam", isReel: false, href: instagram.url },
  { src: "https://images.unsplash.com/photo-1491841573634-28140fc7ced7?w=600&q=80", alt: "Performance stage lights", caption: "Kalam se Dil Tak — Open Mic Night Highlights ✨", tag: "#OpenMic", isReel: true, href: instagram.url },
];
