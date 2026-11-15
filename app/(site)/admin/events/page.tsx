"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Camera, ExternalLink, EyeOff, Loader2, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { EventCover } from "@/src/components/shared/EventCover";
import type { EventItem } from "@/src/types/content";
import { api, uploadImage, type UploadedImage } from "@/src/lib/api";
import { canManageEvents } from "@/lib/roles";
import { adminPanel } from "@/src/content/account";
import { EVENT_CATEGORIES, categoryInfo } from "@/lib/event-options";
import { btnGhost, btnPrimary, card, input, label, select } from "@/src/components/shared/styles";

type Draft = Omit<EventItem, "id" | "highlights" | "cover"> & { id?: string; highlights: string; cover: string; newCover?: UploadedImage | null };

const emptyDraft = (order: number): Draft => ({
  name: "", nameHindi: "", slug: "", tagline: "", description: "", category: "flagship", when: "",
  highlights: "", cover: "", order, featured: false, published: true,
});

export default function AdminEventsPage() {
  const [editing, setEditing] = useState<Draft | null>(null);
  const [events, setEvents] = useState<EventItem[] | null>(null);

  const load = useCallback(() => {
    api<{ events: EventItem[] }>("/api/events?all=1").then((d) => setEvents(d.events)).catch((e) => { toast.error(e.message); setEvents([]); });
  }, []);

  return (
    <AdminShell
      allow={canManageEvents}
      title={adminPanel.events.title}
      subtitle={adminPanel.events.subtitle}
      actions={
        <button type="button" className={btnPrimary}
          onClick={() => setEditing(emptyDraft(((events?.at(-1)?.order ?? 0) as number) + 10))}>
          <Plus className="h-4 w-4" /> New event
        </button>
      }
    >
      {() => (
        <>
          <EventList events={events} setEvents={setEvents} load={load} onEdit={(e) => setEditing({ ...e, highlights: e.highlights.join("\n") })} />
          {editing && (
            <EventEditor
              draft={editing}
              onClose={() => setEditing(null)}
              onSaved={() => { setEditing(null); load(); }}
            />
          )}
        </>
      )}
    </AdminShell>
  );
}

