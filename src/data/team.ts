// PLACEHOLDER CONTENT — names, roles, photos, couplets and links below are stand-ins. Replace them
// with the real team (the i.pravatar.cc photos are generic stock faces, only there to judge
// layouts). Leave `image` out and the portrait shows the member's Devanagari initial instead.
// `line` is each member's chosen couplet.

export type TeamMember = {
  /** A number for the placeholder data here; the database id (a string) for real members. */
  id: number | string;
  name: string;
  nameHindi: string;
  role: string;
  roleHindi: string;
  /** Portrait URL, ideally chest-up. Omit it to show an initial-letter placeholder. */
  image?: string;
  bio?: string;
  /** The member's chosen line of Hindi verse; `text` breaks into two halves with "\n". */
  line?: { text: string; poet?: string };
  /** Profile URLs (and a plain email address). Only the ones that are set are shown. */
  social?: {
    instagram?: string;
    linkedin?: string;
    email?: string;
    github?: string;
  };
};

/** The two secretaries — the only special position in the club. */
export const secretaries: TeamMember[] = [
  {
    id: 1,
    line: { text: "निज भाषा उन्नति अहै, सब उन्नति को मूल।\nबिनु निज भाषा-ज्ञान के, मिटत न हिय को सूल॥", poet: "भारतेंदु हरिश्चंद्र" },
    name: "Priya Sharma",
    nameHindi: "प्रिया शर्मा",
    role: "Secretary",
    roleHindi: "सचिव",
    image:
      "https://images.unsplash.com/photo-1583590019912-19cdc55ec80e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbmRpYW4lMjB3b21hbiUyMHByb2Zlc3Npb25hbCUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MTkwOTA5MXww&ixlib=rb-4.1.0&q=80&w=1080",
    bio: "Anchors Kavyanjali and keeps every committee moving",
    social: { instagram: "#", linkedin: "#", email: "secretary@example.com" },
  },
  {
    id: 2,
    line: { text: "पोथी पढ़ि पढ़ि जग मुआ, पंडित भया न कोय।\nढाई आखर प्रेम का, पढ़े सो पंडित होय॥", poet: "कबीर" },
    name: "Vikram Patel",
    nameHindi: "विक्रम पटेल",
    role: "Secretary",
    roleHindi: "सचिव",
    image:
      "https://images.unsplash.com/photo-1649433658557-54cf58577c68?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbmRpYW4lMjBtYW4lMjBwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdHxlbnwxfHx8fDE3NzE5MjU0NjF8MA&ixlib=rb-4.1.0&q=80&w=1080",
    bio: "Speaks for HLAD at the institute and plans the year",
    social: { instagram: "#", linkedin: "#" },
  },
];

const oratory = { role: "Oratory Head", roleHindi: "वाकपटुता प्रमुख" };
const debating = { role: "Debating Head", roleHindi: "वाद-विवाद प्रमुख" };
const writing = { role: "Writing Head", roleHindi: "लेखन प्रमुख" };
const media = { role: "Media Reporting Head", roleHindi: "पत्रकारिता प्रमुख" };
const socialMedia = { role: "Social Media Head", roleHindi: "सोशल मीडिया प्रमुख" };
const sponsorship = { role: "Sponsorship Head", roleHindi: "प्रायोजन प्रमुख" };

