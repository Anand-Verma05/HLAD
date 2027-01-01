import type { Metadata } from "next";

// The page itself is a client component, which can't export metadata.
export const metadata: Metadata = { title: "Library — HLAD",
  description: "Borrow a Hindi book from another member of the club, or share one of yours.",
 };

export default function LibraryLayout({ children }: { children: React.ReactNode }) {
  return children;
}
