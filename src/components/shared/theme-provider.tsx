"use client";

import * as React from "react";
import { MotionConfig } from "motion/react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider {...props}>
      {/* Every `motion` element follows the visitor's "reduce motion" setting: movement and
          scaling are skipped, opacity/colour still fade. Covers pieces (e.g. the home hero) that
          don't check usePrefersReducedMotion themselves. */}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </NextThemesProvider>
  );
}
