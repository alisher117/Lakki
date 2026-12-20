"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ComponentType, type SVGProps } from "react";
import type { HomePage } from "@/content";
import type { Dictionary } from "@/i18n";
import { BathIcon, BubbleShape, FeedIcon, FishShape, HeartShape, PatIcon, PlayIcon, StarShape } from "@/ui/icons";
import { button, text } from "@/ui/styles";
import { petActions, type PetAction } from "./model";
import { createPetScene, type PetScene } from "./scene";
import { usePet } from "./use-pet";

type Particle = { id: number; kind: "heart" | "fish" | "star" | "bubble"; left: number; top: number; delay: number };

const PARTICLES: Record<PetAction, { kind: Particle["kind"]; count: number; drop?: boolean }> = {
  pat: { kind: "heart", count: 5 },
  feed: { kind: "fish", count: 1, drop: true },
  play: { kind: "star", count: 6 },
  bath: { kind: "bubble", count: 9 },
};

const ACTION_ICONS: Record<PetAction, ComponentType<SVGProps<SVGSVGElement>>> = { pat: PatIcon, feed: FeedIcon, play: PlayIcon, bath: BathIcon };

const PARTICLE_SHAPES: Record<Particle["kind"], { Shape: ComponentType<SVGProps<SVGSVGElement>>; className: string }> = {
  heart: { Shape: HeartShape, className: "size-7 text-heart" },
  fish: { Shape: FishShape, className: "size-8 text-fish" },
  star: { Shape: StarShape, className: "size-7 text-star" },
  bubble: { Shape: BubbleShape, className: "size-7" },
};

type Props = { hero: HomePage["hero"]; pet: HomePage["pet"]; dict: Dictionary };

