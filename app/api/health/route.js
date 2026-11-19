import dns from "node:dns";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getCloudinary } from "@/lib/cloudinary";

// Dev-only connectivity check: open http://localhost:3000/api/health
export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return Response.json({ message: "Not found" }, { status: 404 });
  }

  const result = { mongodb: { ok: false }, cloudinary: { ok: false } };

  try {
    await connectDB();
    await mongoose.connection.db.admin().ping();
    result.mongodb = {
      ok: true,
      database: mongoose.connection.name,
      host: mongoose.connection.host,
    };
  } catch (err) {
    result.mongodb.error = err.message;
    result.mongodb.dnsServers = dns.getServers();
    result.mongodb.dnsOverride = process.env.MONGODB_DNS_SERVERS || null;
  }

  try {
    const res = await getCloudinary().api.ping();
    result.cloudinary = { ok: res.status === "ok", cloudName: process.env.CLOUDINARY_CLOUD_NAME };
  } catch (err) {
    result.cloudinary.error = err?.error?.message || err.message;
  }

  const ok = result.mongodb.ok && result.cloudinary.ok;
  return Response.json({ ok, ...result }, { status: ok ? 200 : 503 });
}
