"use client";
import Link from 'next/link'
import { motion } from 'motion/react'
import { ArrowRight, Images } from 'lucide-react'
import { BrushStrokes } from '@/src/components/background-effects/BrushStrokes'
import { Reveal } from '@/src/components/shared/Reveal'
import { SectionHeader } from '@/src/components/shared/SectionHeader'
import { Button } from '@/src/components/ui/button'
import { galleryItems } from '@/src/content/gallery'
import { homeGallery } from '@/src/content/home'
import { sizedUrl } from '@/src/lib/api'
import type { AlbumSummary } from '@/src/types/content'

// Masonry tile heights, cycled across albums (same set as the static collage).
const HEIGHTS = galleryItems.map((it) => it.height)

/**
 * Album folders from the database when there are any (cover photo + title, linking to the
 * album); otherwise the static collage from src/content/gallery.ts. Text: src/content/home.ts.
 */
export function GallerySection({ albums = [] }: { albums?: AlbumSummary[] }) {
  const tiles = albums.length
    ? albums.map((a, i) => ({
        id: a.id,
        height: HEIGHTS[i % HEIGHTS.length],
        label: a.title,
        sub: a.event?.name,
        count: a.photoCount as number | undefined,
        src: sizedUrl(a.cover, 700),
        href: `/gallery/${a.slug}` as string | undefined,
      }))
    : galleryItems.map((it) => ({ ...it, sub: undefined, count: undefined, href: undefined }))

  return (
    <section id="gallery" className="section-gallery section-rule-top relative overflow-hidden py-24 md:py-32">
      <BrushStrokes />

      <div className="mx-auto max-w-6xl px-4 md:px-6 relative z-10">
        <SectionHeader
          icon={Images}
          eyebrow={homeGallery.eyebrow}
          title={homeGallery.title}
          description={homeGallery.description}
        />

        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {tiles.map((it, i) => {
            const figure = (
              <motion.figure
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.35 }}
                className="overflow-hidden rounded-lg border border-border bg-card"
              >
                <div className={`relative ${it.height} overflow-hidden`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary sizes the image */}
                  <img
                    src={it.src}
                    alt={it.label}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  {it.count != null && (
                    <span className="font-body absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white">
                      {homeGallery.photoCount(it.count)}
                    </span>
                  )}
                  {/* Solid caption band (black, not `charcoal`, which flips light in dark mode) */}
                  <figcaption className="font-body absolute bottom-0 left-0 right-0 bg-black/65 px-4 py-3 text-sm font-medium text-white">
                    {it.sub && (
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-saffron-light">
                        {it.sub}
                      </span>
                    )}
                    {it.label}
                  </figcaption>
                </div>
              </motion.figure>
            )
            return (
              <Reveal key={it.id} delay={i * 0.04} className="mb-4 break-inside-avoid">
                {it.href ? <Link href={it.href} className="block">{figure}</Link> : figure}
              </Reveal>
            )
          })}
        </div>

        <div className="mt-12 text-center">
          <Button asChild variant="ctaOutline" className="group">
            <Link href="/gallery">
              {homeGallery.button}
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