/** The hero: headline and booking links beside the interactive 3D Lakki, its speech bubble, buttons and mood card. */
export function PetHero({ hero, pet, dict }: Props) {
  const t = dict.pet;
  const { snapshot, act } = usePet({ actions: t.lines, hints: t.hints }, pet.greeting);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<PetScene | null>(null);
  const nextId = useRef(0);
  const [loaded, setLoaded] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);

  const perform = useCallback(
    (action: PetAction) => {
      act(action);
      sceneRef.current?.play(action);
      const { kind, count, drop } = PARTICLES[action];
      const width = stageRef.current?.clientWidth ?? 1000;
      const spread = Math.min(20, 20000 / width); // keep particles around the cat on wide screens
      const added = Array.from({ length: count }, (_, i) => ({
        id: ++nextId.current,
        kind,
        left: drop ? 50 : 50 - spread + Math.random() * spread * 2,
        top: drop ? 6 : 30 + Math.random() * 30,
        delay: i * 70,
      }));
      setParticles((list) => [...list, ...added].slice(-24));
      const ids = new Set(added.map((p) => p.id));
      window.setTimeout(() => setParticles((list) => list.filter((p) => !ids.has(p.id))), 1900);
    },
    [act],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let scene: PetScene;
    try {
      scene = createPetScene(canvas, { modelUrl: "/models/lakki.glb", reducedMotion: motion.matches, onRub: () => perform("pat") });
    } catch {
      return; // no WebGL: the poster stays
    }
    sceneRef.current = scene;
    scene.ready.then(() => setLoaded(true)).catch(() => {});
    const onMotion = (e: MediaQueryListEvent) => scene.setReducedMotion(e.matches);
    motion.addEventListener("change", onMotion);
    return () => {
      motion.removeEventListener("change", onMotion);
      scene.dispose();
      sceneRef.current = null;
    };
  }, [perform]);

  const meters = [
    { key: "happy", label: t.stats.happy, value: snapshot.stats.happy },
    { key: "full", label: t.stats.full, value: snapshot.stats.full },
    { key: "clean", label: t.stats.clean, value: snapshot.stats.clean },
  ] as const;

  return (
    <section aria-label={t.sectionLabel} className="relative flex flex-col items-center gap-1 pt-3 pb-10 md:pt-6 md:pb-16">
      {/* Headline: beside the cat on wide screens, above it otherwise */}
      <div className="w-full xl:absolute xl:inset-x-0 xl:top-101 xl:z-10 xl:-translate-y-1/2">
        <div className="mx-auto flex max-w-170 flex-col items-center gap-3 px-5 pt-3 text-center md:gap-4 xl:max-w-320 xl:items-start xl:px-8 xl:text-left">
          <p className={text.cap}>{hero.eyebrow}</p>
          <h1 className={`${text.display} xl:max-w-90`}>{hero.title}</h1>
          <p className={`${text.lead} xl:max-w-90`}>{hero.lead}</p>
          <div className="mt-1 flex flex-wrap justify-center gap-3">
            <a className={button.dark} href={hero.primaryCta.href}>
              {hero.primaryCta.label}
            </a>
            <a className={button.light} href={hero.secondaryCta.href}>
              {hero.secondaryCta.label}
            </a>
          </div>
        </div>
      </div>

      <div className="relative w-full">
        <p
          role="status"
          className="relative mx-auto mt-5 w-fit max-w-75 rounded-bubble bg-white px-4 py-3 text-center text-body-sm font-semibold text-ink shadow-bubble xl:absolute xl:top-24 xl:left-1/2 xl:z-10 xl:mt-0 xl:ml-47 xl:max-w-60 xl:text-left"
        >
          {snapshot.line}
          <span aria-hidden className="absolute -bottom-1.5 left-1/2 -ml-1.5 size-3.5 rotate-45 rounded-xs bg-white xl:bottom-4 xl:-left-1.5 xl:ml-0" />
        </p>

        <div ref={stageRef} onClick={() => perform("pat")} className="relative h-117 w-full cursor-pointer touch-pan-y md:h-150 xl:h-190">
          <Image
            src="/images/lakki-poster.png"
            alt=""
            width={453}
            height={536}
            priority
            className={`pointer-events-none absolute bottom-1/10 left-1/2 h-4/5 w-auto -translate-x-1/2 transition-opacity duration-400 sm:bottom-1/4 sm:h-5/8 md:bottom-1/5 md:h-2/3 ${loaded ? "opacity-0" : "opacity-100"}`}
          />
          <canvas ref={canvasRef} role="img" aria-label={t.canvasLabel} className="absolute inset-0 block size-full mask-b-from-90%" />
          {particles.map((p) => {
            const { Shape, className } = PARTICLE_SHAPES[p.kind];
            return (
              <span
                key={p.id}
                aria-hidden
                className={`pointer-events-none absolute -ml-4 motion-reduce:hidden ${p.kind === "fish" ? "animate-drop" : "animate-float"}`}
                style={{ left: `${p.left}%`, top: `${p.top}%`, animationDelay: `${p.delay}ms` }}
              >
                <Shape className={className} />
              </span>
            );
          })}
        </div>
      </div>

      <div className="relative z-10 -mt-6 flex w-full flex-col md:-mt-12 xl:-mt-32 items-stretch gap-4 px-5 md:w-auto md:flex-row md:flex-wrap md:items-center md:justify-center md:gap-5">
        <div className="flex justify-between gap-1 rounded-card border border-white bg-white/75 px-3 py-3 backdrop-blur-md md:justify-center md:gap-6 md:rounded-full md:px-7">
          {petActions.map((action) => {
            const Icon = ACTION_ICONS[action];
            return (
              <button
                key={action}
                type="button"
                onClick={() => perform(action)}
                aria-label={t.actionLabels[action]}
                className="group flex min-w-15 cursor-pointer flex-col items-center gap-1.5 text-cap font-bold tracking-normal text-ink focus-visible:outline-none md:text-small"
              >
                <span className="flex size-13 items-center justify-center rounded-full border-2 border-petal bg-white transition group-hover:border-ink group-hover:bg-ink group-hover:text-white group-focus-visible:outline-3 group-focus-visible:outline-offset-2 group-focus-visible:outline-berry group-active:scale-92 motion-reduce:transition-none">
                  <Icon />
                </span>
                {t.actions[action]}
              </button>
            );
          })}
        </div>

        <div role="group" aria-label={t.statusLabel} className="flex flex-col gap-2 rounded-card border border-white bg-white/75 px-5 py-3 backdrop-blur-md md:min-w-60">
          <div className="flex items-center justify-between gap-3">
            <span className={text.small}>{pet.name}</span>
            <span className="rounded-full bg-blush-soft px-2.5 py-1 text-cap font-bold text-berry">{t.moods[snapshot.mood]}</span>
          </div>
          {meters.map((m) => (
            <div key={m.key} className="grid grid-cols-3 items-center gap-2.5 text-cap font-semibold text-plum">
              <span>{m.label}</span>
              <span
                role="meter"
                aria-label={m.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(m.value)}
                className="col-span-2 block h-2 overflow-hidden rounded-full bg-petal"
              >
                <span className="block h-full rounded-full bg-berry transition-all duration-400 motion-reduce:transition-none" style={{ width: `${Math.round(m.value)}%` }} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
