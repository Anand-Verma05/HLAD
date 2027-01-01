"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Inbox,
  Clock,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Ban,
  Search,
  RefreshCw,
  Loader2,
  User,
  BookOpen,
  Calendar,
  X,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import { AdminBookRequestResponse, RequestStatus } from "@/src/types/library";
import { fetchAdminRequests, cancelRequestAdmin } from "@/src/lib/libraryApi";
import { card, input, btnGhost, label } from "@/src/components/shared/styles";

interface AdminRequestsTableProps {
  onRefreshStats: () => void;
}

type FilterOption = "all" | "pending" | "approved" | "return_pending" | "returned" | "rejected" | "canceled";

export function AdminRequestsTable({ onRefreshStats }: AdminRequestsTableProps) {
  const [requests, setRequests] = useState<AdminBookRequestResponse[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterOption>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSearch, setActiveSearch] = useState("");

  // Cancel Request Modal State
  const [cancelTarget, setCancelTarget] = useState<AdminBookRequestResponse | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [submittingCancel, setSubmittingCancel] = useState(false);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminRequests({
        statusFilter: filter,
        search: activeSearch || undefined,
        limit: 100,
      });
      setRequests(data);
    } catch (err: unknown) {
      toast.error((err instanceof Error && err.message) || "Failed to load requests");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [filter, activeSearch]);

  useEffect(() => {
    void Promise.resolve().then(loadRequests);
  }, [loadRequests]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearch(searchQuery.trim());
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setActiveSearch("");
  };

  const handleOpenCancel = (req: AdminBookRequestResponse) => {
    setCancelTarget(req);
    setCancelReason("Administrative cancellation: mutual agreement or member unavailability");
  };

  const handleExecuteCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTarget) return;

    if (!cancelReason.trim()) {
      toast.error("Please provide a reason for cancelling this request.");
      return;
    }

    setSubmittingCancel(true);
    try {
      await cancelRequestAdmin(cancelTarget.id, {
        reason: cancelReason.trim(),
      });
      toast.success(`Request #${cancelTarget.id} for "${cancelTarget.book_title}" has been cancelled.`);
      setCancelTarget(null);
      loadRequests();
      onRefreshStats();
    } catch (err: unknown) {
      toast.error((err instanceof Error && err.message) || "Failed to cancel request");
    } finally {
      setSubmittingCancel(false);
    }
  };

  const renderStatusBadge = (status: RequestStatus) => {
    switch (status) {
      case "pending":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:text-amber-300">
            <Clock className="h-3 w-3 animate-pulse" />
            <span>समीक्षा प्रतीक्षित (Pending)</span>
          </span>
        );
      case "approved":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="h-3 w-3" />
            <span>स्वीकृत (Active Loan)</span>
          </span>
        );
      case "return_pending":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-1 text-xs font-semibold text-blue-800 dark:text-blue-300">
            <RotateCcw className="h-3 w-3 animate-spin" />
            <span>वापसी प्रतीक्षित (Return Pending)</span>
          </span>
        );
      case "returned":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/20 bg-charcoal/5 px-2.5 py-1 text-xs font-semibold text-charcoal-muted">
            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
            <span>सफलतापूर्वक वापस (Returned)</span>
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-800 dark:text-rose-300">
            <AlertCircle className="h-3 w-3" />
            <span>अस्वीकृत (Rejected)</span>
          </span>
        );
      case "canceled":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-500/30 bg-slate-500/10 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Ban className="h-3 w-3" />
            <span>रद्द (Cancelled)</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-charcoal/10 bg-charcoal/5 px-2 py-0.5 text-xs text-charcoal">
            {status}
          </span>
        );
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("hi-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  const canCancel = (status: RequestStatus) => {
    return status === "pending" || status === "approved" || status === "return_pending";
  };

  return (
    <div className="space-y-6">
      {/* Filter Tabs & Search Toolbar */}
      <div className={`${card} p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4`}>
        {/* Status Pills */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-charcoal/5 p-1">
          {[
            { id: "all", label: "सभी (All)", icon: Inbox },
            { id: "pending", label: "प्रतीक्षित (Pending)", icon: Clock },
            { id: "approved", label: "स्वीकृत (Active)", icon: CheckCircle2 },
            { id: "return_pending", label: "वापसी (Returning)", icon: RotateCcw },
            { id: "returned", label: "लौटाए गए (Returned)", icon: CheckCircle2 },
            { id: "rejected", label: "अस्वीकृत (Rejected)", icon: AlertCircle },
            { id: "canceled", label: "रद्द (Canceled)", icon: Ban },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as FilterOption)}
                className={`font-body inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "bg-saffron text-white shadow-sm"
                    : "text-charcoal-muted hover:text-charcoal hover:bg-card/70"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search & Actions */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-charcoal-muted" />
            <input
              type="text"
              placeholder="किताब का नाम या नोट्स खोजें..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`${input} pl-9 pr-8 text-xs py-2 w-full`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-charcoal-muted hover:text-charcoal"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </form>

          <button
            type="button"
            onClick={loadRequests}
            disabled={loading}
            className={`${btnGhost} px-3 py-2 text-xs`}
            title="Refresh requests"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            <span className="hidden md:inline">रिफ्रेश करें</span>
          </button>
        </div>
      </div>

      {/* Main Table */}
      <div className={`${card} overflow-hidden`}>
        <div className="border-b border-charcoal/10 bg-charcoal/5 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Inbox className="h-4 w-4 text-saffron" />
            <h2 className="font-hindi-serif text-lg font-semibold text-charcoal">
              समस्त अनुरोध इतिहास <span className="font-display text-sm font-normal text-charcoal-muted">| Borrow Requests History</span>
            </h2>
          </div>
          {requests && (
            <span className="text-xs font-semibold text-charcoal-muted">
              कुल {requests.length} अनुरोध
            </span>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-charcoal-muted">
            <Loader2 className="h-8 w-8 animate-spin text-saffron mb-3" />
            <p className="font-body text-sm font-medium">अनुरोध लोड हो रहे हैं...</p>
          </div>
        ) : !requests || requests.length === 0 ? (
          <div className="py-16 text-center text-charcoal-muted space-y-2">
            <Inbox className="mx-auto h-10 w-10 text-charcoal/20" />
            <p className="font-body text-base font-medium text-charcoal">कोई अनुरोध नहीं मिला</p>
            <p className="font-body text-xs text-charcoal-muted">
              {activeSearch
                ? `"${activeSearch}" से मेल खाने वाला कोई अनुरोध नहीं है।`
                : "वर्तमान फ़िल्टर के तहत कोई अनुरोध दर्ज नहीं है।"}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-body text-sm">
              <thead className="border-b border-charcoal/10 bg-card/60 text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
                <tr>
                  <th className="px-6 py-3.5">#ID / दिनांक</th>
                  <th className="px-6 py-3.5">पुस्तक (Book)</th>
                  <th className="px-6 py-3.5">पाठक (Requester)</th>
                  <th className="px-6 py-3.5">साझाकर्ता (Owner)</th>
                  <th className="px-6 py-3.5">स्थिति (Status)</th>
                  <th className="px-6 py-3.5">नोट्स (Owner Notes)</th>
                  <th className="px-6 py-3.5 text-right">प्रशासनिक कार्रवाई</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal/5">
                {requests.map((req) => (
                  <tr key={req.id} className="hover:bg-charcoal/[0.02] transition-colors">
                    {/* ID & Date */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="font-mono text-xs font-bold text-saffron-deep">
                          #{req.id}
                        </span>
                        <span className="font-body text-[11px] text-charcoal-muted flex items-center gap-1 mt-0.5">
                          <Calendar className="h-3 w-3" />
                          {formatDate(req.created_at)}
                        </span>
                      </div>
                    </td>

                    {/* Book */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 max-w-xs">
                        <BookOpen className="h-4 w-4 text-charcoal-muted shrink-0" />
                        <span className="font-hindi-serif font-medium text-charcoal line-clamp-2" title={req.book_title}>
                          {req.book_title}
                        </span>
                      </div>
                    </td>

                    {/* Requester */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-xs text-charcoal">
                        <User className="h-3.5 w-3.5 text-charcoal-muted" />
                        <span className="font-mono">{req.requester_email}</span>
                      </div>
                    </td>

                    {/* Owner */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-xs text-charcoal-muted">
                        <User className="h-3.5 w-3.5 text-saffron/70" />
                        <span className="font-mono">{req.owner_email}</span>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {renderStatusBadge(req.status)}
                    </td>

                    {/* Owner Notes */}
                    <td className="px-6 py-4 max-w-xs">
                      {req.owner_notes ? (
                        <p className="font-body text-xs italic text-charcoal-muted line-clamp-2" title={req.owner_notes}>
                          &ldquo;{req.owner_notes}&rdquo;
                        </p>
                      ) : (
                        <span className="text-xs text-charcoal/30">—</span>
                      )}
                    </td>

                    {/* Admin Action */}
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      {canCancel(req.status) ? (
                        <button
                          type="button"
                          onClick={() => handleOpenCancel(req)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-500 hover:text-white transition-all shadow-xs"
                          title="Cancel this active request"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          <span>रद्द करें (Cancel)</span>
                        </button>
                      ) : (
                        <span className="text-xs text-charcoal-muted/60 font-body">पूर्ण (Finalized)</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Admin Cancel Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className={`${card} max-w-md w-full p-6 space-y-5 shadow-2xl border-rose-500/30`}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-hindi-serif text-lg font-semibold text-charcoal">
                    अनुरोध रद्द करें (Cancel Request)
                  </h2>
                  <p className="font-body text-xs text-charcoal-muted">
                    अनुरोध #{cancelTarget.id} • {cancelTarget.book_title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="text-charcoal-muted hover:text-charcoal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="font-body text-xs text-charcoal-muted leading-relaxed">
              प्रशासनिक रद्दीकरण से अनुरोध की स्थिति <span className="font-mono font-semibold text-rose-600">CANCELED</span> हो जाएगी। यदि पुस्तक स्वीकृत थी, तो उसे स्वतः वापस उपलब्ध कर दिया जाएगा और पाठक (<span className="font-mono">{cancelTarget.requester_email}</span>) को ईमेल द्वारा कारण सहित सूचित किया जाएगा।
            </p>

            <form onSubmit={handleExecuteCancel} className="space-y-4">
              <div className="space-y-1.5">
                <label className={label}>रद्दीकरण का कारण (Cancellation Reason) *</label>
                <textarea
                  rows={3}
                  required
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="कारण दर्ज करें जो पाठक को ईमेल किया जाएगा..."
                  className={`${input} w-full text-xs py-2`}
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCancelTarget(null)}
                  disabled={submittingCancel}
                  className={`${btnGhost} text-xs py-2`}
                >
                  रद्द न करें (Back)
                </button>
                <button
                  type="submit"
                  disabled={submittingCancel}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-body text-xs font-semibold px-4 py-2 transition shadow-md shadow-rose-600/20"
                >
                  {submittingCancel ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>प्रक्रिया जारी है...</span>
                    </>
                  ) : (
                    <>
                      <Ban className="h-3.5 w-3.5" />
                      <span>पुष्टि करें व रद्द करें</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
