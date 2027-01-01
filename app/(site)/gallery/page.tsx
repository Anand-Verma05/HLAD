import type { Metadata } from "next";
import { connection } from "next/server";
import { Images } from "lucide-react";
import { BrushStrokes } from "@/src/components/background-effects/BrushStrokes";
import { SectionHeader } from "@/src/components/shared/SectionHeader";
import { AlbumCard } from "@/src/components/gallery/AlbumCard";
import { getAlbums } from "@/lib/queries";
import type { AlbumSummary } from "@/src/types/content";
import { galleryPage } from "@/src/content/gallery";

// All text on this page lives in src/content/gallery.ts.
export const metadata: Metadata = galleryPage.meta;

/** Album "folders" — each a cover photo that opens the album. */
export default async function GalleryPage() {
  await connection();
  const albums = (await getAlbums().catch(() => [])) as AlbumSummary[];

  return (
    <main className="relative overflow-hidden bg-background px-6 pt-32 pb-24 md:px-12 md:pt-40">
      <BrushStrokes />
      <div className="container relative z-10 mx-auto max-w-6xl">
        <SectionHeader
          as="h1"
          icon={Images}
          eyebrow={galleryPage.eyebrow}
          title={galleryPage.title}
          description={galleryPage.description}
          spacing="md"
        />
        <h2 className="sr-only">Albums</h2>
        {albums.length ? (
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((album, i) => (
              <AlbumCard key={album.id} album={album} index={i} />
            ))}
          </div>
        ) : (
          <p className="py-16 text-center font-body text-muted-foreground">{galleryPage.empty}</p>
        )}
      </div>
    </main>
  );
}
