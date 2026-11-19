import { Camera, type LucideIcon } from "lucide-react";
import { instagram } from "@/src/data/about";

/**
 * Site navigation. Each item maps to a home-page section; set `route` once its own
 * page exists and the header, footer and active state follow. Until then it links to
 * `/#<sectionId>`, so the nav never points at a 404.
 */
export type NavItem = {
  id: string;
  label: string;
  labelHindi: string;
  /** id of the matching <section> on the home page */
  sectionId: string;
  /** set this once the dedicated page is built, e.g. "/about" */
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
  { label: "Kavyanjali", href: "/kavyanjali" },
  { label: "Alumni", href: "/alumni" },
  { label: "Membership", href: "/register" },
];

export const contactDetails = {
  address: "HLAD, NIT Kurukshetra, Haryana, India - 136119",
  email: "hladnitkkr@nitkkr.ac.in",
  phone: "+91 123 456 7890",
};

/** Footer social icons. Add an entry to show one, delete it to hide it. Only list profiles that exist. */
export const socialLinks: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Instagram", href: instagram.url, icon: Camera },
];
