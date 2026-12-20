import { describe, expect, it } from "vitest";
import { createPet, decay, memoryPetStore, moodOf, type PetLines } from "./model";

const lines: PetLines = {
  actions: { pat: ["pat-a", "pat-b"], feed: ["feed"], play: ["play"], bath: ["bath"] },
  hints: { hungry: "hint-hungry", dirty: "hint-dirty", bored: "hint-bored" },
};

function setup(saved: Parameters<typeof memoryPetStore>[0] = null) {
  let t = 1_000_000;
  const clock = {
    now: () => t,
    advance: (ms: number) => {
      t += ms;
    },
  };
  const store = memoryPetStore(saved);
  const pet = createPet({ store, lines, greeting: "hello", now: clock.now, random: () => 0 });
  return { pet, store, clock };
}

describe("pet model", () => {
  it("starts content and greets", () => {
    const { pet } = setup();
    expect(pet.getSnapshot()).toMatchObject({ mood: "happy", line: "hello", lastAction: null });
  });

  it("applies actions, clamps stats and picks a line", () => {
    const { pet } = setup();
    pet.act("feed");
    pet.act("feed");
    const s = pet.getSnapshot();
    expect(s.stats.full).toBe(100);
    expect(s.line).toBe("feed");
    expect(s.lastAction).toEqual({ kind: "feed", count: 2 });
  });

  it("decays over time and says a hint once when a stat runs low", () => {
    const { pet, clock } = setup();
    pet.getSnapshot(); // shown on the page
    clock.advance(30 * 60 * 1000); // half an hour alone
    pet.tick();
    expect(pet.getSnapshot().mood).toBe("hungry");
    expect(pet.getSnapshot().line).toBe("hint-hungry");
    pet.act("pat");
    expect(pet.getSnapshot().line).toBe("pat-a");
    clock.advance(5000);
    pet.tick();
    expect(pet.getSnapshot().line).toBe("hint-hungry");
  });

  it("reads neither the clock nor the store until first used, so server renders stay deterministic", () => {
    let reads = 0;
    const pet = createPet({
      store: { load: () => (reads++, null), save: () => {} },
      lines,
      greeting: "hi",
      now: () => (reads++, 0),
    });
    expect(pet.getInitialSnapshot().line).toBe("hi");
    expect(reads).toBe(0);
    pet.getSnapshot();
    expect(reads).toBe(2);
  });

  it("restores saved stats and applies the time away", () => {
    const { pet } = setup({ stats: { happy: 50, full: 50, clean: 50 }, savedAt: 1_000_000 - 60_000 });
    const { stats } = pet.getSnapshot();
    expect(stats.full).toBeCloseTo(48);
    expect(stats.happy).toBeCloseTo(48.5);
  });

  it("saves after every change and keeps the server snapshot stable", () => {
    const { pet, store } = setup();
    pet.act("bath");
    expect(store.current?.stats.clean).toBe(100);
    expect(pet.getInitialSnapshot().lastAction).toBeNull();
  });

  it("notifies subscribers until they unsubscribe", () => {
    const { pet } = setup();
    let calls = 0;
    const off = pet.subscribe(() => calls++);
    pet.act("play");
    off();
    pet.act("play");
    expect(calls).toBe(1);
  });
});

describe("decay and mood", () => {
  it("never drops below 5", () => {
    expect(decay({ happy: 10, full: 10, clean: 10 }, 10 * 3600 * 1000)).toEqual({ happy: 5, full: 5, clean: 5 });
  });

  it("names the mood after the lowest stat", () => {
    expect(moodOf({ happy: 90, full: 20, clean: 80 })).toBe("hungry");
    expect(moodOf({ happy: 90, full: 80, clean: 20 })).toBe("dirty");
    expect(moodOf({ happy: 20, full: 80, clean: 80 })).toBe("bored");
    expect(moodOf({ happy: 40, full: 40, clean: 40 })).toBe("happy");
  });
});
