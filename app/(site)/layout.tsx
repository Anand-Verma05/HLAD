import { Header } from "@/src/components/layout/Header";
import { Footer } from "@/src/components/layout/Footer";

// Header + footer for every public page. `(site)` is a route group (not in the URL),
// so app/(site)/about/page.tsx serves /about. /login and /register sit outside it.
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* First thing the Tab key reaches; hidden until it has focus. */}
      <a
        href="#content"
        className="sr-only rounded-lg bg-card px-4 py-2 font-body text-sm text-foreground shadow-lg focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <Header />
      <div id="content" tabIndex={-1} className="flex-1 outline-none">{children}</div>
      <Footer />
    </>
  );
}
