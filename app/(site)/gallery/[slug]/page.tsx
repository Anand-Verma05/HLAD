import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Images } from "lucide-react";
import { Reveal } from "@/src/components/shared/Reveal";
import { PhotoGrid } from "@/src/components/gallery/PhotoGrid";
import { getAlbumBySlug } from "@/lib/queries";
import { formatAlbumDate } from "@/src/lib/format";
import type { AlbumFull } from "@/src/types/content";
import { albumPage } from "@/src/content/gallery";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const album = (await getAlbumBySlug(slug)) as AlbumFull | null;
  return { title: album ? albumPage.metaTitle(album.title) : albumPage.notFoundTitle };
}

export default async function AlbumPage({ params }: Props) {
  await connection();
  const { slug } = await params;
  const album = (await getAlbumBySlug(slug)) as AlbumFull | null;
  if (!album) notFound();

  return (
    <main className="bg-background px-6 pt-32 pb-24 md:px-12 md:pt-40">
      <div className="container mx-auto max-w-7xl">
        <Link href="/gallery" className="inline-flex items-center gap-1.5 font-body text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> {albumPage.backLink}
        </Link>

        <Reveal className="mt-6 mb-12">
          {album.event?.name ? (
            <Link
              href={`/events/${album.event.slug}`}
              className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-primary hover:underline"
            >
              {album.event.name}
            </Link>
          ) : (
            <p className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-primary">{albumPage.fallbackEyebrow}</p>
          )}
          <h1 className="mt-3 font-display text-4xl text-foreground md:text-5xl">{album.title}</h1>
          <p className="mt-3 inline-flex items-center gap-2 font-body text-muted-foreground">
            <Images className="h-4 w-4 text-primary" /> {albumPage.photoCount(album.photos.length)}
            {album.date && <> · {formatAlbumDate(album.date)}</>}
          </p>
          {album.description && <p className="mt-4 max-w-3xl font-body text-lg text-muted-foreground">{album.description}</p>}
        </Reveal>

        {album.photos.length ? (
          <PhotoGrid photos={album.photos} />
        ) : (
          <p className="py-16 text-center font-body text-muted-foreground">{albumPage.empty}</p>
        )}
      </div>
    </main>
  );
}
