"use client";
import Link from 'next/link'
import { Images } from 'lucide-react'
import { BrushStrokes } from '@/src/components/background-effects/BrushStrokes'
import { PhotoStack } from '@/src/components/gallery/PhotoStack'
import { Reveal } from '@/src/components/shared/Reveal'
import { SectionHeader } from '@/src/components/shared/SectionHeader'
import { galleryPage } from '@/src/content/gallery'
import type { AlbumSummary } from '@/src/types/content'

// Masonry tile heights, repeated down the list.
const heights = ['h-52', 'h-72', 'h-64', 'h-44', 'h-56', 'h-68']

// One or two albums are centred instead of leaving empty columns beside them.
const columns = (count: number) =>
  count === 1 ? 'mx-auto max-w-sm columns-1' : count === 2 ? 'mx-auto max-w-3xl columns-2' : 'columns-2 lg:columns-3'

/** `albums`: the newest albums, passed by the home page from the database. */
export function GallerySection({ albums }: { albums: AlbumSummary[] }) {
  return (
    <section id="gallery" className="section-gallery section-rule-top relative overflow-hidden py-24 md:py-32">
      <BrushStrokes />

      <div className="mx-auto max-w-6xl px-6 relative z-10">
        <SectionHeader
          icon={Images}
          eyebrow="Visual archive"
          title="Gallery"
          description="Masonry collage of evenings, artefacts, and textures from our literary life together."
        />

        {albums.length ? (
          <div className={`gap-8 sm:gap-12 ${columns(albums.length)}`}>
            {albums.map((album, i) => (
              // The padding keeps the tilted corners inside the column box.
              <Reveal key={album.id} delay={i * 0.04} className="break-inside-avoid py-4 sm:py-5">
                <Link href={`/gallery/${album.slug}`} className="group block">
                  <PhotoStack album={album} className={heights[i % heights.length]}>
                    {/* Subtle scrim so the white caption stays readable. Black, not `charcoal` —
                        that token flips to a light colour in dark mode. */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <p className="font-body absolute bottom-0 left-0 right-0 p-3 text-xs sm:p-4 sm:text-sm font-medium text-white">
                      {album.title}
                    </p>
                  </PhotoStack>
                </Link>
              </Reveal>
            ))}
          </div>
        ) : (
          <p className="text-center font-body text-muted-foreground">{galleryPage.empty}</p>
        )}
      </div>
    </section>
  )
}
