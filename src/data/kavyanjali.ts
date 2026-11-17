import { kavyanjali } from "@/src/data/about";
import { contactDetails } from "@/src/data/navigation";

/**
 * Kavyanjali page (/kavyanjali) — the parts that change every year.
 * Add an edition by adding a year key. Poet photos: transparent waist-up cutouts
 * in public/kavyanjali/media/poets/, e.g. img: "/kavyanjali/media/poets/2026-1.webp".
 * Without img a placeholder silhouette is shown. `lead` marks the headliner (larger, centre).
 */
export type KavyanjaliPoet = { name: string; img?: string; lead?: boolean };
export type KavyanjaliHighlight = { name: string; year: number; note: string; img?: string };

/** The couplet in the hold-to-reveal ghazal section. */
export const ghazalCouplet = {
  misra1: "हज़ारों ख़्वाहिशें ऐसी कि हर ख़्वाहिश पे दम निकले",
  misra2: "बहुत निकले मिरे अरमान लेकिन फिर भी कम निकले",
  poet: "मिर्ज़ा ग़ालिब",
};

// Placeholder names — replace with the real lineups.
export const lineups: Record<number, KavyanjaliPoet[]> = {
  2024: [{ name: "शायर का नाम" }, { name: "शायर का नाम" }, { name: "शायर का नाम" }, { name: "शायर का नाम" }, { name: "शायर का नाम" }],
  2025: [{ name: "शायर का नाम" }, { name: "शायर का नाम" }, { name: "शायर का नाम" }, { name: "शायर का नाम" }, { name: "शायर का नाम" }],
  2026: [
    { name: "कुशल दौनेरिया", img: "/kavyanjali/media/poets/2026-1.webp" },
    { name: "चराग़ शर्मा", img: "/kavyanjali/media/poets/2026-2.webp" },
    { name: "महशर आफ़रीदी", img: "/kavyanjali/media/poets/2026-3.webp", lead: true },
    { name: "पद्मिनी शर्मा", img: "/kavyanjali/media/poets/2026-4.webp" },
    { name: "विष्णु विराट", img: "/kavyanjali/media/poets/2026-5.webp" },
  ],
};

// "इसी मंच से" — the big names this stage has hosted. Placeholders.
export const highlights: KavyanjaliHighlight[] = [
  { name: "नाम यहाँ आएगा", year: 2024, note: "एक पंक्ति, जो इन्हें याद दिलाए।" },
  { name: "नाम यहाँ आएगा", year: 2025, note: "एक पंक्ति, जो इन्हें याद दिलाए।" },
  { name: "नाम यहाँ आएगा", year: 2026, note: "एक पंक्ति, जो इन्हें याद दिलाए।" },
];

/** Partner section numbers. The audience figure is shared with the About page. */
export const partnerStats = [
  { value: kavyanjali.audience, label: ["listeners", "each edition"] },
  { value: 60000, label: ["festival", "footfall"] },
  { value: 150000, label: ["social media", "impressions"] },
];

/** Brands that have backed the mushaira — shown as fine print in the partner section. */
export const pastPartners = ["Hero", "IndianOil"];

export const partnerEmail = contactDetails.email;
