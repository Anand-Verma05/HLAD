import type { Metadata, Viewport } from "next";
import { KavyanjaliPage } from "@/src/components/kavyanjali/KavyanjaliPage";

// Outside the (site) group on purpose: Kavyanjali is a full-screen experience with its own
// top bar, so it skips the site header and footer (it links back to "/" itself).
export const metadata: Metadata = {
  title: "काव्यांजलि — the mushaira of NIT Kurukshetra",
  description: "Kavyanjali: one evening of love, laughter and ghazals. The annual mushaira of Confluence, NIT Kurukshetra.",
  openGraph: {
    title: "काव्यांजलि — the mushaira of NIT Kurukshetra",
    description: "एक शाम प्रेम, हास्य और ग़ज़लों के नाम।",
    images: ["/kavyanjali/media/crowd-landscape.webp"],
  },
};

export const viewport: Viewport = { themeColor: "#000000", viewportFit: "cover" };

export default function Page() {
  return <KavyanjaliPage />;
}
