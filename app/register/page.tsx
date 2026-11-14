"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api, type User } from "@/src/lib/api";
import { useAuth } from "@/src/context/AuthContext";
import { btnPrimary, input, label } from "@/src/components/shared/styles";
import { AuthFrame } from "@/src/components/auth/AuthFrame";
import { safeNext } from "@/src/lib/next-path";
import { AuthDivider, GoogleSignInButton } from "@/src/components/auth/GoogleSignInButton";

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (field: keyof typeof form, value: string) => setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) return setError("Password must be at least 8 characters");
    if (form.password !== form.confirm) return setError("Passwords do not match");

    setLoading(true);
    try {
      const { user } = await api<{ user: User }>("/api/auth/register", {
        method: "POST",
        body: { name: form.name, email: form.email, password: form.password },
      });
      setUser(user);
      toast.success("Account created! Complete your profile.");
      // Back to where they were heading (e.g. the library), otherwise complete the profile.
      router.replace(safeNext("/profile"));
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  };

  return (
    <AuthFrame
      word="स्वागत है"
      verse={"निज भाषा उन्नति अहै, सब उन्नति को मूल।\nबिनु निज भाषा-ज्ञान के, मिटत न हिय को सूल॥"}
      poet="भारतेंदु हरिश्चंद्र"
      title="Join HLAD"
      subtitle="हिंदी साहित्य परिवार में आपका स्वागत है"
      subtitleLang="hi"
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            onClick={(e) => { e.preventDefault(); router.push(`/login${window.location.search}`); }}
            className="font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
          >
            Sign in
          </Link>
        </>
      }
    >
      <GoogleSignInButton text="signup_with" />
      <AuthDivider />

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label className={label} htmlFor="name">Full name</label>
          <input id="name" type="text" required autoComplete="name" value={form.name}
            onChange={(e) => update("name", e.target.value)} placeholder="Your name" className={input} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className={label} htmlFor="email">Email address</label>
          <input id="email" type="email" required autoComplete="email" value={form.email}
            onChange={(e) => update("email", e.target.value)} placeholder="you@nitkkr.ac.in" className={input} />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className={label} htmlFor="password">Password</label>
            <input id="password" type="password" required minLength={8} autoComplete="new-password" value={form.password}
              onChange={(e) => update("password", e.target.value)} placeholder="8+ characters" className={input} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className={label} htmlFor="confirm">Confirm password</label>
            <input id="confirm" type="password" required autoComplete="new-password" value={form.confirm}
              onChange={(e) => update("confirm", e.target.value)} placeholder="••••••••" className={input} />
          </div>
        </div>

        <p className="font-body text-xs leading-relaxed text-muted-foreground">
          New accounts start as <span className="font-semibold text-foreground">User</span>. Club admins can make you a
          Member, after which you appear on the Team page.
        </p>

        {error && (
          <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 font-body text-sm text-destructive dark:text-red-400">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} className={`${btnPrimary} mt-1 w-full`}>
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>
    </AuthFrame>
  );
}
