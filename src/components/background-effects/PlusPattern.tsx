import { cn } from "@/src/components/ui/utils";

const PLUS_PATTERN =
  "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%232F2F2F' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")";

type PlusPatternProps = {
  /** Override the strength, e.g. "opacity-10". Defaults to a faint 5%. */
  className?: string;
};

/**
 * A faint repeating grid of small plus signs across the whole section.
 * Place inside a `relative overflow-hidden` section, before the content.
 */
export function PlusPattern({ className }: PlusPatternProps) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 opacity-5", className)}>
      <div
        className="absolute inset-0"
        style={{ backgroundImage: PLUS_PATTERN, backgroundSize: "60px 60px" }}
      />
    </div>
  );
}
