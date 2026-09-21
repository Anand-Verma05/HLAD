export type HladEvent = {
  id: number;
  title: string;
  titleHindi: string;
  date: string;
  time: string;
  location: string;
  description: string;
  image: string;
  category: string;
};

export const events: HladEvent[] = [
  {
    id: 1,
    title: "Kavya Sandhya - Poetry Evening",
    titleHindi: "काव्य संध्या",
    date: "March 15, 2026",
    time: "6:00 PM - 9:00 PM",
    location: "Main Auditorium",
    description:
      "An evening dedicated to classical and contemporary Hindi poetry with performances by renowned poets.",
    image:
      "https://images.unsplash.com/photo-1647589927187-4c589aba3dca?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwb2V0cnklMjBzbGFtJTIwcmVhZGluZyUyMHBlcmZvcm1hbmNlfGVufDF8fHx8MTc3MjAyNDA3MXww&ixlib=rb-4.1.0&q=80&w=1080",
    category: "Poetry Slam",
  },
  {
    id: 2,
    title: "Pustak Charcha - Book Club",
    titleHindi: "पुस्तक चर्चा",
    date: "March 22, 2026",
    time: "4:00 PM - 6:00 PM",
    location: "Library Hall",
    description:
      "Deep dive into Premchand's timeless classics and their relevance in modern times.",
    image:
      "https://images.unsplash.com/photo-1750008560756-3db14e234e04?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbmRpYW4lMjBib29rJTIwcmVhZGluZyUyMGV2ZW50fGVufDF8fHx8MTc3MjAyNDA3MXww&ixlib=rb-4.1.0&q=80&w=1080",
    category: "Book Reading",
  },
  {
    id: 3,
    title: "Sahityik Sammelan - Literary Festival",
    titleHindi: "साहित्यिक सम्मेलन",
    date: "April 5, 2026",
    time: "10:00 AM - 5:00 PM",
    location: "Cultural Center",
    description:
      "Annual literature festival featuring panel discussions, workshops, and book launches.",
    image:
      "https://images.unsplash.com/photo-1757143090778-311db757078d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsaXRlcmFyeSUyMGZlc3RpdmFsJTIwYXVkaWVuY2V8ZW58MXx8fHwxNzcyMDI0MDcxfDA&ixlib=rb-4.1.0&q=80&w=1080",
    category: "Festival",
  },
  {
    id: 4,
    title: "Kalam se Dil Tak - Open Mic",
    titleHindi: "कलम से दिल तक",
    date: "March 29, 2026",
    time: "7:00 PM - 10:00 PM",
    location: "Cafe Adab",
    description:
      "Share your original poetry, stories, and creative works in an intimate setting.",
    image:
      "https://images.unsplash.com/photo-1649954049118-1c213fcdeadc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx2aW50YWdlJTIwZm91bnRhaW4lMjBwZW4lMjB3cml0aW5nfGVufDF8fHx8MTc3MjAyNDA3MXww&ixlib=rb-4.1.0&q=80&w=1080",
    category: "Open Mic",
  },
];
