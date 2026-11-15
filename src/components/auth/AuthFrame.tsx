import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import { authFrame } from "@/src/content/auth";
import { club } from "@/src/content/site";

/**
 * The page frame shared by /login and /register: a saffron page on the left carrying one
 * large Hindi word and a couplet (the same treatment as the Team page's core section), the
 * form on a plain page on the right. On phones the saffron panel shrinks to a band on top.
 * Usage: `<AuthFrame word="पुनः स्वागत" title="Welcome back" subtitle="…" footer={…}>form</AuthFrame>`
 */
export function AuthFrame({
  word,
  verse,
  poet,
  title,
  subtitle,
  subtitleLang,
  footer,
  children,
}: {
  /** Large Devanagari word for the saffron panel. */
  word: string;
  verse: string;
  poet: string;
  title: string;
  subtitle: string;
  subtitleLang?: "hi";
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[5fr_7fr]">
      <section className="relative flex flex-col justify-between overflow-hidden bg-primary px-6 py-8 text-secondary md:px-12 lg:py-12">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-3 font-display text-xl text-secondary no-underline"
          aria-label={authFrame.homeLinkLabel}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-primary">
            <BookOpen className="h-5 w-5" />
          </span>
          {club.short}
        </Link>

        <div className="mt-10 lg:mt-0">
          <p lang="hi" className="font-hindi-serif text-[clamp(3.5rem,9vw,7rem)] leading-[1.2]">
            {word}
          </p>
          <blockquote
            lang="hi"
            className="mt-6 hidden max-w-sm border-l-2 border-secondary/40 pl-4 font-hindi-devanagari text-lg leading-relaxed lg:block"
          >
            <p className="whitespace-pre-line">{verse}</p>
            <cite className="mt-1 block text-sm not-italic opacity-70">— {poet}</cite>
          </blockquote>
        </div>

        <p className="mt-10 hidden font-body text-sm text-secondary/80 lg:block">
          {authFrame.panelFooter}
        </p>
      </section>

      <section className="flex items-center justify-center px-6 py-12 md:px-12">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="mb-10 inline-flex items-center gap-1.5 font-body text-sm text-muted-foreground no-underline transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" /> {authFrame.backToSite}
          </Link>

          <h1 className="font-display text-4xl text-foreground">{title}</h1>
          <p
            lang={subtitleLang}
            className={`mt-2 text-muted-foreground ${subtitleLang ? "font-hindi-devanagari" : "font-body"}`}
          >
            {subtitle}
          </p>

          <div className="mt-8 border-t border-border pt-8">{children}</div>

          <p className="mt-8 font-body text-sm text-muted-foreground">{footer}</p>
        </div>
      </section>
    </main>
  );
}
