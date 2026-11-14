import type { Metadata } from "next";
import { connection } from "next/server";
import { Images } from "lucide-react";
import { BrushStrokes } from "@/src/components/background-effects/BrushStrokes";
import { SectionHeader } from "@/src/components/shared/SectionHeader";
import { AlbumCard } from "@/src/components/gallery/AlbumCard";
import { getAlbums } from "@/lib/queries";
import type { AlbumSummary } from "@/src/types/content";

export const metadata: Metadata = {
  title: "Gallery — HLAD",
  description: "Moments from HLAD's events — Kavyanjali, Kavi Sammelan, Aap Ki Sansad and more.",
};

/** Album "folders" — each a cover photo that opens the album. */
export default async function GalleryPage() {
  await connection();
  const albums = (await getAlbums().catch(() => [])) as AlbumSummary[];

  return (
    <main className="relative overflow-hidden bg-background px-6 pt-32 pb-24 md:px-12 md:pt-40">
      <BrushStrokes />
      <div className="container relative z-10 mx-auto max-w-6xl">
        <SectionHeader
          icon={Images}
          eyebrow="Visual archive"
          title="Gallery"
          description="स्मृतियाँ — evenings of poetry, afternoons of debate, the moments that make HLAD."
          spacing="md"
        />
        {albums.length ? (
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((album, i) => (
              <AlbumCard key={album.id} album={album} index={i} />
            ))}
          </div>
        ) : (
          <p className="py-16 text-center font-body text-muted-foreground">Albums are on their way — check back soon.</p>
        )}
      </div>
    </main>
  );
}
