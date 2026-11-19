"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EyeOff, FolderPlus, Images, Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { api, sizedUrl } from "@/src/lib/api";
import { canManageGallery } from "@/lib/roles";
import { adminPanel } from "@/src/content/account";
import { btnGhost, btnPrimary, card, input, label, select } from "@/src/components/shared/styles";
import { formatAlbumDate, type AlbumSummary } from "@/src/components/gallery/AlbumCard";

type Album = AlbumSummary & { published: boolean };
type EventOpt = { id: string; name: string };

export default function AdminGalleryPage() {
  const [creating, setCreating] = useState(false);
  return (
    <AdminShell
      allow={canManageGallery}
      title={adminPanel.gallery.title}
      subtitle={adminPanel.gallery.subtitle}
      actions={
        <button type="button" onClick={() => setCreating(true)} className={btnPrimary}>
          <FolderPlus className="h-4 w-4" /> New album
        </button>
      }
    >
      {() => <AlbumList creating={creating} onCloseCreate={() => setCreating(false)} />}
    </AdminShell>
  );
}

function AlbumList({ creating, onCloseCreate }: { creating: boolean; onCloseCreate: () => void }) {
  const [albums, setAlbums] = useState<Album[] | null>(null);
  const [events, setEvents] = useState<EventOpt[]>([]);

  const load = useCallback(() => {
    api<{ albums: Album[] }>("/api/albums?all=1").then((d) => setAlbums(d.albums)).catch((e) => { toast.error(e.message); setAlbums([]); });
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    api<{ events: EventOpt[] }>("/api/events").then((d) => setEvents(d.events)).catch(() => {});
  }, [load]);

  return (
    <>
      {creating && <CreateAlbum events={events} onClose={onCloseCreate} />}

      {albums === null ? (
        <div className="flex items-center justify-center gap-2 py-16 font-body text-sm text-charcoal-muted">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading albums…
        </div>
      ) : albums.length === 0 && !creating ? (
        <div className={`${card} py-16 text-center`}>
          <Images className="mx-auto h-10 w-10 text-saffron/60" />
          <p className="font-display mt-4 text-xl text-charcoal">No albums yet</p>
          <p className="font-body mt-1 text-sm text-charcoal-muted">Create your first album with the “New album” button.</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {albums.map((a) => (
            <Link key={a.id} href={`/admin/gallery/${a.id}`}
              className={`${card} group overflow-hidden no-underline transition-shadow hover:shadow-[0_16px_50px_rgba(224,120,44,0.18)]`}>
              <div className="relative aspect-[16/10] bg-charcoal/5">
                {a.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={sizedUrl(a.cover, 600)} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-charcoal-muted"><Plus className="h-8 w-8" /></div>
                )}
                {!a.published && (
                  <span className="font-body absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white">
                    <EyeOff className="h-3 w-3" /> Hidden
                  </span>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-display font-semibold text-charcoal group-hover:text-saffron">{a.title}</h3>
                <p className="font-body mt-0.5 text-xs text-charcoal-muted">
                  {[`${a.photoCount} photos`, a.event?.name, formatAlbumDate(a.date)].filter(Boolean).join(" · ")}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

function CreateAlbum({ events, onClose }: { events: EventOpt[]; onClose: () => void }) {
  const router = useRouter();
  const [form, setForm] = useState({ title: "", event: "", date: "", description: "" });
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { album } = await api<{ album: { id: string } }>("/api/albums", { method: "POST", body: form });
      toast.success("Album created — now add photos");
      router.push(`/admin/gallery/${album.id}`);
    } catch (err) {
      toast.error((err as Error).message);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className={`${card} mb-8 p-6`}>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-charcoal">New album</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="text-charcoal-muted hover:text-charcoal"><X className="h-5 w-5" /></button>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="flex flex-col gap-1.5 md:col-span-3">
          <label htmlFor="al-title" className={label}>Title</label>
          <input id="al-title" required maxLength={100} placeholder="Kavyanjali 2026 — Day 1" value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })} className={input} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="al-event" className={label}>Event</label>
          <select id="al-event" value={form.event} onChange={(e) => setForm({ ...form, event: e.target.value })} className={select}>
            <option value="">Not linked to an event</option>
            {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="al-date" className={label}>Date</label>
          <input id="al-date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={input} />
        </div>
        <div className="flex flex-col gap-1.5 md:col-span-3">
          <label htmlFor="al-desc" className={label}>Description <span className="text-charcoal-muted">(optional)</span></label>
          <textarea id="al-desc" rows={2} maxLength={1000} value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })} className={`${input} resize-none`} />
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" onClick={onClose} className={btnGhost}>Cancel</button>
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" />} Create album
        </button>
      </div>
    </form>
  );
}
