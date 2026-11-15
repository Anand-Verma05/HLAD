import { Mail } from "lucide-react";
import type { TeamMember } from "@/src/data/team";
import { cn } from "@/src/components/ui/utils";

// lucide-react has no brand icons, so Instagram, LinkedIn and GitHub are drawn here.
const svgProps = { viewBox: "0 0 24 24", "aria-hidden": true, className: "h-4 w-4" } as const;

const InstagramIcon = () => (
  <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.3" cy="6.7" r="0.9" fill="currentColor" stroke="none" />
  </svg>
);

const LinkedInIcon = () => (
  <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="3" y="3" width="18" height="18" rx="4" />
    <line x1="7.5" y1="10.3" x2="7.5" y2="16.8" strokeLinecap="round" />
    <circle cx="7.5" cy="7.1" r="0.9" fill="currentColor" stroke="none" />
    <path d="M11.3 16.8v-4.2c0-1.4 0.9-2.3 2.1-2.3s2 0.9 2 2.3v4.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const GitHubIcon = () => (
  <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
  </svg>
);

type SocialIconsProps = {
  member: Pick<TeamMember, "name" | "social">;
  /** "saffron" for use on the saffron Secretaries band; otherwise the plain default. */
  tone?: "default" | "saffron";
  className?: string;
};

/**
 * A member's Instagram/LinkedIn/GitHub/email as outline-only icon buttons — no fill, just
 * a border. Each appears only when it is set; renders nothing when none are.
 * Usage: `<SocialIcons member={member} />` (or `tone="saffron"` on the saffron band)
 */
export function SocialIcons({ member, tone = "default", className }: SocialIconsProps) {
  const { instagram, linkedin, github, email } = member.social ?? {};
  const links = [
    instagram && { href: instagram, label: `${member.name} on Instagram`, icon: <InstagramIcon /> },
    linkedin && { href: linkedin, label: `${member.name} on LinkedIn`, icon: <LinkedInIcon /> },
    github && { href: github, label: `${member.name} on GitHub`, icon: <GitHubIcon /> },
    email && { href: `mailto:${email}`, label: `Email ${member.name}`, icon: <Mail aria-hidden className="h-4 w-4" strokeWidth={1.8} /> },
  ].filter((link) => !!link);
  if (!links.length) return null;

  const iconLink = cn(
    "flex h-9 w-9 items-center justify-center rounded-full border transition-colors duration-300",
    tone === "saffron"
      ? "border-secondary/50 text-secondary hover:border-secondary"
      : "border-border text-foreground hover:border-primary hover:text-primary",
  );

  return (
    <div className={cn("flex gap-2", className)}>
      {links.map(({ href, label, icon }) => (
        <a
          key={label}
          href={href}
          className={iconLink}
          aria-label={label}
          {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
        >
          {icon}
        </a>
      ))}
    </div>
  );
}
