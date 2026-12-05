"use client";

import React from "react";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Users,
  UserCheck,
  BookMarked,
  Trash2,
  HelpCircle,
} from "lucide-react";
import { AdminStatsResponse } from "@/src/types/library";
import { card } from "@/src/components/shared/styles";

interface AdminStatsOverviewProps {
  stats: AdminStatsResponse | null;
  loading: boolean;
  onNavigateTab: (tab: "books" | "loans" | "users" | "requests") => void;
}

export function AdminStatsOverview({ stats, loading, onNavigateTab }: AdminStatsOverviewProps) {
  if (loading && !stats) {
    return (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className={`${card} animate-pulse p-5`}>
            <div className="h-4 w-20 rounded bg-charcoal/10" />
            <div className="mt-3 h-8 w-14 rounded bg-charcoal/10" />
          </div>
        ))}
      </div>
    );
  }

  if (!stats) return null;

  interface StatCardItem {
    label: string;
    value: number;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
    badge?: string;
    onClick?: () => void;
  }

  const statItems: StatCardItem[] = [
    {
      label: "कुल किताबें (Total Books)",
      value: stats.total_books,
      icon: BookOpen,
      color: "text-saffron bg-saffron/10 border-saffron/25",
      onClick: () => onNavigateTab("books"),
    },
    {
      label: "उपलब्ध किताबें (Available)",
      value: stats.available_books,
      icon: CheckCircle2,
      color: "text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/25",
      onClick: () => onNavigateTab("books"),
    },
    {
      label: "जारी किताबें (Active Loans)",
      value: stats.active_loans,
      icon: Clock,
      color: "text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/25",
      onClick: () => onNavigateTab("loans"),
    },
    {
      label: "समय सीमा समाप्त (Overdue Loans)",
      value: stats.overdue_loans,
      icon: AlertTriangle,
      color: stats.overdue_loans > 0
        ? "text-rose-700 dark:text-rose-400 bg-rose-500/15 border-rose-500/35 ring-1 ring-rose-500/30"
        : "text-charcoal-muted bg-charcoal/5 border-charcoal/15",
      badge: stats.overdue_loans > 0 ? "ध्यान दें (Attention)" : "सब ठीक है (Clear)",
      onClick: () => onNavigateTab("loans"),
    },
    {
      label: "पंजीकृत सदस्य (Total Members)",
      value: stats.total_users,
      icon: Users,
      color: "text-indigo-700 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/25",
      onClick: () => onNavigateTab("users"),
    },
    {
      label: "सक्रिय पाठक (Active Readers)",
      value: stats.active_users,
      icon: UserCheck,
      color: "text-teal-700 dark:text-teal-400 bg-teal-500/10 border-teal-500/25",
      onClick: () => onNavigateTab("users"),
    },
    {
      label: "लंबित अनुरोध (Pending Requests)",
      value: stats.pending_requests,
      icon: BookMarked,
      color: "text-blue-700 dark:text-blue-400 bg-blue-500/10 border-blue-500/25",
      onClick: () => onNavigateTab("requests"),
    },
    {
      label: "हटाए गई किताबें (Archived)",
      value: stats.deleted_books,
      icon: Trash2,
      color: "text-charcoal-muted bg-charcoal/5 border-charcoal/15",
      onClick: () => onNavigateTab("books"),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-4">
        {statItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              onClick={item.onClick}
              role={item.onClick ? "button" : undefined}
              className={`${card} group relative p-5 transition-all duration-200 ${
                item.onClick ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-lg hover:border-saffron/30" : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-body text-xs font-semibold tracking-wide text-charcoal-muted">
                  {item.label}
                </span>
                <span className={`inline-flex rounded-xl p-2 border ${item.color}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold tracking-tight text-charcoal">
                  {item.value}
                </span>
                {item.badge && (
                  <span
                    className={`font-body text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                      stats.overdue_loans > 0
                        ? "bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30"
                        : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {stats.overdue_loans > 0 && (
        <div className="flex items-center justify-between rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-900 dark:text-rose-200">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
            <div>
              <p className="font-body text-sm font-semibold">
                {stats.overdue_loans} {stats.overdue_loans === 1 ? "loan is" : "loans are"} currently past the due date.
              </p>
              <p className="font-body text-xs opacity-80">
                You can review the borrower contact details or initiate an administrative force return.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("loans")}
            className="font-body shrink-0 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow hover:bg-rose-700 transition"
          >
            Review Overdue Loans
          </button>
        </div>
      )}
    </div>
  );
}
