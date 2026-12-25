// One-off: copies each user's old single `department` into the new `teams` list.
// Usage: npm run migrate:teams   (safe to re-run; skips users who already have `teams`)
// The old `department` field is left in place, so an older deployment keeps working.
import fs from "node:fs";
import dns from "node:dns";
import mongoose from "mongoose";

const envFile = [new URL("../.env.local", import.meta.url), new URL("../.env", import.meta.url)].find((u) => fs.existsSync(u));
if (!envFile) throw new Error("No .env.local or .env found — copy .env.example and fill it in.");
const env = Object.fromEntries(
  fs.readFileSync(envFile, "utf8")
    .split(/\r?\n/)
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()])
);
if (env.MONGODB_DNS_SERVERS) dns.setServers(env.MONGODB_DNS_SERVERS.split(",").map((s) => s.trim()));

await mongoose.connect(env.MONGODB_URI);
const res = await mongoose.connection.db.collection("users").updateMany({ teams: { $exists: false } }, [
  { $set: { teams: { $cond: [{ $in: [{ $ifNull: ["$department", ""] }, [""]] }, [], ["$department"]] } } },
]);
console.log(`Moved ${res.modifiedCount} user(s) to the new "teams" list.`);
await mongoose.disconnect();
