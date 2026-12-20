import {
  AnimationAction,
  AnimationMixer,
  Box3,
  CanvasTexture,
  CircleGeometry,
  Color,
  DirectionalLight,
  Euler,
  Group,
  HemisphereLight,
  LinearSRGBColorSpace,
  LoopOnce,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  RingGeometry,
  Scene,
  SkinnedMesh,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  type AnimationClip,
  type Bone,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { PetAction } from "./model";

/**
 * The 3D Lakki on a canvas: loads the rigged model, plays its clips, turns the head toward the pointer,
 * blinks, and reports when a visitor rubs the cat. Everything three.js stays inside this module.
 *
 * The model (public/models/lakki.glb) has bones root, spine, head, earL/earR, tail1-3, pawL/pawR and clips
 * idle (loops), pat, feed, play and bath; it is built by scripts/rig/lakki_rig.py in Blender.
 */
export interface PetScene {
  /** Resolves once the model is on screen; rejects if it can't load (keep showing the poster). */
  readonly ready: Promise<void>;
  play(action: PetAction): void;
  setReducedMotion(reduced: boolean): void;
  dispose(): void;
}

export type PetSceneOptions = {
  modelUrl: string;
  reducedMotion: boolean;
  /** Called when a visitor rubs the cat with a mouse or a finger. */
  onRub?: () => void;
};

/** Portrait framing: the width of the scene, in model units, that fits across the stage (the cat is about 0.4 wide). */
const PORTRAIT_FRAME_WIDTH = 0.52;
/**
 * Portrait framing: where the cat's feet (at height 0) appear, as a share of the stage's height from the top. Kept fixed
 * so a taller stage adds room above the ears, where clips like play lift the head, rather than below the paws.
 */
const PORTRAIT_FEET_AT = 0.87;
/** How far the camera sits above the point it aims at, for a slightly top-down view. */
const PORTRAIT_CAMERA_RISE = 0.26;

// Eye centres on the painted texture, in the model's own units (measured on the mesh).
const EYES: readonly [number, number][] = [
  [-0.0573, 0.3393],
  [0.0551, 0.337],
];
const EYE_SURFACE_Z = 0.2575;
const LID_RADIUS = 0.044;
const LID_FUR = "#9C9D9D";
const LASH = 0x3b3337;

/** three.js r155+ lights are physically based; these reproduce the design's look made with legacy lighting. */
const legacy = (hex: number) => new Color().setRGB(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255, LinearSRGBColorSpace);

type Lid = { disc: Mesh; lash: Mesh; arc: Mesh; base: Float32Array };

export function createPetScene(canvas: HTMLCanvasElement, options: PetSceneOptions): PetScene {
  let reduced = options.reducedMotion;
  let disposed = false;

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.01, 20);
  scene.add(new HemisphereLight(legacy(0xffffff), legacy(0xf4a6c8), 1.15 * Math.PI));
  const key = new DirectionalLight(legacy(0xffffff), 0.9 * Math.PI);
  key.position.set(-1, 2, 2);
  scene.add(key);
  const rim = new DirectionalLight(legacy(0xffe0ef), 0.5 * Math.PI);
  rim.position.set(1.5, 1, -1);
  scene.add(rim);

  const shadow = new Mesh(new PlaneGeometry(0.5, 0.5), new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  scene.add(shadow);

  const pivot = new Group();
  scene.add(pivot);

  // --- framing ---
  // Wide stages keep the camera at a fixed distance, so the cat keeps its height. Portrait stages (phones) frame the cat
  // by width instead, so it fills most of the screen, and aim lower, so it stands near the buttons under the stage.
  const stage = canvas.parentElement ?? canvas;
  const tanHalfFov = Math.tan((camera.fov * Math.PI) / 360);
  const fit = () => {
    const w = stage.clientWidth || 1;
    const h = stage.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (camera.aspect < 1) {
      const distance = PORTRAIT_FRAME_WIDTH / (2 * tanHalfFov * camera.aspect);
      // Raise the camera until the feet sit at PORTRAIT_FEET_AT: the angle down to them is the camera's own tilt
      // plus their angle below the middle of the view.
      const tilt = Math.atan(PORTRAIT_CAMERA_RISE / distance);
      const feetBelowMiddle = Math.atan((2 * PORTRAIT_FEET_AT - 1) * tanHalfFov);
      const height = distance * Math.tan(tilt + feetBelowMiddle);
      camera.position.set(0, height, distance);
      camera.lookAt(0, height - PORTRAIT_CAMERA_RISE, 0);
    } else {
      camera.position.set(0, 0.5, 1.5);
      camera.lookAt(0, 0.2, 0);
    }
    camera.updateProjectionMatrix();
  };
  fit();
  const resizeObserver = new ResizeObserver(fit);
  resizeObserver.observe(stage);

  let visible = true;
  const intersection = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
  });
  intersection.observe(stage);

  // --- state filled in when the model loads ---
  let mixer: AnimationMixer | null = null;
  let idle: AnimationAction | null = null;
  let current: AnimationAction | null = null;
  const clips = new Map<string, AnimationClip>();
  const bones: Record<string, Bone> = {};
  // The mixer skips writing a bone whose sampled value hasn't changed, so its last output is kept here
  // to undo each frame's look offset before the next frame.
  const base: { spine?: Quaternion; head?: Quaternion } = {};
  const lids: Lid[] = [];
  let rootY0 = 0;

  // --- look and blink ---
  const look = { yaw: 0, pitch: 0, targetYaw: 0, targetPitch: 0, weight: 1 };
  const blink = { value: 0, timer: 0, nextIn: 2.5 };
  const tmp = { q1: new Quaternion(), q2: new Quaternion(), q3: new Quaternion(), e: new Euler(0, 0, 0, "YXZ"), v: new Vector3() };

  // --- rubbing ---
  const rub = { distance: 0, lastAt: 0, x: null as number | null, y: null as number | null };

  const onPointerDown = (e: PointerEvent) => {
    rub.x = e.clientX;
    rub.y = e.clientY;
  };
  const onPointerMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.45;
    const nx = clampUnit((e.clientX - cx) / Math.max(200, window.innerWidth / 2));
    const ny = clampUnit((e.clientY - cy) / Math.max(200, window.innerHeight / 2));
    look.targetYaw = nx * 0.9;
    // Looking down hides the face behind the forehead, so the cat looks down less than up.
    look.targetPitch = ny > 0 ? ny * 0.25 : ny * 0.5;

    const zone = Math.max(rect.width * 0.18, Math.min(rect.width * 0.45, 180));
    const onCat = e.clientX > cx - zone && e.clientX < cx + zone && e.clientY > rect.top + rect.height * 0.08 && e.clientY < rect.bottom;
    if (onCat) {
      const px = rub.x ?? e.clientX;
      const py = rub.y ?? e.clientY;
      rub.distance += Math.min(120, Math.hypot(e.clientX - px, e.clientY - py));
      const need = e.pointerType === "mouse" ? 700 : 320;
      const t = performance.now();
      if (rub.distance > need && t - rub.lastAt > 1200) {
        rub.distance = 0;
        rub.lastAt = t;
        options.onRub?.();
      }
    } else {
      rub.distance = 0;
    }
    rub.x = e.clientX;
    rub.y = e.clientY;
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });

  // --- loading ---
  const ready = new GLTFLoader().loadAsync(options.modelUrl).then((gltf) => {
    if (disposed) return;
    const model = gltf.scene;
    const box = new Box3().setFromObject(model);
    model.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.max.z - 0.22));
    pivot.add(model);

    let skinned: SkinnedMesh | null = null;
    model.traverse((o: Object3D) => {
      if ((o as Bone).isBone) bones[o.name] = o as Bone;
      if ((o as SkinnedMesh).isSkinnedMesh && !skinned) skinned = o as SkinnedMesh;
      if ((o as Mesh).isMesh) o.frustumCulled = false;
    });

    mixer = new AnimationMixer(model);
    gltf.animations.forEach((clip) => clips.set(clip.name, clip));
    const idleClip = clips.get("idle");
    if (idleClip) {
      idle = mixer.clipAction(idleClip);
      idle.play();
    }
    mixer.addEventListener("finished", (e) => {
      if (e.action !== current) return;
      current = null;
      e.action.fadeOut(0.25);
      if (idle) {
        idle.enabled = true;
        idle.setEffectiveWeight(1);
        idle.fadeIn(0.25);
      }
    });

    pivot.updateMatrixWorld(true);
    if (bones.spine) base.spine = bones.spine.quaternion.clone();
    if (bones.head) base.head = bones.head.quaternion.clone();
    if (bones.root) rootY0 = bones.root.getWorldPosition(new Vector3()).y;
    if (bones.head && skinned) lids.push(...makeLids(model, bones.head, skinned));
  });

  // --- frame loop ---
  let last = 0;
  let raf = requestAnimationFrame(function frame(now: number) {
    raf = requestAnimationFrame(frame);
    if (!visible || document.hidden) {
      last = 0;
      return;
    }
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;

    const k = reduced ? 1 : 1 - Math.pow(0.0001, dt);
    look.yaw += (look.targetYaw - look.yaw) * k;
    look.pitch += (look.targetPitch - look.pitch) * k;

    const { spine, head, root } = bones;
    if (spine && base.spine) spine.quaternion.copy(base.spine);
    if (head && base.head) head.quaternion.copy(base.head);
    if (mixer && !reduced) mixer.update(dt);
    if (spine && base.spine) base.spine.copy(spine.quaternion);
    if (head && base.head) base.head.copy(head.quaternion);

    // While a clip plays, the pointer only steers a little so the clip reads clearly.
    look.weight += ((current && !reduced ? 0.35 : 1) - look.weight) * Math.min(1, dt * 6);
    pivot.rotation.set(0, look.yaw * 0.15 * look.weight, 0);
    pivot.updateMatrixWorld(true);
    turn(spine, look.yaw * 0.25 * look.weight, look.pitch * 0.25 * look.weight);
    turn(head, look.yaw * 0.6 * look.weight, look.pitch * 0.75 * look.weight);

    updateLids(dt);

    if (root) {
      root.getWorldPosition(tmp.v);
      shadow.scale.setScalar(Math.max(0.5, 1 - Math.max(0, tmp.v.y - rootY0) * 3));
    }
    renderer.render(scene, camera);
  });

  /** Rotates a bone about its own pivot by a world-space yaw and pitch, on top of the clip's pose. */
  function turn(bone: Bone | undefined, yaw: number, pitch: number) {
    if (!bone?.parent) return;
    bone.parent.getWorldQuaternion(tmp.q1);
    tmp.q3.copy(tmp.q1).invert();
    tmp.e.set(pitch, yaw, 0, "YXZ");
    tmp.q2.setFromEuler(tmp.e).premultiply(tmp.q3).multiply(tmp.q1);
    bone.quaternion.premultiply(tmp.q2);
    bone.updateMatrixWorld(true);
  }

  /** Blinks now and then; eyes shut while patted or shaking, half shut while chewing. */
  function updateLids(dt: number) {
    if (!lids.length) return;
    blink.nextIn -= dt;
    if (blink.nextIn <= 0) {
      blink.timer = 0.16;
      blink.nextIn = 2.5 + Math.random() * 3.5;
    }
    blink.timer = Math.max(0, blink.timer - dt);
    const name = current?.getClip().name ?? "";
    const t = current?.time ?? 0;
    let target = blink.timer > 0 && !reduced ? 1 : 0;
    if (name === "pat") target = t < 1.4 ? 0.95 : 0.4;
    else if (name === "feed" && t > 0.85 && t < 2.05) target = 0.5;
    else if (name === "bath" && t > 0.12 && t < 1.45) target = 1;
    else if (name === "play") target = 0;
    blink.value += (target - blink.value) * Math.min(1, dt * 22);

    const v = blink.value;
    const shut = v > 0.9;
    for (const lid of lids) {
      lid.disc.visible = v > 0.03;
      lid.arc.visible = shut;
      lid.lash.visible = v > 0.03 && !shut;
      if (!lid.disc.visible) continue;
      // The lid's edge sits at height `cut`; everything below it folds up onto the edge.
      const cut = shut ? -LID_RADIUS : LID_RADIUS - (v / 0.9) * 2 * LID_RADIUS;
      const half = Math.sqrt(Math.max(0, LID_RADIUS * LID_RADIUS - cut * cut));
      const pos = lid.disc.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = lid.base[i * 3 + 1];
        const x = lid.base[i * 3];
        if (y < cut) pos.setXY(i, Math.max(-half, Math.min(half, x)), cut);
        else pos.setXY(i, x, y);
      }
      pos.needsUpdate = true;
      lid.lash.position.y = cut;
      lid.lash.scale.x = Math.max(0.001, half * 2);
    }
  }

  return {
    ready,
    play(action) {
      const clip = clips.get(action);
      if (!mixer || !clip || reduced) return;
      const next = mixer.clipAction(clip);
      if (current && current !== next) current.fadeOut(0.15);
      if (idle?.enabled) idle.fadeOut(0.15);
      next.reset();
      next.setLoop(LoopOnce, 1);
      next.clampWhenFinished = true;
      next.setEffectiveWeight(1);
      next.fadeIn(0.15);
      next.play();
      current = next;
    },
    setReducedMotion(value) {
      reduced = value;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      resizeObserver.disconnect();
      intersection.disconnect();
      scene.traverse((o) => {
        const mesh = o as Mesh;
        mesh.geometry?.dispose();
        const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
        materials.forEach((m) => {
          (m as MeshStandardMaterial).map?.dispose();
          m.dispose();
        });
      });
      renderer.dispose();
    },
  };
}

