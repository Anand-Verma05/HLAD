import type { ReactNode } from "react";
import { Images } from "lucide-react";
import { cn } from "@/src/components/ui/utils";
import { sizedUrl } from "@/src/lib/api";
import type { AlbumSummary } from "@/src/types/content";

const print = "absolute inset-0 overflow-hidden rounded-xl border-4 border-white bg-muted shadow-lg transition-transform duration-500";

// The prints behind the cover, nearest first; they fan out when the parent `group` is hovered.
const behind = [
  "rotate-[5deg] translate-x-2 translate-y-1 group-hover:rotate-[9deg] group-hover:translate-x-4",
  "-rotate-[5deg] -translate-x-2 translate-y-1 group-hover:-rotate-[9deg] group-hover:-translate-x-4",
];

/**
 * An album's thumbnail: its cover on a loose pile of its other photos, each slightly tilted.
 * An album with a single photo is a single print. `className` sets the size; `children` are
 * drawn on the cover. Usage: `<PhotoStack album={album} className="aspect-[4/3]" />`
 */
export function PhotoStack({ album, className, children }: {
  album: Pick<AlbumSummary, "title" | "cover" | "previews">;
  className?: string;
  children?: ReactNode;
}) {
  const others = album.previews.slice(1, 1 + behind.length);
  return (
    <div className={cn("relative", className)}>
      {others.map((url, i) => (
        <div key={url} aria-hidden className={cn(print, behind[i])}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={sizedUrl(url, 600)} alt="" loading="lazy" className="h-full w-full object-cover" />
        </div>
      )).reverse()}
      <div className={cn(print, others.length > 0 && "-rotate-1 group-hover:rotate-0")}>
        {album.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={sizedUrl(album.cover, 800)} alt={album.title} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-primary/50"><Images className="h-10 w-10" /></div>
        )}
        {children}
      </div>
    </div>
  );
}
