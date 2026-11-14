// PLACEHOLDER CONTENT — names, roles and photos below are stand-ins. Replace them with the real
// team. Leave `image` out and the portrait shows the member's Devanagari initial instead. `line` is each member's chosen couplet (placeholders here).

export type TeamMember = {
  /** number for the placeholder data below, the database id for real members */
  id: number | string;
  name: string;
  nameHindi: string;
  role: string;
  roleHindi: string;
  /** Portrait URL. Omit it to show an initial-letter placeholder. */
  image?: string;
  bio?: string;
  /** The member's chosen line of Hindi verse; `text` breaks into two halves with "\n". */
  line?: { text: string; poet: string };
  /** Profile URLs. Only the ones that are set are shown. */
  social?: {
    instagram?: string;
    linkedin?: string;
  };
};

const coreTeam: TeamMember[] = [
  {
    id: 1,
    line: { text: "निज भाषा उन्नति अहै, सब उन्नति को मूल।\nबिनु निज भाषा-ज्ञान के, मिटत न हिय को सूल॥", poet: "भारतेंदु हरिश्चंद्र" },
    name: "Priya Sharma",
    nameHindi: "प्रिया शर्मा",
    role: "Founder & President",
    roleHindi: "संस्थापक एवं अध्यक्ष",
    image:
      "https://images.unsplash.com/photo-1583590019912-19cdc55ec80e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbmRpYW4lMjB3b21hbiUyMHByb2Zlc3Npb25hbCUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MTkwOTA5MXww&ixlib=rb-4.1.0&q=80&w=1080",
    bio: "Award-winning Hindi poet with 15+ years of literary experience",
    social: { instagram: "#", linkedin: "#" },
  },
  {
    id: 2,
    line: { text: "पोथी पढ़ि पढ़ि जग मुआ, पंडित भया न कोय।\nढाई आखर प्रेम का, पढ़े सो पंडित होय॥", poet: "कबीर" },
    name: "Vikram Patel",
    nameHindi: "विक्रम पटेल",
    role: "Literary Director",
    roleHindi: "साहित्यिक निदेशक",
    image:
      "https://images.unsplash.com/photo-1649433658557-54cf58577c68?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbmRpYW4lMjBtYW4lMjBwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdHxlbnwxfHx8fDE3NzE5MjU0NjF8MA&ixlib=rb-4.1.0&q=80&w=1080",
    bio: "Published author and creative writing mentor",
    social: { instagram: "#", linkedin: "#" },
  },
  {
    id: 3,
    line: { text: "जिन खोजा तिन पाइयाँ, गहरे पानी पैठ।\nमैं बपुरा बूडन डरा, रहा किनारे बैठ॥", poet: "कबीर" },
    name: "Ananya Desai",
    nameHindi: "अनन्या देसाई",
    role: "Events Coordinator",
    roleHindi: "कार्यक्रम समन्वयक",
    image:
      "https://images.unsplash.com/photo-1761125050322-bbfc155571bd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMGluZGlhbiUyMHByb2Zlc3Npb25hbCUyMHdvbWFufGVufDF8fHx8MTc3MjAxODM2MHww&ixlib=rb-4.1.0&q=80&w=1080",
    bio: "Cultural enthusiast specializing in literary event management",
    social: { instagram: "#", linkedin: "#" },
  },
  {
    id: 4,
    line: { text: "रहिमन धागा प्रेम का, मत तोरो चटकाय।\nटूटे पे फिर ना जुरे, जुरे गाँठ परि जाय॥", poet: "रहीम" },
    name: "Rohan Kumar",
    nameHindi: "रोहन कुमार",
    role: "Community Manager",
    roleHindi: "समुदाय प्रबंधक",
    image:
      "https://images.unsplash.com/photo-1648577736141-58d4c7dcb66d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMGluZGlhbiUyMHByb2Zlc3Npb25hbCUyMG1hbnxlbnwxfHx8fDE3NzIwMjQxODl8MA&ixlib=rb-4.1.0&q=80&w=1080",
    bio: "Passionate about building literary communities across India",
    social: { instagram: "#", linkedin: "#" },
  },
];

