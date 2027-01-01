// End-to-end API test for the HLAD website.
//
// Usage (dev server running on http://localhost:3000):
//   PowerShell:  $env:TEST_OWNER_EMAIL="you@example.com"; $env:TEST_OWNER_PASSWORD="..."; npm run test:api
//   bash:        TEST_OWNER_EMAIL=you@example.com TEST_OWNER_PASSWORD=... npm run test:api
// Optional: TEST_BASE_URL (default http://localhost:3000).
//
// It talks to the REAL database in .env.local. Everything it creates (2 test accounts, 2 draft
// events, hidden albums, 2 tiny Cloudinary images) is named "Claude API Test ..." / claude-apitest-*
// and deleted at the end. Library calls are read-only.
// Login/register are rate-limited (lib/rate-limit.js): running this more than about once per hour
// from one machine can hit 429s on register; restart the dev server to reset the counters.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OWNER_EMAIL = process.env.TEST_OWNER_EMAIL || process.argv[2];
const OWNER_PASS = process.env.TEST_OWNER_PASSWORD || process.argv[3];
const BASE = (process.env.TEST_BASE_URL || "http://localhost:3000").replace(/\/+$/, "");
if (!OWNER_EMAIL || !OWNER_PASS) {
  console.error("Set TEST_OWNER_EMAIL and TEST_OWNER_PASSWORD (an owner account) first.");
  process.exit(2);
}
const require = createRequire(path.join(projectDir, "package.json"));

