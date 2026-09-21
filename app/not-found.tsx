import Link from "next/link";
import { Header, Footer } from "@/src/components";

/**
 * Root 404. Unmatched URLs render against the root layout, which has no chrome,
 * so this page pulls in the header and footer itself — a 404 with no navigation
 * is a dead end.
 */
export default function NotFound() {
  return (
    <>
      <Header />
      <main className="flex min-h-[70vh] flex-1 items-center justify-center px-6 pt-32 pb-24">
        <div className="text-center">
          <p className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            404
          </p>
          <h1 className="font-display mt-4 text-4xl font-semibold text-foreground md:text-5xl">
            Page not found
          </h1>
          <p lang="hi" className="font-hindi-devanagari mt-2 text-lg text-primary">
            यह पृष्ठ नहीं मिला
          </p>
          <p className="font-body mx-auto mt-4 max-w-md text-muted-foreground">
            The page you are looking for may have been moved, or it does not exist yet.
          </p>
          <Link
            href="/"
            className="font-display mt-8 inline-block rounded-lg bg-primary px-8 py-3 text-white shadow-lg transition-all duration-300 hover:bg-saffron-dark hover:shadow-xl"
          >
            Back to home
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
