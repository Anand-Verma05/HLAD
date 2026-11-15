"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { headerText } from "@/src/content/site";

// Both icons stay in the DOM and CSS picks one, so server and client markup match
// without a `mounted` flag.
export function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="p-2 rounded-lg bg-accent/20 hover:bg-accent/40 transition-colors border border-border"
      aria-label={headerText.toggleTheme}
    >
      <Sun className="hidden w-5 h-5 text-primary dark:block" />
      <Moon className="block w-5 h-5 text-secondary dark:hidden" />
    </button>
  );
}
