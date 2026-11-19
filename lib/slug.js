// "Kavi Sammelan 2025!" → "kavi-sammelan-2025"
export function slugify(text) {
  return String(text || "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Make `base` unique within a Mongoose model by appending -2, -3, … */
export async function uniqueSlug(model, base, excludeId) {
  const root = slugify(base) || "item";
  let slug = root;
  for (let i = 2; await model.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) }); i++) {
    slug = `${root}-${i}`;
  }
  return slug;
}
