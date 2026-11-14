// Where to send the user after logging in: the ?next= param, but only same-site paths
// (prevents open redirects like ?next=https://evil.com or //evil.com).
export function safeNext(fallback = "/") {
  if (typeof window === "undefined") return fallback;
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

/** "/login?next=/library" style URL that brings the user back to `path` afterwards. */
export const loginUrl = (path: string, base: "/login" | "/register" = "/login") =>
  path && path !== "/" && !path.startsWith("/login") && !path.startsWith("/register")
    ? `${base}?next=${encodeURIComponent(path)}`
    : base;
