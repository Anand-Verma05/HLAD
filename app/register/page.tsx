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
import { registerPage as t } from "@/src/content/auth";

// All text on this page lives in src/content/auth.ts.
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
    if (form.password.length < 8) return setError(t.errors.passwordTooShort);
    if (form.password !== form.confirm) return setError(t.errors.passwordsDontMatch);

    setLoading(true);
    try {
      const { user } = await api<{ user: User }>("/api/auth/register", {
        method: "POST",
        body: { name: form.name, email: form.email, password: form.password },
      });
      setUser(user);
      toast.success(t.successToast);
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
      word={t.panelWord}
      verse={t.panelVerse}
      poet={t.panelPoet}
      title={t.title}
      subtitle={t.subtitleHindi}
      subtitleLang="hi"
      footer={
        <>
          {t.haveAccount}{" "}
          <Link
            href="/login"
            onClick={(e) => { e.preventDefault(); router.push(`/login${window.location.search}`); }}
            className="font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
          >
            {t.loginLink}
          </Link>
        </>
      }
    >
      <GoogleSignInButton text="signup_with" />
      <AuthDivider />

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label className={label} htmlFor="name">{t.nameLabel}</label>
          <input id="name" type="text" required autoComplete="name" value={form.name}
            onChange={(e) => update("name", e.target.value)} placeholder={t.namePlaceholder} className={input} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className={label} htmlFor="email">{t.emailLabel}</label>
          <input id="email" type="email" required autoComplete="email" value={form.email}
            onChange={(e) => update("email", e.target.value)} placeholder={t.emailPlaceholder} className={input} />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className={label} htmlFor="password">{t.passwordLabel}</label>
            <input id="password" type="password" required minLength={8} autoComplete="new-password" value={form.password}
              onChange={(e) => update("password", e.target.value)} placeholder={t.passwordPlaceholder} className={input} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className={label} htmlFor="confirm">{t.confirmLabel}</label>
            <input id="confirm" type="password" required autoComplete="new-password" value={form.confirm}
              onChange={(e) => update("confirm", e.target.value)} placeholder={t.confirmPlaceholder} className={input} />
          </div>
        </div>

        <p className="font-body text-xs leading-relaxed text-muted-foreground">
          {t.roleNote.before} <span className="font-semibold text-foreground">{t.roleNote.role}</span>{t.roleNote.after}
        </p>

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
