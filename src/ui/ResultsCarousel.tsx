"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import type { ContentImage } from "@/content";
import type { Dictionary } from "@/i18n";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import { carouselSteps, velocityTracker } from "./swipe";

/**
 * Where a photo sits by its distance from the middle (0: the middle photo, 3 and 4: out of sight):
 * its centre's horizontal offset in pixels and its scale. Photos have the middle photo's size and are scaled down.
 */
const OFFSET_X = [0, 251, 442, 608, 760];
const SCALE = [1, 0.74, 0.56, 0.56, 0.56];
/** The distance between the middle photo and the next: how far a drag moves the carousel by one photo. */
const STEP = OFFSET_X[1]!;
const WINDOW = OFFSET_X.length - 1;

/** Before-and-after photos in a centred carousel: drag or swipe it, or use the arrows and dots. */
export function ResultsCarousel({ photos, dict }: { photos: readonly ContentImage[]; dict: Dictionary["results"] }) {
  // The position counts photos without wrapping around, so each rendered photo keeps its React key while the carousel
  // moves, and CSS animates it from one place to the next.
  const [position, setPosition] = useState(0);
  const [dragX, setDragX] = useState<number | null>(null);
  const gesture = useRef<{ id: number; x: number; y: number; dragging: boolean; tracker: ReturnType<typeof velocityTracker> } | null>(null);
  const justDragged = useRef(false);
  const n = photos.length;
  if (n === 0) return null;

  const current = wrap(position, n);
  const at = position - (dragX ?? 0) / STEP; // between two photos while dragging
  const shown = range(Math.floor(at) - WINDOW, Math.ceil(at) + WINDOW);
  const show = (index: number) => {
    let delta = wrap(index - current, n);
    if (delta > n / 2) delta -= n; // the shorter way round
    setPosition(position + delta);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    justDragged.current = false;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const tracker = velocityTracker();
    tracker.add(e.clientX, e.timeStamp);
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, dragging: false, tracker };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    if (!g.dragging) {
      if (Math.abs(e.clientY - g.y) > 10) gesture.current = null; // the page is scrolling
      if (!gesture.current || Math.abs(dx) < 6) return;
      g.dragging = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    g.tracker.add(e.clientX, e.timeStamp);
    setDragX(dx);
  };

  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = null;
    if (!g.dragging) return;
    justDragged.current = true;
    setPosition((p) => p + carouselSteps(e.clientX - g.x, g.tracker.velocity(), STEP));
    setDragX(null);
  };

  return (
    <>
      <div
        aria-live="polite"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClickCapture={(e) => {
          if (!justDragged.current) return;
          justDragged.current = false; // the end of a drag is not a click on a photo
          e.stopPropagation();
        }}
        className="relative isolate h-102 w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
      >
        {/* A photo that comes into the window fades in, so a jump of several photos does not pop. */}
        {shown.map((slot) => {
          const photo = photos[wrap(slot, n)]!;
          const offset = slot - at;
          const distance = Math.abs(Math.round(offset));
          const x = Math.sign(offset) * lookup(OFFSET_X, offset);
          return (
            <div
              key={slot}
              onClick={distance === 0 ? undefined : () => setPosition(slot)}
              style={{ transform: `translate(-50%, -50%) translateX(${x}px) scale(${lookup(SCALE, offset)})` }}
              className={`absolute top-1/2 left-1/2 h-100 w-67.5 overflow-hidden rounded-card starting:opacity-0 motion-reduce:transition-none ${
                dragX === null ? "transition duration-400 ease-out" : "transition-opacity duration-200"
              } ${
                distance === 0
                  ? "z-30 shadow-lift ring-3 ring-ink"
                  : distance === 1
                    ? "z-20"
                    : distance === 2
                      ? "z-10 opacity-55 max-lg:opacity-0"
                      : "pointer-events-none opacity-0"
              }`}
            >
              <Image
                src={photo.url}
                alt={distance === 0 ? photo.alt : ""}
                width={photo.width}
                height={photo.height}
                sizes="270px"
                draggable={false}
                className="size-full object-cover"
              />
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-5">
        <button
          type="button"
          aria-label={dict.previous}
          onClick={() => setPosition((p) => p - 1)}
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
              aria-current={i === current}
              onClick={() => show(i)}
              className={`h-2.5 cursor-pointer rounded-full transition-all motion-reduce:transition-none ${i === current ? "w-7 bg-ink" : "w-2.5 bg-dot"}`}
            />
          ))}
        </div>
        <button
          type="button"
          aria-label={dict.next}
          onClick={() => setPosition((p) => p + 1)}
          className="flex size-12 cursor-pointer items-center justify-center rounded-full bg-ink text-white"
        >
          <ChevronRightIcon className="size-5" />
        </button>
      </div>
    </>
  );
}

/** A value from a table indexed by distance, in between two entries for a fractional distance. */
function lookup(table: readonly number[], offset: number): number {
  const d = Math.min(Math.abs(offset), table.length - 1);
  const i = Math.floor(d);
  const a = table[i]!;
  const b = table[Math.min(i + 1, table.length - 1)]!;
  return a + (b - a) * (d - i);
}

function wrap(i: number, n: number): number {
  return ((i % n) + n) % n;
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, k) => from + k);
}
