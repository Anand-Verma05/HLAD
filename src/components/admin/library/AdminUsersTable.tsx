"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Users,
  Search,
  Shield,
  Award,
  RefreshCw,
  Loader2,
  X,
  AlertOctagon,
  UserCheck,
  UserX,
} from "lucide-react";
import { toast } from "sonner";
import { AdminUserResponse, AdminTrustScoreUpdate } from "@/src/types/library";
import { fetchAdminUsers, adjustUserTrustScore, updateUserStatus } from "@/src/lib/libraryApi";
import { card, input, btnPrimary, btnGhost, label } from "@/src/components/shared/styles";

interface AdminUsersTableProps {
  onRefreshStats: () => void;
}

export function AdminUsersTable({ onRefreshStats }: AdminUsersTableProps) {
  const [users, setUsers] = useState<AdminUserResponse[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Trust Score Modal
  const [trustModalUser, setTrustModalUser] = useState<AdminUserResponse | null>(null);
  const [trustAdjustmentType, setTrustAdjustmentType] = useState<"delta" | "direct">("delta");
  const [trustDelta, setTrustDelta] = useState<number>(5);
  const [trustDirectScore, setTrustDirectScore] = useState<number>(100);
  const [trustReason, setTrustReason] = useState("");
  const [submittingTrust, setSubmittingTrust] = useState(false);

  // Status Modal
  const [statusModalUser, setStatusModalUser] = useState<AdminUserResponse | null>(null);
  const [statusReason, setStatusReason] = useState("");
  const [submittingStatus, setSubmittingStatus] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminUsers({
        search: search.trim() || undefined,
        limit: 100,
      });
      setUsers(data);
    } catch (err: unknown) {
      toast.error((err instanceof Error && err.message) || "Failed to load library users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  const handleOpenTrustModal = (user: AdminUserResponse) => {
    setTrustModalUser(user);
    setTrustAdjustmentType("delta");
    setTrustDelta(5);
    setTrustDirectScore(user.trust_score);
    setTrustReason("Good borrower track record / timely returns");
  };

  const handleSaveTrustScore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trustModalUser) return;

    if (!trustReason.trim()) {
      toast.error("Please provide a reason for the trust score change.");
      return;
    }

    setSubmittingTrust(true);
    try {
      const payload: AdminTrustScoreUpdate = {
        reason: trustReason.trim(),
        ...(trustAdjustmentType === "delta"
          ? { delta: trustDelta }
          : { score: Math.max(0, Math.min(100, Number(trustDirectScore))) }),
      };

      const updated = await adjustUserTrustScore(trustModalUser.id, payload);
      toast.success(`Trust score for ${updated.email} updated to ${updated.trust_score}`);
      setTrustModalUser(null);
      loadUsers();
    } catch (err: unknown) {
      toast.error((err instanceof Error && err.message) || "Failed to update trust score");
    } finally {
      setSubmittingTrust(false);
    }
  };

  const handleOpenStatusModal = (user: AdminUserResponse) => {
    setStatusModalUser(user);
    setStatusReason(user.is_active ? "Administrative suspension" : "Account reactivated by admin");
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusModalUser) return;

    if (!statusReason.trim()) {
      toast.error("Please provide a reason for this status change.");
      return;
    }

    setSubmittingStatus(true);
    try {
      const newActive = !statusModalUser.is_active;
      const updated = await updateUserStatus(statusModalUser.id, {
        is_active: newActive,
        reason: statusReason.trim(),
      });
      toast.success(`User ${updated.email} is now ${newActive ? "Active" : "Inactive"}`);
      setStatusModalUser(null);
      loadUsers();
      onRefreshStats();
    } catch (err: unknown) {
      toast.error((err instanceof Error && err.message) || "Failed to update user status");
    } finally {
      setSubmittingStatus(false);
    }
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80) {
      return {
        bg: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
        label: "विश्वसनीय (High)",
      };
    }
    if (score >= 50) {
      return {
        bg: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
        label: "सामान्य (Fair)",
      };
    }
    return {
      bg: "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30",
      label: "जोखिम (At Risk)",
    };
  };

  return (
    <div className="space-y-6">
      {/* Search Toolbar */}
      <div className={`${card} p-4 sm:p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`}>
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="सदस्य ईमेल खोजें (Search member by email)..."
            className={`${input} pl-10`}
          />
        </div>

        <button
          type="button"
          onClick={() => loadUsers()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-charcoal/15 bg-card/60 px-3.5 py-2 font-body text-xs font-semibold text-charcoal hover:border-saffron hover:text-saffron transition disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>रिफ्रेश</span>
        </button>
      </div>

      {/* Users Table */}
      <div className={`${card} overflow-hidden`}>
        {loading && !users ? (
          <div className="flex items-center justify-center gap-2 py-20 font-body text-sm text-charcoal-muted">
            <Loader2 className="h-5 w-5 animate-spin text-saffron" />
            <span>सदस्य विवरण लोड हो रहे हैं...</span>
          </div>
        ) : !users || users.length === 0 ? (
          <div className="py-20 text-center">
            <Users className="mx-auto h-10 w-10 text-charcoal-muted/50" />
            <p className="font-display mt-4 text-lg font-semibold text-charcoal">कोई सदस्य नहीं मिला</p>
            <p className="font-body mt-1 text-sm text-charcoal-muted">
              {search ? "इस ईमेल से कोई पाठक पंजीकृत नहीं है।" : "ग्रंथागार में कोई पंजीकृत उपयोगकर्ता नहीं हैं।"}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-body text-sm">
              <thead className="border-b border-charcoal/10 bg-charcoal/[0.02] text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
                <tr>
                  <th scope="col" className="px-5 py-3.5">सदस्य (Member)</th>
                  <th scope="col" className="px-5 py-3.5">ट्रस्ट स्कोर (Trust Score)</th>
                  <th scope="col" className="px-5 py-3.5">पुस्तकालय गतिविधि (Activity)</th>
                  <th scope="col" className="px-5 py-3.5">खाता स्थिति (Status)</th>
                  <th scope="col" className="px-5 py-3.5 text-right">प्रशासनिक कार्य</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal/5">
                {users.map((u) => {
                  const badge = getScoreBadge(u.trust_score);
                  return (
                    <tr key={u.id} className="transition-colors hover:bg-charcoal/[0.02]">
                      {/* Member */}
                      <td className="px-5 py-4">
                        <p className="font-medium text-charcoal">{u.email}</p>
                        <p className="font-mono text-[10px] text-charcoal-muted">UID: {u.id}</p>
                      </td>

                      {/* Trust Score */}
                      <td className="px-5 py-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span className="font-display text-base font-bold text-charcoal">
                              {u.trust_score}
                            </span>
                            <span
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.bg}`}
                            >
                              {badge.label}
                            </span>
                          </div>
                          {/* Mini Progress Bar */}
                          <div className="h-1.5 w-28 overflow-hidden rounded-full bg-charcoal/10">
                            <div
                              className={`h-full rounded-full transition-all ${
                                u.trust_score >= 80
                                  ? "bg-emerald-500"
                                  : u.trust_score >= 50
                                  ? "bg-amber-500"
                                  : "bg-rose-500"
                              }`}
                              style={{ width: `${Math.min(100, Math.max(0, u.trust_score))}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Activity */}
                      <td className="px-5 py-4">
                        <div className="text-xs space-y-0.5">
                          <p className="text-charcoal-muted">
                            साझा की गई किताबें: <strong className="text-charcoal">{u.books_owned_count}</strong>
                          </p>
                          <p className="text-charcoal-muted">
                            पढ़ने के लिए ली गई किताबें: <strong className="text-charcoal">{u.active_borrowed_count}</strong>
                          </p>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        {u.is_active ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            <UserCheck className="h-3 w-3" /> सक्रिय (Active)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
                            <UserX className="h-3 w-3" /> निलंबित (Suspended)
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenTrustModal(u)}
                            className="inline-flex items-center gap-1 rounded-lg border border-charcoal/15 bg-card px-2.5 py-1.5 text-xs font-semibold text-charcoal hover:border-saffron hover:text-saffron transition"
                            title="Adjust trust score"
                          >
                            <Shield className="h-3.5 w-3.5" />
                            <span>ट्रस्ट स्कोर बदलें (Adjust Trust)</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenStatusModal(u)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                              u.is_active
                                ? "border-rose-500/20 bg-rose-500/5 text-rose-600 hover:bg-rose-500/15"
                                : "border-emerald-500/20 bg-emerald-500/5 text-emerald-600 hover:bg-emerald-500/15"
                            }`}
                            title={u.is_active ? "Suspend member" : "Activate member"}
                          >
                            {u.is_active ? "निलंबित करें" : "पुनः सक्रिय करें"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Trust Score Adjustment Modal */}
      {trustModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className={`${card} w-full max-w-lg p-6 animate-in fade-in zoom-in-95 duration-150`}>
            <div className="flex items-center justify-between border-b border-charcoal/10 pb-4">
              <div className="flex items-center gap-2.5 text-saffron">
                <Award className="h-5 w-5" />
                <h2 className="font-display text-lg font-bold text-charcoal">साख अंक संशोधित करें (Trust Score)</h2>
              </div>
              <button
                type="button"
                onClick={() => setTrustModalUser(null)}
                className="rounded-lg p-1 text-charcoal-muted hover:bg-charcoal/10 hover:text-charcoal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTrustScore} className="mt-5 space-y-4">
              <div className="rounded-xl border border-charcoal/10 bg-parchment/50 p-3.5 text-xs text-charcoal">
                <p>
                  <strong>सदस्य (Member):</strong> {trustModalUser.email}
                </p>
                <p className="mt-1">
                  <strong>वर्तमान ट्रस्ट स्कोर (Current Score):</strong>{" "}
                  <span className="font-bold text-saffron">{trustModalUser.trust_score}</span> / 100
                </p>
              </div>

              {/* Adjustment Type Switch */}
              <div className="flex rounded-xl bg-charcoal/5 p-1">
                <button
                  type="button"
                  onClick={() => setTrustAdjustmentType("delta")}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition ${
                    trustAdjustmentType === "delta" ? "bg-white text-charcoal shadow-sm dark:bg-card" : "text-charcoal-muted"
                  }`}
                >
                  अंक बढ़ाएं / घटाएं (Delta ±)
                </button>
                <button
                  type="button"
                  onClick={() => setTrustAdjustmentType("direct")}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition ${
                    trustAdjustmentType === "direct" ? "bg-white text-charcoal shadow-sm dark:bg-card" : "text-charcoal-muted"
                  }`}
                >
                  सीधा अंक सेट करें (Direct Score)
                </button>
              </div>

              {trustAdjustmentType === "delta" ? (
                <div>
                  <label className={label}>परिवर्तन मान (Delta)</label>
                  <div className="mt-2 flex items-center gap-2">
                    {[-10, -5, +5, +10, +15].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setTrustDelta(d)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition border ${
                          trustDelta === d
                            ? "bg-saffron text-white border-saffron shadow-sm"
                            : "border-charcoal/15 bg-parchment/50 text-charcoal hover:bg-parchment"
                        }`}
                      >
                        {d > 0 ? `+${d}` : d}
                      </button>
                    ))}
                    <input
                      type="number"
                      value={trustDelta}
                      onChange={(e) => setTrustDelta(Number(e.target.value))}
                      className={`${input} w-24 text-center font-bold`}
                    />
                  </div>
                  <p className="mt-1.5 font-body text-xs text-charcoal-muted">
                    नया संभावित अंक:{" "}
                    <strong>{Math.max(0, Math.min(100, trustModalUser.trust_score + trustDelta))}</strong>
                  </p>
                </div>
              ) : (
                <div>
                  <label className={label}>नया अंक (0 - 100)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={trustDirectScore}
                    onChange={(e) => setTrustDirectScore(Number(e.target.value))}
                    className={`${input} mt-1`}
                  />
                </div>
              )}

              <div>
                <label className={label}>संशोधन का कारण (Reason) *</label>
                <textarea
                  required
                  rows={2}
                  value={trustReason}
                  onChange={(e) => setTrustReason(e.target.value)}
                  placeholder="कारण दर्ज करें (जैसे: पुस्तक को समय पर लौटाया, पुस्तक खो जाने के कारण कटौती, आदि)..."
                  className={`${input} mt-1 resize-none`}
                />
                <p className="mt-1 font-body text-[11px] text-charcoal-muted">
                  यह कारण सदस्य को स्वचालित ईमेल सूचना में भेजा जाएगा।
                </p>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 border-t border-charcoal/10 pt-4">
                <button
                  type="button"
                  onClick={() => setTrustModalUser(null)}
                  className={btnGhost}
                  disabled={submittingTrust}
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  disabled={submittingTrust}
                  className={btnPrimary}
                >
                  {submittingTrust ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> सहेज रहे हैं...
                    </>
                  ) : (
                    "साख अद्यतन करें"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Account Status Modal */}
      {statusModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className={`${card} w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-150`}>
            <div className="flex items-center gap-2.5 text-charcoal">
              <AlertOctagon className="h-5 w-5 text-saffron" />
              <h2 className="font-display text-lg font-bold">
                {statusModalUser.is_active ? "खाता निलंबित करें" : "खाता पुनः सक्रिय करें"}
              </h2>
            </div>

            <form onSubmit={handleSaveStatus} className="mt-4 space-y-4">
              <p className="font-body text-xs text-charcoal-muted">
                सदस्य: <strong className="text-charcoal">{statusModalUser.email}</strong>
              </p>

              <div>
                <label className={label}>प्रशासनिक कारण (Reason) *</label>
                <textarea
                  required
                  rows={3}
                  value={statusReason}
                  onChange={(e) => setStatusReason(e.target.value)}
                  placeholder="कारण दर्ज करें..."
                  className={`${input} mt-1 resize-none`}
                />
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 border-t border-charcoal/10 pt-4">
                <button
                  type="button"
                  onClick={() => setStatusModalUser(null)}
                  className={btnGhost}
                  disabled={submittingStatus}
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  disabled={submittingStatus}
                  className={statusModalUser.is_active ? "inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 font-body text-sm font-semibold text-white shadow hover:bg-rose-700 transition" : btnPrimary}
                >
                  {submittingStatus ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> प्रक्रिया जारी है...
                    </>
                  ) : statusModalUser.is_active ? (
                    "निलंबित करें (Suspend)"
                  ) : (
                    "सक्रिय करें (Activate)"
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