function EventList({ events, setEvents, load, onEdit }: {
  events: EventItem[] | null;
  setEvents: (e: EventItem[]) => void;
  load: () => void;
  onEdit: (e: EventItem) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  if (!events) return <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-saffron" /></div>;
  if (!events.length) return <p className="font-body py-16 text-center text-charcoal-muted">No events yet. Click “New event”.</p>;

  const patch = async (ev: EventItem, body: Partial<EventItem>) => {
    setBusy(ev.id);
    try {
      await api(`/api/events/${ev.id}`, { method: "PATCH", body });
      load();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  // Swap order values with the neighbour.
  const move = async (i: number, dir: -1 | 1) => {
    const a = events[i], b = events[i + dir];
    if (!b) return;
    const reordered = [...events];
    [reordered[i], reordered[i + dir]] = [b, a];
    setEvents(reordered);
    setBusy(a.id);
    try {
      await Promise.all([
        api(`/api/events/${a.id}`, { method: "PATCH", body: { order: b.order === a.order ? b.order + dir : b.order } }),
        api(`/api/events/${b.id}`, { method: "PATCH", body: { order: a.order } }),
      ]);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(null);
      load();
    }
  };

  const remove = async (ev: EventItem) => {
    if (!window.confirm(`Delete “${ev.name}”? Albums linked to it are kept but unlinked.`)) return;
    try {
      await api(`/api/events/${ev.id}`, { method: "DELETE" });
      toast.success("Event deleted");
      load();
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <ul className={`${card} divide-y divide-charcoal/8 overflow-hidden`}>
      {events.map((ev, i) => (
        <li key={ev.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center md:px-6">
          <div className="flex items-center gap-1 sm:flex-col">
            <button type="button" disabled={i === 0 || !!busy} onClick={() => move(i, -1)} aria-label="Move up"
              className="rounded-lg p-1 text-charcoal-muted hover:bg-charcoal/5 hover:text-charcoal disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
            <button type="button" disabled={i === events.length - 1 || !!busy} onClick={() => move(i, 1)} aria-label="Move down"
              className="rounded-lg p-1 text-charcoal-muted hover:bg-charcoal/5 hover:text-charcoal disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
          </div>
          <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl">
            <EventCover event={ev} width={240} compact />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display font-semibold text-charcoal">{ev.name}</span>
              <span className="font-hindi text-sm text-saffron">{ev.nameHindi}</span>
              {!ev.published && (
                <span className="font-body inline-flex items-center gap-1 rounded-full bg-charcoal/10 px-2 py-0.5 text-[11px] font-semibold text-charcoal-muted">
                  <EyeOff className="h-3 w-3" /> Hidden
                </span>
              )}
            </div>
            <p className="font-body truncate text-xs text-charcoal-muted">
              {[categoryInfo(ev.category)?.label, ev.when, ev.tagline].filter(Boolean).join(" · ")}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {busy === ev.id && <Loader2 className="h-4 w-4 animate-spin text-saffron" />}
            <button type="button" onClick={() => patch(ev, { featured: !ev.featured })} title="Show on home page"
              className={`font-body inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${ev.featured ? "border-saffron/40 bg-saffron/10 text-saffron" : "border-charcoal/12 text-charcoal-muted hover:text-charcoal"}`}>
              <Star className="h-3.5 w-3.5" fill={ev.featured ? "currentColor" : "none"} /> Featured
            </button>
            <button type="button" onClick={() => patch(ev, { published: !ev.published })}
              className="font-body rounded-lg border border-charcoal/12 px-2.5 py-1.5 text-xs font-semibold text-charcoal-muted hover:text-charcoal">
              {ev.published ? "Hide" : "Publish"}
            </button>
            {ev.published && (
              <Link href={`/events/${ev.slug}`} target="_blank" aria-label="View" className="rounded-lg p-2 text-charcoal-muted hover:bg-charcoal/5 hover:text-charcoal">
                <ExternalLink className="h-4 w-4" />
              </Link>
            )}
            <button type="button" onClick={() => onEdit(ev)} aria-label="Edit" className="rounded-lg p-2 text-charcoal-muted hover:bg-charcoal/5 hover:text-saffron">
              <Pencil className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => remove(ev)} aria-label="Delete" className="rounded-lg p-2 text-charcoal-muted hover:bg-destructive/10 hover:text-destructive">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function EventEditor({ draft, onClose, onSaved }: { draft: Draft; onClose: () => void; onSaved: () => void }) {
  const [d, setD] = useState<Draft>(draft);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  const onCover = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const img = await uploadImage(file, "events");
      setD((x) => ({ ...x, newCover: img, cover: img.url }));
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const body: Record<string, unknown> = {
      name: d.name, nameHindi: d.nameHindi, tagline: d.tagline, description: d.description, category: d.category,
      when: d.when, highlights: d.highlights, order: d.order, featured: d.featured, published: d.published,
    };
    if (d.id) body.slug = d.slug;
    if (d.newCover !== undefined) body.cover = d.newCover;
    try {
      await api(d.id ? `/api/events/${d.id}` : "/api/events", { method: d.id ? "PATCH" : "POST", body });
      toast.success(d.id ? "Event updated" : "Event created");
      onSaved();
    } catch (err) {
      toast.error((err as Error).message);
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/50 p-4 md:p-8" onClick={onClose}>
      <form onSubmit={save} onClick={(e) => e.stopPropagation()} className={`${card} !bg-card relative w-full max-w-3xl p-6 md:p-8`}>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-charcoal">{d.id ? `Edit ${draft.name}` : "New event"}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-charcoal-muted hover:text-charcoal"><X className="h-5 w-5" /></button>
        </div>

        {/* Cover */}
        <div className="relative mb-6 h-48 overflow-hidden rounded-2xl">
          <EventCover event={{ cover: d.cover, name: d.name || "Event", nameHindi: d.nameHindi }} width={1200} />
          <div className="absolute bottom-3 right-3 flex gap-2">
            {d.cover && (
              <button type="button" onClick={() => setD((x) => ({ ...x, cover: "", newCover: null }))}
                className="font-body rounded-xl bg-black/60 px-3 py-2 text-xs font-semibold text-white hover:bg-black/75">Remove</button>
            )}
            <button type="button" disabled={uploading} onClick={() => fileRef.current?.click()}
              className="font-body inline-flex items-center gap-1.5 rounded-xl bg-white/90 px-3 py-2 text-xs font-semibold text-charcoal shadow hover:bg-white">
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
              {d.cover ? "Change cover" : "Upload cover"}
            </button>
          </div>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onCover(e.target.files?.[0])} />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field id="ev-name" text="Name (English)">
            <input id="ev-name" required maxLength={80} value={d.name} onChange={(e) => set("name", e.target.value)} placeholder="Kavyanjali" className={input} />
          </Field>
          <Field id="ev-hi" text="Name (Hindi)">
            <input id="ev-hi" maxLength={80} value={d.nameHindi} onChange={(e) => set("nameHindi", e.target.value)} placeholder="काव्यांजलि" className={`${input} font-hindi`} />
          </Field>
          <Field id="ev-cat" text="Category">
            <select id="ev-cat" value={d.category} onChange={(e) => set("category", e.target.value)} className={select}>
              {EVENT_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </Field>
          <Field id="ev-when" text="When" hint="e.g. Annual · March">
            <input id="ev-when" maxLength={80} value={d.when} onChange={(e) => set("when", e.target.value)} className={input} />
          </Field>
          <Field id="ev-tag" text="Tagline" hint="One line shown on cards" wide>
            <input id="ev-tag" maxLength={160} value={d.tagline} onChange={(e) => set("tagline", e.target.value)} className={input} />
          </Field>
          <Field id="ev-desc" text="Description" hint="Leave a blank line between paragraphs" wide>
            <textarea id="ev-desc" rows={6} maxLength={5000} value={d.description} onChange={(e) => set("description", e.target.value)} className={`${input} resize-y`} />
          </Field>
          <Field id="ev-hl" text="Highlights" hint="One per line" wide>
            <textarea id="ev-hl" rows={3} value={d.highlights} onChange={(e) => set("highlights", e.target.value)} className={`${input} resize-y`} />
          </Field>
          {d.id && (
            <Field id="ev-slug" text="URL" hint={`/events/${d.slug || "…"}`}>
              <input id="ev-slug" value={d.slug} onChange={(e) => set("slug", e.target.value)} className={input} />
            </Field>
          )}
          <div className="flex items-end gap-6 pb-3">
            <label className="font-body flex items-center gap-2 text-sm font-medium text-charcoal">
              <input type="checkbox" checked={d.featured} onChange={(e) => set("featured", e.target.checked)} className="h-4 w-4 accent-[var(--saffron)]" /> Featured on home
            </label>
            <label className="font-body flex items-center gap-2 text-sm font-medium text-charcoal">
              <input type="checkbox" checked={d.published} onChange={(e) => set("published", e.target.checked)} className="h-4 w-4 accent-[var(--saffron)]" /> Published
            </label>
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-2">
          <button type="button" onClick={onClose} className={btnGhost}>Cancel</button>
          <button type="submit" disabled={saving || uploading} className={btnPrimary}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />} {d.id ? "Save changes" : "Create event"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ id, text, hint, wide, children }: { id: string; text: string; hint?: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={`flex flex-col gap-1.5 ${wide ? "md:col-span-2" : ""}`}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className={label}>{text}</label>
        {hint && <span className="font-body text-[11px] text-charcoal-muted">{hint}</span>}
      </div>
      {children}
    </div>
  );
}
