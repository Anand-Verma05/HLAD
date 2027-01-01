"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  BookOpen,
  Edit2,
  Trash2,
  RefreshCw,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  Loader2,
  Filter,
} from "lucide-react";
import { toast } from "sonner";
import { AdminBookResponse, AdminBookUpdate } from "@/src/types/library";
import { fetchAdminBooks, updateBookAdmin, forceDeleteBookAdmin } from "@/src/lib/libraryApi";
import { card, input, btnPrimary, btnGhost, label } from "@/src/components/shared/styles";

interface AdminBooksTableProps {
  onRefreshStats: () => void;
}

type AvailabilityFilter = "all" | "available" | "borrowed";

export function AdminBooksTable({ onRefreshStats }: AdminBooksTableProps) {
  const [books, setBooks] = useState<AdminBookResponse[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>("all");
  const [includeDeleted, setIncludeDeleted] = useState(true);

  // Edit Modal State
  const [editingBook, setEditingBook] = useState<AdminBookResponse | null>(null);
  const [editForm, setEditForm] = useState<AdminBookUpdate>({});
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete Confirm State
  const [deletingBook, setDeletingBook] = useState<AdminBookResponse | null>(null);
  const [confirmDeleteBusy, setConfirmDeleteBusy] = useState(false);

  const loadBooks = useCallback(async () => {
    setLoading(true);
    try {
      const isAvail = availabilityFilter === "all" ? undefined : availabilityFilter === "available";
      const data = await fetchAdminBooks({
        search: search.trim() || undefined,
        is_available: isAvail,
        include_deleted: includeDeleted,
        limit: 100,
      });
      setBooks(data);
    } catch (err: unknown) {
      toast.error((err instanceof Error && err.message) || "Failed to load books catalog");
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, [search, availabilityFilter, includeDeleted]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadBooks();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadBooks]);

  const handleOpenEdit = (book: AdminBookResponse) => {
    setEditingBook(book);
    setEditForm({
      title: book.title,
      author: book.author || "",
      cover_url: book.cover_url || "",
      is_available: book.is_available,
      is_deleted: book.is_deleted,
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBook) return;
    setSavingEdit(true);
    try {
      const updated = await updateBookAdmin(editingBook.id, {
        title: editForm.title?.trim() || undefined,
        author: editForm.author?.trim() || null,
        cover_url: editForm.cover_url?.trim() || null,
        is_available: editForm.is_available,
        is_deleted: editForm.is_deleted,
      });
      toast.success(`Updated "${updated.title}"`);
      setEditingBook(null);
      loadBooks();
      onRefreshStats();
    } catch (err: unknown) {
      toast.error((err instanceof Error && err.message) || "Failed to update book");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingBook) return;
    setConfirmDeleteBusy(true);
    try {
      const res = await forceDeleteBookAdmin(deletingBook.id);
      toast.success(res.message || "Book removed from circulation");
      setDeletingBook(null);
      loadBooks();
      onRefreshStats();
    } catch (err: unknown) {
      toast.error((err instanceof Error && err.message) || "Failed to remove book");
    } finally {
      setConfirmDeleteBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Toolbar */}
      <div className={`${card} p-4 sm:p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`}>
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="किताब या लेखक का नाम खोजें (Search title or author)..."
            className={`${input} pl-10`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-charcoal-muted" />
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value as AvailabilityFilter)}
              className="rounded-xl border border-charcoal/15 bg-parchment/60 px-3 py-2 font-body text-xs font-semibold text-charcoal outline-none focus:border-saffron"
            >
              <option value="all">सभी स्थितियाँ (All Status)</option>
              <option value="available">उपलब्ध (Available only)</option>
              <option value="borrowed">साथियों के पास (On loan)</option>
            </select>
          </div>

          <label className="flex items-center gap-2 cursor-pointer rounded-xl border border-charcoal/15 bg-parchment/40 px-3 py-2 font-body text-xs font-medium text-charcoal hover:bg-parchment">
            <input
              type="checkbox"
              checked={includeDeleted}
              onChange={(e) => setIncludeDeleted(e.target.checked)}
              className="rounded border-charcoal/20 text-saffron focus:ring-saffron"
            />
            <span>हटाए गए शामिल करें (Include archived)</span>
          </label>

          <button
            type="button"
            onClick={() => loadBooks()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-charcoal/15 bg-card/60 px-3 py-2 font-body text-xs font-semibold text-charcoal hover:border-saffron hover:text-saffron transition disabled:opacity-50"
            title="Refresh Catalog"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>रिफ्रेश (Refresh)</span>
          </button>
        </div>
      </div>

      {/* Books Table */}
      <div className={`${card} overflow-hidden`}>
        {loading && !books ? (
          <div className="flex items-center justify-center gap-2 py-20 font-body text-sm text-charcoal-muted">
            <Loader2 className="h-5 w-5 animate-spin text-saffron" />
            <span>किताबों की सूची लोड हो रही है...</span>
          </div>
        ) : !books || books.length === 0 ? (
          <div className="py-20 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-charcoal-muted/50" />
            <p className="font-display mt-4 text-lg font-semibold text-charcoal">कोई किताब नहीं मिली</p>
            <p className="font-body mt-1 text-sm text-charcoal-muted">
              {search ? "खोज परिणाम रिक्त है। दूसरे शब्द से खोजें।" : "पुस्तकालय में कोई किताब पंजीकृत नहीं है।"}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-body text-sm">
              <thead className="border-b border-charcoal/10 bg-charcoal/[0.02] text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
                <tr>
                  <th scope="col" className="px-5 py-3.5">किताब (Book)</th>
                  <th scope="col" className="px-5 py-3.5">मालिक (Owner)</th>
                  <th scope="col" className="px-5 py-3.5">स्थिति (Status)</th>
                  <th scope="col" className="px-5 py-3.5 text-right">कार्य (Actions)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal/5">
                {books.map((b) => {
                  const isDeleted = b.is_deleted;
                  const isAvailable = b.is_available && !isDeleted;

                  return (
                    <tr
                      key={b.id}
                      className={`transition-colors hover:bg-charcoal/[0.02] ${
                        isDeleted ? "opacity-60 bg-rose-50/20 dark:bg-rose-950/10" : ""
                      }`}
                    >
                      {/* Book info */}
                      <td className="px-5 py-4">
                        <div className="flex items-start gap-3.5">
                          <div className="relative h-14 w-10 shrink-0 overflow-hidden rounded border border-charcoal/15 bg-charcoal/5 shadow-sm">
                            {b.cover_url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={b.cover_url}
                                alt={b.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[10px] text-charcoal-muted font-bold">
                                HLAD
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-display font-semibold text-charcoal line-clamp-1">{b.title}</p>
                            <p className="font-body text-xs text-charcoal-muted">{b.author || "अज्ञात लेखक"}</p>
                            <p className="font-mono text-[10px] text-charcoal-muted/70 mt-0.5 select-all">
                              ID: {b.id.slice(0, 8)}...
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Owner */}
                      <td className="px-5 py-4">
                        <div className="text-xs">
                          <p className="font-medium text-charcoal">{b.owner_email || "Unknown Member"}</p>
                          <p className="font-mono text-[10px] text-charcoal-muted">UID: {b.owner_id.slice(0, 8)}...</p>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        {isDeleted ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
                            <Trash2 className="h-3 w-3" /> हटाया गया (Archived)
                          </span>
                        ) : isAvailable ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="h-3 w-3" /> उपलब्ध (Available)
                          </span>
                        ) : (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                              <Clock className="h-3 w-3" /> अध्ययनरत (On Loan)
                            </span>
                            {b.current_borrower_email && (
                              <p className="text-[11px] text-charcoal-muted">
                                पाठक: <span className="font-medium text-charcoal">{b.current_borrower_email}</span>
                              </p>
                            )}
                            {b.current_loan_due_date && (
                              <p className="text-[10px] text-charcoal-muted">
                                नियत: {new Date(b.current_loan_due_date).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(b)}
                            className="inline-flex items-center gap-1 rounded-lg border border-charcoal/15 bg-card px-2.5 py-1.5 text-xs font-semibold text-charcoal hover:border-saffron hover:text-saffron transition"
                            title="Edit book details"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">संपादित</span>
                          </button>

                          {!isDeleted && (
                            <button
                              type="button"
                              onClick={() => setDeletingBook(b)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/20 bg-rose-500/5 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-500/15 transition"
                              title="Force delete / remove from circulation"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">हटाएं</span>
                            </button>
                          )}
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

      {/* Edit Book Modal */}
      {editingBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className={`${card} w-full max-w-lg p-6 animate-in fade-in zoom-in-95 duration-150`}>
            <div className="flex items-center justify-between border-b border-charcoal/10 pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-charcoal">ग्रंथ विवरण संपादित करें</h2>
                <p className="font-body text-xs text-charcoal-muted">Admin Catalog Moderation</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingBook(null)}
                className="rounded-lg p-1 text-charcoal-muted hover:bg-charcoal/10 hover:text-charcoal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-5 space-y-4">
              <div>
                <label className={label}>पुस्तक का शीर्षक (Title) *</label>
                <input
                  type="text"
                  required
                  value={editForm.title || ""}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, title: e.target.value }))}
                  className={`${input} mt-1`}
                />
              </div>

              <div>
                <label className={label}>लेखक (Author)</label>
                <input
                  type="text"
                  value={editForm.author || ""}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, author: e.target.value }))}
                  className={`${input} mt-1`}
                  placeholder="अज्ञात लेखक"
                />
              </div>

              <div>
                <label className={label}>कवर चित्र URL (Cover URL)</label>
                <input
                  type="url"
                  value={editForm.cover_url || ""}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, cover_url: e.target.value }))}
                  className={`${input} mt-1 font-mono text-xs`}
                  placeholder="https://..."
                />
                {editForm.cover_url && (
                  <div className="mt-2 flex items-center gap-3 rounded-xl border border-charcoal/10 p-2 bg-parchment/40">
                    <div className="h-12 w-9 shrink-0 overflow-hidden rounded border border-charcoal/15">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={editForm.cover_url} alt="Cover preview" className="h-full w-full object-cover" />
                    </div>
                    <span className="font-body text-xs text-charcoal-muted">पूर्वावलोकन (Preview)</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <label className="flex items-center gap-2.5 rounded-xl border border-charcoal/15 bg-parchment/40 p-3 cursor-pointer hover:bg-parchment">
                  <input
                    type="checkbox"
                    checked={editForm.is_available ?? false}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, is_available: e.target.checked }))}
                    className="rounded border-charcoal/20 text-saffron focus:ring-saffron"
                  />
                  <div>
                    <p className="font-body text-xs font-semibold text-charcoal">उपलब्ध (Available)</p>
                    <p className="font-body text-[10px] text-charcoal-muted">Ready for new borrow requests</p>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 rounded-xl border border-charcoal/15 bg-parchment/40 p-3 cursor-pointer hover:bg-parchment">
                  <input
                    type="checkbox"
                    checked={editForm.is_deleted ?? false}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, is_deleted: e.target.checked }))}
                    className="rounded border-charcoal/20 text-rose-600 focus:ring-rose-500"
                  />
                  <div>
                    <p className="font-body text-xs font-semibold text-rose-600">हटाया गया (Archived)</p>
                    <p className="font-body text-[10px] text-charcoal-muted">Hidden from standard catalog</p>
                  </div>
                </label>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 border-t border-charcoal/10 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingBook(null)}
                  className={btnGhost}
                  disabled={savingEdit}
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className={btnPrimary}
                >
                  {savingEdit ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> सहेज रहे हैं...
                    </>
                  ) : (
                    "सहेजें (Save Changes)"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Force Delete Confirmation Modal */}
      {deletingBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className={`${card} w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-150`}>
            <div className="flex items-center gap-3 text-rose-600">
              <AlertCircle className="h-6 w-6 shrink-0" />
              <h2 className="font-display text-lg font-bold">ग्रंथ को संचलन से हटाएं?</h2>
            </div>

            <p className="font-body mt-3 text-sm text-charcoal-muted">
              क्या आप सुनिश्चित हैं कि आप <strong className="text-charcoal">&ldquo;{deletingBook.title}&rdquo;</strong> को ग्रंथागार से हटाना चाहते हैं?
            </p>
            <p className="font-body mt-2 text-xs text-rose-700 dark:text-rose-400 bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/20">
              यह क्रिया इस पुस्तक के लिए सभी लंबित (pending) अनुरोधों को स्वतः रद्द कर देगी और इसे पाठकों की सूची से हटा देगी।
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingBook(null)}
                className={btnGhost}
                disabled={confirmDeleteBusy}
              >
                रद्द करें
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={confirmDeleteBusy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 font-body text-sm font-semibold text-white shadow hover:bg-rose-700 transition disabled:opacity-60"
              >
                {confirmDeleteBusy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> हटा रहे हैं...
                  </>
                ) : (
                  "हटाएं (Remove Book)"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
