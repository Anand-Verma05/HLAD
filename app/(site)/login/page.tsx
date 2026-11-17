import type { Metadata } from "next";
import { AuthShell } from "@/src/components/auth/AuthShell";
import { LoginForm } from "@/src/components/auth/LoginForm";
import { RotatingQuote } from "@/src/components/text-effects/RotatingQuote";
import { heroQuotes } from "@/src/data/quotes";

export const metadata: Metadata = {
  title: "Sign in — HLAD",
  description: "Sign in to your HLAD account.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string }>;
}) {
  const { registered } = await searchParams;

  return (
    <AuthShell
      title="Welcome back"
      titleHindi="पुनः स्वागत है"
      intro="Sign in to pick up where you left off with the Hindi Literary and Debating Club."
      aside={<RotatingQuote quotes={heroQuotes} />}
    >
      <LoginForm registered={registered === "1"} />
    </AuthShell>
  );
}
