// Where to send the user after logging in: the ?next= param, but only same-site paths
// (prevents open redirects like ?next=https://evil.com or //evil.com).
export function safeNext(fallback = "/") {
  if (typeof window === "undefined") return fallback;
  return sameSitePath(new URLSearchParams(window.location.search).get("next"), window.location.origin) ?? fallback;
}

/**
 * `next` as a path on this site, or null. The browser's own URL parser decides, because it reads
 * more than "//" as "another site": "/\\evil.com" and "/<tab>/evil.com" too.
 */
export function sameSitePath(next: string | null, origin: string): string | null {
  if (!next || !next.startsWith("/") || /[\\\u0000-\u001f]/.test(next)) return null;
  try {
    const url = new URL(next, origin);
    if (url.origin !== origin || url.pathname.startsWith("//")) return null;
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
}

/** "/login?next=/library" style URL that brings the user back to `path` afterwards. */
export const loginUrl = (path: string, base: "/login" | "/register" = "/login") =>
  path && path !== "/" && !path.startsWith("/login") && !path.startsWith("/register")
    ? `${base}?next=${encodeURIComponent(path)}`
    : base;
