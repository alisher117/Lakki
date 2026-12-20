"use client";

import { useSyncExternalStore } from "react";

/**
 * The service a visitor picked with a service card's "Book" link, so the booking form opens with it selected.
 * Lives in the booking module so the cards and the form don't need to know about each other.
 */
let chosen: string | null = null;
const listeners = new Set<() => void>();

export function chooseService(title: string) {
  chosen = title;
  listeners.forEach((l) => l());
}

export function useChosenService(): string | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => chosen,
    () => null,
  );
}
