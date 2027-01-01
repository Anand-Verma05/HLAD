"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/src/context/AuthContext";
import { usePrefersReducedMotion } from "@/src/hooks/usePrefersReducedMotion";
import { api, uploadImage, type User } from "@/src/lib/api";
import { BRANCHES, branchLabel, CLUB_TEAMS, clubTeamLabel, COMMITTEE_HEAD, POSITIONS, positionHindi, teamsProblem } from "@/lib/profile-options";
import { isAdminRole, ROLE_LABELS, TEAM_ROLES } from "@/lib/roles";
import { btnGhost, btnPrimary, card, input, label, pageShell, select } from "@/src/components/shared/styles";
import { profilePage as t } from "@/src/content/account";
import { ProfileBento, type ProfileView } from "./ProfileBento";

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
  const reducedMotion = usePrefersReducedMotion();
  const [form, setForm] = useState<Form | null>(null);
  const [editing, setEditing] = useState(false);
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

  // A Committee Head leads one team, so choosing a team replaces the others; anyone else can be in several.
  const isHead = form.position === COMMITTEE_HEAD;
  const toggleTeam = (value: string) =>
    set("teams", isHead ? [value] : form.teams.includes(value) ? form.teams.filter((v) => v !== value) : [...form.teams, value]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = teamsProblem(form.position, form.teams);
    if (problem) return void toast.error(problem);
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

  // What the bento shows — read from the form, so edits preview live.
  const view: ProfileView = {
    name: form.name, nameHindi: form.nameHindi,
    position: form.position, positionHindi: positionHindi(form.position),
    verseText: form.verseText, photo: user.photo, email: user.email, roleLabel: ROLE_LABELS[user.role],
    batch: form.batch, branch: form.branch ? branchLabel(form.branch) : "",
    teams: form.teams.map(clubTeamLabel).join(", "),
    linkedin: form.linkedin, instagram: form.instagram,
  };

  const openEditor = () => {
    setEditing(true);
    requestAnimationFrame(() =>
      document.getElementById("edit")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" }));
  };

  return (
    <main className="min-h-screen bg-background">
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onPhoto(e.target.files?.[0])} />

      <ProfileBento p={view} uploading={uploading} onPhoto={() => fileRef.current?.click()} onEdit={openEditor} />

      {/* The form stays out of the way until asked for. */}
      {editing && (
        <section id="edit" className="mx-auto box-content max-w-3xl scroll-mt-24 px-4 py-16 md:px-6 md:py-20">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-hindi-serif text-4xl text-foreground md:text-5xl">{t.editTitle}</h2>
              <p lang="hi" className="mt-1 font-hindi-devanagari text-xl text-primary">{t.editTitleHindi}</p>
            </div>
            <div className="flex items-center gap-4">
              {user.photo && (
                <button type="button" onClick={removePhoto} disabled={uploading}
                  className="font-body inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive">
                  <Trash2 className="h-3 w-3" /> {t.removePhoto}
                </button>
              )}
              <button type="button" disabled={saving} onClick={() => { discard(); setEditing(false); }}
                className="inline-flex items-center gap-1 font-body text-sm text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" /> Close
              </button>
            </div>
          </div>
          <p className="font-body mb-6 rounded-lg border-l-2 border-primary bg-muted px-4 py-3 text-xs leading-relaxed text-muted-foreground">
            {onTeam
              ? <>{t.onTeamNote.before} <Link href="/team" className="font-semibold text-primary hover:underline">{t.onTeamNote.link}</Link>{t.onTeamNote.after}</>
              : <>{t.notOnTeamNote.before} <b>{t.notOnTeamNote.role}</b>{t.notOnTeamNote.after}</>}
            {" "}{t.previewNote}
          </p>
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
              <Field id="teams" label="Club Team" hint={isHead ? "Choose the one team you head" : "Choose one or more"} className="sm:col-span-2">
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
        </section>
      )}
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