const clampUnit = (n: number) => Math.max(-1, Math.min(1, n));

function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const gradient = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(120,30,70,0.26)");
  gradient.addColorStop(0.6, "rgba(120,30,70,0.08)");
  gradient.addColorStop(1, "rgba(120,30,70,0)");
  g.fillStyle = gradient;
  g.fillRect(0, 0, 128, 128);
  const texture = new CanvasTexture(c);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Fur-coloured discs over the painted eyes, a lash line for the lid's edge, and a "^" for happy closed eyes. */
function makeLids(model: Object3D, head: Bone, skinned: SkinnedMesh): Lid[] {
  const fc = document.createElement("canvas");
  fc.width = fc.height = 128;
  const g = fc.getContext("2d")!;
  g.fillStyle = LID_FUR;
  g.fillRect(0, 0, 128, 128);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.lineCap = "round";
  for (let i = 0; i < 260; i++) {
    const x = rnd() * 128;
    const y = rnd() * 128;
    const len = 3 + rnd() * 5;
    const a = Math.PI / 2 + (rnd() - 0.5) * 0.7;
    g.strokeStyle = rnd() < 0.55 ? "rgba(206,207,209,0.22)" : "rgba(120,121,124,0.18)";
    g.lineWidth = 1 + rnd();
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }
  // soft rim so the disc melts into the fur around the eye
  const rimGradient = g.createRadialGradient(64, 64, 56, 64, 64, 64);
  rimGradient.addColorStop(0, "rgba(0,0,0,1)");
  rimGradient.addColorStop(1, "rgba(0,0,0,0)");
  g.globalCompositeOperation = "destination-in";
  g.fillStyle = rimGradient;
  g.fillRect(0, 0, 128, 128);
  const fur = new CanvasTexture(fc);
  fur.colorSpace = SRGBColorSpace;

  const source = skinned.material as MeshStandardMaterial;
  const lidMaterial = new MeshStandardMaterial({ map: fur, transparent: true, roughness: source.roughness ?? 1, metalness: source.metalness ?? 0 });
  const lineMaterial = new MeshBasicMaterial({ color: LASH });
  // Lids are laid out in the model's own axes, whatever pose the head and body are in right now.
  const toHeadFrame = head.getWorldQuaternion(new Quaternion()).invert().multiply(model.getWorldQuaternion(new Quaternion()));

  return EYES.map(([x, y]) => {
    const geometry = new CircleGeometry(LID_RADIUS, 40);
    const holder = new Group();
    holder.position.copy(head.worldToLocal(model.localToWorld(new Vector3(x, y, EYE_SURFACE_Z))));
    holder.quaternion.copy(toHeadFrame);
    const disc = new Mesh(geometry, lidMaterial);
    const lash = new Mesh(new PlaneGeometry(1, 0.0032), lineMaterial);
    lash.position.z = 0.0006;
    const arc = new Mesh(new RingGeometry(0.028, 0.0315, 24, 1, Math.PI / 2 - 0.85, 1.7), lineMaterial);
    arc.position.set(0, -0.014, 0.0006);
    disc.visible = lash.visible = arc.visible = false;
    holder.add(disc, lash, arc);
    head.add(holder);
    return { disc, lash, arc, base: Float32Array.from(geometry.attributes.position.array) };
  });
}
