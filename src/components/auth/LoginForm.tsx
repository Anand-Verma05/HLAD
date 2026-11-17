"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthField } from "@/src/components/auth/AuthField";
import { Button } from "@/src/components/ui/button";

/** Signs in through POST /api/auth/login (which sets the session cookie), then goes home. */
export function LoginForm({ registered = false }: { registered?: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.get("email"), password: data.get("password") }),
      });
      if (res.ok) {
        router.push("/");
        router.refresh();
        return;
      }
      // 404 (no such user) and 401 (wrong password) get the same message on purpose.
      setError(
        res.status === 401 || res.status === 404
          ? "That email and password don't match."
          : "Something went wrong. Please try again.",
      );
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    }
    setLoading(false);
  };

  return (
    <>
      <h2 className="font-display text-2xl text-foreground">Sign in</h2>
      <p lang="hi" className="font-hindi-devanagari text-sm text-primary">प्रवेश करें</p>

      {registered && (
        <p role="status" className="mt-5 rounded-lg border-l-4 border-primary bg-primary/10 px-4 py-3 font-body text-sm text-foreground">
          Your account is ready. Sign in to continue.
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
        <AuthField id="email" label="Email" type="email" required autoComplete="email" placeholder="you@example.com" />
        <AuthField id="password" label="Password" type="password" required autoComplete="current-password" />

        {error && (
          <p role="alert" className="font-body text-sm text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" variant="cta" disabled={loading} className="mt-1 w-full">
          {loading ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <p className="mt-6 border-t border-border pt-5 text-center font-body text-sm text-muted-foreground">
        New to HLAD?{" "}
        <Link href="/register" className="font-display text-base text-primary hover:underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </>
  );
}