/** Every committee head is equal; several people can share a title. Keep people with the same title together. */
export const heads: TeamMember[] = [
  { id: 3, ...oratory, line: { text: "ऐसी वाणी बोलिए, मन का आपा खोय।\nऔरन को शीतल करे, आपहुँ शीतल होय॥", poet: "कबीर" }, name: "Ananya Desai", nameHindi: "अनन्या देसाई", image: "https://images.unsplash.com/photo-1761125050322-bbfc155571bd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMGluZGlhbiUyMHByb2Zlc3Npb25hbCUyMHdvbWFufGVufDF8fHx8MTc3MjAxODM2MHww&ixlib=rb-4.1.0&q=80&w=1080", social: { instagram: "#", linkedin: "#", email: "ananya@example.com" } },
  { id: 4, ...oratory, line: { text: "धीरे-धीरे रे मना, धीरे सब कुछ होय।\nमाली सींचे सौ घड़ा, ऋतु आए फल होय॥", poet: "कबीर" }, name: "Aditya Verma", nameHindi: "आदित्य वर्मा", image: "https://i.pravatar.cc/600?img=8", social: { instagram: "#", linkedin: "#" } },
  { id: 5, ...oratory, line: { text: "काल करै सो आज कर, आज करै सो अब।\nपल में परलय होएगी, बहुरि करैगा कब॥", poet: "कबीर" }, name: "Neha Singh", nameHindi: "नेहा सिंह", image: "https://i.pravatar.cc/600?img=5", social: { instagram: "#" } },
  { id: 6, ...debating, line: { text: "बोली एक अनमोल है, जो कोई बोलै जानि।\nहिये तराजू तौलि के, तब मुख बाहर आनि॥", poet: "कबीर" }, name: "Rohan Kumar", nameHindi: "रोहन कुमार", image: "https://images.unsplash.com/photo-1648577736141-58d4c7dcb66d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMGluZGlhbiUyMHByb2Zlc3Npb25hbCUyMG1hbnxlbnwxfHx8fDE3NzIwMjQxODl8MA&ixlib=rb-4.1.0&q=80&w=1080", social: { instagram: "#", linkedin: "#" } },
  { id: 7, ...debating, line: { text: "निंदक नियरे राखिए, आँगन कुटी छवाय।\nबिन पानी साबुन बिना, निर्मल करे सुभाय॥", poet: "कबीर" }, name: "Meera Iyer", nameHindi: "मीरा अय्यर", image: "https://i.pravatar.cc/600?img=16", social: { linkedin: "#", email: "meera@example.com" } },
  { id: 8, ...debating, line: { text: "बुरा जो देखन मैं चला, बुरा न मिलिया कोय।\nजो दिल खोजा आपना, मुझसे बुरा न कोय॥", poet: "कबीर" }, name: "Arjun Rao", nameHindi: "अर्जुन राव", image: "https://i.pravatar.cc/600?img=12", social: { instagram: "#", linkedin: "#" } },
  { id: 9, ...writing, line: { text: "साधु ऐसा चाहिए, जैसा सूप सुभाय।\nसार-सार को गहि रहै, थोथा देइ उड़ाय॥", poet: "कबीर" }, name: "Ishaan Joshi", nameHindi: "ईशान जोशी", image: "https://i.pravatar.cc/600?img=13", social: { instagram: "#", linkedin: "#" } },
  { id: 10, ...writing, line: { text: "मसि कागद छुयो नहीं, कलम गही नहिं हाथ।\nचारिउ जुग को महातम, मुखहिं जनाई बात॥", poet: "कबीर" }, name: "Divya Nair", nameHindi: "दिव्या नायर", image: "https://i.pravatar.cc/600?img=32", social: { instagram: "#" } },
  { id: 11, ...writing, line: { text: "बड़ा हुआ तो क्या हुआ, जैसे पेड़ खजूर।\nपंथी को छाया नहीं, फल लागे अति दूर॥", poet: "कबीर" }, name: "Aman Dhull", nameHindi: "अमन ढुल", image: "https://i.pravatar.cc/600?img=51", social: { instagram: "#", linkedin: "#" } },
  { id: 12, ...media, line: { text: "जहाँ दया तहाँ धर्म है, जहाँ लोभ तहाँ पाप।\nजहाँ क्रोध तहाँ काल है, जहाँ क्षमा तहाँ आप॥", poet: "कबीर" }, name: "Harsh Vardhan", nameHindi: "हर्ष वर्धन", image: "https://i.pravatar.cc/600?img=53", social: { instagram: "#", linkedin: "#" } },
  { id: 13, ...media, line: { text: "रहिमन धागा प्रेम का, मत तोरो चटकाय।\nटूटे पे फिर ना जुरे, जुरे गाँठ परि जाय॥", poet: "रहीम" }, name: "Sanya Kapoor", nameHindi: "सान्या कपूर", image: "https://i.pravatar.cc/600?img=44", social: { linkedin: "#" } },
  { id: 14, ...media, line: { text: "जिन खोजा तिन पाइयाँ, गहरे पानी पैठ।\nमैं बपुरा बूडन डरा, रहा किनारे बैठ॥", poet: "कबीर" }, name: "Kabir Malhotra", nameHindi: "कबीर मल्होत्रा", image: "https://i.pravatar.cc/600?img=59", social: { instagram: "#", linkedin: "#" } },
  { id: 15, ...socialMedia, line: { text: "कबीरा खड़ा बाज़ार में, माँगे सबकी खैर।\nना काहू से दोस्ती, ना काहू से बैर॥", poet: "कबीर" }, name: "Tanvi Bhatia", nameHindi: "तन्वी भाटिया", image: "https://i.pravatar.cc/600?img=47", social: { instagram: "#", linkedin: "#" } },
  { id: 16, ...socialMedia, line: { text: "माटी कहे कुम्हार से, तू क्या रौंदे मोय।\nएक दिन ऐसा आएगा, मैं रौंदूँगी तोय॥", poet: "कबीर" }, name: "Riya Mehta", nameHindi: "रिया मेहता", image: "https://i.pravatar.cc/600?img=9", social: { instagram: "#" } },
  { id: 17, ...sponsorship, line: { text: "साईं इतना दीजिए, जा में कुटुम समाय।\nमैं भी भूखा न रहूँ, साधु न भूखा जाय॥", poet: "कबीर" }, name: "Yash Chauhan", nameHindi: "यश चौहान", image: "https://i.pravatar.cc/600?img=60", social: { instagram: "#", linkedin: "#" } },
  { id: 18, ...sponsorship, line: { text: "रहिमन देखि बड़ेन को, लघु न दीजिए डारि।\nजहाँ काम आवे सुई, कहा करे तरवारि॥", poet: "रहीम" }, name: "Kunal Saini", nameHindi: "कुणाल सैनी", image: "https://i.pravatar.cc/600?img=68", social: { linkedin: "#", email: "kunal@example.com" } },
  { id: 19, ...sponsorship, line: { text: "रहिमन पानी राखिए, बिन पानी सब सून।\nपानी गए न ऊबरे, मोती मानुष चून॥", poet: "रहीम" }, name: "Pooja Rathi", nameHindi: "पूजा राठी", image: "https://i.pravatar.cc/600?img=20", social: { instagram: "#" } },
];