export type TeamGroup = {
  /** Used as the section id / anchor, e.g. /team#oratory. */
  id: string;
  name: string;
  nameHindi: string;
  description: string;
  members: TeamMember[];
};

/** The four wings match `wings` in about.ts; each has 2–4 members. Leadership comes first. */
export const teamGroups: TeamGroup[] = [
  {
    id: "core",
    name: "Core Team",
    nameHindi: "कार्यकारिणी",
    description: "The people who steer the club, plan the year and hold every wing together.",
    members: coreTeam,
  },
  {
    id: "oratory",
    name: "Oratory",
    nameHindi: "वाकपटुता दल",
    description: "The voice of HLAD — elocution, recitation and our open-mic nights.",
    members: [
      { id: 5, line: { text: "ऐसी वाणी बोलिए, मन का आपा खोय।\nऔरन को शीतल करे, आपहुँ शीतल होय॥", poet: "कबीर" }, name: "Aditya Verma", nameHindi: "आदित्य वर्मा", role: "Oratory Head", roleHindi: "वाकपटुता प्रमुख", bio: "Stage regular and three-time inter-college elocution winner", social: { instagram: "#", linkedin: "#" } },
      { id: 6, line: { text: "धीरे-धीरे रे मना, धीरे सब कुछ होय।\nमाली सींचे सौ घड़ा, ऋतु आए फल होय॥", poet: "कबीर" }, name: "Neha Singh", nameHindi: "नेहा सिंह", role: "Deputy Head", roleHindi: "उप-प्रमुख", social: { instagram: "#", linkedin: "#" } },
      { id: 7, line: { text: "काल करै सो आज कर, आज करै सो अब।\nपल में परलय होएगी, बहुरि करैगा कब॥", poet: "कबीर" }, name: "Kabir Malhotra", nameHindi: "कबीर मल्होत्रा", role: "Coordinator", roleHindi: "समन्वयक", social: { instagram: "#", linkedin: "#" } },
    ],
  },
  {
    id: "debating",
    name: "Debating",
    nameHindi: "वाद-विवाद दल",
    description: "Arguments, ideas and impact — debates, MUNs and Vichar Manthan.",
    members: [
      { id: 8, line: { text: "बोली एक अनमोल है, जो कोई बोलै जानि।\nहिये तराजू तौलि के, तब मुख बाहर आनि॥", poet: "कबीर" }, name: "Meera Iyer", nameHindi: "मीरा अय्यर", role: "Debating Head", roleHindi: "वाद-विवाद प्रमुख", bio: "Leads our Vichar Manthan tournament", social: { instagram: "#", linkedin: "#" } },
      { id: 9, line: { text: "निंदक नियरे राखिए, आँगन कुटी छवाय।\nबिन पानी साबुन बिना, निर्मल करे सुभाय॥", poet: "कबीर" }, name: "Arjun Rao", nameHindi: "अर्जुन राव", role: "Deputy Head", roleHindi: "उप-प्रमुख", social: { instagram: "#", linkedin: "#" } },
      { id: 10, line: { text: "बुरा जो देखन मैं चला, बुरा न मिलिया कोय।\nजो दिल खोजा आपना, मुझसे बुरा न कोय॥", poet: "कबीर" }, name: "Sanya Kapoor", nameHindi: "सान्या कपूर", role: "Coordinator", roleHindi: "समन्वयक", social: { instagram: "#", linkedin: "#" } },
    ],
  },
  {
    id: "writing",
    name: "Writing",
    nameHindi: "लेखन दल",
    description: "Words that endure — poetry, stories and the annual anthology.",
    members: [
      { id: 11, line: { text: "साधु ऐसा चाहिए, जैसा सूप सुभाय।\nसार-सार को गहि रहै, थोथा देइ उड़ाय॥", poet: "कबीर" }, name: "Ishaan Joshi", nameHindi: "ईशान जोशी", role: "Writing Head", roleHindi: "लेखन प्रमुख", bio: "Poet and editor of the annual anthology", social: { instagram: "#", linkedin: "#" } },
      { id: 12, line: { text: "मसि कागद छुयो नहीं, कलम गही नहिं हाथ।\nचारिउ जुग को महातम, मुखहिं जनाई बात॥", poet: "कबीर" }, name: "Divya Nair", nameHindi: "दिव्या नायर", role: "Deputy Head", roleHindi: "उप-प्रमुख", social: { instagram: "#", linkedin: "#" } },
      { id: 13, line: { text: "जहाँ दया तहाँ धर्म है, जहाँ लोभ तहाँ पाप।\nजहाँ क्रोध तहाँ काल है, जहाँ क्षमा तहाँ आप॥", poet: "कबीर" }, name: "Harsh Vardhan", nameHindi: "हर्ष वर्धन", role: "Coordinator", roleHindi: "समन्वयक", social: { instagram: "#", linkedin: "#" } },
    ],
  },
  {
    id: "social-media",
    name: "Social Media",
    nameHindi: "डिजिटल दल",
    description: "Literature, amplified — reels, design and event coverage.",
    members: [
      { id: 14, line: { text: "कबीरा खड़ा बाज़ार में, माँगे सबकी खैर।\nना काहू से दोस्ती, ना काहू से बैर॥", poet: "कबीर" }, name: "Tanvi Bhatia", nameHindi: "तन्वी भाटिया", role: "Digital Head", roleHindi: "डिजिटल प्रमुख", bio: "Runs our Instagram and turns every event into a story", social: { instagram: "#", linkedin: "#" } },
      { id: 15, line: { text: "साईं इतना दीजिए, जा में कुटुम समाय।\nमैं भी भूखा न रहूँ, साधु न भूखा जाय॥", poet: "कबीर" }, name: "Yash Chauhan", nameHindi: "यश चौहान", role: "Content Lead", roleHindi: "सामग्री प्रमुख", social: { instagram: "#", linkedin: "#" } },
      { id: 16, line: { text: "माटी कहे कुम्हार से, तू क्या रौंदे मोय।\nएक दिन ऐसा आएगा, मैं रौंदूँगी तोय॥", poet: "कबीर" }, name: "Riya Mehta", nameHindi: "रिया मेहता", role: "Designer", roleHindi: "डिज़ाइनर", social: { instagram: "#", linkedin: "#" } },
    ],
  },
];

/** Shown on the home page — the leadership group only. */
export { coreTeam };

export type Developer = {
  name: string;
  nameHindi?: string;
  /** What they built, e.g. "Full-stack developer". */
  role: string;
  bio: string;
  stack: string[];
  github?: string;
  linkedin?: string;
};

/** The people who built this website. */
export const developers: Developer[] = [
  {
    name: "Ram Kinkar",
    nameHindi: "राम किंकर",
    role: "Lead Developer",
    bio: "Designed and built the HLAD website — front end, API and the component library behind it.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "MongoDB"],
    github: "#",
    linkedin: "#",
  },
  {
    name: "Developer Name",
    role: "Backend Developer",
    bio: "Authentication, member records and the admin tools.",
    stack: ["Node.js", "MongoDB", "JWT"],
    github: "#",
    linkedin: "#",
  },
];

export type Alumnus = {
  name: string;
  nameHindi: string;
  /** What they did at HLAD, e.g. "President". */
  role: string;
  /** Years at HLAD, e.g. "2020–24". Alumni are grouped by this. */
  batch: string;
  /** Where they are now — optional. */
  now?: string;
  linkedin?: string;
};

/** Past members. Empty for now — the Alumni section hides itself when this is empty. */
export const alumni: Alumnus[] = [];
