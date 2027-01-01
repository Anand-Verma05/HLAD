import { connectDB } from "@/lib/db";
import { applyAlumnusInput } from "@/lib/alumnus-input";
import { jsonError, requireUser, validationErrorResponse } from "@/lib/auth";
import { ALUMNI_MANAGERS } from "@/lib/roles";
import alumnusModel from "@/models/alumnus";
import { getAlumniBatch, searchAlumni } from "@/src/lib/alumni";

/**
 * GET /api/alumni?batch=2024 — everyone in one batch (public).
 * GET /api/alumni?q=asha     — name/title/work search across all batches, first 24 matches (public).
 * Both return `{ members, total }` without emails or phone numbers.
 * GET /api/alumni?all=1      — every alumnus with every field, hidden ones too (owner).
 */
export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;

    if (params.get("all") === "1") {
      const { error } = await requireUser(ALUMNI_MANAGERS);
      if (error) return error;
      const alumni = await alumnusModel.find().sort({ batch: -1, name: 1 });
      return Response.json({ alumni: alumni.map((a: { toPrivateJSON: () => unknown }) => a.toPrivateJSON()) });
    }

    const q = params.get("q")?.trim();
    if (q !== undefined) {
      if (q.length < 2 || q.length > 60) return jsonError("Search needs 2–60 characters", 400);
      return Response.json(await searchAlumni(q));
    }

    const batch = params.get("batch") ?? "";
    const members = /^\d{4}$/.test(batch) ? await getAlumniBatch(batch) : [];
    if (!members.length) return jsonError("Unknown batch", 404);
    return Response.json({ members, total: members.length });
  } catch (err) {
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}

// POST /api/alumni — add an alumnus (owner). Fields: see models/alumnus.js; `photo` is a signed upload.
export async function POST(request: Request) {
  try {
    const { error } = await requireUser(ALUMNI_MANAGERS);
    if (error) return error;

    const doc = new alumnusModel({});
    const result = applyAlumnusInput(doc, await request.json().catch(() => ({})));
    if (result.error) return jsonError(result.error, 400);

    await connectDB();
    await alumnusModel.init(); // makes sure the unique email index exists before the first save
    await doc.save();
    return Response.json({ alumnus: doc.toPrivateJSON() }, { status: 201 });
  } catch (err) {
    if ((err as { code?: number })?.code === 11000) return jsonError("Another alumnus already has this email", 409);
    const invalid = validationErrorResponse(err);
    if (invalid) return invalid;
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
