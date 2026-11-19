"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

const ERROR_IMG_SRC =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4KCg==";

type Props = Omit<ImageProps, "width" | "height" | "fill" | "src" | "alt"> & {
  src: string;
  alt: string;
  /** Size the browser should expect, e.g. "(min-width: 768px) 33vw, 100vw". Without it the image is fetched at a fixed size. */
  sizes?: string;
};

/**
 * An optimised image (next/image: resized, WebP/AVIF, lazy) that shows a grey placeholder if it
 * fails to load. Size it with `className` (e.g. "h-full w-full object-cover"); the width/height
 * given to next/image are only the source's rough proportions and CSS overrides them.
 * Photos in /public are optimised. Photos on another website (the current placeholders) are shown
 * as they are: the optimiser has to download them first, and it gives up after about 7 seconds,
 * which left blank placeholders whenever the host was slow. Lazy by default; pass `priority` for
 * the one image that is visible when the page opens.
 */
export function ImageWithFallback({ src, alt, className, ...rest }: Props) {
  const [didError, setDidError] = useState(false);

  if (didError) {
    return (
      <div className={`inline-block bg-muted text-center align-middle ${className ?? ""}`}>
        <div className="flex items-center justify-center w-full h-full">
          {/* eslint-disable-next-line @next/next/no-img-element -- inline data URI placeholder */}
          <img src={ERROR_IMG_SRC} alt="" aria-hidden data-original-url={src} />
        </div>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={1080}
      height={720}
      className={className}
      unoptimized={src.startsWith("http")}
      onError={() => setDidError(true)}
      {...rest}
    />
  );
}
