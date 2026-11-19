"use client";

/**
 * Last-resort error page: it replaces the root layout when the layout itself fails, so it
 * can't use the site's fonts, theme or components. Plain inline styles on purpose.
 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "1.5rem",
          fontFamily: "Georgia, serif",
          background: "#faf5eb",
          color: "#2a221c",
        }}
      >
        <div role="alert">
          <h1 style={{ fontSize: "2rem", margin: 0 }}>Something went wrong</h1>
          <p lang="hi" style={{ color: "#c45f18", fontSize: "1.25rem", margin: "0.5rem 0 0" }}>
            कुछ गड़बड़ हो गई
          </p>
          <p style={{ maxWidth: "26rem", margin: "1rem auto 0", opacity: 0.8 }}>The page hit a problem while loading. Try again, or head back to the home page.</p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "1.5rem",
              padding: "0.75rem 1.5rem",
              border: 0,
              borderRadius: "0.5rem",
              background: "#c45f18",
              color: "#fff",
              fontSize: "1rem",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
