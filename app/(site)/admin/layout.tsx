import type { Metadata } from "next";

// The page itself is a client component, which can't export metadata.
export const metadata: Metadata = { title: "Admin — HLAD", robots: { index: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
