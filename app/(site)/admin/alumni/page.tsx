"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, EyeOff, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { UserAvatar } from "@/src/components/layout/AccountMenu";
import { api, uploadImage, type UploadedImage } from "@/src/lib/api";
import { BATCH_MIN, BRANCHES, POSITIONS, positionHindi } from "@/lib/profile-options";
import { canManageAlumni } from "@/lib/roles";
import { adminPanel } from "@/src/content/account";
import { btnGhost, btnPrimary, card, input, label, select } from "@/src/components/shared/styles";

type AlumnusRecord = {
  id: string; name: string; nameHindi: string; batch: number; branch: string; email: string; phone: string;
  position: string; positionHindi: string; work: string; verse: string; photo: string;
  social: { linkedin: string; instagram: string }; published: boolean;
};
type Draft = Omit<AlumnusRecord, "id" | "batch" | "social"> & {
  id?: string; batch: string; linkedin: string; instagram: string;
  /** Set when the photo was changed: the new upload, or null when it was removed. */
  newPhoto?: UploadedImage | null;
};

const emptyDraft = (batch = ""): Draft => ({
  name: "", nameHindi: "", batch, branch: "", email: "", phone: "", position: "", positionHindi: "",
  work: "", verse: "", photo: "", linkedin: "", instagram: "", published: true,
});

const toDraft = ({ social, batch, ...rest }: AlumnusRecord): Draft => ({ ...rest, ...social, batch: String(batch) });

const thisYear = new Date().getFullYear();
const BATCHES = Array.from({ length: thisYear - BATCH_MIN + 1 }, (_, i) => String(thisYear - i));

export default function AdminAlumniPage() {
  const [editing, setEditing] = useState<Draft | null>(null);
  const [alumni, setAlumni] = useState<AlumnusRecord[] | null>(null);

  const load = useCallback(() => {
    api<{ alumni: AlumnusRecord[] }>("/api/alumni?all=1")
      .then((d) => setAlumni(d.alumni))
      .catch((e) => { toast.error(e.message); setAlumni((a) => a ?? []); });
  }, []);
  const close = useCallback(() => setEditing(null), []);

  return (
    <AdminShell
      allow={canManageAlumni}
      title={adminPanel.alumni.title}
      subtitle={adminPanel.alumni.subtitle}
      actions={
        <button type="button" className={btnPrimary} onClick={() => setEditing(emptyDraft())}>
          <Plus className="h-4 w-4" /> Add alumnus
        </button>
      }
    >
      {() => (
        <>
          <AlumniList alumni={alumni} load={load} onEdit={(a) => setEditing(toDraft(a))} />
          {editing && <AlumnusEditor draft={editing} onClose={close} onSaved={load} />}
        </>
      )}
    </AdminShell>
  );
}

