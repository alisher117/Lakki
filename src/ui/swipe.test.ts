import { describe, expect, it } from "vitest";
import { carouselSteps, isThrown, velocityTracker } from "./swipe";

describe("isThrown", () => {
  it("throws a card dragged far enough either way", () => {
    expect(isThrown(-100, 0, 320)).toBe(true);
    expect(isThrown(100, 0, 320)).toBe(true);
  });

  it("springs a short, slow drag back", () => {
    expect(isThrown(60, 0.1, 320)).toBe(false);
  });

  it("throws a short flick in the drag's direction, not against it", () => {
    expect(isThrown(40, 0.8, 320)).toBe(true);
    expect(isThrown(40, -0.8, 320)).toBe(false);
  });

  it("ignores a jitter however fast", () => {
    expect(isThrown(10, 2, 320)).toBe(false);
  });
});

describe("carouselSteps", () => {
  it("moves forward when dragged left and back when dragged right, snapping to the nearest photo", () => {
    expect(carouselSteps(-260, 0, 250)).toBe(1);
    expect(carouselSteps(-380, 0, 250)).toBe(2);
    expect(carouselSteps(270, 0, 250)).toBe(-1);
  });

  it("moves one photo on a short flick", () => {
    expect(carouselSteps(-40, -0.9, 250)).toBe(1);
    expect(carouselSteps(40, 0.9, 250)).toBe(-1);
  });

  it("stays put on a short, slow drag", () => {
    expect(carouselSteps(-40, -0.1, 250)).toBe(0);
  });
});

describe("velocityTracker", () => {
  it("measures the last 100 ms of movement", () => {
    const tracker = velocityTracker();
    tracker.add(0, 0);
    tracker.add(500, 50); // older than 100 ms by the end
    tracker.add(510, 200);
    tracker.add(560, 250);
    expect(tracker.velocity()).toBe(1);
  });

  it("is zero without movement", () => {
    expect(velocityTracker().velocity()).toBe(0);
  });
});
