"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  BookOpen,
  LayoutDashboard,
  Clock,
  Users,
  ExternalLink,
  RefreshCw,
  Inbox,
} from "lucide-react";
import { toast } from "sonner";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { isAdminRole } from "@/lib/roles";
import { AdminStatsResponse } from "@/src/types/library";
import { fetchAdminStats } from "@/src/lib/libraryApi";
import { AdminStatsOverview } from "@/src/components/admin/library/AdminStatsOverview";
import { AdminBooksTable } from "@/src/components/admin/library/AdminBooksTable";
import { AdminLoansTable } from "@/src/components/admin/library/AdminLoansTable";
import { AdminRequestsTable } from "@/src/components/admin/library/AdminRequestsTable";
import { AdminUsersTable } from "@/src/components/admin/library/AdminUsersTable";
import { btnGhost } from "@/src/components/shared/styles";

type AdminSubTab = "overview" | "books" | "loans" | "requests" | "users";

export default function AdminLibraryPage() {
  const [activeTab, setActiveTab] = useState<AdminSubTab>("overview");
  const [stats, setStats] = useState<AdminStatsResponse | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  const loadStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const data = await fetchAdminStats();
      setStats(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load library statistics";
      toast.error(message);
    } finally {
      setLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadStats);
  }, [loadStats]);

  const SUB_TABS = [
    {
      id: "overview" as const,
      label: "ओवरव्यू (Overview)",
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: "books" as const,
      label: "किताबें (Books)",
      icon: BookOpen,
      badge: stats ? stats.total_books : null,
    },
    {
      id: "loans" as const,
      label: "उधार और वापसी (Loans)",
      icon: Clock,
      badge: stats?.overdue_loans ? `${stats.overdue_loans} overdue` : stats?.active_loans ?? null,
      badgeWarning: Boolean(stats?.overdue_loans && stats.overdue_loans > 0),
    },
    {
      id: "requests" as const,
      label: "सभी अनुरोध (Requests)",
      icon: Inbox,
      badge: stats?.pending_requests ? `${stats.pending_requests} pending` : null,
      badgeWarning: Boolean(stats?.pending_requests && stats.pending_requests > 0),
    },
    {
      id: "users" as const,
      label: "सदस्य और भरोसा (Members)",
      icon: Users,
      badge: stats ? stats.total_users : null,
    },
  ];

  return (
    <AdminShell
      allow={isAdminRole}
      title="किताबें • Library Admin"
      subtitle="किताबों की सूची, उधार और वापसी, अनुरोध, और सदस्यों का भरोसा स्कोर संभालें।"
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadStats}
            className={`${btnGhost} rounded-full`}
            title="Refresh statistics"
          >
            <RefreshCw className={`h-4 w-4 ${loadingStats ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">ताज़ा करें</span>
          </button>
          <Link
            href="/library"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2.5 font-body text-sm font-semibold text-foreground transition hover:border-primary hover:text-primary"
          >
            <span>लाइब्रेरी देखें</span>
            <ExternalLink className="h-4 w-4" />
          </Link>
        </div>
      }
    >
      {() => (
        <div className="space-y-6">
          {/* Sub Navigation Bar */}
          <div className="flex gap-2 overflow-x-auto rounded-2xl border border-border bg-card p-1.5">
            {SUB_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`font-body inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  {tab.badge !== null && tab.badge !== undefined && (
                    <span
                      className={`ml-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isActive
                          ? "bg-white/25 text-white"
                          : tab.badgeWarning
                          ? "border border-rose-500/30 bg-rose-500/15 text-rose-600 dark:text-rose-400"
                          : "bg-muted text-foreground"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Sub Views */}
          {activeTab === "overview" && (
            <AdminStatsOverview
              stats={stats}
              loading={loadingStats}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === "books" && (
            <AdminBooksTable onRefreshStats={loadStats} />
          )}

          {activeTab === "loans" && (
            <AdminLoansTable onRefreshStats={loadStats} />
          )}

          {activeTab === "requests" && (
            <AdminRequestsTable onRefreshStats={loadStats} />
          )}

          {activeTab === "users" && (
            <AdminUsersTable onRefreshStats={loadStats} />
          )}
        </div>
      )}
    </AdminShell>
  );
}
