"use client";

/**
 * Official "Sign in with Google" button (Google Identity Services).
 * Google returns a signed ID token → POST /api/auth/google verifies it and sets our normal
 * login cookie, so the rest of the app (and the library service) works exactly as with
 * email/password login. Renders nothing until NEXT_PUBLIC_GOOGLE_CLIENT_ID is set.
 */

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api, type User } from "@/src/lib/api";
import { useAuth } from "@/src/context/AuthContext";
import { safeNext } from "@/src/lib/next-path";

type GoogleId = {
  initialize: (cfg: { client_id: string; callback: (r: { credential: string }) => void; ux_mode?: string; auto_select?: boolean }) => void;
  renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
};
declare global {
  interface Window { google?: { accounts: { id: GoogleId } } }
}

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

export function GoogleSignInButton({ text = "continue_with" }: { text?: "signin_with" | "signup_with" | "continue_with" }) {
  const router = useRouter();
  const { setUser } = useAuth();
  const { resolvedTheme } = useTheme();
  const box = useRef<HTMLDivElement>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [busy, setBusy] = useState(false);

  // Keep the latest callback without re-initialising Google on every render.
  const onCredential = useRef<(credential: string) => void>(() => {});
  const handleCredential = async (credential: string) => {
    setBusy(true);
    try {
      const { user, created } = await api<{ user: User; created: boolean }>("/api/auth/google", {
        method: "POST",
        body: { credential },
      });
      setUser(user);
      toast.success(created ? `Welcome to HLAD, ${user.name.split(" ")[0]}!` : `Welcome back, ${user.name.split(" ")[0]}!`);
      // New accounts complete their profile first, unless they were heading somewhere specific.
      router.replace(safeNext(created ? "/profile" : "/"));
      router.refresh();
    } catch (err) {
      toast.error((err as Error).message);
      setBusy(false);
    }
  };
  useEffect(() => {
    onCredential.current = handleCredential;
  });

  useEffect(() => {
    const el = box.current;
    if (!CLIENT_ID || !scriptReady || !el || !window.google) return;
    window.google.accounts.id.initialize({
      client_id: CLIENT_ID,
      callback: ({ credential }) => onCredential.current(credential),
      ux_mode: "popup",
    });
    el.innerHTML = "";
    window.google.accounts.id.renderButton(el, {
      type: "standard",
      theme: resolvedTheme === "dark" ? "filled_black" : "outline",
      size: "large",
      shape: "pill",
      text,
      logo_alignment: "center",
      width: Math.min(400, Math.max(200, el.offsetWidth)),
    });
  }, [scriptReady, resolvedTheme, text]);

  const label = text === "signup_with" ? "Sign up with Google" : text === "signin_with" ? "Sign in with Google" : "Continue with Google";

  // Not configured yet: still show the option, and explain what's missing when clicked.
  if (!CLIENT_ID) {
    return (
      <GoogleLookalikeButton
        label={label}
        onClick={() =>
          toast.error("Google sign-in isn't set up yet", {
            description: "Add NEXT_PUBLIC_GOOGLE_CLIENT_ID to .env and restart the server.",
          })
        }
      />
    );
  }

  return (
    <>
      <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onReady={() => setScriptReady(true)} />
      <div className="relative">
        {/* Placeholder with the same look while Google's script loads, so the layout doesn't jump. */}
        {!scriptReady && <GoogleLookalikeButton label={label} disabled />}
        <div ref={box} className={`flex w-full justify-center ${scriptReady ? "min-h-[44px]" : "h-0 overflow-hidden"} ${busy ? "pointer-events-none opacity-40" : ""}`} />
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center gap-2 font-body text-sm text-charcoal">
            <Loader2 className="h-4 w-4 animate-spin" /> Signing you in…
          </div>
        )}
      </div>
    </>
  );
}

/** Google-branded button (official "G" mark) used before Google's own button is available. */
function GoogleLookalikeButton({ label, onClick, disabled }: { label: string; onClick?: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex h-11 w-full items-center justify-center gap-3 rounded-full border border-charcoal/20 bg-white px-4 font-body text-sm font-medium text-[#1f1f1f] shadow-sm transition-colors hover:bg-[#f8f8f8] disabled:cursor-wait dark:border-white/15 dark:bg-[#131314] dark:text-[#e3e3e3] dark:hover:bg-[#1f1f20]"
    >
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
        <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4" />
        <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853" />
        <path d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05" />
        <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335" />
      </svg>
      {label}
    </button>
  );
}

/** "— or —" divider shown between the Google button and the email form. */
export function AuthDivider() {
  return (
    <div className="my-6 flex items-center gap-3" aria-hidden>
      <div className="h-px flex-1 bg-charcoal/10" />
      <span className="font-body text-xs text-charcoal-muted">या / or</span>
      <div className="h-px flex-1 bg-charcoal/10" />
    </div>
  );
}
