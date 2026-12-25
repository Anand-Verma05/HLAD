"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthField } from "@/src/components/auth/AuthField";
import { AuthDivider, GoogleSignInButton } from "@/src/components/auth/GoogleSignInButton";
import { Button } from "@/src/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/src/components/ui/input-otp";
import { useAuth } from "@/src/context/AuthContext";
import { COLLEGE_DOMAIN, isCollegeEmail } from "@/lib/college-email";
import { api, type User } from "@/src/lib/api";
import { safeNext } from "@/src/lib/next-path";

const MIN_PASSWORD = 8;
const CODE_LENGTH = 6;
const RESEND_SECONDS = 60; // same wait as the server (lib/signup.js)

type Details = { name: string; email: string; personalEmail: string; password: string };

/**
 * Sign-up in two steps: the details form emails a code to the college address
 * (POST /api/auth/register/send-otp), then the code creates the account and signs the user in
 * (POST /api/auth/register), returning to ?next= or home.
 */
export function RegisterForm() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [step, setStep] = useState<"details" | "code">("details");
  const [details, setDetails] = useState<Details>({ name: "", email: "", personalEmail: "", password: "" });
  const [code, setCode] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(0); // seconds until another code can be requested

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  /** Runs a request with the shared loading and error handling. */
  const run = async (request: () => Promise<void>) => {
    setError("");
    setLoading(true);
    try {
      await request();
    } catch (err) {
      // api() errors carry the server's message; a failed fetch is a TypeError.
      setError(err instanceof TypeError ? "Couldn't reach the server. Check your connection and try again." : (err as Error).message);
    }
    setLoading(false);
  };

  const sendCode = (to: Details) =>
    run(async () => {
      const { message } = await api<{ message: string }>("/api/auth/register/send-otp", { method: "POST", body: to });
      setNotice(message);
      setCode("");
      setWait(RESEND_SECONDS);
      setStep("code");
    });

  const submitDetails = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "");
    const next = {
      name: value("name").trim(),
      email: value("email").trim().toLowerCase(),
      personalEmail: value("personalEmail").trim().toLowerCase(),
      password: value("password"),
    };
    setDetails(next);

    if (!isCollegeEmail(next.email)) return setError(`Use your college email, ending in @${COLLEGE_DOMAIN}.`);
    if (next.password.length < MIN_PASSWORD) return setError(`Your password needs at least ${MIN_PASSWORD} characters.`);
    if (next.password !== value("confirm")) return setError("The two passwords don't match.");
    sendCode(next);
  };

  const submitCode = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      const { user } = await api<{ user: User }>("/api/auth/register", { method: "POST", body: { ...details, otp: code } });
      setUser(user);
      router.replace(safeNext("/"));
      router.refresh();
    });
  };

  const problem = error && (
    <p role="alert" className="font-body text-sm text-destructive">
      {error}
    </p>
  );

  if (step === "code") {
    return (
      <>
        <h2 className="font-display text-2xl text-foreground">Enter your code</h2>
        <p lang="hi" className="font-hindi-devanagari text-sm text-primary">कोड दर्ज करें</p>
        <p role="status" className="mt-4 break-words font-body text-sm text-muted-foreground">{notice}</p>

        <form onSubmit={submitCode} className="mt-6 flex flex-col gap-5">
          <InputOTP maxLength={CODE_LENGTH} value={code} onChange={setCode} pattern="^\d+$" autoFocus aria-label="6-digit code"
            containerClassName="justify-center">
            <InputOTPGroup>
              {Array.from({ length: CODE_LENGTH }, (_, i) => (
                <InputOTPSlot key={i} index={i} className="h-12 w-10 rounded-lg border border-border bg-background text-lg text-foreground first:rounded-l-lg last:rounded-r-lg" />
              ))}
            </InputOTPGroup>
          </InputOTP>
          {problem}
          <Button type="submit" variant="cta" disabled={loading || code.length < CODE_LENGTH} className="w-full">
            {loading ? "Please wait…" : "Verify and create account"}
          </Button>
        </form>

        <div className="mt-6 flex justify-between gap-4 border-t border-border pt-5 font-body text-sm">
          <button type="button" disabled={loading} onClick={() => { setError(""); setStep("details"); }}
            className="text-muted-foreground hover:text-primary">
            Change details
          </button>
          <button type="button" disabled={loading || wait > 0} onClick={() => sendCode(details)}
            className="text-primary hover:underline underline-offset-4 disabled:text-muted-foreground disabled:no-underline">
            {wait > 0 ? `Send again in ${wait}s` : "Send a new code"}
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <h2 className="font-display text-2xl text-foreground">Create your account</h2>
      <p lang="hi" className="font-hindi-devanagari text-sm text-primary">नया खाता बनाएँ</p>

      <div className="mt-6">
        <GoogleSignInButton text="signup_with" />
        <p className="mt-2 text-center font-body text-xs text-muted-foreground">
          Choose your @{COLLEGE_DOMAIN} Google account.
        </p>
      </div>
      <AuthDivider />

      <form onSubmit={submitDetails} className="flex flex-col gap-5">
        <AuthField id="name" label="Full name" required maxLength={80} autoComplete="name" placeholder="Your name" defaultValue={details.name} />
        <AuthField id="email" label="College email" type="email" required autoComplete="email" placeholder={`yourid@${COLLEGE_DOMAIN}`}
          defaultValue={details.email} hint="You'll log in with this. We'll send a code to it." />
        <AuthField id="personalEmail" label="Personal email (optional)" type="email" autoComplete="off" placeholder="you@gmail.com"
          defaultValue={details.personalEmail} hint="For club updates only, not for login." />
        <AuthField
          id="password"
          label="Password"
          type="password"
          required
          minLength={MIN_PASSWORD}
          autoComplete="new-password"
          defaultValue={details.password}
          hint={`At least ${MIN_PASSWORD} characters.`}
        />
        <AuthField id="confirm" label="Confirm password" type="password" required autoComplete="new-password" defaultValue={details.password} />

        {problem}

        <Button type="submit" variant="cta" disabled={loading} className="mt-1 w-full">
          {loading ? "Sending code…" : "Send OTP"}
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
