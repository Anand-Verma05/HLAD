// Small in-memory rate limiter for the login and register routes.
// It counts attempts per key (e.g. "login:<ip>") inside a time window. It lives in server memory,
// so it resets on restart and each server instance counts separately — enough to stop casual
// password guessing; use a shared store (Redis/Mongo) if the site ever runs on many instances.

const buckets = new Map(); // key -> { count, resetAt }
const MAX_KEYS = 10_000;

/** The caller's IP, from the proxy headers (Vercel and most hosts set x-forwarded-for). */
export function clientIp(req) {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

/**
 * Record one attempt for `key`. Returns { ok: true } while under `limit` attempts per `windowMs`,
 * else { ok: false, retryAfter } with the seconds until the window resets.
 */
export function hit(key, { limit, windowMs }) {
  const now = Date.now();
  let b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    if (buckets.size >= MAX_KEYS) sweep(now);
    b = { count: 0, resetAt: now + windowMs };
    buckets.set(key, b);
  }
  b.count++;
  if (b.count > limit) return { ok: false, retryAfter: Math.ceil((b.resetAt - now) / 1000) };
  return { ok: true };
}

/** Forget a key (e.g. after a successful login, so earlier typos don't count against the user). */
export function reset(key) {
  buckets.delete(key);
}

/** Take back one attempt counted by hit() (it turned out to be a successful login). */
export function refund(key) {
  const b = buckets.get(key);
  if (b && b.count > 0) b.count--;
}

function sweep(now) {
  for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
  // Still full (an attack from many IPs): drop the oldest entries.
  if (buckets.size >= MAX_KEYS) {
    const extra = buckets.size - MAX_KEYS / 2;
    let i = 0;
    for (const k of buckets.keys()) {
      if (i++ >= extra) break;
      buckets.delete(k);
    }
  }
}

/** A 429 JSON response with a Retry-After header. */
export function tooManyRequests(retryAfter) {
  return Response.json(
    { message: `Too many attempts. Please try again in ${Math.ceil(retryAfter / 60)} minute(s).` },
    { status: 429, headers: { "Retry-After": String(retryAfter) } }
  );
}
