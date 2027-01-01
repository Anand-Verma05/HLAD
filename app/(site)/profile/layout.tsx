import type { Metadata } from "next";

// The page itself is a client component, which can't export metadata.
export const metadata: Metadata = { title: "My Profile — HLAD", robots: { index: false } };

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return children;
}
