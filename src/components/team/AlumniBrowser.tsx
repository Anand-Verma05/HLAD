"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { MemberCard } from "@/src/components/team/TeamCards";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Skeleton } from "@/src/components/ui/skeleton";
import { cn } from "@/src/components/ui/utils";
import type { AlumniBatch, Alumnus } from "@/src/lib/alumni";

type Result = { members: Alumnus[]; total: number };

const PAGE = 12; // cards drawn at a time
const MIN_QUERY = 2;
const grid = "mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-8";

/**
 * The alumni, one batch at a time. The newest batch arrives with the page; any other batch is
 * fetched when picked and kept, and typing in the search box looks across every batch on the
 * server (debounced, stale requests cancelled, results capped) instead of loading them all.
 * Cards are drawn 12 at a time.
 * Usage: `<AlumniBrowser batches={batches} initial={{ members, total }} />` (at least one batch)
 */
export function AlumniBrowser({ batches, initial }: { batches: AlumniBatch[]; initial: Result }) {
  const [batch, setBatch] = useState(batches[0].year);
  const [query, setQuery] = useState("");
  const [q, setQ] = useState(""); // `query` after a pause in typing
  const [data, setData] = useState<Record<string, Result>>({ [`b:${batches[0].year}`]: initial });
  const [failed, setFailed] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [shown, setShown] = useState<Record<string, number>>({});
  const [lit, setLit] = useState<number | string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setQ(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);

  const searching = q.length >= MIN_QUERY;
  const key = searching ? `q:${q}` : `b:${batch}`;
  const result = data[key];

  useEffect(() => {
    if (data[key]) return;
    const controller = new AbortController();
    fetch(searching ? `/api/alumni?q=${encodeURIComponent(q)}` : `/api/alumni?batch=${batch}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json() as Promise<Result>;
      })
      .then((next) => {
        setData((all) => ({ ...all, [key]: next }));
        setFailed(null);
      })
      .catch((err) => {
        if (err.name !== "AbortError") setFailed(key);
      });
    return () => controller.abort();
  }, [key, data, searching, q, batch, attempt]);

  const count = shown[key] ?? PAGE;
  const list = result?.members.slice(0, count) ?? [];
  const remaining = (result?.members.length ?? 0) - count;
  const pick = (year: string) => {
    setBatch(year);
    setQuery("");
    setQ("");
  };

  let status = "";
  if (result) {
    status = searching
      ? `${result.total} ${result.total === 1 ? "result" : "results"} for “${q}” across all batches${result.total > result.members.length ? `, showing the first ${result.members.length}` : ""}`
      : `${result.total} ${result.total === 1 ? "person" : "alumni"} from the batch of ${batch}`;
  }

  return (
    <div>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Batch" className="flex flex-wrap gap-2">
          {batches.map(({ year }) => {
            const active = !searching && year === batch;
            return (
              <button
                key={year}
                type="button"
                onClick={() => pick(year)}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-5 py-2.5 font-display text-base transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-foreground hover:border-primary hover:text-primary",
                )}
              >
                {year}
              </button>
            );
          })}
        </div>
        <div className="relative w-full lg:max-w-sm">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search all batches by name or title"
            aria-label="Search alumni"
            className="h-11 pl-9"
          />
        </div>
      </div>

      <p aria-live="polite" className="mt-8 font-body text-muted-foreground">
        {status}
      </p>

      {!result && failed === key && (
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <p className="font-body text-foreground">Couldn’t load the alumni.</p>
          <Button variant="ctaOutline" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </Button>
        </div>
      )}

      {!result && failed !== key && (
        <ul aria-hidden className={grid}>
          {Array.from({ length: 8 }, (_, i) => (
            <li key={i}>
              <Skeleton className="aspect-[3/4] rounded-tl-[4.5rem] rounded-br-[4.5rem]" />
              <Skeleton className="mt-7 h-6 w-3/4" />
              <Skeleton className="mt-2 h-5 w-1/2" />
            </li>
          ))}
        </ul>
      )}

      {result && result.members.length === 0 && (
        <p className="mt-10 font-body text-lg text-foreground">
          No one matches “{q}”. Try another spelling, or a title like “Debating”.
        </p>
      )}

      {list.length > 0 && (
        <ul className={grid}>
          {list.map((alumnus) => (
            <MemberCard
              key={alumnus.id}
              member={alumnus}
              lit={lit === alumnus.id}
              onToggle={() => setLit(lit === alumnus.id ? null : alumnus.id)}
              note={
                <>
                  {alumnus.role}
                  {alumnus.work && <span className="block">{alumnus.work}</span>}
                  {searching && <span className="block">Batch of {alumnus.batch}</span>}
                </>
              }
            />
          ))}
        </ul>
      )}

      {remaining > 0 && (
        <div className="mt-14 text-center">
          <Button variant="ctaOutline" onClick={() => setShown((s) => ({ ...s, [key]: count + PAGE }))}>
            Show {Math.min(PAGE, remaining)} more
          </Button>
        </div>
      )}
    </div>
  );
}
