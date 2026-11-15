"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { BRANCHES } from "@/lib/profile-options";
import { teamPage } from "@/src/content/team";

const text = teamPage.filters;

const field =
  "w-full border-0 border-b border-border bg-transparent py-2 font-body text-sm text-foreground outline-none transition-colors focus:border-primary";

/**
 * Batch / branch / name filters for /team. They live in the URL (shareable), and the
 * server page re-renders with the filtered members.
 */
export function TeamFilters({ batches }: { batches: number[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const urlQ = params.get("q") || "";
  const [q, setQ] = useState(urlQ);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  // Debounce typing into the URL.
  useEffect(() => {
    if (q === urlQ) return;
    const t = setTimeout(() => setParam("q", q.trim()), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const active = ["q", "batch", "branch"].some((k) => params.get(k));

  return (
    <div className="mt-10 grid max-w-xl gap-5 sm:grid-cols-[1.4fr_1fr_1fr_auto] sm:items-end">
      <label className="relative block">
        <span className="sr-only">{text.searchLabel}</span>
        <Search className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={text.searchPlaceholder} className={`${field} pl-6`} />
      </label>
      <label className="block">
        <span className="sr-only">{text.batchLabel}</span>
        <select value={params.get("batch") || ""} onChange={(e) => setParam("batch", e.target.value)} className={`${field} cursor-pointer`}>
          <option value="">{text.allBatches}</option>
          {batches.map((y) => (
            <option key={y} value={y}>{text.batchOption(y)}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="sr-only">{text.branchLabel}</span>
        <select value={params.get("branch") || ""} onChange={(e) => setParam("branch", e.target.value)} className={`${field} cursor-pointer`}>
          <option value="">{text.allBranches}</option>
          {BRANCHES.map((b) => (
            <option key={b.value} value={b.value}>{b.label}</option>
          ))}
        </select>
      </label>
      {active && (
        <button
          type="button"
          onClick={() => { setQ(""); router.replace(pathname, { scroll: false }); }}
          className="inline-flex items-center gap-1 py-2 font-body text-sm text-muted-foreground underline decoration-primary underline-offset-4 hover:text-primary"
        >
          <X className="h-3.5 w-3.5" /> {text.clear}
        </button>
      )}
    </div>
  );
}
