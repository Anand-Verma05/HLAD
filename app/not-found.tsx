import Link from "next/link";
import { Header } from "@/src/components/layout/Header";
import { Footer } from "@/src/components/layout/Footer";
import { Button } from "@/src/components/ui/button";
import { notFoundPage } from "@/src/content/site";

/**
 * Root 404. Unmatched URLs render against the root layout, which has no chrome,
 * so this page pulls in the header and footer itself — a 404 with no navigation
 * is a dead end. Text: src/content/site.ts.
 */
export default function NotFound() {
  return (
    <>
      <Header />
      <main className="flex min-h-[70vh] flex-1 items-center justify-center px-6 pt-32 pb-24">
        <div className="text-center">
          <p className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            {notFoundPage.code}
          </p>
          <h1 className="font-display mt-4 text-4xl font-semibold text-foreground md:text-5xl">
            {notFoundPage.title}
          </h1>
          <p lang="hi" className="font-hindi-devanagari mt-2 text-lg text-primary">
            {notFoundPage.titleHindi}
          </p>
          <p className="font-body mx-auto mt-4 max-w-md text-muted-foreground">
            {notFoundPage.text}
          </p>
          <Button asChild variant="cta" className="mt-8">
            <Link href="/">{notFoundPage.backHome}</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </>
  );
}
