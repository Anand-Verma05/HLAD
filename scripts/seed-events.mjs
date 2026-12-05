// Seeds HLAD's core events (only those whose slug doesn't exist yet — safe to re-run).
// Usage: npm run seed:events
// The descriptions are DRAFTS — edit them from Admin → Events.
import fs from "node:fs";
import dns from "node:dns";
import mongoose from "mongoose";

// Reads .env.local (what `next dev` uses), falling back to .env.
const envFile = [new URL("../.env.local", import.meta.url), new URL("../.env", import.meta.url)].find((u) => fs.existsSync(u));
if (!envFile) throw new Error("No .env.local or .env found — copy .env.example and fill it in.");
const env = Object.fromEntries(
  fs.readFileSync(envFile, "utf8")
    .split(/\r?\n/)
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()])
);
if (env.MONGODB_DNS_SERVERS) dns.setServers(env.MONGODB_DNS_SERVERS.split(",").map((s) => s.trim()));

const EVENTS = [
  {
    slug: "kavyanjali", name: "Kavyanjali", nameHindi: "काव्यांजलि", category: "flagship", featured: true,
    when: "Annual flagship fest",
    tagline: "HLAD's flagship literary festival — an offering of poetry.",
    description:
      "Kavyanjali is HLAD's annual flagship festival, a celebration of Hindi poetry and literature that brings the whole campus together.\n\nAcross the festival, students compete, perform and listen — from recitations and slam poetry to a grand Kavi Sammelan featuring celebrated poets.",
    highlights: ["Grand Kavi Sammelan", "Poetry and recitation competitions", "Guest poets and performers"],
  },
  {
    slug: "kavi-sammelan", name: "Kavi Sammelan", nameHindi: "कवि सम्मेलन", category: "poetry", featured: true,
    when: "Annual",
    tagline: "An evening where poets take the stage and the audience becomes the chorus.",
    description:
      "The Kavi Sammelan is a traditional gathering of poets — humour, veer ras, shringar and satire, all on one stage. Renowned poets and student voices share the mic for an evening of vaah-vaah.",
    highlights: ["Renowned guest poets", "Student poets on the main stage", "Every rasa, from humour to valour"],
  },
  {
    slug: "aap-ki-sansad", name: "Aap Ki Sansad", nameHindi: "आप की संसद", category: "debate", featured: true,
    when: "Annual",
    tagline: "A mock parliament where students debate the issues that matter.",
    description:
      "Aap Ki Sansad turns the auditorium into a parliament. Participants take on the roles of ministers and members, table motions, raise questions and debate real national issues — in Hindi.",
    highlights: ["Mock parliamentary sessions", "Question hour and motions", "Awards for best parliamentarians"],
  },
  {
    slug: "chakravyuh", name: "Chakravyuh", nameHindi: "चक्रव्यूह", category: "debate",
    when: "Annual",
    tagline: "Break through every round — a multi-stage battle of wits.",
    description:
      "Named after the legendary battle formation, Chakravyuh is a multi-round challenge where only the sharpest minds make it to the centre. Each round tests a different skill — argument, presence of mind and expression.",
    highlights: ["Multiple elimination rounds", "Tests argument and quick thinking"],
  },
  {
    slug: "adhikari", name: "Adhikari", nameHindi: "अधिकारी", category: "oratory",
    when: "Annual",
    tagline: "Step into the shoes of an officer.",
    description:
      "Adhikari challenges participants to think like administrators — tackling situations, answering a panel and presenting solutions with clarity and confidence.",
    highlights: ["Panel-style rounds", "Situation and decision-making challenges"],
  },
  {
    slug: "akshar", name: "Akshar", nameHindi: "अक्षर", category: "writing",
    when: "Annual",
    tagline: "Where every letter counts — a celebration of the written word.",
    description:
      "Akshar is HLAD's writing event for poets, storytellers and essayists. Participants write on the spot to a theme, and the best entries are recognised and shared.",
    highlights: ["On-the-spot writing", "Poetry, stories and essays", "Best entries published by HLAD"],
  },
  {
    slug: "bollywood-masti", name: "Bollywood Masti", nameHindi: "बॉलीवुड मस्ती", category: "fun",
    when: "Annual",
    tagline: "Dialogues, songs and filmy fun — Bollywood style.",
    description:
      "Bollywood Masti is HLAD's lightest-hearted event: games, quizzes, dialogue-baazi and antakshari celebrating the songs and stories of Hindi cinema.",
    highlights: ["Antakshari", "Dialogue-baazi", "Filmy quizzes and games"],
  },
  {
    slug: "abhivyakti", name: "Abhivyakti", nameHindi: "अभिव्यक्ति", category: "oratory", featured: true,
    when: "Annual",
    tagline: "Your voice, your words — the stage for expression.",
    description:
      "Abhivyakti is the stage for self-expression — speeches, recitations, storytelling and performances. Whatever your form, this is where your voice is heard.",
    highlights: ["Open stage for every form of expression", "Speeches, recitation and storytelling"],
  },
];

await mongoose.connect(env.MONGODB_URI);
const col = mongoose.connection.db.collection("events");
let inserted = 0;
for (const [i, e] of EVENTS.entries()) {
  const now = new Date();
  const res = await col.updateOne(
    { slug: e.slug },
    {
      $setOnInsert: {
        featured: false, published: true, cover: { url: "", publicId: "" },
        ...e, order: (i + 1) * 10, createdAt: now, updatedAt: now,
      },
    },
    { upsert: true }
  );
  if (res.upsertedCount) inserted++;
}
await col.createIndex({ slug: 1 }, { unique: true });
console.log(`Seeded ${inserted} new event(s); ${EVENTS.length - inserted} already existed.`);
await mongoose.disconnect();
