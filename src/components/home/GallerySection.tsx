"use client";
import { motion } from 'motion/react'
import { Images } from 'lucide-react'
import { BrushStrokes } from '@/src/components/background-effects/BrushStrokes'
import { Reveal } from '@/src/components/shared/Reveal'
import { SectionHeader } from '@/src/components/shared/SectionHeader'
import { galleryItems } from '@/src/data/gallery'


export function GallerySection() {
  return (
    <section id="gallery" className="section-gallery section-rule-top relative overflow-hidden py-24 md:py-32">
      <BrushStrokes />

      <div className="mx-auto max-w-6xl px-4 md:px-6 relative z-10">
        <SectionHeader
          icon={Images}
          eyebrow="Visual archive"
          title="Gallery"
          description="Masonry collage of evenings, artefacts, and textures from our literary life together."
        />

        <div className="columns-2 gap-3 sm:gap-4 lg:columns-3">
          {galleryItems.map((it, i) => (
            <Reveal key={it.id} delay={i * 0.04} className="mb-3 sm:mb-4 break-inside-avoid">
              <motion.figure
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.35 }}
                className={`overflow-hidden rounded-2xl border border-white/70 bg-white/60 shadow-[0_12px_40px_rgba(42,34,28,0.08)] backdrop-blur-sm`}
              >
                <div className={`relative ${it.height} overflow-hidden`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- next/image not configured yet; see Phase 4 */}
                  <img
                    src={it.src}
                    alt={it.label}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  {/* Subtle scrim so the white caption stays readable. Black, not `charcoal` —
                      that token flips to a light colour in dark mode. */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <figcaption className="font-body absolute bottom-0 left-0 right-0 p-3 text-xs sm:p-4 sm:text-sm font-medium text-white">
                    {it.label}
                  </figcaption>
                </div>
              </motion.figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
