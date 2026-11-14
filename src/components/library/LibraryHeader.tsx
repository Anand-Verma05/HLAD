"use client";

import React from 'react';
import { PlusCircle, ShieldCheck, RefreshCw } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';

interface LibraryHeaderProps {
  totalBooks: number;
  availableBooks: number;
  activeBorrowedCount: number;
  activeLentCount: number;
  userTrustScore?: number | null;
  /** Omit when logged out: hides the "Share a Book" button. */
  onOpenAddBook?: () => void;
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
  showPersonal = true,
  loginHref,
  onRefreshAll,
  isRefreshing = false,
}) => {
  const stats = [
    { value: totalBooks, label: "Books on the shelf", tone: "text-foreground" },
    { value: availableBooks, label: "Available now", tone: "text-emerald-700 dark:text-emerald-400" },
    ...(showPersonal
      ? [
          { value: activeBorrowedCount, label: "Currently reading", tone: "text-primary" },
          { value: activeLentCount, label: "Books I've shared", tone: "text-foreground" },
        ]
      : []),
  ];

  // Laid out like the Team page's roll call: a large Hindi title, a short line, then the
  // numbers set as a ruled row — no card, no tinted boxes.
  return (
    <header>
      <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 lang="hi" className="font-hindi-serif text-[clamp(3.5rem,11vw,7.5rem)] leading-[1.2] text-foreground">
            पुस्तकालय
          </h1>
          <p className="mt-2 font-display text-2xl italic text-foreground/70">HLAD Book Exchange</p>
          <p className="mt-4 max-w-lg font-body text-lg leading-relaxed text-muted-foreground">
            Discover, borrow and share Hindi literature, poetry, academic books and rare classics with
            fellow HLAD members.
          </p>
          {userTrustScore !== null && userTrustScore !== undefined && (
            <Badge variant="outline" className="mt-5 border-primary/40 text-saffron-deep dark:text-primary">
              <ShieldCheck className="mr-1 h-3.5 w-3.5" /> Member standing: {userTrustScore >= 80 ? 'Good' : 'Active'} ({userTrustScore})
            </Badge>
          )}
        </div>

        <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
          {onOpenAddBook ? (
            <Button onClick={onOpenAddBook} variant="cta">
              <PlusCircle className="h-5 w-5" />
              Share a book
            </Button>
          ) : loginHref ? (
            <Button asChild variant="ctaOutline">
              <a href={loginHref}>Log in to borrow &amp; share</a>
            </Button>
          ) : null}

          <Button
            onClick={onRefreshAll}
            variant="ghost"
            size="sm"
            disabled={isRefreshing}
            className="text-xs text-muted-foreground hover:text-primary"
          >
            <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh bookshelf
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
            <dt className="font-body text-xs uppercase tracking-[0.15em] text-muted-foreground">{label}</dt>
            <dd className={`mt-1 font-display text-4xl ${tone}`}>{value}</dd>
          </div>
        ))}
      </dl>
    </header>
  );
};
