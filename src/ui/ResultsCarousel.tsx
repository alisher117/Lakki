"use client";

import Image from "next/image";
import { useState } from "react";
import type { ContentImage } from "@/content";
import type { Dictionary } from "@/i18n";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import { swipeRow } from "./styles";

/** Size and opacity of the five visible slots, from far left to far right. */
const SLOTS = [
  "h-57.5 w-37.5 opacity-55 max-lg:hidden",
  "h-75 w-50",
  "h-100 w-67.5 border-3 border-ink shadow-lift",
  "h-75 w-50",
  "h-57.5 w-37.5 opacity-55 max-lg:hidden",
] as const;

/** Before-and-after photos: a centred carousel from `md` up, a swipe row on phones. */
export function ResultsCarousel({ photos, dict }: { photos: readonly ContentImage[]; dict: Dictionary["results"] }) {
  const [index, setIndex] = useState(0);
  const n = photos.length;
  if (n === 0) return null;
  const at = (offset: number) => photos[(((index + offset) % n) + n) % n]!;

  return (
    <>
      <div className={`${swipeRow} w-full px-5 md:hidden`}>
        {photos.map((p) => (
          <Image key={p.url} src={p.url} alt={p.alt} width={p.width} height={p.height} sizes="240px" className="h-80 w-60 shrink-0 snap-start rounded-card object-cover" />
        ))}
      </div>

      <div className="hidden h-102 items-center justify-center gap-4 md:flex" aria-live="polite">
        {SLOTS.map((slot, i) => {
          const photo = at(i - 2);
          return (
            <div key={i} className={`shrink-0 overflow-hidden rounded-card transition-all duration-300 motion-reduce:transition-none ${slot}`}>
              <Image src={photo.url} alt={i === 2 ? photo.alt : ""} width={photo.width} height={photo.height} sizes="270px" className="size-full object-cover" />
            </div>
          );
        })}
      </div>

      <div className="hidden items-center gap-5 md:flex">
        <button
          type="button"
          aria-label={dict.previous}
          onClick={() => setIndex((i) => (i - 1 + n) % n)}
          className="flex size-12 cursor-pointer items-center justify-center rounded-full bg-white text-ink"
        >
          <ChevronLeftIcon className="size-5" />
        </button>
        <div className="flex items-center gap-2">
          {photos.map((p, i) => (
            <button
              key={p.url}
              type="button"
              aria-label={`${dict.show} ${i + 1}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={`h-2.5 cursor-pointer rounded-full transition-all motion-reduce:transition-none ${i === index ? "w-7 bg-ink" : "w-2.5 bg-dot"}`}
            />
          ))}
        </div>
        <button
          type="button"
          aria-label={dict.next}
          onClick={() => setIndex((i) => (i + 1) % n)}
          className="flex size-12 cursor-pointer items-center justify-center rounded-full bg-ink text-white"
        >
          <ChevronRightIcon className="size-5" />
        </button>
      </div>
    </>
  );
}
