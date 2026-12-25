"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, Loader2, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { UserAvatar as Avatar } from "@/src/components/layout/AccountMenu";
import { useAuth } from "@/src/context/AuthContext";
import { api, uploadImage, type User } from "@/src/lib/api";
import { BRANCHES, CLUB_TEAMS, POSITIONS } from "@/lib/profile-options";
import { isAdminRole, ROLE_LABELS, TEAM_ROLES } from "@/lib/roles";
import { btnGhost, btnPrimary, card, eyebrow, input, label, pageShell, roleBadge, select } from "@/src/components/shared/styles";
import { profilePage as t } from "@/src/content/account";

type Form = {
  name: string; phone: string; personalEmail: string; batch: string; branch: string; teams: string[];
  bio: string; linkedin: string; instagram: string;
  nameHindi: string; position: string; verseText: string;
};

const toForm = (u: User): Form => ({
  name: u.name, phone: u.phone || "", personalEmail: u.personalEmail || "", batch: u.batch ? String(u.batch) : "", branch: u.branch,
  teams: u.teams, bio: u.bio, linkedin: u.social.linkedin, instagram: u.social.instagram,
  nameHindi: u.nameHindi || "", position: u.position || "",
  verseText: u.verse?.text || "",
});

type NameField = "name" | "nameHindi";

