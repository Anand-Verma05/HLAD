"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, ExternalLink, ImagePlus, Loader2, Star, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { api, getUploadSignature, sizedUrl, uploadImage, type UploadedImage } from "@/src/lib/api";
import { canManageGallery } from "@/lib/roles";
import { adminPanel } from "@/src/content/account";
import { btnGhost, btnPrimary, card, input, label, select } from "@/src/components/shared/styles";
import type { AlbumSummary } from "@/src/components/gallery/AlbumCard";
import type { Photo } from "@/src/components/gallery/PhotoGrid";

type Album = AlbumSummary & { published: boolean; coverPhotoId: string | null; photos: Photo[] };
type EventOpt = { id: string; name: string };

const CONCURRENCY = 3;
const SAVE_BATCH = 10;

export default function ManageAlbumPage() {
  return (
    <AdminShell allow={canManageGallery} title={adminPanel.gallery.albumTitle}>
      {() => <AlbumEditor />}
    </AdminShell>
  );
}

function AlbumEditor() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [album, setAlbum] = useState<Album | null>(null);
  const [events, setEvents] = useState<EventOpt[]>([]);
  const [form, setForm] = useState({ title: "", event: "", date: "", description: "", published: true });
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [progress, setProgress] = useState<{ done: number; total: number; failed: number } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const applyAlbum = useCallback((a: Album) => {
    setAlbum(a);
    setForm({ title: a.title, event: a.event?.id || "", date: a.date ? a.date.slice(0, 10) : "", description: a.description, published: a.published });
  }, []);

  useEffect(() => {
    api<{ album: Album }>(`/api/albums/${id}`).then((d) => applyAlbum(d.album)).catch((e) => toast.error(e.message));
    api<{ events: EventOpt[] }>("/api/events").then((d) => setEvents(d.events)).catch(() => {});
  }, [id, applyAlbum]);

  if (!album) {
    return <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-saffron" /></div>;
  }

  const saveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { album: a } = await api<{ album: Album }>(`/api/albums/${id}`, { method: "PATCH", body: form });
      applyAlbum(a);
      toast.success("Album saved");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const upload = async (files: File[]) => {
    const images = files.filter((f) => f.type.startsWith("image/"));
    if (!images.length) return toast.error("Please choose image files");
    setProgress({ done: 0, total: images.length, failed: 0 });

    let sig;
    try {
      sig = await getUploadSignature("gallery");
    } catch (err) {
      setProgress(null);
      return toast.error((err as Error).message);
    }

    const pending: UploadedImage[] = [];
    let failed = 0;
    const flush = async () => {
      if (!pending.length) return;
      const batch = pending.splice(0);
      try {
        const { album: a } = await api<{ album: Album }>(`/api/albums/${id}/photos`, { method: "POST", body: { photos: batch } });
        setAlbum((prev) => (prev ? { ...prev, photos: a.photos, photoCount: a.photoCount, cover: a.cover } : a));
      } catch (err) {
        failed += batch.length;
        toast.error((err as Error).message);
      }
    };

    // Upload with limited concurrency; save to the album every few photos so progress isn't lost.
    let next = 0;
    let done = 0;
    const worker = async () => {
      while (next < images.length) {
        const file = images[next++];
        try {
          pending.push(await uploadImage(file, "gallery", sig));
          if (pending.length >= SAVE_BATCH) await flush();
        } catch (err) {
          failed++;
          toast.error((err as Error).message);
        }
        done++;
        setProgress({ done, total: images.length, failed });
      }
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
    await flush();

    setProgress(null);
    const ok = images.length - failed;
    if (ok) toast.success(`${ok} photo${ok === 1 ? "" : "s"} added`);
    if (fileRef.current) fileRef.current.value = "";
  };

  const toggle = (pid: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(pid)) n.delete(pid);
      else n.add(pid);
      return n;
    });

  const setCover = async (pid: string) => {
    try {
      const { album: a } = await api<{ album: Album }>(`/api/albums/${id}`, { method: "PATCH", body: { coverPhotoId: pid } });
      applyAlbum(a);
      toast.success("Cover updated");
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const deleteSelected = async () => {
    if (!selected.size || !window.confirm(`Delete ${selected.size} photo(s)? This cannot be undone.`)) return;
    try {
      const { album: a } = await api<{ album: Album }>(`/api/albums/${id}/photos`, { method: "DELETE", body: { photoIds: [...selected] } });
      applyAlbum(a);
      setSelected(new Set());
      toast.success("Photos deleted");
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const deleteAlbum = async () => {
    if (!window.confirm(`Delete the album “${album.title}” and all ${album.photos.length} photos? This cannot be undone.`)) return;
    try {
      await api(`/api/albums/${id}`, { method: "DELETE" });
      toast.success("Album deleted");
      router.push("/admin/gallery");
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const coverId = album.coverPhotoId || album.photos[0]?.id;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/gallery" className="font-body inline-flex items-center gap-1.5 text-sm text-charcoal-muted no-underline hover:text-saffron">
          <ArrowLeft className="h-4 w-4" /> All albums
        </Link>
        {album.published && (
          <Link href={`/gallery/${album.slug}`} target="_blank" className="font-body inline-flex items-center gap-1.5 text-sm font-semibold text-saffron no-underline hover:underline">
            View public page <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {/* Details */}
      <form onSubmit={saveDetails} className={`${card} p-6`}>
        <h2 className="font-display mb-5 text-lg font-semibold text-charcoal">Details</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-1.5 md:col-span-3">
            <label htmlFor="t" className={label}>Title</label>
            <input id="t" required maxLength={100} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={input} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ev" className={label}>Event</label>
            <select id="ev" value={form.event} onChange={(e) => setForm({ ...form, event: e.target.value })} className={select}>
              <option value="">Not linked to an event</option>
              {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="d" className={label}>Date</label>
            <input id="d" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={input} />
          </div>
          <label className="font-body flex items-center gap-2 self-end pb-3 text-sm font-medium text-charcoal">
            <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} className="h-4 w-4 accent-[var(--saffron)]" />
            Visible on the public gallery
          </label>
          <div className="flex flex-col gap-1.5 md:col-span-3">
            <label htmlFor="desc" className={label}>Description</label>
            <textarea id="desc" rows={2} maxLength={1000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`${input} resize-none`} />
          </div>
        </div>
        <div className="mt-5 flex flex-wrap justify-between gap-2">
          <button type="button" onClick={deleteAlbum} className="font-body inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-destructive hover:bg-destructive/10">
            <Trash2 className="h-4 w-4" /> Delete album
          </button>
          <button type="submit" disabled={saving} className={btnPrimary}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save details
          </button>
        </div>
      </form>

      {/* Upload */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); if (!progress) upload([...e.dataTransfer.files]); }}
        className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${dragOver ? "border-saffron bg-saffron/10" : "border-charcoal/20 bg-card/50"}`}
      >
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => upload([...(e.target.files || [])])} />
        {progress ? (
          <div className="mx-auto max-w-sm">
            <p className="font-body text-sm font-semibold text-charcoal">Uploading {progress.done} / {progress.total}…</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-charcoal/10">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
            </div>
            {progress.failed > 0 && <p className="font-body mt-2 text-xs text-destructive">{progress.failed} failed</p>}
          </div>
        ) : (
          <>
            <UploadCloud className="mx-auto h-10 w-10 text-saffron" />
            <p className="font-body mt-3 text-sm text-charcoal">Drag photos here, or</p>
            <button type="button" onClick={() => fileRef.current?.click()} className={`${btnPrimary} mt-3`}>
              <ImagePlus className="h-4 w-4" /> Choose photos
            </button>
            <p className="font-body mt-3 text-xs text-charcoal-muted">JPG / PNG / WebP, up to 10 MB each. You can select many at once.</p>
          </>
        )}
      </div>

      {/* Photos */}
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-charcoal">Photos ({album.photos.length})</h2>
          {selected.size > 0 && (
            <div className="flex gap-2">
              <button type="button" onClick={() => setSelected(new Set())} className={btnGhost}>Clear selection</button>
              <button type="button" onClick={deleteSelected} className="font-body inline-flex items-center gap-1.5 rounded-xl bg-destructive px-4 py-2.5 text-sm font-semibold text-white">
                <Trash2 className="h-4 w-4" /> Delete {selected.size}
              </button>
            </div>
          )}
        </div>
        {album.photos.length === 0 ? (
          <p className="font-body py-10 text-center text-sm text-charcoal-muted">No photos yet — upload some above.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {album.photos.map((p) => {
              const isSel = selected.has(p.id);
              const isCover = p.id === coverId;
              return (
                <div key={p.id} className={`group relative aspect-square overflow-hidden rounded-xl ring-2 transition ${isSel ? "ring-saffron" : "ring-transparent"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={sizedUrl(p.url, 400)} alt="" loading="lazy" className="h-full w-full cursor-pointer object-cover" onClick={() => toggle(p.id)} />
                  <button type="button" onClick={() => toggle(p.id)} aria-label={isSel ? "Deselect" : "Select"}
                    className={`absolute left-2 top-2 rounded-full ${isSel ? "text-saffron" : "text-white/80 opacity-0 group-hover:opacity-100"} drop-shadow`}>
                    <CheckCircle2 className="h-6 w-6" fill={isSel ? "white" : "rgba(0,0,0,0.3)"} />
                  </button>
                  {isCover ? (
                    <span className="font-body absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-saffron px-2 py-0.5 text-[10px] font-semibold text-white">
                      <Star className="h-3 w-3" fill="white" /> Cover
                    </span>
                  ) : (
                    <button type="button" onClick={() => setCover(p.id)}
                      className="font-body absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
                      <Star className="h-3 w-3" /> Make cover
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
