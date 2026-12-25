"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Images } from "lucide-react";
import { PhotoStack } from "@/src/components/gallery/PhotoStack";
import { formatAlbumDate } from "@/src/lib/format";
import type { AlbumSummary } from "@/src/types/content";

export type { AlbumSummary };
export { formatAlbumDate };

/** An album as a pile of its photos, with a photo count, title and date. */
export function AlbumCard({ album, index = 0 }: { album: AlbumSummary; index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55, delay: (index % 6) * 0.06, ease: [0.16, 1, 0.3, 1] }}
    >
      <Link href={`/gallery/${album.slug}`} className="group block no-underline">
        <PhotoStack album={album} className="aspect-[4/3]">
          <span className="font-body absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white">
            <Images className="h-3.5 w-3.5" /> {album.photoCount}
          </span>
        </PhotoStack>

        <div className="mt-8">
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
