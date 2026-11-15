// ─────────────────────────────────────────────────────────────────────────────
// SITE-WIDE TEXT — the club's name, contact details, header, footer, 404 page and
// the default browser title. Edit the words here; the components only lay them out.
// ─────────────────────────────────────────────────────────────────────────────

/** Who we are — used in the header, footer, auth pages and page titles. */
export const club = {
  short: "HLAD",
  nameEnglish: "Hindi Literary and Debating Club",
  nameHindi: "हिंदी साहित्य और वाद-विवाद क्लब",
  /** Small Hindi line under the logo in the header. */
  logoTaglineHindi: "हिंदी साहित्य",
  institution: "NIT Kurukshetra",
  founded: 2020,
};

/** Default browser-tab title and search description (app/layout.tsx). */
export const siteMeta = {
  title: "HLAD — Hindi Literary and Debating Club",
  description: "A scholarly community celebrating Hindi language, literature, and culture.",
};

export const contactDetails = {
  address: "HLAD, NIT Kurukshetra, Haryana, India - 136119",
  email: "hladnitkkr@nitkkr.ac.in",
  phone: "+91 123 456 7890",
};

/** Footer social buttons. `icon` picks the symbol: "twitter" | "instagram" | "linkedin" | "facebook". */
export const socialLinks: { label: string; href: string; icon: "twitter" | "instagram" | "linkedin" | "facebook" }[] = [
  { label: "Twitter", href: "#", icon: "twitter" },
  { label: "Instagram", href: "#", icon: "instagram" },
  { label: "LinkedIn", href: "#", icon: "linkedin" },
  { label: "Facebook", href: "#", icon: "facebook" },
];

/** Header, mobile menu and account menu. */
export const headerText = {
  homeLinkLabel: "HLAD — home",
  login: "Login",
  joinNow: "Join Now",
  joinHlad: "Join HLAD",
  contactUs: "Contact Us",
  myProfile: "My Profile",
  adminPanel: "Admin Panel",
  logOut: "Log out",
  /** Pop-up message after logging out. */
  loggedOutToast: "Logged out",
  toggleMenu: "Toggle menu",
  closeMenu: "Close menu",
  siteMenu: "Site menu",
  accountMenu: "Account menu",
  toggleTheme: "Toggle theme",
  /** Line of verse at the top of the mobile menu. */
  mobileMenuVerse: "निज भाषा उन्नति अहै",
  /** Line at the bottom of the mobile menu. */
  mobileMenuFooter: "Celebrating Hindi Literature",
};

export const footerText = {
  blurb:
    "Celebrating the richness of Hindi literature and fostering a vibrant community of writers, poets, and literature enthusiasts since 2020.",
  quickLinksHeading: "Quick Links",
  contactHeading: "Contact Us",
  copyright: "© 2026 HLAD. All rights reserved.",
  legalLinks: [
    { label: "Privacy Policy", href: "#" },
    { label: "Terms of Service", href: "#" },
    { label: "Cookie Policy", href: "#" },
  ],
};

/** The page shown for a URL that doesn't exist. */
export const notFoundPage = {
  code: "404",
  title: "Page not found",
  titleHindi: "यह पृष्ठ नहीं मिला",
  text: "The page you are looking for may have been moved, or it does not exist yet.",
  backHome: "Back to home",
};
