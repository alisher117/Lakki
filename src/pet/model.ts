/**
 * Lakki's state: how happy, full and fresh it is, its mood, and what it says.
 * Pure TypeScript with no browser or three.js dependency; time, randomness and storage come in through options,
 * so tests drive it with a fake clock and an in-memory store. See CONTEXT.md for the vocabulary.
 */

export const petActions = ["pat", "feed", "play", "bath"] as const;
export type PetAction = (typeof petActions)[number];

/** Each stat runs from 5 to 100. */
export type PetStats = { happy: number; full: number; clean: number };
export type Mood = "happy" | "hungry" | "dirty" | "bored";

export type PetLines = {
  /** Lines Lakki picks from after each action. */
  actions: Readonly<Record<PetAction, readonly string[]>>;
  /** What Lakki says once when a stat runs low. */
  hints: Readonly<Record<Exclude<Mood, "happy">, string>>;
};

export type PetSnapshot = {
  readonly stats: PetStats;
  readonly mood: Mood;
  /** The current speech bubble line. */
  readonly line: string;
  /** The latest action with a counter, so the same action twice in a row is still a change; null before any. */
  readonly lastAction: { readonly kind: PetAction; readonly count: number } | null;
};

export type SavedPet = { stats: PetStats; savedAt: number };

/** Where Lakki's stats survive between visits. */
export interface PetStore {
  load(): SavedPet | null;
  save(pet: SavedPet): void;
}

export interface Pet {
  getSnapshot(): PetSnapshot;
  /** The snapshot before anything was loaded from the store: what the server renders. */
  getInitialSnapshot(): PetSnapshot;
  subscribe(listener: () => void): () => void;
  act(action: PetAction): void;
  /** Applies the time passed since the last update; call every few seconds. */
  tick(): void;
}

export type CreatePetOptions = {
  store: PetStore;
  lines: PetLines;
  greeting: string;
  now?: () => number;
  random?: () => number;
};

const MIN = 5;
const MAX = 100;
const LOW = 35;
const DEFAULT_STATS: PetStats = { happy: 80, full: 70, clean: 90 };
/** Seconds for each stat to drop by one point. */
const SECONDS_PER_POINT: PetStats = { happy: 40, full: 30, clean: 60 };

const EFFECTS: Record<PetAction, (s: PetStats) => PetStats> = {
  pat: (s) => ({ ...s, happy: s.happy + 12 }),
  feed: (s) => ({ ...s, full: s.full + 25, happy: s.happy + 4 }),
  play: (s) => ({ happy: s.happy + 15, full: s.full - 6, clean: s.clean - 5 }),
  bath: (s) => ({ ...s, clean: MAX, happy: s.happy - 3 }),
};

const clamp = (s: PetStats): PetStats => ({
  happy: Math.min(MAX, Math.max(MIN, s.happy)),
  full: Math.min(MAX, Math.max(MIN, s.full)),
  clean: Math.min(MAX, Math.max(MIN, s.clean)),
});

/** Stats after `ms` milliseconds without attention. */
export function decay(stats: PetStats, ms: number): PetStats {
  const seconds = Math.max(0, ms) / 1000;
  return clamp({
    happy: stats.happy - seconds / SECONDS_PER_POINT.happy,
    full: stats.full - seconds / SECONDS_PER_POINT.full,
    clean: stats.clean - seconds / SECONDS_PER_POINT.clean,
  });
}

/** Lakki is happy until a stat falls below 35; then the lowest stat names the mood. */
export function moodOf(stats: PetStats): Mood {
  const low = Math.min(stats.happy, stats.full, stats.clean);
  if (low >= LOW) return "happy";
  if (low === stats.full) return "hungry";
  if (low === stats.clean) return "dirty";
  return "bored";
}

export function createPet({ store, lines, greeting, now = Date.now, random = Math.random }: CreatePetOptions): Pet {
  const initial: PetSnapshot = { stats: DEFAULT_STATS, mood: moodOf(DEFAULT_STATS), line: greeting, lastAction: null };

  // Nothing reads the clock or the store until the pet is first used, so a server render (which only asks
  // for the initial snapshot) stays deterministic.
  let snapshot = initial;
  let updatedAt = 0;
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    const saved = store.load();
    updatedAt = now();
    const stats = saved ? decay(saved.stats, updatedAt - saved.savedAt) : DEFAULT_STATS;
    snapshot = { ...initial, stats, mood: moodOf(stats) };
  };
  let hinted = false;
  const listeners = new Set<() => void>();

  const commit = (next: PetSnapshot) => {
    snapshot = next;
    store.save({ stats: next.stats, savedAt: updatedAt });
    listeners.forEach((l) => l());
  };

  const pick = (options: readonly string[]) => options[Math.floor(random() * options.length) % options.length] ?? "";

  return {
    getSnapshot() {
      start();
      return snapshot;
    },
    getInitialSnapshot: () => initial,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    act(action) {
      start();
      const t = now();
      const stats = clamp(EFFECTS[action](decay(snapshot.stats, t - updatedAt)));
      updatedAt = t;
      hinted = false;
      commit({
        stats,
        mood: moodOf(stats),
        line: pick(lines.actions[action]),
        lastAction: { kind: action, count: (snapshot.lastAction?.count ?? 0) + 1 },
      });
    },
    tick() {
      start();
      const t = now();
      const stats = decay(snapshot.stats, t - updatedAt);
      updatedAt = t;
      const mood = moodOf(stats);
      let line = snapshot.line;
      if (mood !== "happy" && !hinted) {
        hinted = true;
        line = lines.hints[mood];
      }
      commit({ ...snapshot, stats, mood, line });
    },
  };
}

/** Keeps Lakki's stats in the visitor's browser. Storage failures (private mode, full quota) are ignored. */
export function localStoragePetStore(key = "lakki-pet"): PetStore {
  return {
    load() {
      try {
        const raw = typeof window === "undefined" ? null : window.localStorage.getItem(key);
        const value = raw ? (JSON.parse(raw) as Partial<SavedPet>) : null;
        const s = value?.stats;
        if (!s || typeof value?.savedAt !== "number" || ![s.happy, s.full, s.clean].every((n) => typeof n === "number")) return null;
        return { stats: clamp(s), savedAt: value.savedAt };
      } catch {
        return null;
      }
    },
    save(pet) {
      try {
        if (typeof window !== "undefined") window.localStorage.setItem(key, JSON.stringify(pet));
      } catch {
        /* storage unavailable */
      }
    },
  };
}

/** Keeps Lakki's stats in memory: for tests and for visitors whose browser blocks storage. */
export function memoryPetStore(initial: SavedPet | null = null): PetStore & { current: SavedPet | null } {
  const store = {
    current: initial,
    load: () => store.current,
    save: (pet: SavedPet) => {
      store.current = pet;
    },
  };
  return store;
}
