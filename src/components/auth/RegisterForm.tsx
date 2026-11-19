"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthField } from "@/src/components/auth/AuthField";
import { AuthDivider, GoogleSignInButton } from "@/src/components/auth/GoogleSignInButton";
import { Button } from "@/src/components/ui/button";
import { useAuth } from "@/src/context/AuthContext";
import { safeNext } from "@/src/lib/next-path";

const MIN_PASSWORD = 8;

/**
 * Creates an account through POST /api/auth/register, which also signs the user in,
 * then returns to ?next= or home.
 */
export function RegisterForm() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const password = String(data.get("password"));

    if (password.length < MIN_PASSWORD) {
      setError(`Your password needs at least ${MIN_PASSWORD} characters.`);
      return;
    }
    if (password !== data.get("confirm")) {
      setError("The two passwords don't match.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: data.get("name"), email: data.get("email"), password }),
      });
      if (res.ok) {
        const { user } = await res.json();
        setUser(user);
        router.replace(safeNext("/"));
        router.refresh();
        return;
      }
      const { message } = await res.json().catch(() => ({ message: "" }));
      setError(
        res.status === 409
          ? "An account with this email already exists. Try signing in instead."
          : message || "Something went wrong. Please try again.",
      );
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    }
    setLoading(false);
  };

  return (
    <>
      <h2 className="font-display text-2xl text-foreground">Create your account</h2>
      <p lang="hi" className="font-hindi-devanagari text-sm text-primary">नया खाता बनाएँ</p>

      <div className="mt-6">
        <GoogleSignInButton text="signup_with" />
      </div>
      <AuthDivider />

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <AuthField id="name" label="Full name" required autoComplete="name" placeholder="Your name" />
        <AuthField id="email" label="Email" type="email" required autoComplete="email" placeholder="you@example.com" />
        <AuthField
          id="password"
          label="Password"
          type="password"
          required
          minLength={MIN_PASSWORD}
          autoComplete="new-password"
          hint={`At least ${MIN_PASSWORD} characters.`}
        />
        <AuthField id="confirm" label="Confirm password" type="password" required autoComplete="new-password" />

        {error && (
          <p role="alert" className="font-body text-sm text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" variant="cta" disabled={loading} className="mt-1 w-full">
          {loading ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <p className="mt-6 border-t border-border pt-5 text-center font-body text-sm text-muted-foreground">
        Already a member?{" "}
        <Link href="/login" className="font-display text-base text-primary hover:underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </>
  );
}
