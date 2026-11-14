"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Loader2, Search, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { AdminTabs } from "@/src/components/admin/AdminShell";
import { UserAvatar as Avatar } from "@/src/components/layout/AccountMenu";
import { useAuth } from "@/src/context/AuthContext";
import { api, type User } from "@/src/lib/api";
import { ROLES, ROLE_LABELS, ROLE_RANK, assignableRoles, isAdminRole } from "@/lib/roles";
import { branchLabel, departmentLabel } from "@/lib/profile-options";
import { card, eyebrow, input, pageShell, roleBadge } from "@/src/components/shared/styles";

type Role = User["role"];

export default function AdminPage() {
  const router = useRouter();
  const { user: me, loading: authLoading } = useAuth();
  const [users, setUsers] = useState<User[] | null>(null);
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "all">("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const allowed = !!me && isAdminRole(me.role);

  useEffect(() => {
    if (!authLoading && !me) router.replace("/login?next=/admin");
  }, [authLoading, me, router]);

  const load = useCallback(async () => {
    try {
      const { users } = await api<{ users: User[] }>("/api/users");
      setUsers(users);
    } catch (err) {
      toast.error((err as Error).message);
      setUsers([]);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (allowed) load();
  }, [allowed, load]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: users?.length ?? 0 };
    for (const r of ROLES) c[r] = users?.filter((u) => u.role === r).length ?? 0;
    return c;
  }, [users]);

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (users ?? []).filter(
      (u) =>
        (roleFilter === "all" || u.role === roleFilter) &&
        (!needle || u.name.toLowerCase().includes(needle) || u.email.includes(needle))
    );
  }, [users, q, roleFilter]);

  const changeRole = async (target: User, newRole: Role) => {
    const up = ROLE_RANK[newRole] > ROLE_RANK[target.role];
    if (newRole === "admin" || target.role === "admin") {
      const ok = window.confirm(`${up ? "Promote" : "Demote"} ${target.name} to ${ROLE_LABELS[newRole].en}?`);
      if (!ok) return;
    }
    setBusyId(target.id);
    try {
      const { user: updated } = await api<{ user: User }>(`/api/users/${up ? "promote" : "demote"}`, {
        method: "PATCH",
        body: { userId: target.id, newRole },
      });
      setUsers((list) => list?.map((u) => (u.id === updated.id ? updated : u)) ?? null);
      toast.success(`${updated.name} is now ${ROLE_LABELS[updated.role].en}`);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  if (authLoading || !me) {
    return <main className={pageShell} />;
  }

  if (!allowed) {
    return (
      <main className={pageShell}>
        <div className={`${card} mx-auto mt-10 max-w-md p-8 text-center`}>
          <ShieldAlert className="mx-auto h-10 w-10 text-saffron" />
          <h1 className="font-display mt-4 text-2xl font-semibold text-charcoal">Admins only</h1>
          <p className="font-body mt-2 text-sm text-charcoal-muted">This page is only available to club admins.</p>
        </div>
      </main>
    );
  }

  return (
    <main className={pageShell}>
      <div className="relative mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={eyebrow}>Admin panel</p>
            <h1 className="font-display mt-2 text-4xl text-foreground md:text-5xl">Manage members</h1>
            <p className="font-body mt-1 text-sm text-charcoal-muted">
              {me.role === "owner"
                ? "As owner you can promote or demote anyone to User, Member or Admin."
                : "As admin you can move users and members between User and Member."}
            </p>
          </div>
        </header>

        <AdminTabs />

        {/* Role tabs with counts */}
        <div className="mb-4 flex flex-wrap gap-2">
          {(["all", ...[...ROLES].reverse()] as const).map((r) => (
            <button key={r} type="button" onClick={() => setRoleFilter(r as Role | "all")}
              className={`font-body rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
                roleFilter === r ? "border-saffron bg-saffron/10 text-saffron" : "border-charcoal/12 bg-card/60 text-charcoal-muted hover:border-charcoal/25"
              }`}>
              {r === "all" ? "All" : ROLE_LABELS[r as Role].en}
              <span className="ml-2 rounded-full bg-charcoal/8 px-2 py-0.5 text-xs">{counts[r]}</span>
            </button>
          ))}
        </div>

        <div className="relative mb-6">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email…"
            className={`${input} pl-11`} aria-label="Search users" />
        </div>

        <div className={`${card} overflow-hidden`}>
          {users === null ? (
            <div className="flex items-center justify-center gap-2 p-12 font-body text-sm text-charcoal-muted">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading users…
            </div>
          ) : visible.length === 0 ? (
            <p className="p-12 text-center font-body text-sm text-charcoal-muted">No users match.</p>
          ) : (
            <ul className="divide-y divide-charcoal/8">
              {visible.map((u) => {
                const options = assignableRoles(me, u) as Role[];
                const isMe = u.id === me.id;
                return (
                  <li key={u.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center md:px-6">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <Avatar name={u.name} photo={u.photo} size={44} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display truncate font-semibold text-charcoal">{u.name}</span>
                          {isMe && <span className="font-body text-xs text-charcoal-muted">(you)</span>}
                          <span className={`font-body rounded-full border px-2 py-0.5 text-[11px] font-semibold ${roleBadge[u.role]}`}>
                            {ROLE_LABELS[u.role].en}
                          </span>
                        </div>
                        <div className="font-body truncate text-xs text-charcoal-muted">
                          {u.email}{u.phone ? ` · ${u.phone}` : ""}
                        </div>
                        <div className="font-body text-xs text-charcoal-muted">
                          {[u.batch && `Batch ${u.batch}`, u.branch && branchLabel(u.branch), u.department && departmentLabel(u.department)]
                            .filter(Boolean).join(" · ") || "Profile incomplete"}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 sm:justify-end">
                      {busyId === u.id ? (
                        <Loader2 className="h-5 w-5 animate-spin text-saffron" />
                      ) : options.length === 0 ? (
                        <span className="font-body text-xs text-charcoal-muted/70">
                          {isMe ? "—" : u.role === "owner" ? "Owner" : "No actions"}
                        </span>
                      ) : (
                        options
                          .sort((a, b) => ROLE_RANK[b] - ROLE_RANK[a])
                          .map((r) => {
                            const up = ROLE_RANK[r] > ROLE_RANK[u.role];
                            return (
                              <button key={r} type="button" onClick={() => changeRole(u, r)}
                                className={`font-body inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                                  up
                                    ? "border-emerald-500/30 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400"
                                    : "border-destructive/30 text-destructive hover:bg-destructive/10 dark:text-red-400"
                                }`}>
                                {up ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />}
                                {ROLE_LABELS[r].en}
                              </button>
                            );
                          })
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
