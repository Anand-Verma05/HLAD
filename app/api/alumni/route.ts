import { alumniBatches, getAlumniBatch, searchAlumni } from "@/src/data/alumni";

// Batches never change between deploys, so let the CDN and browser keep each response.
const cacheable = { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" };

/**
 * GET /api/alumni?batch=2024 — everyone in one batch.
 * GET /api/alumni?q=asha     — name/title search across all batches (first 24 matches).
 * Both return `{ members, total }`.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const q = params.get("q")?.trim();

  if (q !== undefined) {
    if (q.length < 2 || q.length > 60) {
      return Response.json({ error: "Search needs 2–60 characters" }, { status: 400 });
    }
    return Response.json(searchAlumni(q), { headers: cacheable });
  }

  const batch = params.get("batch") ?? "";
  const members = alumniBatches.includes(batch) ? getAlumniBatch(batch) : undefined;
  if (!members) return Response.json({ error: "Unknown batch" }, { status: 404 });
  return Response.json({ members, total: members.length }, { headers: cacheable });
}
