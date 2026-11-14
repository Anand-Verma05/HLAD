"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, Loader2, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { UserAvatar as Avatar } from "@/src/components/layout/AccountMenu";
import { useAuth } from "@/src/context/AuthContext";
import { api, uploadImage, type User } from "@/src/lib/api";
import { BRANCHES, DEPARTMENTS } from "@/lib/profile-options";
import { ROLE_LABELS, TEAM_ROLES } from "@/lib/roles";
import { btnGhost, btnPrimary, card, eyebrow, input, label, pageShell, roleBadge, select } from "@/src/components/shared/styles";

type Form = {
  name: string; phone: string; batch: string; branch: string; department: string;
  bio: string; linkedin: string; instagram: string;
  nameHindi: string; position: string; positionHindi: string; verseText: string; versePoet: string;
};

const toForm = (u: User): Form => ({
  name: u.name, phone: u.phone || "", batch: u.batch ? String(u.batch) : "", branch: u.branch,
  department: u.department, bio: u.bio, linkedin: u.social.linkedin, instagram: u.social.instagram,
  nameHindi: u.nameHindi || "", position: u.position || "", positionHindi: u.positionHindi || "",
  verseText: u.verse?.text || "", versePoet: u.verse?.poet || "",
});

const thisYear = new Date().getFullYear();
const BATCH_OPTIONS = Array.from({ length: 12 }, (_, i) => thisYear + 5 - i); // e.g. 2031 … 2020

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, setUser } = useAuth();
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=/profile");
  }, [loading, user, router]);

  // Initialise the form once the user has loaded (but don't clobber edits on later updates).
  if (user && !form) setForm(toForm(user));

  if (!user || !form) {
    return (
      <main className={pageShell}>
        <div className="mx-auto max-w-4xl animate-pulse space-y-4">
          <div className="h-10 w-48 rounded-lg bg-muted" />
          <div className="h-96 rounded-xl bg-muted" />
        </div>
      </main>
    );
  }

  const set = (k: keyof Form, v: string) => setForm((f) => (f ? { ...f, [k]: v } : f));
  const dirty = JSON.stringify(form) !== JSON.stringify(toForm(user));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { user: updated } = await api<{ user: User }>("/api/auth/me", {
        method: "PATCH",
        body: {
          name: form.name, phone: form.phone, batch: form.batch, branch: form.branch,
          department: form.department, bio: form.bio,
          social: { linkedin: form.linkedin, instagram: form.instagram },
          nameHindi: form.nameHindi, position: form.position, positionHindi: form.positionHindi,
          verse: { text: form.verseText, poet: form.versePoet },
        },
      });
      setUser(updated);
      setForm(toForm(updated));
      toast.success("Profile saved");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const onPhoto = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const photo = await uploadImage(file, "avatars");
      const { user: updated } = await api<{ user: User }>("/api/auth/me", { method: "PATCH", body: { photo } });
      setUser(updated);
      toast.success("Photo updated");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const removePhoto = async () => {
    setUploading(true);
    try {
      const { user: updated } = await api<{ user: User }>("/api/auth/me", { method: "PATCH", body: { photo: null } });
      setUser(updated);
      toast.success("Photo removed");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const onTeam = TEAM_ROLES.includes(user.role);

  return (
    <main className="min-h-screen">
    <div className={pageShell}>
      <div className="relative mx-auto max-w-5xl">
        <header className="mb-8">
          <p className={eyebrow}>Your account</p>
          <h1 className="font-display mt-2 text-4xl text-foreground md:text-5xl">My Profile</h1>
          <p className="font-hindi mt-1 text-charcoal-muted">मेरी प्रोफ़ाइल</p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
          {/* ── Identity card ── */}
          <aside className={`${card} flex flex-col items-center p-6 text-center h-fit`}>
            <div className="relative">
              <Avatar name={user.name} photo={user.photo} size={128} />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full bg-saffron text-white transition-transform hover:scale-105 disabled:opacity-70"
                aria-label="Change photo"
              >
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
              </button>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onPhoto(e.target.files?.[0])} />
            </div>
            {user.photo && (
              <button type="button" onClick={removePhoto} disabled={uploading}
                className="font-body mt-3 inline-flex items-center gap-1 text-xs text-charcoal-muted hover:text-destructive">
                <Trash2 className="h-3 w-3" /> Remove photo
              </button>
            )}

            <h2 className="font-display mt-4 text-xl font-semibold text-charcoal">{user.name}</h2>
            <p className="font-body text-sm text-charcoal-muted break-all">{user.email}</p>
            <span className={`font-body mt-3 rounded-full border px-3 py-1 text-xs font-semibold ${roleBadge[user.role]}`}>
              {ROLE_LABELS[user.role].en} · <span className="font-hindi">{ROLE_LABELS[user.role].hi}</span>
            </span>

            <div className="font-body mt-6 w-full rounded-lg border-l-2 border-primary bg-muted p-4 text-left text-xs leading-relaxed text-charcoal-muted">
              {onTeam ? (
                <>
                  <Users className="mb-1 h-4 w-4 text-saffron" />
                  You appear on the{" "}
                  <Link href="/team" className="font-semibold text-saffron hover:underline">Team page</Link>.
                  Your photo, batch, branch, department, email and social links are public; your phone number is not.
                </>
              ) : (
                <>Once an admin makes you a <b>Member</b>, you&apos;ll appear on the Team page. Fill in your details now so you&apos;re ready.</>
              )}
            </div>
          </aside>

          {/* ── Edit form ── */}
          <form onSubmit={save} className={`${card} p-6 md:p-8`}>
            <h3 className="font-display text-lg font-semibold text-charcoal">Details</h3>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field id="name" label="Full name">
                <input id="name" required maxLength={80} value={form.name} onChange={(e) => set("name", e.target.value)} className={input} />
              </Field>
              <Field id="nameHindi" label="Name in Hindi" hint="Shown on the Team page">
                <input id="nameHindi" lang="hi" maxLength={80} placeholder="प्रिया शर्मा" value={form.nameHindi}
                  onChange={(e) => set("nameHindi", e.target.value)} className={`${input} font-hindi-devanagari`} />
              </Field>
              <Field id="position" label="Club position" hint="e.g. Oratory Head">
                <input id="position" maxLength={60} placeholder="Coordinator" value={form.position}
                  onChange={(e) => set("position", e.target.value)} className={input} />
              </Field>
              <Field id="positionHindi" label="Position in Hindi">
                <input id="positionHindi" lang="hi" maxLength={60} placeholder="समन्वयक" value={form.positionHindi}
                  onChange={(e) => set("positionHindi", e.target.value)} className={`${input} font-hindi-devanagari`} />
              </Field>
              <Field id="phone" label="Contact number" hint="Only you and admins can see this">
                <input id="phone" type="tel" inputMode="tel" placeholder="98765 43210" value={form.phone}
                  onChange={(e) => set("phone", e.target.value)} className={input} />
              </Field>
              <Field id="batch" label="Batch" hint="Year of graduation">
                <select id="batch" value={form.batch} onChange={(e) => set("batch", e.target.value)} className={select}>
                  <option value="">Select batch</option>
                  {BATCH_OPTIONS.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </Field>
              <Field id="branch" label="Branch">
                <select id="branch" value={form.branch} onChange={(e) => set("branch", e.target.value)} className={select}>
                  <option value="">Select branch</option>
                  {BRANCHES.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
                </select>
              </Field>
              <Field id="department" label="Club department" className="sm:col-span-2">
                <div className="flex flex-wrap gap-2">
                  {[{ value: "", label: "None", hi: "" }, ...DEPARTMENTS].map((d) => (
                    <button key={d.value || "none"} type="button" onClick={() => set("department", d.value)}
                      className={`rounded-xl border px-3.5 py-2 text-left transition-all ${
                        form.department === d.value
                          ? "border-saffron bg-saffron/10 text-saffron"
                          : "border-charcoal/12 bg-parchment/40 text-charcoal-muted hover:border-charcoal/25"
                      }`}>
                      <span className="font-body block text-sm font-semibold">{d.label}</span>
                      {d.hi && <span className="font-hindi block text-[11px] opacity-80">{d.hi}</span>}
                    </button>
                  ))}
                </div>
              </Field>
              <Field id="bio" label="Short bio" hint={`${form.bio.length}/280`} className="sm:col-span-2">
                <textarea id="bio" rows={3} maxLength={280} value={form.bio} onChange={(e) => set("bio", e.target.value)}
                  placeholder="A line about you — favourite poet, what you love about HLAD…" className={`${input} resize-none`} />
              </Field>
              <Field id="verseText" label="Your line of verse" hint="Two half-lines? Put each on its own line" className="sm:col-span-2">
                <textarea id="verseText" lang="hi" rows={2} maxLength={300} value={form.verseText}
                  onChange={(e) => set("verseText", e.target.value)}
                  placeholder={"निज भाषा उन्नति अहै, सब उन्नति को मूल।\nबिनु निज भाषा-ज्ञान के, मिटत न हिय को सूल॥"}
                  className={`${input} resize-none font-hindi-devanagari leading-relaxed`} />
              </Field>
              <Field id="versePoet" label="Poet" className="sm:col-span-2">
                <input id="versePoet" lang="hi" maxLength={60} placeholder="भारतेंदु हरिश्चंद्र" value={form.versePoet}
                  onChange={(e) => set("versePoet", e.target.value)} className={`${input} font-hindi-devanagari`} />
              </Field>
              <Field id="linkedin" label="LinkedIn">
                <input id="linkedin" placeholder="linkedin.com/in/yourname" value={form.linkedin}
                  onChange={(e) => set("linkedin", e.target.value)} className={input} />
              </Field>
              <Field id="instagram" label="Instagram">
                <input id="instagram" placeholder="@yourhandle" value={form.instagram}
                  onChange={(e) => set("instagram", e.target.value)} className={input} />
              </Field>
            </div>

            <div className="mt-8 flex items-center justify-end gap-3">
              {dirty && (
                <button type="button" onClick={() => setForm(toForm(user))} className={btnGhost}>Discard</button>
              )}
              <button type="submit" disabled={!dirty || saving} className={btnPrimary}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
    </main>
  );
}

function Field({ id, label: text, hint, className = "", children }: {
  id: string; label: string; hint?: string; className?: string; children: React.ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className={label}>{text}</label>
        {hint && <span className="font-body text-[11px] text-charcoal-muted">{hint}</span>}
      </div>
      {children}
    </div>
  );
}
