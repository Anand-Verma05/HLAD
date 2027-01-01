"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Clock,
  AlertTriangle,
  CheckCircle2,
  Undo2,
  RefreshCw,
  Loader2,
  BookOpen,
  X,
  ShieldAlert,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { AdminLoanResponse } from "@/src/types/library";
import { fetchAdminLoans, forceReturnLoanAdmin } from "@/src/lib/libraryApi";
import { card, input, btnGhost, label } from "@/src/components/shared/styles";

interface AdminLoansTableProps {
  onRefreshStats: () => void;
}

type LoanFilter = "active" | "overdue" | "returned" | "all";

const TABS: { id: LoanFilter; label: string; icon: LucideIcon }[] = [
  { id: "active", label: "सक्रिय लेन-देन (Active)", icon: Clock },
  { id: "overdue", label: "समय सीमा समाप्त (Overdue)", icon: AlertTriangle },
  { id: "returned", label: "लौटाए गए (Returned)", icon: CheckCircle2 },
  { id: "all", label: "समस्त इतिहास (All Records)", icon: BookOpen },
];

/** Days left until the due date (negative = overdue), or null once the book is back. */
function calculateDays(dueDateStr: string, returnedAtStr?: string | null) {
  if (returnedAtStr) return null;
  return Math.ceil((new Date(dueDateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export function AdminLoansTable({ onRefreshStats }: AdminLoansTableProps) {
  const [loans, setLoans] = useState<AdminLoanResponse[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<LoanFilter>("active");

  // Force Return Modal State
  const [forceReturnTarget, setForceReturnTarget] = useState<AdminLoanResponse | null>(null);
  const [returnReason, setReturnReason] = useState("");
  const [submittingReturn, setSubmittingReturn] = useState(false);

  const loadLoans = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminLoans({
        statusFilter: filter,
        limit: 100,
      });
      setLoans(data);
    } catch (err: unknown) {
      toast.error((err instanceof Error && err.message) || "Failed to load loans");
      setLoans([]);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void Promise.resolve().then(loadLoans);
  }, [loadLoans]);

  const handleOpenForceReturn = (loan: AdminLoanResponse) => {
    setForceReturnTarget(loan);
    setReturnReason("Physical book verified returned to shelf / dispute resolved by admin");
  };

  const handleExecuteForceReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forceReturnTarget) return;

    if (!returnReason.trim()) {
      toast.error("Please provide a reason for administrative force return.");
      return;
    }

    setSubmittingReturn(true);
    try {
      await forceReturnLoanAdmin(forceReturnTarget.ledger_id, {
        reason: returnReason.trim(),
      });
      toast.success(`Loan closed for "${forceReturnTarget.book_title}". Book copy is now available.`);
      setForceReturnTarget(null);
      loadLoans();
      onRefreshStats();
    } catch (err: unknown) {
      toast.error((err instanceof Error && err.message) || "Failed to force-return loan");
    } finally {
      setSubmittingReturn(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter Tabs & Toolbar */}
      <div className={`${card} p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4`}>
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-charcoal/5 p-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`font-body inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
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

        <button
          type="button"
          onClick={() => loadLoans()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-charcoal/15 bg-card/60 px-3.5 py-2 font-body text-xs font-semibold text-charcoal hover:border-saffron hover:text-saffron transition disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>रिफ्रेश (Refresh)</span>
        </button>
      </div>

      {/* Loans Table */}
      <div className={`${card} overflow-hidden`}>
        {loading && !loans ? (
          <div className="flex items-center justify-center gap-2 py-20 font-body text-sm text-charcoal-muted">
            <Loader2 className="h-5 w-5 animate-spin text-saffron" />
            <span>लेन-देन रिकॉर्ड लोड हो रहे हैं...</span>
          </div>
        ) : !loans || loans.length === 0 ? (
          <div className="py-20 text-center">
            <Clock className="mx-auto h-10 w-10 text-charcoal-muted/50" />
            <p className="font-display mt-4 text-lg font-semibold text-charcoal">कोई लेन-देन रिकॉर्ड नहीं मिला</p>
            <p className="font-body mt-1 text-sm text-charcoal-muted">
              {filter === "overdue"
                ? "कोई भी किताब अतिदेय नहीं है — सभी किताबें समय पर हैं।"
                : "वर्तमान फ़िल्टर के अंतर्गत कोई लेन-देन प्रविष्टि नहीं है।"}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-body text-sm">
              <thead className="border-b border-charcoal/10 bg-charcoal/[0.02] text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
                <tr>
                  <th scope="col" className="px-5 py-3.5">किताब (Book)</th>
                  <th scope="col" className="px-5 py-3.5">पढ़ने वाला (Borrower)</th>
                  <th scope="col" className="px-5 py-3.5">किताब साथी (Owner)</th>
                  <th scope="col" className="px-5 py-3.5">जारी व वापसी तिथियाँ (Timeline)</th>
                  <th scope="col" className="px-5 py-3.5">स्थिति (Status)</th>
                  <th scope="col" className="px-5 py-3.5 text-right">प्रशासनिक कार्य</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal/5">
                {loans.map((loan) => {
                  const isReturned = !!loan.returned_at;
                  const isOverdue = loan.is_overdue;
                  const daysDiff = calculateDays(loan.due_date, loan.returned_at);

                  return (
                    <tr
                      key={loan.ledger_id}
                      className={`transition-colors hover:bg-charcoal/[0.02] ${
                        isOverdue ? "bg-rose-500/[0.04]" : ""
                      }`}
                    >
                      {/* Book */}
                      <td className="px-5 py-4">
                        <p className="font-display font-semibold text-charcoal">{loan.book_title}</p>
                        <p className="font-mono text-[10px] text-charcoal-muted">
                          Ledger #{loan.ledger_id} · Book: {loan.book_id.slice(0, 8)}...
                        </p>
                      </td>

                      {/* Borrower */}
                      <td className="px-5 py-4">
                        <div className="text-xs">
                          <p className="font-medium text-charcoal">{loan.borrower_email}</p>
                          <p className="font-mono text-[10px] text-charcoal-muted">ID: {loan.borrower_id.slice(0, 8)}...</p>
                        </div>
                      </td>

                      {/* Owner */}
                      <td className="px-5 py-4">
                        <div className="text-xs">
                          <p className="font-medium text-charcoal">{loan.owner_email}</p>
                          <p className="font-mono text-[10px] text-charcoal-muted">ID: {loan.owner_id.slice(0, 8)}...</p>
                        </div>
                      </td>

                      {/* Dates */}
                      <td className="px-5 py-4">
                        <div className="space-y-0.5 text-xs text-charcoal-muted">
                          <p>
                            आरंभ: <span className="text-charcoal">{new Date(loan.borrowed_at).toLocaleDateString()}</span>
                          </p>
                          <p>
                            नियत तिथि:{" "}
                            <span className={isOverdue ? "font-bold text-rose-600" : "text-charcoal"}>
                              {new Date(loan.due_date).toLocaleDateString()}
                            </span>
                          </p>
                          {loan.returned_at && (
                            <p className="text-emerald-700 dark:text-emerald-400">
                              वापसी: {new Date(loan.returned_at).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        {isReturned ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="h-3 w-3" /> वापस मिल गई (Returned)
                          </span>
                        ) : isOverdue ? (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/15 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:text-rose-400 animate-pulse">
                              <AlertTriangle className="h-3 w-3" /> समय सीमा समाप्त (Overdue)
                            </span>
                            {daysDiff !== null && daysDiff < 0 && (
                              <p className="text-[11px] font-semibold text-rose-600">
                                {Math.abs(daysDiff)} दिन विलंब
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                              <Clock className="h-3 w-3" /> पढ़ने हेतु जारी (Active)
                            </span>
                            {daysDiff !== null && daysDiff >= 0 && (
                              <p className="text-[11px] text-charcoal-muted">
                                {daysDiff} दिन शेष
                              </p>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Administrative Force Action */}
                      <td className="px-5 py-4 text-right">
                        {!isReturned && (
                          <button
                            type="button"
                            onClick={() => handleOpenForceReturn(loan)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-500/20 transition"
                            title="Force return stuck or disputed book"
                          >
                            <Undo2 className="h-3.5 w-3.5" />
                            <span>एडमिन वापसी (Force Return)</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Force Return Modal */}
      {forceReturnTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className={`${card} w-full max-w-lg p-6 animate-in fade-in zoom-in-95 duration-150`}>
            <div className="flex items-center justify-between border-b border-charcoal/10 pb-4">
              <div className="flex items-center gap-2.5 text-amber-600">
                <ShieldAlert className="h-5 w-5" />
                <h2 className="font-display text-lg font-bold text-charcoal">प्रशासनिक किताब वापसी (Force Return)</h2>
              </div>
              <button
                type="button"
                onClick={() => setForceReturnTarget(null)}
                className="rounded-lg p-1 text-charcoal-muted hover:bg-charcoal/10 hover:text-charcoal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleExecuteForceReturn} className="mt-5 space-y-4">
              <div className="rounded-xl border border-charcoal/10 bg-parchment/50 p-3.5 text-xs text-charcoal space-y-1">
                <p>
                  <strong>किताब:</strong> {forceReturnTarget.book_title}
                </p>
                <p>
                  <strong>पाठक (Borrower):</strong> {forceReturnTarget.borrower_email}
                </p>
                <p>
                  <strong>किताब साथी (Owner):</strong> {forceReturnTarget.owner_email}
                </p>
              </div>

              <div>
                <label className={label}>प्रशासनिक हस्तक्षेप का कारण (Reason) *</label>
                <textarea
                  required
                  rows={3}
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  placeholder="कारण दर्ज करें (जैसे: पुस्तक शेल्फ़ में वापस आ गई है, पाठक से पुष्टि प्राप्त हुई, आदि)..."
                  className={`${input} mt-1 resize-none`}
                />
                <p className="mt-1 font-body text-[11px] text-charcoal-muted">
                  यह कारण लेन-देन खाता (Ledger), अनुरोध इतिहास और दोनों पक्षों को भेजे जाने वाले ईमेल में दर्ज किया जाएगा।
                </p>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 border-t border-charcoal/10 pt-4">
                <button
                  type="button"
                  onClick={() => setForceReturnTarget(null)}
                  className={btnGhost}
                  disabled={submittingReturn}
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  disabled={submittingReturn}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 px-5 py-2.5 font-body text-sm font-semibold text-white shadow-lg shadow-amber-600/30 hover:shadow-xl transition disabled:opacity-60"
                >
                  {submittingReturn ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> प्रक्रिया जारी है...
                    </>
                  ) : (
                    "वापसी पुष्ट करें (Confirm Return)"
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
