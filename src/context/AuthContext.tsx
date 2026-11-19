"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { api, type User } from "@/src/lib/api";
import { loginUrl } from "@/src/lib/next-path";

type AuthValue = {
  user: User | null;
  loading: boolean;
  setUser: (u: User | null) => void;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      // Visitors get { user: null } (not an error).
      const { user } = await api<{ user: User | null }>("/api/auth/me");
      setUser(user ?? null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Fetch the session once on load; setState happens in the async callback.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, setUser, refresh, logout }), [user, loading, refresh, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

/**
 * Gate an action behind login. Visitors can browse freely; when they try to *do* something
 * (borrow a book, …) call this first:
 *   const requireLogin = useRequireLogin();
 *   onClick={() => requireLogin("Log in to borrow books") && openBorrow()}
 * Returns true if logged in; otherwise shows a toast, sends them to /login, and brings them
 * back to the current page afterwards.
 */
export function useRequireLogin() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  return useCallback(
    (message = "Please log in to continue") => {
      if (user) return true;
      toast.info(message);
      router.push(loginUrl(pathname));
      return false;
    },
    [user, router, pathname]
  );
}
