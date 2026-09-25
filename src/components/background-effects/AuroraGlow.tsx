/**
 * Two large blurred saffron/gold blobs that drift slowly behind a hero (CSS keyframes in
 * theme.css, so this stays a server component and stops under reduced motion).
 * Place as the first child of a `relative isolate overflow-hidden` section.
 */
export function AuroraGlow() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <div className="animate-aurora absolute left-1/2 top-1/4 h-105 w-105 -translate-x-[70%] rounded-full bg-primary/25 blur-[110px]" />
      <div
        className="animate-aurora absolute left-1/2 top-1/3 h-95 w-95 -translate-x-[10%] rounded-full bg-gold/25 blur-[110px]"
        style={{ animationDelay: "-5s" }}
      />
    </div>
  );
}
