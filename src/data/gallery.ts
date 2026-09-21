export type GalleryItem = {
  id: string;
  /** Tailwind height class controlling the masonry tile size */
  height: string;
  label: string;
  src: string;
};

export const galleryItems: GalleryItem[] = [
  { id: "ink-wash", height: "h-52", label: "Ink wash studies", src: "/gallery.jpg" },
  { id: "open-mic", height: "h-72", label: "Open mic, monsoon", src: "/gallery.jpg" },
  { id: "periodicals", height: "h-64", label: "Rare periodicals", src: "/gallery.jpg" },
  { id: "calligraphy", height: "h-44", label: "Calligraphy lab", src: "/gallery.jpg" },
  { id: "archive", height: "h-56", label: "Community archive", src: "/gallery.jpg" },
  { id: "festival", height: "h-68", label: "Festival of letters", src: "/gallery.jpg" },
];
