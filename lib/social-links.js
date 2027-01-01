// Turns what people type for their social links into full URLs. Used by profiles and alumni.

const clean = (v) => String(v || "").trim();
const isUrl = (s) => /^https?:\/\//i.test(s);

/** "@name", "name" or "instagram.com/name" → https://instagram.com/name */
export function normalizeInstagram(v) {
  const s = clean(v);
  if (!s || isUrl(s)) return s;
  if (/^(www\.)?instagram\.com\//i.test(s)) return `https://${s}`;
  return `https://instagram.com/${s.replace(/^@/, "")}`;
}

/** "linkedin.com/in/name" → https://linkedin.com/in/name */
export function normalizeLinkedin(v) {
  const s = clean(v);
  if (!s || isUrl(s)) return s;
  return `https://${s.replace(/^\/+/, "")}`;
}