// ---------- env ----------
const env = {};
for (const line of readFileSync(path.join(projectDir, ".env.local"), "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m) env[m[1]] = m[2];
}

// ---------- tiny client with a cookie jar ----------
class Client {
  constructor(name) { this.name = name; this.cookie = ""; }
  async req(method, p, body, { raw = false } = {}) {
    const headers = {};
    if (this.cookie) headers.cookie = this.cookie;
    if (body !== undefined) headers["content-type"] = "application/json";
    const t0 = Date.now();
    let res;
    try {
      res = await fetch(BASE + p, { method, headers, body: body === undefined ? undefined : raw ? body : JSON.stringify(body), redirect: "manual" });
    } catch (e) {
      return { status: 0, data: { error: String(e) }, ms: Date.now() - t0 };
    }
    for (const c of res.headers.getSetCookie?.() || []) {
      const [pair] = c.split(";");
      const [k, v] = pair.split("=");
      if (k === "token") this.cookie = v ? `token=${v}` : "";
    }
    const text = await res.text();
    let data; try { data = JSON.parse(text); } catch { data = text.slice(0, 200); }
    return { status: res.status, data, ms: Date.now() - t0, headers: res.headers };
  }
}

const results = [];
function check(group, name, r, expectStatus, extra = true, note = "") {
  const okStatus = Array.isArray(expectStatus) ? expectStatus.includes(r.status) : r.status === expectStatus;
  const pass = okStatus && !!extra;
  results.push({ group, name, expected: String(expectStatus), got: r.status, ms: r.ms, pass, note: note || (pass ? "" : JSON.stringify(r.data).slice(0, 220)) });
  return pass;
}

const anon = new Client("anon");
const owner = new Client("owner");
const userA = new Client("testA");
const userB = new Client("testB");
const stamp = Date.now();
const emailA = `claude-apitest-a-${stamp}@nitkkr.ac.in`;
const emailB = `claude-apitest-b-${stamp}@nitkkr.ac.in`;
const created = { users: [], events: [], albums: [], alumni: [], cloudinary: [] };

// Puts a known sign-up code in the database, so this test never emails a (made-up) college address.
const CODE = "123456";
async function plantCode(email) {
  const mongoose = require("mongoose");
  const dns = await import("node:dns");
  if (env.MONGODB_DNS_SERVERS) dns.setServers(env.MONGODB_DNS_SERVERS.split(",").map((s) => s.trim()));
  if (mongoose.connection.readyState !== 1) await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  const { createHmac } = await import("node:crypto");
  const codeHash = createHmac("sha256", env.JWT_SECRET).update(`signup:${email}:${CODE}`).digest("hex"); // as lib/signup.js
  await mongoose.connection.db.collection("signupotps").updateOne(
    { email },
    { $set: { codeHash, attempts: 0, sentAt: new Date(), expiresAt: new Date(Date.now() + 10 * 60 * 1000) } },
    { upsert: true }
  );
}

async function signedUpload(client, folder) {
  const s = await client.req("POST", "/api/upload/sign", { folder });
  if (s.status !== 200) return { sign: s };
  const fd = new FormData();
  // 1x1 transparent PNG
  fd.append("file", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=");
  fd.append("api_key", s.data.apiKey);
  fd.append("timestamp", String(s.data.timestamp));
  fd.append("signature", s.data.signature);
  fd.append("folder", s.data.folder);
  fd.append("allowed_formats", s.data.allowed_formats);
  const t0 = Date.now();
  const up = await fetch(s.data.uploadUrl, { method: "POST", body: fd });
  const data = await up.json();
  if (data.public_id) created.cloudinary.push(data.public_id);
  return { sign: s, upload: { status: up.status, data, ms: Date.now() - t0 } };
}

try {
  // ================= Health =================
  let r = await anon.req("GET", "/api/health");
  check("Health", "GET /api/health (Mongo + Cloudinary)", r, 200, r.data?.ok);

  // ================= Auth: register =================
  r = await anon.req("POST", "/api/auth/register", { name: "", email: emailA, password: "password123" });
  check("Auth", "register: missing name -> 400", r, 400);
  r = await anon.req("POST", "/api/auth/register", { name: "X", email: emailA, password: "short" });
  check("Auth", "register: password < 8 -> 400", r, 400);
  r = await anon.req("POST", "/api/auth/register", { name: "X", email: "not-an-email", password: "password123" });
  check("Auth", "register: invalid email -> 400", r, 400);
  r = await anon.req("POST", "/api/auth/register/send-otp", { name: "X", email: "someone@gmail.com", password: "password123" });
  check("Auth", "send-otp: non-college email -> 400", r, 400);
  r = await anon.req("POST", "/api/auth/register", { name: "X", email: emailA, password: "password123" });
  check("Auth", "register: no code -> 400", r, 400);
  r = await anon.req("POST", "/api/auth/register", { name: "X", email: emailA, password: "password123", otp: CODE });
  check("Auth", "register: code never requested -> 400", r, 400);
  await plantCode(emailA);
  r = await anon.req("POST", "/api/auth/register", { name: "X", email: emailA, password: "password123", otp: "000000" });
  check("Auth", "register: wrong code -> 400", r, 400);
  r = await userA.req("POST", "/api/auth/register", { name: "Claude API Test A", email: emailA.toUpperCase(), personalEmail: "claude-apitest@example.com", password: "password123", otp: CODE });
  check("Auth", "register: new user -> 201 + cookie", r, 201, userA.cookie && r.data?.user?.role === "user" && r.data.user.email === emailA && !("password" in r.data.user));
  if (r.data?.user?.id) created.users.push(r.data.user.id);
  const idA = r.data?.user?.id;
  r = await anon.req("POST", "/api/auth/register", { name: "Dup", email: emailA, password: "password123", otp: CODE });
  check("Auth", "register: duplicate email -> 409", r, 409);
  await plantCode(emailB);
  r = await userB.req("POST", "/api/auth/register", { name: "Claude API Test B", email: emailB, password: "password123", otp: CODE });
  check("Auth", "register: second test user -> 201", r, 201);
  if (r.data?.user?.id) created.users.push(r.data.user.id);
  const idB = r.data?.user?.id;

  // ================= Auth: login =================
  r = await anon.req("POST", "/api/auth/login", {});
  check("Auth", "login: empty body -> 400", r, 400);
  r = await anon.req("POST", "/api/auth/login", { email: OWNER_EMAIL, password: "wrong-password" });
  check("Auth", "login: wrong password -> 401", r, 401);
  r = await anon.req("POST", "/api/auth/login", { email: { $ne: null }, password: { $ne: null } });
  check("Auth", "login: NoSQL-injection object -> rejected", r, [400, 401]);
  r = await owner.req("POST", "/api/auth/login", { email: "  " + OWNER_EMAIL.toUpperCase() + " ", password: OWNER_PASS });
  check("Auth", "login: owner (mixed case + spaces) -> 200", r, 200, owner.cookie && r.data?.user?.role === "owner");
  const ownerId = r.data?.user?.id;
  // Rate limit: 8 failed logins per email per 15 min -> the 9th answers 429.
  const victim = `claude-apitest-ratelimit-${stamp}@example.com`;
  let last;
  for (let i = 0; i < 9; i++) last = await anon.req("POST", "/api/auth/login", { email: victim, password: "wrong-password" });
  check("Auth", "login: 9th failed attempt for one email -> 429", last, 429);

  // ================= Auth: me =================
  r = await anon.req("GET", "/api/auth/me");
  check("Auth", "me: logged out -> 200 {user:null}", r, 200, r.data?.user === null);
  r = await owner.req("GET", "/api/auth/me");
  check("Auth", "me: owner profile", r, 200, r.data?.user?.email === OWNER_EMAIL.toLowerCase());

  // PATCH me (on test user A only)
  r = await anon.req("PATCH", "/api/auth/me", { name: "x" });
  check("Profile", "PATCH me: logged out -> 401", r, 401);
  r = await userA.req("PATCH", "/api/auth/me", {
    name: "Claude Test A", phone: "98765-43210", batch: 2027, bio: "API test",
    social: { linkedin: "linkedin.com/in/test", instagram: "@hlad_test" },
  });
  check("Profile", "PATCH me: valid update + URL normalisation", r, 200,
    r.data?.user?.phone === "9876543210" && r.data?.user?.social?.instagram === "https://instagram.com/hlad_test");
  r = await userA.req("PATCH", "/api/auth/me", { role: "owner", email: "hijack@example.com" });
  check("Profile", "PATCH me: role/email ignored", r, 200, r.data?.user?.role === "user" && r.data?.user?.email === emailA);
  r = await userA.req("PATCH", "/api/auth/me", { phone: "123" });
  check("Profile", "PATCH me: bad phone -> 400", r, 400);
  r = await userA.req("PATCH", "/api/auth/me", { position: "Secretary" });
  check("Profile", "PATCH me: non-admin claims Secretary -> 403", r, 403);
  r = await userA.req("PATCH", "/api/auth/me", { position: "Coordinator", teams: ["writing", "media"] });
  check("Profile", "PATCH me: non-admin sets other position + teams", r, 200,
    r.data?.user?.position === "Coordinator" && r.data?.user?.positionHindi === "समन्वयक" && r.data?.user?.teams?.length === 2);
  r = await userA.req("PATCH", "/api/auth/me", { position: "Committee Head" });
  check("Profile", "PATCH me: head of two teams -> 400", r, 400);
  r = await userA.req("PATCH", "/api/auth/me", { position: "Committee Head", teams: ["writing"] });
  check("Profile", "PATCH me: head of one team", r, 200, r.data?.user?.teams?.length === 1);
  r = await userA.req("PATCH", "/api/auth/me", { position: "Not A Position" });
  check("Profile", "PATCH me: unknown position -> 400", r, 400);
  r = await userA.req("PATCH", "/api/auth/me", { teams: ["not-a-team"] });
  check("Profile", "PATCH me: unknown club team -> 400", r, 400);
  r = await anon.req("GET", "/api/transliterate?to=hi&text=priya");
  check("Profile", "transliterate: logged out -> 401", r, 401);
  r = await userA.req("GET", "/api/transliterate?to=hi&text=priya");
  check("Profile", "transliterate: English -> Hindi", r, 200, r.data?.text === "प्रिया");
  r = await userA.req("GET", "/api/transliterate?to=en&text=" + encodeURIComponent("राहुल शर्मा"));
  check("Profile", "transliterate: Hindi -> English", r, 200, r.data?.text === "Rahul Sharma");

  // ================= Upload signing + real Cloudinary upload =================
  r = await anon.req("POST", "/api/upload/sign", { folder: "avatars" });
  check("Upload", "sign: logged out -> 401", r, 401);
  r = await userA.req("POST", "/api/upload/sign", { folder: "events" });
  check("Upload", "sign: user -> events folder -> 403", r, 403);
  for (const folder of ["constructor", "toString", "secret"]) {
    r = await userA.req("POST", "/api/upload/sign", { folder });
    check("Upload", `sign: folder '${folder}' -> 400`, r, 400);
  }
  const av = await signedUpload(userA, "avatars");
  check("Upload", "sign: user -> avatars -> 200", av.sign, 200);
  if (av.upload) {
    check("Upload", "Cloudinary upload with signature", av.upload, 200, av.upload.data.public_id?.startsWith("hlad/avatars/"));
    r = await userA.req("PATCH", "/api/auth/me", { photo: { url: av.upload.data.secure_url, publicId: av.upload.data.public_id } });
    check("Profile", "PATCH me: set uploaded avatar", r, 200, r.data?.user?.photo === av.upload.data.secure_url);
    r = await userA.req("PATCH", "/api/auth/me", { photo: null });
    check("Profile", "PATCH me: remove avatar", r, 200, r.data?.user?.photo === "");
  }

  // ================= Users (admin) =================
  r = await anon.req("GET", "/api/users");
  check("Users", "GET /api/users logged out -> 401", r, 401);
  r = await userA.req("GET", "/api/users");
  check("Users", "GET /api/users as user -> 403", r, 403);
  r = await owner.req("GET", "/api/users");
  check("Users", "GET /api/users as owner", r, 200, Array.isArray(r.data?.users), `${r.data?.users?.length} users`);
  r = await anon.req("POST", "/api/users/lookup", { ids: [idB] });
  check("Users", "POST /api/users/lookup logged out -> 401", r, 401);
  r = await userA.req("POST", "/api/users/lookup", { ids: [idB] });
  check("Users", "POST /api/users/lookup gives the name, not the email", r, 200, r.data?.users?.[idB]?.name && r.data.users[idB].email === "");

  // ================= Promote / demote =================
  r = await userA.req("PATCH", "/api/users/promote", { userId: idB, newRole: "member" });
  check("Roles", "promote as plain user -> 403", r, 403);
  r = await owner.req("PATCH", "/api/users/promote", { userId: idA, newRole: "owner" });
  check("Roles", "promote to owner -> 403", r, 403);
  r = await owner.req("PATCH", "/api/users/promote", { userId: ownerId, newRole: "admin" });
  check("Roles", "owner changing own role -> 400/403", r, [400, 403]);
  r = await owner.req("PATCH", "/api/users/promote", { userId: idA, newRole: "admin" });
  check("Roles", "owner: user -> admin", r, 200, r.data?.user?.role === "admin");
  r = await userA.req("PATCH", "/api/users/promote", { userId: idB, newRole: "admin" });
  check("Roles", "admin: make someone admin -> 403", r, 403);
  r = await userA.req("PATCH", "/api/users/demote", { userId: ownerId, newRole: "admin" });
  check("Roles", "admin: demote owner -> 403", r, 403);
  r = await userA.req("PATCH", "/api/users/promote", { userId: idB, newRole: "member" });
  check("Roles", "admin: user -> member", r, 200, r.data?.user?.role === "member");

  // ================= Team =================
  r = await anon.req("GET", "/api/team");
  const teamOk = r.status === 200 && r.data.members.every((m) => !("phone" in m) && !("email" in m) && !("personalEmail" in m));
  check("Team", "GET /api/team: no phone, no email", r, 200, teamOk, `${r.data?.members?.length} members`);
  check("Team", "test member B appears on team", r, 200, r.data?.members?.some((m) => m.id === idB));

  // ================= Alumni =================
  r = await anon.req("GET", "/api/alumni?q=a");
  check("Alumni", "q too short -> 400", r, 400);
  r = await anon.req("GET", "/api/alumni?q=ra");
  check("Alumni", "search q=ra", r, 200, typeof r.data?.total === "number");
  r = await anon.req("GET", "/api/alumni?all=1");
  check("Alumni", "GET ?all=1 logged out -> 401", r, 401);
  r = await userA.req("POST", "/api/alumni", { name: "Nope" });
  check("Alumni", "POST as admin -> 403", r, 403);
  const alumnus = { name: "Claude API Test Alumnus " + stamp, batch: 2020, email: `claude-apitest-${stamp}@example.com`, published: false };
  r = await owner.req("POST", "/api/alumni", { ...alumnus, email: emailA });
  check("Alumni", "POST with a college email -> 400", r, 400);
  r = await owner.req("POST", "/api/alumni", alumnus);
  check("Alumni", "POST hidden alumnus -> 201", r, 201);
  const alumnusId = r.data?.alumnus?.id; if (alumnusId) created.alumni.push(alumnusId);
  r = await owner.req("POST", "/api/alumni", alumnus);
  check("Alumni", "POST same email again -> 409", r, 409);
  r = await anon.req("GET", `/api/alumni?q=${stamp}`);
  check("Alumni", "hidden alumnus is not public", r, 200, r.data?.total === 0);
  r = await owner.req("DELETE", `/api/alumni/${alumnusId}`);
  check("Alumni", "DELETE alumnus", r, 200);
  if (r.status === 200) created.alumni = [];

  // ================= Events =================
  r = await anon.req("GET", "/api/events");
  check("Events", "GET /api/events (public)", r, 200, r.data?.events?.every((e) => e.published));
  r = await anon.req("GET", "/api/events?all=1");
  check("Events", "GET ?all=1 logged out -> 403", r, 403);
  r = await userB.req("POST", "/api/events", { name: "Nope" });
  check("Events", "POST as member -> 403", r, 403);
  r = await owner.req("POST", "/api/events", { name: "Claude API Test Event " + stamp, category: "poetry", published: false, order: 999 });
  check("Events", "POST create draft event -> 201", r, 201);
  const ev = r.data?.event; if (ev?.id) created.events.push(ev.id);
  r = await owner.req("PATCH", `/api/events/${ev?.id}`, { tagline: "patched" });
  check("Events", "PATCH event", r, 200, r.data?.event?.tagline === "patched");

  // ================= Albums / gallery =================
  r = await owner.req("POST", "/api/albums", { title: "Claude API Test Album " + stamp, event: "0".repeat(24), published: false });
  check("Albums", "POST album linked to missing event -> 400", r, 400);
  if (r.data?.album?.id) created.albums.push(r.data.album.id);
  r = await owner.req("POST", "/api/albums", { title: "Claude API Test Album " + stamp, event: ev?.id, published: false });
  check("Albums", "POST hidden album linked to event", r, 201, r.data?.album?.event?.id === ev?.id);
  const al = r.data?.album; if (al?.id) created.albums.push(al.id);
  r = await owner.req("PATCH", `/api/albums/${al?.id}`, { event: "0".repeat(24) });
  check("Albums", "PATCH album to missing event -> 400", r, 400);
  r = await anon.req("GET", `/api/albums/${al?.id}`);
  check("Albums", "GET hidden album as visitor -> 404", r, 404);
  const gal = await signedUpload(owner, "gallery");
  if (gal.upload?.data?.public_id) {
    const u = gal.upload.data;
    r = await owner.req("POST", `/api/albums/${al?.id}/photos`, { photos: [{ url: u.secure_url, publicId: u.public_id, width: u.width, height: u.height }] });
    check("Albums", "POST photos (real Cloudinary upload)", r, 200, r.data?.album?.photos?.length === 1);
    const photoId = r.data?.album?.photos?.[0]?.id;
    r = await owner.req("DELETE", `/api/albums/${al?.id}/photos`, { photoIds: [photoId] });
    check("Albums", "DELETE photo", r, 200, r.data?.album?.photos?.length === 0);
  }
  r = await owner.req("DELETE", `/api/events/${ev?.id}`);
  check("Events", "DELETE event -> unlinks albums", r, 200);
  if (r.status === 200) created.events = created.events.filter((x) => x !== ev.id);
  r = await owner.req("DELETE", `/api/albums/${al?.id}`);
  check("Albums", "DELETE album", r, 200);
  if (r.status === 200) created.albums = created.albums.filter((x) => x !== al.id);

  // ================= Library proxy (read-only) =================
  r = await anon.req("GET", "/api/library/health");
  check("Library", "GET /api/library/health", r, 200);
  for (const p of ["/api/library/books?offset=0&limit=5", "/api/library/books/all?offset=0&limit=5",
    "/api/library/ledger/borrowing", "/api/library/request/borrower", "/api/library/request/owner"]) {
    r = await owner.req("GET", p);
    check("Library", "GET " + p.replace("/api/library", "") + " (owner)", r, 200);
  }
  r = await owner.req("GET", "/api/library/does-not-exist");
  check("Library", "route outside the allow-list -> 404", r, 404);
  r = await owner.req("GET", "/api/library/books/%2E%2E/admin");
  check("Library", "'..' path segment -> 404", r, 404);

  // ================= Logout =================
  r = await owner.req("POST", "/api/auth/logout");
  check("Auth", "logout clears cookie", r, 200, owner.cookie === "");
  r = await anon.req("GET", "/admin");
  check("Pages", "/admin logged out -> redirect to /login", r, [302, 307], (r.headers?.get("location") || "").includes("/login"));
  for (const p of ["/", "/team", "/events", "/gallery", "/library", "/alumni", "/about"]) {
    r = await anon.req("GET", p);
    check("Pages", `${p} renders`, r, 200);
  }
} catch (e) {
  results.push({ group: "FATAL", name: "script crashed", expected: "-", got: "-", pass: false, note: String(e.stack || e) });
} finally {
  // ================= Cleanup (only what this script created) =================
  const cleanup = [];
  try {
    const { v2: cloudinary } = require("cloudinary");
    cloudinary.config({ cloud_name: env.CLOUDINARY_CLOUD_NAME, api_key: env.CLOUDINARY_API_KEY, api_secret: env.CLOUDINARY_API_SECRET });
    if (created.cloudinary.length) {
      await cloudinary.api.delete_resources(created.cloudinary);
      cleanup.push(`cloudinary: ensured ${created.cloudinary.length} test images deleted`);
    }
    const mongoose = require("mongoose");
    const dns = await import("node:dns");
    if (env.MONGODB_DNS_SERVERS) dns.setServers(env.MONGODB_DNS_SERVERS.split(",").map((s) => s.trim()));
    if (mongoose.connection.readyState !== 1) await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
    const db = mongoose.connection.db;
    const oid = (s) => new mongoose.Types.ObjectId(s);
    await db.collection("signupotps").deleteMany({ email: { $in: [emailA, emailB] } });
    if (created.users.length) {
      const res = await db.collection("users").deleteMany({ _id: { $in: created.users.map(oid) }, email: { $in: [emailA, emailB] } });
      cleanup.push(`users: deleted ${res.deletedCount} test accounts`);
    }
    if (created.events.length) {
      const res = await db.collection("events").deleteMany({ _id: { $in: created.events.map(oid) }, name: /^Claude API Test Event/ });
      cleanup.push(`events: deleted ${res.deletedCount} leftover test events`);
    }
    if (created.alumni.length) {
      const res = await db.collection("alumni").deleteMany({ _id: { $in: created.alumni.map(oid) }, name: /^Claude API Test Alumnus/ });
      cleanup.push(`alumni: deleted ${res.deletedCount} leftover test alumni`);
    }
    if (created.albums.length) {
      const res = await db.collection("albums").deleteMany({ _id: { $in: created.albums.map(oid) }, title: /^Claude API Test Album/ });
      cleanup.push(`albums: deleted ${res.deletedCount} leftover test albums`);
    }
    await mongoose.disconnect();
  } catch (e) {
    cleanup.push("cleanup failed: " + e.message);
  }

  for (const t of results) {
    const mark = t.pass ? "PASS" : "FAIL";
    console.log(`${mark} | ${t.group.padEnd(8)} | ${t.name.padEnd(52)} | expected ${t.expected}, got ${t.got} | ${t.ms ?? "-"}ms${t.note ? " | " + t.note : ""}`);
  }
  const failed = results.filter((t) => !t.pass).length;
  console.log(`\n${results.length - failed}/${results.length} passed`);
  for (const c of cleanup) console.log("cleanup: " + c);
  process.exitCode = failed ? 1 : 0;
}
