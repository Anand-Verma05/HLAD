import { jsonError, requireUser } from "@/lib/auth";
import { hit, tooManyRequests } from "@/lib/rate-limit";
import { englishToHindi, hindiToEnglish } from "@/lib/transliterate";

// GET /api/transliterate?to=hi&text=Priya  -> { text: "प्रिया" }   (to=en for the reverse)
// Logged in only. Used by /profile to fill in the other name field while typing.
export async function GET(req) {
  try {
    const { user, error } = await requireUser();
    if (error) return error;

    const { searchParams } = new URL(req.url);
    const to = searchParams.get("to");
    const text = (searchParams.get("text") || "").trim().slice(0, 80);
    if (!text || !["hi", "en"].includes(to)) return jsonError("Invalid request", 400);

    const limit = hit(`transliterate:${user._id}`, { limit: 120, windowMs: 10 * 60 * 1000 });
    if (!limit.ok) return tooManyRequests(limit.retryAfter);

    if (to === "en") return Response.json({ text: hindiToEnglish(text).slice(0, 80) });
    try {
      return Response.json({ text: (await englishToHindi(text)).slice(0, 80) });
    } catch (err) {
      console.error("Transliteration failed", err);
      return jsonError("Couldn't fill in the Hindi name", 502);
    }
  } catch (err) {
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
