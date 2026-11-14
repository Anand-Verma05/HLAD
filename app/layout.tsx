import type { Metadata } from "next";
import {
  Playfair_Display,
  Lora,
  Rozha_One,
  Tiro_Devanagari_Hindi,
  Noto_Serif_Devanagari,
} from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/src/components/shared/theme-provider";
import { AuthProvider } from "@/src/context/AuthContext";
import { Toaster } from "@/src/components/ui/sonner";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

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
  subsets: ["devanagari", "latin"],
  variable: "--font-tiro",
});

const notoDevanagari = Noto_Serif_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-noto-devanagari",
  weight: ["400", "500", "600", "700"],
});

// Kept on one line: a multi-line template literal here caused a hydration mismatch.
const fontVariables = [playfair, lora, rozha, tiro, notoDevanagari]
  .map((font) => font.variable)
  .join(" ");

export const metadata: Metadata = {
  title: "HLAD — Hindi Literary and Debating Club",
  description:
    "A scholarly community celebrating Hindi language, literature, and culture.",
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
