// Shared class strings so auth/profile/admin pages look like one system with the rest of the
// site: flat fills, hairline borders, saffron as the only accent — no gradients, glass or glow.
// Colours come from theme tokens (app/globals.css), so dark mode works automatically.

export const pageShell =
  "relative min-h-screen bg-background px-4 pt-28 pb-24 md:px-6 md:pt-32";

export const card = "rounded-xl border border-border bg-card";

export const label = "font-body text-sm font-medium text-foreground";

export const input =
  "w-full rounded-lg border border-border bg-background px-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60";

export const select = `${input} appearance-none cursor-pointer pr-10 bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23999' stroke-width='1.5'%3E%3Cpath d='M4 6l4 4 4-4'/%3E%3C/svg%3E")] bg-no-repeat bg-[right_0.9rem_center]`;

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 font-display text-sm font-medium text-primary-foreground transition-colors hover:bg-saffron-dark disabled:cursor-not-allowed disabled:opacity-60";

export const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-transparent px-4 py-2.5 font-display text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-60";

export const eyebrow = "font-body text-xs font-semibold uppercase tracking-[0.2em] text-primary";

export const roleBadge: Record<string, string> = {
  owner: "bg-gold/15 text-gold border-gold/30",
  admin: "bg-primary/10 text-saffron-deep dark:text-primary border-primary/30",
  member: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25",
  user: "bg-muted text-muted-foreground border-border",
};
