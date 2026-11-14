"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Images } from "lucide-react";
import { sizedUrl } from "@/src/lib/api";
import { formatAlbumDate } from "@/src/lib/format";

export type AlbumSummary = {
  id: string;
  title: string;
  slug: string;
  description: string;
  date: string | null;
  event: { id: string; name?: string; slug?: string } | null;
  cover: string;
  photoCount: number;
};

export { formatAlbumDate };

/** A "folder" with its cover photo, stacked-paper edges and a photo count. */
export function AlbumCard({ album, index = 0 }: { album: AlbumSummary; index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55, delay: (index % 6) * 0.06, ease: [0.16, 1, 0.3, 1] }}
    >
      <Link href={`/gallery/${album.slug}`} className="group block no-underline">
        <div className="relative">
          {/* stacked prints behind the cover */}
          <div className="absolute inset-0 translate-x-2 translate-y-2 rotate-[2.5deg] rounded-lg border border-border bg-card transition-transform duration-500 group-hover:rotate-[5deg] group-hover:translate-x-3" />
          <div className="absolute inset-0 -translate-x-1 translate-y-1 -rotate-[2deg] rounded-lg border border-border bg-muted transition-transform duration-500 group-hover:-rotate-[4deg] group-hover:-translate-x-2" />

          <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted">
            {album.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={sizedUrl(album.cover, 800)} alt={album.title} loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            ) : (
              <div className="flex h-full items-center justify-center text-primary/50"><Images className="h-10 w-10" /></div>
            )}
            <span className="font-body absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white">
              <Images className="h-3.5 w-3.5" /> {album.photoCount}
            </span>
          </div>
        </div>

        <div className="mt-6">
          {album.event?.name && (
            <p className="font-body text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">{album.event.name}</p>
          )}
          <h3 className="font-display mt-1 text-xl leading-snug text-foreground transition-colors group-hover:text-primary">{album.title}</h3>
          {album.date && <p className="font-body mt-0.5 text-sm text-muted-foreground">{formatAlbumDate(album.date)}</p>}
        </div>
      </Link>
    </motion.div>
  );
}
