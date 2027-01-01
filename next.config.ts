import type { NextConfig } from "next";

// Security headers sent with every response.
// The CSP is Report-Only for now: browsers log what it would block (see the console)
// without breaking anything. Once a pass over the live site shows no violations, rename
// the key to "Content-Security-Policy" to enforce it.
const isDev = process.env.NODE_ENV !== "production";

const csp = [
  "default-src 'self'",
  // Next.js injects inline bootstrap scripts; dev mode also needs eval for hot reload.
  // accounts.google.com: the "Sign in with Google" button (script, popup frame, styles).
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://accounts.google.com https://upload-widget.cloudinary.com`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://accounts.google.com",
  // Remote photos must be listed here. Unsplash/pravatar serve the placeholder photos;
  // res.cloudinary.com serves uploaded avatars, event/gallery photos and book covers;
  // lh3.googleusercontent.com is the account picture on the "Continue with Google" button.
  "img-src 'self' data: blob: https://images.unsplash.com https://i.pravatar.cc https://res.cloudinary.com https://lh3.googleusercontent.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "media-src 'self'",
  // api.cloudinary.com: signed uploads go straight from the browser to Cloudinary.
  "connect-src 'self' https://api.cloudinary.com https://accounts.google.com",
  // upload-widget.cloudinary.com: the book-cover upload window in the library.
  "frame-src https://accounts.google.com https://upload-widget.cloudinary.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Content-Security-Policy-Report-Only", value: csp },
];

// Our own Cloudinary accounts: site uploads, and library book covers.
const clouds = [process.env.CLOUDINARY_CLOUD_NAME, process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME].filter(Boolean);

const nextConfig: NextConfig = {
  images: {
    // next/image may only fetch photos from those accounts, not from anybody's Cloudinary.
    remotePatterns: [...new Set(clouds)].map((cloud) => ({
      protocol: "https" as const,
      hostname: "res.cloudinary.com",
      pathname: `/${cloud}/**`,
    })),
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
