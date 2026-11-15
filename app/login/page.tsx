"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api, type User } from "@/src/lib/api";
import { useAuth } from "@/src/context/AuthContext";
import { safeNext } from "@/src/lib/next-path";
import { AuthDivider, GoogleSignInButton } from "@/src/components/auth/GoogleSignInButton";
import { AuthFrame } from "@/src/components/auth/AuthFrame";
import { btnPrimary, input, label } from "@/src/components/shared/styles";
import { loginPage as t } from "@/src/content/auth";

// All text on this page lives in src/content/auth.ts.
export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { user } = await api<{ user: User }>("/api/auth/login", {
        method: "POST",
        body: { email, password },
      });
      setUser(user);
      toast.success(t.welcomeToast(user.name.split(" ")[0]));
      router.replace(safeNext("/"));
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  };

  return (
    <AuthFrame
      word={t.panelWord}
      verse={t.panelVerse}
      poet={t.panelPoet}
      title={t.title}
      subtitle={t.subtitle}
      footer={
        <>
          {t.noAccount}{" "}
          <Link
            href="/register"
            // keep ?next= so new users also land back where they started
            onClick={(e) => { e.preventDefault(); router.push(`/register${window.location.search}`); }}
            className="font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
          >
            {t.registerLink}
          </Link>
        </>
      }
    >
      <GoogleSignInButton text="signin_with" />
      <AuthDivider />

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label className={label} htmlFor="email">{t.emailLabel}</label>
          <input id="email" type="email" required autoComplete="email" value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder={t.emailPlaceholder} className={input} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className={label} htmlFor="password">{t.passwordLabel}</label>
          <input id="password" type="password" required autoComplete="current-password" value={password}
            onChange={(e) => setPassword(e.target.value)} placeholder={t.passwordPlaceholder} className={input} />
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 font-body text-sm text-destructive dark:text-red-400">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} className={`${btnPrimary} mt-1 w-full`}>
          {loading ? t.submitting : t.submit}
        </button>
      </form>
    </AuthFrame>
  );
}
