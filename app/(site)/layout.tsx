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
      <Header />
      <div className="flex-1">{children}</div>
      <Footer />
    </>
  );
}
