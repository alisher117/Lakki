"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPet, localStoragePetStore, type PetLines } from "./model";

/** Lakki's live state for a client component: stats decay every 5 s and survive reloads in localStorage. */
export function usePet(lines: PetLines, greeting: string) {
  const [pet] = useState(() => createPet({ store: localStoragePetStore(), lines, greeting }));
  const snapshot = useSyncExternalStore(pet.subscribe, pet.getSnapshot, pet.getInitialSnapshot);

  useEffect(() => {
    const id = window.setInterval(() => pet.tick(), 5000);
    return () => window.clearInterval(id);
  }, [pet]);

  return { snapshot, act: pet.act };
}
