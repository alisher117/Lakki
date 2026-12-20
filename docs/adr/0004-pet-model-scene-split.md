# 4. Lakki is a pure model plus a three.js scene

Date: 2026-12-20 · Status: accepted

## Context
Lakki's behaviour (stats, decay, moods, lines) and Lakki's rendering (bones, clips, eyelids) change for different reasons, and the rendering cannot run in tests.

## Decision
`src/pet/model.ts` holds all state rules behind a small interface (`getSnapshot`, `subscribe`, `act`, `tick`) with injectable clock, randomness and `PetStore`. It reads neither clock nor store until first used, so server renders are deterministic under Cache Components. `src/pet/scene.ts` only plays clips and tracks the pointer; it reports rubs through `onRub`. `PetHero` connects them: one action call updates the model and plays the clip.

Scene details worth keeping: the AnimationMixer skips writing unchanged bones, so the scene restores its last mixer output for spine and head before adding look offsets; lights use physical intensities (×π) for three r155+.

## Consequences
Every stat rule is unit-tested without WebGL. If WebGL is missing, the poster image stays and the buttons still work.
