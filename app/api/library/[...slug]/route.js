import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const FASTAPI_URL = (process.env.FASTAPI_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

// Routes in FastAPI microservice that expect a trailing slash
const TRAILING_SLASH_ROUTES = new Set(["user", "books", "request"]);

async function handleProxy(req, { params }) {
    const { slug } = await params;
    let path = slug.join("/");
    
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
        } catch (e) {
            body = null;
        }
    }

    let response;
    let attempts = 0;
    const maxAttempts = 3;

    while (attempts < maxAttempts) {
        attempts++;
        try {
            response = await fetch(targetUrl, {
                method: req.method,
                headers,
                body,
                redirect: "follow",
                cache: "no-store",
                signal: AbortSignal.timeout(30000),
            });
            break;
        } catch (err) {
            if (attempts >= maxAttempts) {
                console.error("Microservice Connection Error (exhausted attempts):", err);
                return NextResponse.json(
                    { message: "The Library Microservice timed out or is temporarily unavailable. Please try again." }, 
                    { status: 502 } 
                );
            }
            console.warn(`[Proxy] Attempt ${attempts} to ${targetUrl} timed out or failed. Retrying...`);
            await new Promise((resolve) => setTimeout(resolve, 1200));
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