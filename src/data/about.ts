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
  BookOpen,
  Sparkles,
  Heart,
  type LucideIcon,
} from "lucide-react";

// All About-page content. Names, counts, links and photos are PLACEHOLDERS.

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
// the four wings each get at least one slide so no team feels left out.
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

export const instagram = {
  handle: "hlad_official",
  url: "https://instagram.com/hlad_official",
  followers: "2.4K",
  posts: "120+",
};

// `href` should be each post's / reel's own Instagram URL.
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
