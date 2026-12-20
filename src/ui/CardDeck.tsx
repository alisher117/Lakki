"use client";

import { Children, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { isThrown, velocityTracker } from "./swipe";

type Props = {
  children: ReactNode;
  /** Classes for the grid the cards form from `md` up, such as its columns and gap. */
  gridClassName: string;
  /** Label of a dot under the deck, followed by the card's number. */
  showLabel: string;
};

/** Where the top card is while a visitor drags it, or flies it off; null while the deck rests. */
type Motion = { dx: number; settling: boolean };

const SETTLE_MS = 300;
/** About a phone card's width: how far a drag goes before the next card is at full size. */
const CARD_WIDTH = 320;

/**
 * Cards in a deck on phones: only the top card shows; drag it away either way and the next one takes its place
 * (the last card is followed by the first). From `md` up the cards sit side by side in a grid instead.
 */
export function CardDeck({ children, gridClassName, showLabel }: Props) {
  const cards = Children.toArray(children);
  const n = cards.length;
  const [top, setTop] = useState(0);
  const [motion, setMotion] = useState<Motion | null>(null);
  const gesture = useRef<{ id: number; x: number; y: number; dragging: boolean; tracker: ReturnType<typeof velocityTracker> } | null>(null);
  const justDragged = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const settle = (then: () => void) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(then, reducedMotion() ? 0 : SETTLE_MS);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    justDragged.current = false;
    if (motion?.settling || window.matchMedia("(min-width: 48rem)").matches) return; // a grid from md up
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
      if (!gesture.current || Math.abs(dx) < 8) return;
      g.dragging = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    g.tracker.add(e.clientX, e.timeStamp);
    setMotion({ dx, settling: false });
  };

  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = null;
    if (!g.dragging) return;
    justDragged.current = true;
    const dx = e.clientX - g.x;
    const width = e.currentTarget.clientWidth;
    if (isThrown(dx, g.tracker.velocity(), width)) {
      setMotion({ dx: Math.sign(dx) * width * 1.4, settling: true });
      settle(() => {
        setTop((t) => (t + 1) % n);
        setMotion(null);
      });
    } else {
      setMotion({ dx: 0, settling: true });
      settle(() => setMotion(null));
    }
  };

  return (
    <div>
      <div className={`isolate grid grid-cols-1 ${gridClassName}`}>
        {cards.map((card, i) => {
          const place = (i - top + n) % n; // 0: the top card, 1: the one under it
          const shown = place === 0 || (place === 1 && motion !== null);
          const progress = motion ? Math.min(1, Math.abs(motion.dx) / CARD_WIDTH) : 0;
          const style =
            place === 0 && motion
              ? { transform: `translateX(${motion.dx}px) rotate(${motion.dx / 24}deg)` }
              : place === 1 && motion
                ? { transform: `scale(${0.94 + 0.06 * progress})` }
                : undefined;
          return (
            <div
              key={i}
              onPointerDown={place === 0 ? onPointerDown : undefined}
              onPointerMove={place === 0 ? onPointerMove : undefined}
              onPointerUp={place === 0 ? onPointerEnd : undefined}
              onPointerCancel={place === 0 ? onPointerEnd : undefined}
              onClickCapture={(e) => {
                if (!justDragged.current) return;
                justDragged.current = false; // a drag that ends on a link is not a click
                e.preventDefault();
                e.stopPropagation();
              }}
              style={style}
              className={`flex max-md:col-start-1 max-md:row-start-1 max-md:touch-pan-y ${
                place === 0 ? "max-md:z-20" : place === 1 ? "max-md:z-10" : ""
              } ${shown ? "" : "max-md:invisible"} ${motion && !motion.settling ? "select-none" : "transition-transform duration-300 ease-out motion-reduce:transition-none"}`}
            >
              {card}
            </div>
          );
        })}
      </div>
      {n > 1 && (
        <div className="mt-5 flex items-center justify-center gap-2 md:hidden">
          {cards.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`${showLabel} ${i + 1}`}
              aria-current={i === top}
              onClick={() => {
                window.clearTimeout(timer.current);
                setMotion(null);
                setTop(i);
              }}
              className={`h-2.5 cursor-pointer rounded-full transition-all motion-reduce:transition-none ${i === top ? "w-7 bg-ink" : "w-2.5 bg-dot"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function reducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
