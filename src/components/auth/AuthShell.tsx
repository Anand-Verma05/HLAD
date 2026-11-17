import { BreathingOrb } from "@/src/components/background-effects/BreathingOrb";

type AuthShellProps = {
  /** English headline (Rozha), e.g. "Welcome back". */
  title: string;
  /** Hindi follow-up under the headline. */
  titleHindi: string;
  /** One line under the headline. */
  intro: string;
  /** Shown under the headline on desktop only (a quote, a list…). */
  aside?: React.ReactNode;
  /** The form card's contents. */
  children: React.ReactNode;
};

/**
 * Page frame for /login and /register, built from the home hero: the same parchment gradient,
 * saffron glow and faint rings, with the form card standing where the feather stands — inside
 * the hero's two tilted frames.
 */
export function AuthShell({ title, titleHindi, intro, aside, children }: AuthShellProps) {
  return (
    <main className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-gradient-to-b from-parchment via-parchment to-[var(--hero-to)] px-4 pt-32 pb-20 sm:px-6 md:pt-36">
      <BreathingOrb className="-left-40 -top-24 h-[520px] w-[520px]" color="rgba(244,168,98,0.20)" duration={12} />
      <BreathingOrb className="-right-40 -bottom-40 h-[560px] w-[560px]" color="rgba(255,153,51,0.16)" duration={15} delay={2} />
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07]">
        <div className="absolute left-[5%] top-[20%] h-72 w-72 rounded-full border border-charcoal" />
        <div className="absolute right-[8%] top-[12%] h-96 w-96 rounded-full border border-charcoal" />
        <div className="absolute bottom-[10%] left-[30%] h-48 w-48 rounded-full border border-charcoal" />
      </div>

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 md:grid-cols-2 md:gap-12 lg:gap-20">
        <div className="text-center md:text-left">
          <h1 className="font-hindi-serif text-[clamp(2.6rem,7vw,4.25rem)] leading-[1.1] text-foreground">
            {title}
          </h1>
          <p lang="hi" className="mt-2 font-hindi-devanagari text-2xl text-primary">
            {titleHindi}
          </p>
          <p className="mx-auto mt-4 max-w-md font-body text-muted-foreground md:mx-0">{intro}</p>
          {aside && <div className="mt-10 hidden max-w-lg md:block">{aside}</div>}
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.12]">
            <div className="absolute h-[calc(100%+3rem)] w-[calc(100%+2rem)] rotate-6 rounded-3xl border border-charcoal" />
            <div className="absolute h-[calc(100%+1.5rem)] w-[calc(100%+1rem)] -rotate-3 rounded-3xl border border-charcoal" />
          </div>
          <div className="relative rounded-2xl border border-border border-t-4 border-t-primary bg-card/90 p-6 shadow-[0_20px_60px_rgba(42,34,28,0.10)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.35)] sm:p-8">
            {children}
          </div>
        </div>
      </div>
    </main>
  );
}
