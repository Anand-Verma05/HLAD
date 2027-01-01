import "server-only"; // a client component importing this file fails the build
import dns from "node:dns";
import mongoose from "mongoose";
import { requireEnv } from "./env";

// Cache the connection across hot reloads in dev and across invocations on serverless.
let cache = global.mongoose;
if (!cache) {
  cache = global.mongoose = { conn: null, promise: null };
}

// Some routers/ISP DNS servers can't answer the SRV lookups that `mongodb+srv://` needs
// (error: "querySrv ECONNREFUSED"). Set e.g. MONGODB_DNS_SERVERS=8.8.8.8,1.1.1.1 to bypass them.
// Applied inside connectDB (not at import time) so it is guaranteed to run before every
// connection attempt, regardless of how Next bundles or caches this module.
function applyDnsOverride() {
  const servers = (process.env.MONGODB_DNS_SERVERS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (servers.length) dns.setServers(servers);
}

export async function connectDB() {
  if (cache.conn && mongoose.connection.readyState === 1) return cache.conn;

  if (!cache.promise) {
    const uri = requireEnv("MONGODB_URI");
    applyDnsOverride();
    cache.promise = mongoose.connect(uri, {
      bufferCommands: false,
      // Fail reasonably fast instead of hanging 30s when Atlas is unreachable / IP not whitelisted.
      // 10s (not 5s) leaves room for a cold start, which made the first request after idle fail.
      serverSelectionTimeoutMS: 10000,
    });
  }

  try {
    cache.conn = await cache.promise;
  } catch (err) {
    cache.promise = null;
    cache.conn = null;
    throw err;
  }
  return cache.conn;
}
