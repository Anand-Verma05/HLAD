"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthField } from "@/src/components/auth/AuthField";
import { AuthDivider, GoogleSignInButton } from "@/src/components/auth/GoogleSignInButton";
import { Button } from "@/src/components/ui/button";
import { useAuth } from "@/src/context/AuthContext";
import { COLLEGE_DOMAIN } from "@/lib/college-email";
import { safeNext } from "@/src/lib/next-path";

/**
 * Signs in through POST /api/auth/login (which sets the session cookie), then returns to
 * ?next= (e.g. the library) or home.
 */
export function LoginForm() {
  const router = useRouter();
  const { setUser } = useAuth();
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
        const { user } = await res.json();
        setUser(user);
        router.replace(safeNext("/"));
        router.refresh();
        return;
      }
      // The API answers 401 for both "no such user" and "wrong password", on purpose.
      // 429 = too many tries: the server's message says how long to wait.
      const tooMany = res.status === 429 && (await res.json().catch(() => null))?.message;
      setError(
        tooMany ? tooMany : res.status === 401
          ? "That email and password don't match. If you signed up with Google, use the Google button."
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

      <div className="mt-6">
        <GoogleSignInButton text="signin_with" />
      </div>
      <AuthDivider />

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <AuthField id="email" label="College email" type="email" required autoComplete="email" placeholder={`yourid@${COLLEGE_DOMAIN}`} />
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
