// ─────────────────────────────────────────────────────────────────────────────
// NAVIGATION — the menu in the header (and mobile menu) and the footer's quick links.
// Contact details and the rest of the header/footer text are in site.ts.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Each item maps to a home-page section; `route` sends it to its own page instead. Without
 * a route it links to `/#<sectionId>`, so the nav never points at a 404.
 */
export type NavItem = {
  id: string;
  label: string;
  labelHindi: string;
  /** id of the matching <section> on the home page */
  sectionId: string;
  /** the item's own page, e.g. "/about" */
  route?: string;
};

export const navItems: NavItem[] = [
  { id: "home", label: "Home", labelHindi: "मुख्य", sectionId: "hero" },
  { id: "about", label: "About", labelHindi: "परिचय", sectionId: "about", route: "/about" },
  { id: "events", label: "Events", labelHindi: "कार्यक्रम", sectionId: "events", route: "/events" },
  { id: "gallery", label: "Gallery", labelHindi: "स्मृतियाँ", sectionId: "gallery", route: "/gallery" },
  { id: "library", label: "Library", labelHindi: "पुस्तकालय", sectionId: "library", route: "/library" },
  { id: "team", label: "Team", labelHindi: "टीम", sectionId: "team", route: "/team" },
  { id: "faq", label: "FAQ", labelHindi: "प्रश्न", sectionId: "faq" },
];

/** Where a nav item should link to from anywhere in the site. */
export function hrefFor(item: NavItem): string {
  if (item.route) return item.route;
  return item.sectionId === "hero" ? "/" : `/#${item.sectionId}`;
}

/** Footer "Quick Links" — nav items plus a few extras. */
export const footerLinks: { label: string; href: string }[] = [
  ...navItems
    .filter((item) => item.sectionId !== "hero")
    .map((item) => ({ label: item.label, href: hrefFor(item) })),
  { label: "Membership", href: "/register" },
];
