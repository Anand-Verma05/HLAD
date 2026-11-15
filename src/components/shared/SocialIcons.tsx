import { teamPage, type TeamMember } from "@/src/content/team";
import { cn } from "@/src/components/ui/utils";

// lucide-react has no brand icons, so Instagram and LinkedIn are drawn here.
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

type SocialIconsProps = {
  member: Pick<TeamMember, "name" | "social">;
  /** "saffron" for use on the saffron Core Team band; otherwise the plain default. */
  tone?: "default" | "saffron";
  className?: string;
};

/**
 * A member's Instagram/LinkedIn as outline-only icon buttons — no fill, just a border.
 * Renders nothing when neither is set.
 * Usage: `<SocialIcons member={member} />` (or `tone="saffron"` on the saffron band)
 */
export function SocialIcons({ member, tone = "default", className }: SocialIconsProps) {
  const social = member.social;
  if (!social || !(social.instagram || social.linkedin)) return null;

  const iconLink = cn(
    "flex h-9 w-9 items-center justify-center rounded-full border transition-colors duration-300",
    tone === "saffron"
      ? "border-secondary/50 text-secondary hover:border-secondary"
      : "border-border text-foreground hover:border-primary hover:text-primary",
  );

  return (
    <div className={cn("flex gap-2", className)}>
      {social.instagram && (
        <a href={social.instagram} className={iconLink} aria-label={teamPage.socialLabel.instagram(member.name)}>
          <InstagramIcon />
        </a>
      )}
      {social.linkedin && (
        <a href={social.linkedin} className={iconLink} aria-label={teamPage.socialLabel.linkedin(member.name)}>
          <LinkedInIcon />
        </a>
      )}
    </div>
  );
}
