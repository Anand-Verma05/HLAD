import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, ArrowRight, Calendar, Images, Sparkles } from "lucide-react";
import { PlusPattern } from "@/src/components/background-effects/PlusPattern";
import { EventCover } from "@/src/components/shared/EventCover";
import { Reveal } from "@/src/components/shared/Reveal";
import { SectionHeader } from "@/src/components/shared/SectionHeader";
import { PhotoGrid } from "@/src/components/gallery/PhotoGrid";
import { AlbumCard } from "@/src/components/gallery/AlbumCard";
import { Button } from "@/src/components/ui/button";
import { getEventBySlug } from "@/lib/queries";
import { categoryInfo } from "@/lib/event-options";
import type { AlbumSummary, EventItem, Photo } from "@/src/types/content";
import { eventPage } from "@/src/content/events";

type Props = { params: Promise<{ slug: string }> };
type EventData = { event: EventItem; albums: AlbumSummary[]; photos: Photo[] };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = (await getEventBySlug(slug)) as EventData | null;
  if (!data) return { title: eventPage.notFoundTitle };
  return {
    title: eventPage.metaTitle(data.event.name),
    description: data.event.tagline || data.event.description.slice(0, 160),
  };
}

export default async function EventPage({ params }: Props) {
  await connection();
  const { slug } = await params;
  const data = (await getEventBySlug(slug)) as EventData | null;
  if (!data) notFound();
  const { event, albums, photos } = data;
  const category = categoryInfo(event.category);

  return (
    <main>
      {/* Banner: the cover photo (or typographic cover), then the title set on the page below it */}
      {/* Starts below the fixed header (84px), which is transparent until scrolled and would
          otherwise sit saffron-on-saffron over a typographic cover. */}
      <section className="relative mt-[84px] h-[48vh] min-h-[340px] overflow-hidden bg-muted">
        <EventCover event={event} width={2000} />
      </section>
      <section className="border-b border-border bg-background px-6 pt-10 pb-12 md:px-12">
        <div className="container mx-auto max-w-5xl">
          <Link href="/events" className="mb-6 inline-flex items-center gap-1.5 font-body text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft className="h-4 w-4" /> {eventPage.backLink}
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            {category && (
              <span className="rounded-full bg-primary px-3 py-1 font-body text-sm text-white">{category.label}</span>
            )}
            {event.when && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 font-body text-sm text-muted-foreground">
                <Calendar className="h-3.5 w-3.5 text-primary" /> {event.when}
              </span>
            )}
          </div>
          {event.cover && event.nameHindi && (
            <p lang="hi" className="mt-6 font-hindi-serif text-5xl leading-[1.25] text-primary md:text-6xl">
              {event.nameHindi}
            </p>
          )}
          <h1 className="mt-2 font-display text-4xl text-foreground md:text-6xl">{event.name}</h1>
          {event.tagline && <p className="mt-3 max-w-2xl font-body text-lg text-muted-foreground">{event.tagline}</p>}
        </div>
      </section>

      {/* About + highlights */}
      <section className="bg-background px-6 py-20 md:px-12">
        <div className="container mx-auto grid max-w-5xl gap-12 md:grid-cols-[1fr_300px]">
          <Reveal>
            <p className="mb-3 font-body text-xs font-semibold uppercase tracking-[0.2em] text-primary">{eventPage.aboutHeading}</p>
            <div className="space-y-4 font-body text-lg leading-relaxed text-foreground/85">
              {event.description.split(/\n{2,}/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </Reveal>
          {event.highlights.length > 0 && (
            <Reveal x={20} y={0} className="h-fit">
              <aside className="rounded-r-lg border border-l-4 border-border border-l-primary bg-card p-6">
                <h2 className="flex items-center gap-2 font-display text-xl text-foreground">
                  <Sparkles className="h-4 w-4 text-primary" /> {eventPage.highlightsHeading}
                </h2>
                <ul className="mt-4 space-y-3">
                  {event.highlights.map((h) => (
                    <li key={h} className="flex gap-2.5 font-body text-sm text-muted-foreground">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /> {h}
                    </li>
                  ))}
                </ul>
              </aside>
            </Reveal>
          )}
        </div>
      </section>

      {/* Photos from every album linked to this event */}
      <section className="relative overflow-hidden bg-muted px-6 py-24 md:px-12">
        <PlusPattern />
        <div className="container relative z-10 mx-auto max-w-6xl">
          <SectionHeader icon={Images} title={eventPage.photosTitle(event.name)} description={eventPage.photosDescription} spacing="md" />
          {photos.length ? (
            <PhotoGrid photos={photos} />
          ) : (
            <p className="py-8 text-center font-body text-muted-foreground">
              {eventPage.photosEmpty(event.name)}
            </p>
          )}

          {albums.length > 1 && (
            <div className="mt-20">
              <h3 className="mb-8 text-center font-display text-3xl text-foreground">{eventPage.albumsHeading}</h3>
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {albums.map((album, i) => (
                  <AlbumCard key={album.id} album={album} index={i} />
                ))}
              </div>
            </div>
          )}

          <div className="mt-14 text-center">
            <Button asChild variant="ctaOutline" className="group">
              <Link href="/gallery">
                {eventPage.galleryButton}
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
