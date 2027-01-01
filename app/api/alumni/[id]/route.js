import mongoose from "mongoose";
import { jsonError, requireUser, validationErrorResponse } from "@/lib/auth";
import { ALUMNI_MANAGERS } from "@/lib/roles";
import { applyAlumnusInput } from "@/lib/alumnus-input";
import { destroyImages } from "@/lib/cloudinary";
import alumnusModel from "@/models/alumnus";

async function load(params) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return { error: jsonError("Invalid alumni id", 400) };
  const alumnus = await alumnusModel.findById(id);
  if (!alumnus) return { error: jsonError("Alumnus not found", 404) };
  return { alumnus };
}

// PATCH /api/alumni/:id — edit an alumnus (owner)
export async function PATCH(req, { params }) {
  try {
    const { error: authError } = await requireUser(ALUMNI_MANAGERS);
    if (authError) return authError;
    const { alumnus, error } = await load(params);
    if (error) return error;

    const body = await req.json().catch(() => ({}));
    const result = applyAlumnusInput(alumnus, body);
    if (result.error) return jsonError(result.error, 400);

    await alumnus.save();
    if (result.replacedPhoto) destroyImages([result.replacedPhoto]);
    return Response.json({ alumnus: alumnus.toPrivateJSON() });
  } catch (err) {
    if (err?.code === 11000) return jsonError("Another alumnus already has this email", 409);
    const invalid = validationErrorResponse(err);
    if (invalid) return invalid;
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}

// DELETE /api/alumni/:id — remove an alumnus and their photo (owner)
export async function DELETE(req, { params }) {
  try {
    const { error: authError } = await requireUser(ALUMNI_MANAGERS);
    if (authError) return authError;
    const { alumnus, error } = await load(params);
    if (error) return error;

    await alumnus.deleteOne();
    destroyImages([alumnus.photo?.publicId]);
    return Response.json({ message: "Alumnus deleted" });
  } catch (err) {
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
