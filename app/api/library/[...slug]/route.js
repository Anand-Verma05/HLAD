import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

// The library FastAPI microservice. Required in production; local dev falls back to a service
// running on this machine.
const FASTAPI_URL = (
  process.env.FASTAPI_URL || (process.env.NODE_ENV === "production" ? "" : "http://127.0.0.1:8000")
).replace(/\/+$/, "");

// Only these top-level FastAPI routes are reachable through the website, so new
// routes on the microservice are not exposed automatically.
const ALLOWED_ROOTS = new Set(["books", "user", "request", "ledger", "health", "admin"]);

// Routes in FastAPI microservice that expect a trailing slash
const TRAILING_SLASH_ROUTES = new Set(["user", "books", "request"]);

const TIMEOUT_MS = 10_000;

async function handleProxy(req, { params }) {
    if (!FASTAPI_URL) {
        console.error("FASTAPI_URL is not set; the library cannot reach its microservice.");
        return NextResponse.json(
            { message: "The library is not configured yet (FASTAPI_URL is missing)." },
            { status: 503 }
        );
    }

    const { slug } = await params;
    // "." / ".." segments would let a path like books/../admin escape the allow-list.
    if (!ALLOWED_ROOTS.has(slug[0]) || slug.some((s) => s === "." || s === "..")) {
        return NextResponse.json({ message: "Not found" }, { status: 404 });
    }
    if (slug[0] === "admin") {
        const { error } = await requireUser(["admin", "owner"]);
        if (error) return error;
    }
    let path = slug.map(encodeURIComponent).join("/");

    // Preserve trailing slash if original URL had it or if endpoint requires it in FastAPI
    const reqPathname = req.nextUrl.pathname;
    const needsTrailingSlash = reqPathname.endsWith("/") || TRAILING_SLASH_ROUTES.has(path);

    if (needsTrailingSlash && !path.endsWith("/")) {
        path = `${path}/`;
    }

    const searchParams = req.nextUrl.searchParams.toString();
    const targetUrl = `${FASTAPI_URL}/${path}${searchParams ? `?${searchParams}` : ""}`;

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    const headers = new Headers();
    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const contentType = req.headers.get("content-type");
    if (contentType) {
        headers.set("Content-Type", contentType);
    }

    // Extract request body using Buffer.from() to prevent detached ArrayBuffer errors on redirects
    let body = null;
    if (["POST", "PUT", "PATCH"].includes(req.method)) {
        try {
            const buffer = await req.arrayBuffer();
            if (buffer && buffer.byteLength > 0) {
                body = Buffer.from(buffer);
            }
        } catch {
            body = null;
        }
    }

    // Only reads are retried. Retrying a POST/PATCH/DELETE that timed out could run it twice
    // (e.g. two borrow requests), because the first attempt may have succeeded.
    const maxAttempts = req.method === "GET" ? 2 : 1;
    let response;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            response = await fetch(targetUrl, {
                method: req.method,
                headers,
                body,
                redirect: "follow",
                cache: "no-store",
                signal: AbortSignal.timeout(TIMEOUT_MS),
            });
            break;
        } catch (err) {
            if (attempt >= maxAttempts) {
                console.error("Microservice Connection Error:", err);
                return NextResponse.json(
                    { message: "The Library Microservice timed out or is temporarily unavailable. Please try again." },
                    { status: 502 }
                );
            }
            console.warn(`[Proxy] Attempt ${attempt} to ${targetUrl} timed out or failed. Retrying...`);
            await new Promise((resolve) => setTimeout(resolve, 1000));
        }
    }

    try {
        const data = await response.text();

        return new NextResponse(data, {
            status: response.status,
            headers: {
                "Content-Type": response.headers.get("content-type") || "application/json"
            }
        });

    } catch (error) {
        console.error("Microservice Response Parsing Error:", error);
        return NextResponse.json(
            { message: "Failed to read response from the Library Microservice." },
            { status: 502 }
        );
    }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