const thisYear = new Date().getFullYear();
const BATCH_OPTIONS = Array.from({ length: 12 }, (_, i) => thisYear + 5 - i); // e.g. 2031 … 2020

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, setUser } = useAuth();
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  // Name <-> Hindi name: typing in one fills the other (see onName).
  const [filling, setFilling] = useState<NameField | null>(null);
  const [fillFailed, setFillFailed] = useState<NameField | null>(null);
  const typedNames = useRef(new Set<NameField>());
  const fillTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const fillId = useRef(0);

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

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));
  const dirty = JSON.stringify(form) !== JSON.stringify(toForm(user));

  // Fills the other name field shortly after typing stops, unless the member typed that one
  // themselves (so correcting a suggested spelling never changes what they wrote).
  // Clearing a field links it again.
  const onName = (field: NameField, value: string) => {
    set(field, value);
    const other: NameField = field === "name" ? "nameHindi" : "name";
    if (value.trim()) typedNames.current.add(field);
    else typedNames.current.delete(field);

    clearTimeout(fillTimer.current);
    const id = ++fillId.current; // outdates any answer still on its way
    setFillFailed(null);
    if (!value.trim() || typedNames.current.has(other)) return setFilling(null);

    setFilling(other);
    fillTimer.current = setTimeout(async () => {
      const query = new URLSearchParams({ to: other === "name" ? "en" : "hi", text: value.trim() });
      const text = await api<{ text: string }>(`/api/transliterate?${query}`).then((r) => r.text, () => null);
      if (id !== fillId.current) return;
      if (text) set(other, text);
      else setFillFailed(other);
      setFilling(null);
    }, 450);
  };

  const nameHint = (field: NameField, hint?: string) =>
    filling === field ? "Filling in…" : fillFailed === field ? "Couldn't fill this in — please type it" : hint;

  const discard = () => {
    clearTimeout(fillTimer.current);
    fillId.current++;
    typedNames.current.clear();
    setFilling(null);
    setFillFailed(null);
    setForm(toForm(user));
  };

  const toggleTeam = (value: string) =>
    set("teams", form.teams.includes(value) ? form.teams.filter((v) => v !== value) : [...form.teams, value]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { user: updated } = await api<{ user: User }>("/api/auth/me", {
        method: "PATCH",
        body: {
          name: form.name, phone: form.phone, personalEmail: form.personalEmail, batch: form.batch, branch: form.branch,
          teams: form.teams, bio: form.bio,
          social: { linkedin: form.linkedin, instagram: form.instagram },
          nameHindi: form.nameHindi, position: form.position,
          verse: { text: form.verseText },
        },
      });
      setUser(updated);
      setForm(toForm(updated));
      toast.success(t.savedToast);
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
      toast.success(t.photoUpdatedToast);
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
      toast.success(t.photoRemovedToast);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const canBeSecretary = isAdminRole(user.role); // the API enforces this too
  const onTeam = TEAM_ROLES.includes(user.role);

  return (
    <main className="min-h-screen">
    <div className={pageShell}>
      <div className="relative mx-auto max-w-5xl">
        <header className="mb-8">
          <p className={eyebrow}>{t.eyebrow}</p>
          <h1 className="font-display mt-2 text-4xl text-foreground md:text-5xl">{t.title}</h1>
          <p lang="hi" className="font-hindi mt-1 text-charcoal-muted">{t.titleHindi}</p>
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
                aria-label={t.changePhoto}
              >
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
              </button>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onPhoto(e.target.files?.[0])} />
            </div>
            {user.photo && (
              <button type="button" onClick={removePhoto} disabled={uploading}
                className="font-body mt-3 inline-flex items-center gap-1 text-xs text-charcoal-muted hover:text-destructive">
                <Trash2 className="h-3 w-3" /> {t.removePhoto}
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
                  {t.onTeamNote.before}{" "}
                  <Link href="/team" className="font-semibold text-saffron hover:underline">{t.onTeamNote.link}</Link>
                  {t.onTeamNote.after}
                </>
              ) : (
                <>{t.notOnTeamNote.before} <b>{t.notOnTeamNote.role}</b>{t.notOnTeamNote.after}</>
              )}
            </div>
          </aside>

          {/* ── Edit form ── */}
          <form onSubmit={save} className={`${card} p-6 md:p-8`}>
            <h3 className="font-display text-lg font-semibold text-charcoal">{t.detailsHeading}</h3>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field id="name" label="Full name" hint={nameHint("name")}>
                <input id="name" required maxLength={80} value={form.name} onChange={(e) => onName("name", e.target.value)} className={input} />
              </Field>
              <Field id="nameHindi" label="Name in Hindi" hint={nameHint("nameHindi", "Shown on the Team page")}>
                <input id="nameHindi" lang="hi" maxLength={80} placeholder="प्रिया शर्मा" value={form.nameHindi}
                  onChange={(e) => onName("nameHindi", e.target.value)} className={`${input} font-hindi-devanagari`} />
              </Field>
              {/* Two views of one value: choosing in either language sets both. */}
              <Field id="position" label="Club position">
                <select id="position" value={form.position} onChange={(e) => set("position", e.target.value)} className={select}>
                  <option value="">Select position</option>
                  {POSITIONS.map((p) => (
                    <option key={p.value} value={p.value} disabled={p.adminOnly && !canBeSecretary}>
                      {p.value}{p.adminOnly && !canBeSecretary ? " (admins only)" : ""}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="positionHindi" label="Position in Hindi">
                <select id="positionHindi" lang="hi" value={form.position} onChange={(e) => set("position", e.target.value)}
                  className={`${select} font-hindi-devanagari`}>
                  <option value="">पद चुनें</option>
                  {POSITIONS.map((p) => (
                    <option key={p.value} value={p.value} disabled={p.adminOnly && !canBeSecretary}>{p.hi}</option>
                  ))}
                </select>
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
              <Field id="personalEmail" label="Personal email" hint="Optional, not for login">
                <input id="personalEmail" type="email" autoComplete="email" placeholder="you@gmail.com" value={form.personalEmail}
                  onChange={(e) => set("personalEmail", e.target.value)} className={input} />
              </Field>
              <Field id="teams" label="Club Team" hint="Choose one or more" className="sm:col-span-2">
                <div id="teams" role="group" aria-label="Club Team" className="flex flex-wrap gap-2">
                  {CLUB_TEAMS.map((d) => (
                    <button key={d.value} type="button" aria-pressed={form.teams.includes(d.value)} onClick={() => toggleTeam(d.value)}
                      className={`rounded-xl border px-3.5 py-2 text-left transition-all ${
                        form.teams.includes(d.value)
                          ? "border-saffron bg-saffron/10 text-saffron"
                          : "border-charcoal/12 bg-parchment/40 text-charcoal-muted hover:border-charcoal/25"
                      }`}>
                      <span className="font-body block text-sm font-semibold">{d.label}</span>
                      <span className="font-hindi block text-[11px] opacity-80">{d.hi}</span>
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
                <button type="button" onClick={discard} className={btnGhost}>Discard</button>
              )}
              <button type="submit" disabled={!dirty || saving || filling !== null} className={btnPrimary}>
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
