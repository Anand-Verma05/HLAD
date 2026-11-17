import type { Metadata } from "next";
import { AuthShell } from "@/src/components/auth/AuthShell";
import { RegisterForm } from "@/src/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Join — HLAD",
  description: "Create an HLAD account.",
};

// The club's five teams, shown beside the form like the home hero's floating word tags.
const teams = [
  { hindi: "वाकपटुता", english: "Oratory" },
  { hindi: "लेखन", english: "Writing" },
  { hindi: "पत्रकारिता", english: "Media Reporting" },
  { hindi: "वाद-विवाद", english: "Debating" },
  { hindi: "सोशल मीडिया", english: "Social Media" },
];

export default function RegisterPage() {
  return (
    <AuthShell
      title="Join HLAD"
      titleHindi="हिंदी साहित्य परिवार में आपका स्वागत है"
      intro="A stage for your voice and a page for your words. Create an account to get started."
      aside={
        <>
          <p className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Find your place in
          </p>
          <ul className="mt-4 flex flex-wrap gap-3">
            {teams.map(({ hindi, english }) => (
              <li
                key={english}
                className="rounded-2xl border border-saffron/25 bg-card/60 px-4 py-2.5 shadow-[0_12px_40px_rgba(224,120,44,0.12)] ring-1 ring-saffron/10"
              >
                <span lang="hi" className="block font-hindi-devanagari text-base text-saffron-deep dark:text-saffron">
                  {hindi}
                </span>
                <span className="block font-body text-xs text-muted-foreground">{english}</span>
              </li>
            ))}
          </ul>
        </>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
