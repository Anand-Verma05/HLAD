"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, CalendarDays, GraduationCap, Images, ShieldAlert, Users } from "lucide-react";
import { useAuth } from "@/src/context/AuthContext";
import { canManageAlumni, canManageEvents, canManageGallery, isAdminRole } from "@/lib/roles";
import { card, eyebrow, pageShell } from "@/src/components/shared/styles";
import type { User } from "@/src/lib/api";
import { adminPanel } from "@/src/content/account";

const TABS = [
  { href: "/admin", label: adminPanel.tabs.members, icon: Users, allowed: isAdminRole },
  { href: "/admin/gallery", label: adminPanel.tabs.gallery, icon: Images, allowed: canManageGallery },
  { href: "/admin/events", label: adminPanel.tabs.events, icon: CalendarDays, allowed: canManageEvents },
  { href: "/admin/alumni", label: adminPanel.tabs.alumni, icon: GraduationCap, allowed: canManageAlumni },
  { href: "/admin/library", label: adminPanel.tabs.library, icon: BookOpen, allowed: isAdminRole },
];

export function AdminTabs() {
  const { user } = useAuth();
  const pathname = usePathname();
  if (!user) return null;
  return (
    <nav className="mb-8 flex gap-6 overflow-x-auto border-b border-border" aria-label="Admin sections">
      {TABS.filter((t) => t.allowed(user.role)).map((t) => {
        const active = t.href === "/admin" ? pathname === "/admin" : pathname.startsWith(t.href);
        return (
          <Link key={t.href} href={t.href}
            aria-current={active ? "page" : undefined}
            className={`-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-1 py-3 font-body text-sm font-semibold no-underline transition-colors ${
              active ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}>
            <t.icon className="h-4 w-4" /> {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Page wrapper: redirects logged-out users, blocks roles without access, renders header + tabs. */
export function AdminShell({ allow, title, subtitle, actions, children }: {
  allow: (role: User["role"]) => boolean;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: (user: User) => React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, router, pathname]);

  if (loading || !user) return <main className={pageShell} />;

  if (!allow(user.role)) {
    return (
      <main className={pageShell}>
        <div className={`${card} mx-auto mt-10 max-w-md p-8 text-center`}>
          <ShieldAlert className="mx-auto h-10 w-10 text-saffron" />
          <h1 className="font-display mt-4 text-2xl font-semibold text-charcoal">{adminPanel.noAccess.title}</h1>
          <p className="font-body mt-2 text-sm text-charcoal-muted">{adminPanel.noAccess.text}</p>
        </div>
      </main>
    );
  }

  return (
    <main className={pageShell}>
      <div className="relative mx-auto max-w-6xl">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={eyebrow}>{adminPanel.eyebrow}</p>
            <h1 className="font-display mt-2 text-4xl text-foreground md:text-5xl">{title}</h1>
            {subtitle && <p className="font-body mt-1 text-sm text-charcoal-muted">{subtitle}</p>}
          </div>
          {actions}
        </header>
        <AdminTabs />
        {children(user)}
      </div>
    </main>
  );
}