export type HeadTeam = { id: string; role: string; roleHindi: string; members: TeamMember[] };

/** The heads grouped by title, in the order each title first appears. `id` is the team's anchor, e.g. "oratory-head". */
export const headTeams: HeadTeam[] = Object.values(
  heads.reduce<Record<string, HeadTeam>>((teams, head) => {
    const id = head.role.toLowerCase().replace(/\s+/g, "-");
    (teams[head.role] ??= { id, role: head.role, roleHindi: head.roleHindi, members: [] }).members.push(head);
    return teams;
  }, {}),
);

/** Shown on the home page: the secretaries and the first two heads. */
export const coreTeam: TeamMember[] = [...secretaries, ...heads.slice(0, 2)];

export type Developer = Pick<TeamMember, "name" | "nameHindi" | "role" | "image" | "social"> & { bio: string };

/** The people who built this website (2–3). */
export const developers: Developer[] = [
  {
    name: "Ram Kinkar",
    nameHindi: "राम किंकर",
    role: "Lead Developer",
    bio: "Designed and built the HLAD website — front end, API and the component library behind it.",
    social: { github: "#", linkedin: "#" },
  },
  {
    name: "Developer Name",
    nameHindi: "डेवलपर",
    role: "Backend Developer",
    bio: "Authentication, member records and the admin tools.",
    social: { github: "#", linkedin: "#" },
  },
];
