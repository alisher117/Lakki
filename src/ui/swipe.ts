/**
 * Decisions for drag gestures, kept pure so they are tested without a browser.
 * Distances are CSS pixels, velocities pixels per millisecond (positive to the right).
 */

/** A flick at least this fast counts even when the drag was short. */
const FLICK_SPEED = 0.5;

/** Whether a dragged card is thrown off the deck (else it springs back): far enough, or flicked in the drag's direction. */
export function isThrown(dx: number, velocity: number, cardWidth: number): boolean {
  if (Math.abs(dx) >= cardWidth * 0.3) return true;
  return Math.abs(dx) >= 24 && Math.abs(velocity) >= FLICK_SPEED && Math.sign(velocity) === Math.sign(dx);
}

/**
 * How many photos a carousel drag moves (positive: forward, toward the photos on the right).
 * Dragging left moves forward; it snaps to the nearest photo, and a short flick still moves one.
 */
export function carouselSteps(dx: number, velocity: number, step: number): number {
  const steps = Math.round(-dx / step);
  if (steps !== 0) return steps;
  return isThrown(dx, velocity, step) ? -Math.sign(dx) : 0;
}

/** Tracks a pointer's recent movement to measure its velocity when it is released. */
export function velocityTracker() {
  let samples: { x: number; t: number }[] = [];
  return {
    add(x: number, t: number) {
      samples = [...samples.filter((s) => t - s.t < 100), { x, t }];
    },
    velocity(): number {
      const first = samples[0];
      const last = samples.at(-1);
      if (!first || !last || last.t === first.t) return 0;
      return (last.x - first.x) / (last.t - first.t);
    },
  };
}
