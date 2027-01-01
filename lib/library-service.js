import "server-only";

// The library FastAPI microservice. Required in production; local dev falls back to a service
// running on this machine.
export const FASTAPI_URL = (
  process.env.FASTAPI_URL || (process.env.NODE_ENV === "production" ? "" : "http://127.0.0.1:8000")
).replace(/\/+$/, "");
