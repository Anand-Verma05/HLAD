import type { Metadata } from "next";
import { Lora, Rozha_One, Tiro_Devanagari_Hindi } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/src/components/shared/theme-provider";
import { AuthProvider } from "@/src/context/AuthContext";
import { SITE_URL } from "@/src/lib/site-url";
import { Toaster } from "@/src/components/ui/sonner";

// Rozha One: h1/h2 headlines. Tiro: smaller titles, names, verses, Hindi labels
// (exposed as font-display). Lora: body. None of them get bold weights.
const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
});

const rozha = Rozha_One({
  weight: "400",
  subsets: ["devanagari", "latin"],
  variable: "--font-rozha",
});

const tiro = Tiro_Devanagari_Hindi({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["devanagari", "latin"],
  variable: "--font-tiro",
});

// Kept on one line: a multi-line template literal here caused a hydration mismatch.
const fontVariables = [lora, rozha, tiro]
  .map((font) => font.variable)
  .join(" ");

export const metadata: Metadata = {
  // Base for absolute social-share (Open Graph / Twitter) image URLs. Set NEXT_PUBLIC_SITE_URL to
  // the live domain in production, e.g. https://hlad.example.com
  metadataBase: new URL(SITE_URL),
  title: "HLAD — Hindi Literary and Debating Club",
  description:
    "A scholarly community celebrating Hindi language, literature, and culture.",
  // Pages fill in their own title and description; the picture is app/opengraph-image.png.
  openGraph: { siteName: "HLAD", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // next-themes sets `class` and `color-scheme` on <html> before hydration
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fontVariables} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            {children}
            {/* Top-right, offset to sit just below the fixed header */}
            <Toaster
              position="top-right"
              richColors
              closeButton
              offset={{ top: 96, right: 24 }}
              mobileOffset={{ top: 88, right: 12, left: 12 }}
            />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
