"use client";

import React from 'react';
import { PlusCircle, ShieldCheck, RefreshCw, HelpCircle } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { libraryPage } from '@/src/content/library';

const { header: text, stats: statLabels } = libraryPage;

interface LibraryHeaderProps {
  totalBooks: number;
  availableBooks: number;
  activeBorrowedCount: number;
  activeLentCount: number;
  userTrustScore?: number | null;
  /** Omit when logged out: hides the "Share a Book" button. */
  onOpenAddBook?: () => void;
  onOpenGuide?: () => void;
  /** Show the visitor's own stats (reading / shared). False when logged out. */
  showPersonal?: boolean;
  /** Shown instead of the share button when logged out. */
  loginHref?: string;
  onRefreshAll: () => void;
  isRefreshing?: boolean;
}

export const LibraryHeader: React.FC<LibraryHeaderProps> = ({
  totalBooks,
  availableBooks,
  activeBorrowedCount,
  activeLentCount,
  userTrustScore,
  onOpenAddBook,
  onOpenGuide,
  showPersonal = true,
  loginHref,
  onRefreshAll,
  isRefreshing = false,
}) => {
  const stats = [
    { value: totalBooks, label: statLabels.total, tone: "text-foreground" },
    { value: availableBooks, label: statLabels.available, tone: "text-emerald-700 dark:text-emerald-400" },
    ...(showPersonal
      ? [
          { value: activeBorrowedCount, label: statLabels.reading, tone: "text-primary" },
          { value: activeLentCount, label: statLabels.shared, tone: "text-foreground" },
        ]
      : []),
  ];

  // Kavyanjali-inspired editorial header: small uppercase English eyebrow,
  // warm Rozha One Hindi headline, hairline rule, and pill-shaped actions.
  return (
    <header>
      <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="mb-3 flex items-center gap-3">
            <span className="font-body text-xs font-medium uppercase tracking-[0.16em] text-primary">
              {text.eyebrow}
            </span>
            <span className="h-px w-10 bg-gold-soft/70" aria-hidden="true" />
          </div>

          <h1
            lang="hi"
            className="font-hindi-serif text-[clamp(2.8rem,8.5vw,5.75rem)] leading-[1.15] text-foreground"
          >
            {text.titleHindi}
          </h1>
          <p className="mt-2 font-display text-xl italic text-foreground/75 md:text-2xl">
            {text.title}
          </p>
          <p className="mt-4 max-w-lg font-body text-base leading-relaxed text-muted-foreground md:text-lg">
            {text.description}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {userTrustScore !== null && userTrustScore !== undefined && (
              <Badge
                variant="outline"
                className="rounded-full border-primary/40 bg-primary/5 px-3.5 py-1 font-body text-xs text-saffron-deep dark:text-primary"
              >
                <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
                {text.standing(userTrustScore)}
              </Badge>
            )}
            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1 font-hindi text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span>{text.guideButtonHi}</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col lg:items-end">
          {onOpenAddBook ? (
            <Button
              onClick={onOpenAddBook}
              variant="cta"
              className="rounded-full px-6"
            >
              <PlusCircle className="h-4 w-4" />
              <span>{text.shareButton}</span>
            </Button>
          ) : loginHref ? (
            <Button asChild variant="ctaOutline" className="rounded-full px-6">
              <a href={loginHref}>{text.loginButton}</a>
            </Button>
          ) : null}

          <Button
            onClick={onRefreshAll}
            variant="ghost"
            size="sm"
            disabled={isRefreshing}
            className="rounded-full text-xs text-muted-foreground hover:text-primary"
          >
            <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            {text.refreshButton}
          </Button>
        </div>
      </div>

      <dl className={`mt-12 grid grid-cols-2 border-y border-border ${showPersonal ? "md:grid-cols-4" : "md:max-w-md"}`}>
        {stats.map(({ value, label, tone }, i) => (
          <div
            key={label}
            className={`py-5 ${i % 2 ? "pl-5" : "pr-5"} ${i % 2 ? "border-l border-border" : ""} ${
              i >= 2 ? "border-t border-border md:border-t-0" : ""
            } ${i === 2 ? "md:border-l md:pl-5" : ""}`}
          >
            <dt className="font-body text-xs uppercase tracking-[0.14em] text-muted-foreground">{label}</dt>
            <dd className={`mt-1 font-display text-3xl md:text-4xl ${tone}`}>{value}</dd>
          </div>
        ))}
      </dl>
    </header>
  );
};