function AlumniList({ alumni, load, onEdit }: {
  alumni: AlumnusRecord[] | null;
  load: () => void;
  onEdit: (a: AlumnusRecord) => void;
}) {
  const [query, setQuery] = useState("");
  const [batch, setBatch] = useState("");

  useEffect(() => {
    load();
  }, [load]);

  if (!alumni) return <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-saffron" /></div>;
  if (!alumni.length) return <p className="font-body py-16 text-center text-charcoal-muted">No alumni yet. Click “Add alumnus”.</p>;

  const batches = [...new Set(alumni.map((a) => String(a.batch)))]; // already newest first
  const needle = query.trim().toLowerCase();
  const shown = alumni.filter((a) =>
    (!batch || String(a.batch) === batch) &&
    (!needle || [a.name, a.nameHindi, a.email, a.position, a.work].join(" ").toLowerCase().includes(needle)));

  const togglePublished = async (a: AlumnusRecord) => {
    try {
      await api(`/api/alumni/${a.id}`, { method: "PATCH", body: { published: !a.published } });
      load();
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const remove = async (a: AlumnusRecord) => {
    if (!window.confirm(`Delete ${a.name} (batch of ${a.batch})? This can't be undone.`)) return;
    try {
      await api(`/api/alumni/${a.id}`, { method: "DELETE" });
      toast.success("Alumnus deleted");
      load();
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <input type="search" aria-label="Search alumni" placeholder="Search by name, email, position or work"
          value={query} onChange={(e) => setQuery(e.target.value)} className={input} />
        <select aria-label="Batch" value={batch} onChange={(e) => setBatch(e.target.value)} className={`${select} sm:max-w-48`}>
          <option value="">All batches ({alumni.length})</option>
          {batches.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {!shown.length && <p className="font-body py-12 text-center text-charcoal-muted">Nobody matches.</p>}
      {shown.length > 0 && (
        <ul className={`${card} divide-y divide-charcoal/8 overflow-hidden`}>
          {shown.map((a) => (
            <li key={a.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center md:px-6">
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <UserAvatar name={a.name} photo={a.photo} size={48} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2">
                    <span className="font-display font-semibold text-charcoal">{a.name}</span>
                    <span lang="hi" className="font-hindi text-sm text-saffron">{a.nameHindi}</span>
                    {!a.published && (
                      <span className="font-body inline-flex items-center gap-1 rounded-full bg-charcoal/10 px-2 py-0.5 text-[11px] font-semibold text-charcoal-muted">
                        <EyeOff className="h-3 w-3" /> Hidden
                      </span>
                    )}
                  </div>
                  <p className="font-body text-xs text-charcoal-muted">
                    {[`Batch of ${a.batch}`, a.branch, a.position, a.work].filter(Boolean).join(" · ")}
                  </p>
                  <p className="font-body break-all text-xs text-charcoal-muted">{[a.email, a.phone].filter(Boolean).join(" · ")}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => togglePublished(a)}
                  className="font-body rounded-lg border border-charcoal/12 px-2.5 py-1.5 text-xs font-semibold text-charcoal-muted hover:text-charcoal">
                  {a.published ? "Hide" : "Show"}
                </button>
                <button type="button" onClick={() => onEdit(a)} aria-label={`Edit ${a.name}`}
                  className="rounded-lg p-2 text-charcoal-muted hover:bg-charcoal/5 hover:text-saffron">
                  <Pencil className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => remove(a)} aria-label={`Delete ${a.name}`}
                  className="rounded-lg p-2 text-charcoal-muted hover:bg-destructive/10 hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function AlumnusEditor({ draft, onClose, onSaved }: { draft: Draft; onClose: () => void; onSaved: () => void }) {
  const [d, setD] = useState<Draft>(draft);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  // Suggest the Hindi name once the English one is typed; never replaces what is already there.
  const suggestHindi = async () => {
    const name = d.name.trim();
    if (!name || d.nameHindi) return;
    const query = new URLSearchParams({ to: "hi", text: name });
    const text = await api<{ text: string }>(`/api/transliterate?${query}`).then((r) => r.text, () => "");
    if (text) setD((x) => (x.name.trim() === name && !x.nameHindi ? { ...x, nameHindi: text } : x));
  };

  // A title from the club's list brings its Hindi with it; any other title is typed in both.
  const setPosition = (position: string) =>
    setD((x) => ({ ...x, position, positionHindi: positionHindi(position) || (positionHindi(x.position) ? "" : x.positionHindi) }));

  const onPhoto = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const img = await uploadImage(file, "alumni");
      setD((x) => ({ ...x, newPhoto: img, photo: img.url }));
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const addAnother = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value === "another";
    setSaving(true);
    const { id, newPhoto, linkedin, instagram, ...fields } = d;
    // `photo` is left out of the request (undefined) unless it was changed.
    const body = { ...fields, photo: newPhoto, social: { linkedin, instagram } };
    try {
      await api(id ? `/api/alumni/${id}` : "/api/alumni", { method: id ? "PATCH" : "POST", body });
      toast.success(id ? "Alumnus updated" : `${d.name.trim()} added`);
      onSaved();
      if (addAnother) {
        setD(emptyDraft(d.batch)); // the next person is usually from the same batch
        nameRef.current?.focus();
      } else {
        onClose();
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/50 p-4 md:p-8">
      <form onSubmit={save} role="dialog" aria-modal="true" aria-labelledby="al-title" className={`${card} relative w-full max-w-3xl p-6 md:p-8`}>
        <div className="mb-6 flex items-center justify-between">
          <h2 id="al-title" className="font-display text-xl font-semibold text-charcoal">{d.id ? `Edit ${draft.name}` : "Add alumnus"}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-charcoal-muted hover:text-charcoal"><X className="h-5 w-5" /></button>
        </div>

        <div className="mb-6 flex items-center gap-4">
          <UserAvatar name={d.name} photo={d.photo} size={80} />
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={uploading} onClick={() => fileRef.current?.click()} className={btnGhost}>
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
              {d.photo ? "Change photo" : "Upload photo (optional)"}
            </button>
            {d.photo && (
              <button type="button" disabled={uploading} onClick={() => setD((x) => ({ ...x, photo: "", newPhoto: null }))} className={btnGhost}>Remove</button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onPhoto(e.target.files?.[0])} />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field id="al-name" text="Full name *">
            <input id="al-name" ref={nameRef} required maxLength={80} value={d.name} onChange={(e) => set("name", e.target.value)} onBlur={suggestHindi} className={input} />
          </Field>
          <Field id="al-hi" text="Name in Hindi" hint="Suggested from the English name">
            <input id="al-hi" lang="hi" maxLength={80} value={d.nameHindi} onChange={(e) => set("nameHindi", e.target.value)} className={`${input} font-hindi-devanagari`} />
          </Field>
          <Field id="al-batch" text="Batch *" hint="Year of graduation">
            <select id="al-batch" required value={d.batch} onChange={(e) => set("batch", e.target.value)} className={select}>
              <option value="">Select batch</option>
              {BATCHES.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </Field>
          <Field id="al-branch" text="Branch">
            <select id="al-branch" value={d.branch} onChange={(e) => set("branch", e.target.value)} className={select}>
              <option value="">Select branch</option>
              {BRANCHES.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
            </select>
          </Field>
          <Field id="al-email" text="Personal email *" hint="Not shown on the website">
            <input id="al-email" type="email" required placeholder="name@gmail.com" value={d.email} onChange={(e) => set("email", e.target.value)} className={input} />
          </Field>
          <Field id="al-phone" text="Contact number" hint="Not shown on the website">
            <input id="al-phone" type="tel" placeholder="98765 43210" value={d.phone} onChange={(e) => set("phone", e.target.value)} className={input} />
          </Field>
          <Field id="al-position" text="Position in the club" hint="Leave empty for a member">
            <input id="al-position" list="al-positions" maxLength={60} placeholder="Secretary" value={d.position} onChange={(e) => setPosition(e.target.value)} className={input} />
            <datalist id="al-positions">{POSITIONS.map((p) => <option key={p.value} value={p.value} />)}</datalist>
          </Field>
          <Field id="al-position-hi" text="Position in Hindi">
            <input id="al-position-hi" lang="hi" maxLength={60} placeholder="सचिव" value={d.positionHindi} onChange={(e) => set("positionHindi", e.target.value)} className={`${input} font-hindi-devanagari`} />
          </Field>
          <Field id="al-work" text="What they do now" wide>
            <input id="al-work" maxLength={100} placeholder="Software Engineer, Infosys" value={d.work} onChange={(e) => set("work", e.target.value)} className={input} />
          </Field>
          <Field id="al-linkedin" text="LinkedIn">
            <input id="al-linkedin" placeholder="linkedin.com/in/name" value={d.linkedin} onChange={(e) => set("linkedin", e.target.value)} className={input} />
          </Field>
          <Field id="al-instagram" text="Instagram">
            <input id="al-instagram" placeholder="@handle" value={d.instagram} onChange={(e) => set("instagram", e.target.value)} className={input} />
          </Field>
          <Field id="al-verse" text="Line of verse" wide>
            <textarea id="al-verse" lang="hi" rows={2} maxLength={300} value={d.verse} onChange={(e) => set("verse", e.target.value)} className={`${input} resize-none font-hindi-devanagari leading-relaxed`} />
          </Field>
          <label className="font-body flex items-center gap-2 text-sm font-medium text-charcoal">
            <input type="checkbox" checked={d.published} onChange={(e) => set("published", e.target.checked)} className="h-4 w-4 accent-[var(--saffron)]" /> Show on the Alumni page
          </label>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-end gap-2">
          {saving && <Loader2 className="h-4 w-4 animate-spin text-saffron" />}
          <button type="button" onClick={onClose} className={btnGhost}>Cancel</button>
          {/* First in the form, so pressing Enter saves and closes. */}
          <button type="submit" value="save" disabled={saving || uploading} className={btnPrimary}>{d.id ? "Save changes" : "Save"}</button>
          {!d.id && (
            <button type="submit" value="another" disabled={saving || uploading} className={btnGhost}>Save and add another</button>
          )}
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
