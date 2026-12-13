import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { drawSolicitation } from "./screen";
import { skyFragment, skyVertex, shaftFragment, shaftVertex } from "./shaders";

/**
 * The desk by the window, Lucknow, from 3 PM. Modelled in Blender from
 * code (tools/creative/build_room.py) with CC0 models and textures from
 * Poly Haven and a CC0 figure from Quaternius; lit here, in real time,
 * so the same room can carry the whole night later.
 */

export type RoomScene = {
  /** Story time in minutes after midnight, the active beat, and progress through the chapter. */
  setStory: (minutes: number, beat: number, t: number) => void;
  /** Pointer in -1..1. The camera leans toward it. */
  setPointer: (x: number, y: number) => void;
  setPaused: (paused: boolean) => void;
  /** Where the sun is on screen, for the hand-off from the HTML dot. */
  sunScreenPosition: () => { x: number; y: number } | null;
  revealSun: () => void;
  dispose: () => void;
};

type Options = {
  reducedMotion: boolean;
  paused: boolean;
  onProgress: (p: number) => void;
};

const MODELS = "/creative/models";

/** Camera shots, one per beat (positions and targets in metres, Y up).
 *  fov is the HORIZONTAL field of view, so narrow screens see the same width. */
const SHOTS: { pos: [number, number, number]; target: [number, number, number]; fov: number }[] = [
  { pos: [2.6, 1.55, 1.95], target: [-0.7, 1.05, -0.45], fov: 74 }, // 3:00 PM, the room
  { pos: [1.65, 1.6, 1.25], target: [-1.7, 1.55, 0.1], fov: 58 }, // the city, the kite
  { pos: [0.55, 1.3, 0.45], target: [-0.64, 0.9, -0.72], fov: 56 }, // he opens the laptop
  { pos: [-0.36, 1.12, -0.18], target: [-0.64, 0.92, -0.86], fov: 46 }, // the asks, on screen
  { pos: [2.2, 1.5, 1.7], target: [-0.5, 1.0, -0.7], fov: 68 }, // his job is to answer
  { pos: [1.7, 1.2, 0.25], target: [0.3, 0.85, -1.1], fov: 62 }, // his shadow on the wall
  { pos: [2.7, 1.62, 2.1], target: [-0.85, 1.05, -0.4], fov: 76 }, // later; the sun lower
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export async function createRoom(canvas: HTMLCanvasElement, options: Options): Promise<RoomScene> {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const haze = new THREE.Color("#efcf9c");
  scene.fog = new THREE.FogExp2(haze, 0.034);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 400);

  /* ── Load ─────────────────────────────────────────────────────── */
  const manager = new THREE.LoadingManager();
  const loader = new GLTFLoader(manager);
  loader.setMeshoptDecoder(MeshoptDecoder);
  const loaded: Record<string, number> = {};
  const totals: Record<string, number> = {};
  const report = () => {
    const sum = Object.values(totals).reduce((a, b) => a + b, 0) || 1;
    const got = Object.keys(totals).reduce((a, k) => a + Math.min(loaded[k] ?? 0, totals[k]), 0);
    options.onProgress(Math.min(0.92, got / sum));
  };
  const load = (file: string, guess: number) =>
    new Promise<import("three/addons/loaders/GLTFLoader.js").GLTF>((resolve, reject) => {
      totals[file] = guess;
      loader.load(
        `${MODELS}/${file}`,
        resolve,
        (event) => {
          if (event.lengthComputable) totals[file] = event.total;
          loaded[file] = event.loaded;
          report();
        },
        reject,
      );
    });

  const [roomGltf, figureGltf] = await Promise.all([load("room.glb", 3_000_000), load("figure.glb", 900_000)]);
  const room = roomGltf.scene;
  scene.add(room);

  const byName = (name: string) => room.getObjectByName(name);

  room.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.castShadow = true;
      object.receiveShadow = true;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const m of materials) {
        if (m instanceof THREE.MeshStandardMaterial && m.map) m.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
      }
    }
  });

  // Glass and the curtain let light through: they shouldn't throw solid shadows.
  ["Chai_Cup", "Curtain"].forEach((name) => {
    byName(name)?.traverse((o) => {
      if (o instanceof THREE.Mesh) o.castShadow = name !== "Chai_Cup";
    });
  });
  // Far scenery doesn't need shadows; it's lit by haze.
  room.traverse((o) => {
    if (o instanceof THREE.Mesh && o.getWorldPosition(new THREE.Vector3()).x < -4) {
      o.castShadow = false;
      o.receiveShadow = false;
    }
  });

  /* ── Sky and sun ──────────────────────────────────────────────── */
  const skyUniforms = {
    uZenith: { value: new THREE.Color("#cfd8d4") },
    uHorizon: { value: new THREE.Color("#f4dcb0") },
    uSunColor: { value: new THREE.Color("#ffb46a") },
    uSunDir: { value: new THREE.Vector3(-1, 0.3, 0.2).normalize() },
    uGlow: { value: 1 },
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(300, 48, 24),
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      vertexShader: skyVertex,
      fragmentShader: skyFragment,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    }),
  );
  scene.add(sky);

  // The sun is the main site's orange dot, exactly: untouched by tone
  // mapping, so the hand-off from the HTML dot doesn't change colour.
  const sunDisc = new THREE.Mesh(
    new THREE.CircleGeometry(3.2, 48),
    new THREE.MeshBasicMaterial({ color: "#ff7922", fog: false, transparent: true, opacity: 0, toneMapped: false }),
  );
  const haloTexture = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(255,170,90,0.9)");
    grad.addColorStop(0.25, "rgba(255,150,70,0.35)");
    grad.addColorStop(1, "rgba(255,140,60,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 26),
    new THREE.MeshBasicMaterial({ map: haloTexture, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }),
  );
  sunDisc.add(halo);
  halo.position.z = -0.1;
  scene.add(sunDisc);

  /* ── Light ────────────────────────────────────────────────────── */
  const sunLight = new THREE.DirectionalLight("#ffd2a0", 7.2);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  sunLight.shadow.bias = -0.0004;
  sunLight.shadow.normalBias = 0.025;
  sunLight.shadow.radius = 3;
  const sc = sunLight.shadow.camera;
  sc.left = -3.2;
  sc.right = 3.2;
  sc.top = 3.2;
  sc.bottom = -3.2;
  sc.near = 0.5;
  sc.far = 20;
  scene.add(sunLight, sunLight.target);
  const sunTarget = byName("SunTarget")?.getWorldPosition(new THREE.Vector3()) ?? new THREE.Vector3(-0.4, 0.9, -0.8);
  sunLight.target.position.copy(sunTarget);

  const hemi = new THREE.HemisphereLight("#ffe2b8", "#7a4e2c", 0.95);
  scene.add(hemi);
  const bounce = new THREE.PointLight("#ffc07a", 3.2, 6, 1.6);
  bounce.position.set(-0.6, 0.4, -0.3);
  scene.add(bounce);

  /* ── The shaft of light through the grille, and dust in it ─────── */
  const shaftUniforms = { uTime: { value: 0 }, uStrength: { value: 0.22 }, uColor: { value: new THREE.Color("#ffd9a8") } };
  const shaft = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.ShaderMaterial({
      uniforms: shaftUniforms,
      vertexShader: shaftVertex,
      fragmentShader: shaftFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    }),
  );
  scene.add(shaft);

  const dustCount = small ? 220 : 520;
  const dustGeometry = new THREE.BufferGeometry();
  const dustPositions = new Float32Array(dustCount * 3);
  const dustSeeds = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = Math.random();
    dustPositions[i * 3 + 1] = Math.random();
    dustPositions[i * 3 + 2] = Math.random();
    dustSeeds[i] = Math.random();
  }
  dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
  const dust = new THREE.Points(
    dustGeometry,
    new THREE.PointsMaterial({
      color: "#fff1d6",
      size: small ? 0.008 : 0.006,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    }),
  );
  scene.add(dust);

  /* ── The laptop screen shows the solicitation ─────────────────── */
  const screenCanvas = drawSolicitation(0);
  const screenTexture = new THREE.CanvasTexture(screenCanvas);
  screenTexture.colorSpace = THREE.SRGBColorSpace;
  // The laptop's display is its own material ("classic_laptop_screen"):
  // swap in the canvas, unlit, so it glows like a screen.
  const screenMaterial = new THREE.MeshBasicMaterial({ map: screenTexture, toneMapped: false, color: "#1b1c1f" });
  room.updateMatrixWorld(true);
  room.traverse((o) => {
    if (o instanceof THREE.Mesh && !Array.isArray(o.material) && o.material.name === "classic_laptop_screen") {
      o.material = screenMaterial;
      o.castShadow = false;
      // The display has no UVs of its own: project it flat onto its face.
      // It faces the chair (+Z), so screen-right is +X and up is +Y.
      const pos = o.geometry.attributes.position;
      const world = new THREE.Vector3();
      const xs: number[] = [];
      const ys: number[] = [];
      for (let i = 0; i < pos.count; i++) {
        world.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        xs.push(world.x);
        ys.push(world.y);
      }
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const uv = new Float32Array(pos.count * 2);
      for (let i = 0; i < pos.count; i++) {
        uv[i * 2] = (xs[i] - x0) / (x1 - x0 || 1);
        uv[i * 2 + 1] = (ys[i] - y0) / (y1 - y0 || 1);
      }
      o.geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    }
  });
  // Glass: cheap see-through instead of a transmission pass.
  room.traverse((o) => {
    if (o instanceof THREE.Mesh && !Array.isArray(o.material) && o.material.name === "Chai_Glass") {
      o.material = new THREE.MeshPhysicalMaterial({ color: "#f4f8f6", roughness: 0.05, transparent: true, opacity: 0.28, depthWrite: false });
      o.castShadow = false;
    }
  });

  /* ── His shadow: a figure the camera never sees ───────────────── */
  // In the monobloc chair, facing the desk. The rig faces +Z with its hips
  // 0.33 m behind its root, so turning it round puts the hips on the seat.
  const figure = figureGltf.scene;
  figure.position.set(-0.64, 0, -0.35);
  figure.rotation.y = Math.PI;
  const ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  figure.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.material = ghost;
      o.castShadow = true;
      o.receiveShadow = false;
      o.frustumCulled = false;
    }
  });
  scene.add(figure);
  const mixer = new THREE.AnimationMixer(figure);
  const sitting = figureGltf.animations.find((a) => /sitting_idle/i.test(a.name)) ?? figureGltf.animations[0];
  if (sitting) mixer.clipAction(sitting).play();
  // A page turn now and then: the right arm reaches, then settles.
  const rightArm = figure.getObjectByName("DEF-upper_armR") ?? figure.getObjectByName("DEF-upper_arm.R") ?? null;
  const rightForearm = figure.getObjectByName("DEF-forearmR") ?? figure.getObjectByName("DEF-forearm.R") ?? null;

  const kite = byName("Kite");
  // The neem stays out of sight; only its shadow comes in, dappling the
  // sunlight. Its leaves move to sit in the light's path past the window.
  const leaves: THREE.Object3D[] = [];
  const leafGhost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  room.traverse((o) => {
    if (o.name.startsWith("NeemLeaves") || o.name.startsWith("NeemTrunk")) leaves.push(o);
  });
  // Wherever the export left the leaves (one merged mesh or many), move the
  // cluster's centre into the sunlight's path, a little smaller.
  const leafSpot = new THREE.Vector3(-3.0, 2.85, 2.15);
  leaves.forEach((leaf, i) => {
    leaf.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.material = leafGhost;
        o.castShadow = true;
      }
    });
    if (leaf.name.startsWith("NeemTrunk")) {
      leaf.visible = false;
      return;
    }
    leaf.scale.multiplyScalar(0.55);
    leaf.updateMatrixWorld(true);
    const moved = new THREE.Box3().setFromObject(leaf).getCenter(new THREE.Vector3());
    leaf.position.add(leafSpot.clone().add(new THREE.Vector3(0, 0, i * 0.15)).sub(moved));
  });

  /* ── Post: a little bloom on the light ────────────────────────── */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), small ? 0.25 : 0.38, 0.55, 0.86);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ── State ────────────────────────────────────────────────────── */
  let minutes = 900;
  let beat = 0;
  let paused = options.paused || options.reducedMotion;
  const still = options.reducedMotion;
  const pointer = new THREE.Vector2();
  const lean = new THREE.Vector2();
  const camPos = new THREE.Vector3(...SHOTS[0].pos);
  const camTarget = new THREE.Vector3(...SHOTS[0].target);
  let camFov = SHOTS[0].fov;
  let sunOpacity = 0;
  let sunReveal = false;
  let screenOn = 0;
  let screenLines = 0;

  const windowCentre = new THREE.Vector3(-1.75, 1.62, 0.25);

  function placeSun() {
    // 3:00 PM to 5:00 PM: the sun slides down the window and warms.
    const day = clamp01((minutes - 900) / 120);
    const elevation = THREE.MathUtils.degToRad(lerp(8.4, 3.2, day));
    const azimuth = THREE.MathUtils.degToRad(lerp(1.5, 3, day));
    // Seen through the window from the hero shot.
    const toWindow = windowCentre.clone().sub(new THREE.Vector3(...SHOTS[0].pos)).setY(0).normalize();
    const dir = toWindow.applyAxisAngle(new THREE.Vector3(0, 1, 0), azimuth);
    dir.y = Math.tan(elevation);
    dir.normalize();
    sunDisc.position.copy(windowCentre).addScaledVector(dir, 180);
    sunDisc.lookAt(camera.position);
    skyUniforms.uSunDir.value.copy(dir);

    // The light that throws shadows rakes across the side wall (an honest
    // cheat: from the camera's corner the real sun would be out of view).
    const light = new THREE.Vector3(-1, lerp(0.22, 0.16, day), 0.6).normalize();
    sunLight.position.copy(sunTarget).addScaledVector(light, 9);
    sunLight.color.set("#ffd6a6").lerp(new THREE.Color("#ffb070"), day);
    sunLight.intensity = lerp(7.2, 5.6, day);
    skyUniforms.uHorizon.value.set("#f4dcb0").lerp(new THREE.Color("#f1c88c"), day);
    skyUniforms.uZenith.value.set("#cfd8d4").lerp(new THREE.Color("#c2c6c8"), day);
    haze.set("#efcf9c").lerp(new THREE.Color("#ecbd84"), day);

    // The shaft follows the light from the window opening into the room.
    const start = new THREE.Vector3(-1.62, 1.62, 0.25);
    const end = start.clone().addScaledVector(light.clone().negate(), 2.6);
    shaft.position.copy(start).add(end).multiplyScalar(0.5);
    shaft.lookAt(end);
    shaft.scale.set(1.25, 1.35, start.distanceTo(end));
    dust.position.copy(shaft.position);
    dust.quaternion.copy(shaft.quaternion);
    dust.scale.copy(shaft.scale);
  }

  function layout() {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    composer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3();
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;

    // Camera: ease toward the beat's shot, plus a lean toward the pointer.
    const shot = SHOTS[Math.min(beat, SHOTS.length - 1)];
    const k = still ? 1 : 1 - Math.exp(-dt * 1.6);
    camPos.lerp(tmp.set(...shot.pos), k);
    camTarget.lerp(tmp.set(...shot.target), k);
    camFov = lerp(camFov, shot.fov, k);
    // Hold the horizontal view across screen shapes; phones see a touch more height.
    const vertical = (2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camFov) / 2) / Math.max(camera.aspect, 0.5)) * 180) / Math.PI;
    if (!paused) lean.lerp(pointer, 1 - Math.exp(-dt * 1.7));
    else lean.set(0, 0);
    camera.position.copy(camPos);
    camera.position.x += lean.x * 0.12;
    camera.position.y += -lean.y * 0.06;
    camera.fov = Math.min(vertical, 92);
    camera.updateProjectionMatrix();
    camera.lookAt(camTarget);

    if (!paused) {
      mixer.update(dt);
      const turn = Math.max(0, Math.sin(time * 0.55) - 0.82) * 5;
      if (rightArm) rightArm.rotation.z += turn * 0.25;
      if (rightForearm) rightForearm.rotation.x -= turn * 0.3;
      if (kite) {
        kite.rotation.z = 0.32 + Math.sin(time * 2.3) * 0.12 + Math.sin(time * 5.1) * 0.05;
        kite.rotation.x = 0.2 + Math.sin(time * 1.7) * 0.08;
      }
      leaves.forEach((leaf, i) => {
        leaf.rotation.z = Math.sin(time * 0.6 + i) * 0.015;
      });
      shaftUniforms.uTime.value = time;
      const positions = dustGeometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        const s = dustSeeds[i];
        positions.array[i * 3] = (positions.array[i * 3] + dt * 0.006 * (0.5 + s)) % 1;
        positions.array[i * 3 + 1] = (0.5 + 0.5 * Math.sin(time * 0.15 * (0.4 + s) + s * 40)) * 1;
      }
      positions.needsUpdate = true;
    }

    // The screen wakes when he opens the laptop, and the asks type in.
    const wantScreen = beat >= 2 ? 1 : 0;
    screenOn = lerp(screenOn, wantScreen, still ? 1 : 1 - Math.exp(-dt * 3));
    // Bright enough to read as a lit screen, not so bright it blooms.
    screenMaterial.color.setRGB(lerp(0.08, 0.7, screenOn), lerp(0.08, 0.7, screenOn), lerp(0.09, 0.72, screenOn));
    const wantLines = beat >= 3 ? 3 : beat >= 2 ? 0 : 0;
    if (Math.floor(screenLines) !== wantLines) {
      screenLines = wantLines;
      drawSolicitation(screenLines, screenCanvas);
      screenTexture.needsUpdate = true;
    }

    if (sunReveal) {
      sunOpacity = lerp(sunOpacity, 1, still ? 1 : 1 - Math.exp(-dt * 4));
      (sunDisc.material as THREE.MeshBasicMaterial).opacity = sunOpacity;
      (halo.material as THREE.MeshBasicMaterial).opacity = sunOpacity * 0.85;
    }
    sunDisc.lookAt(camera.position);

    composer.render(dt);
  }

  layout();
  placeSun();
  window.addEventListener("resize", layout);

  const onLost = (event: Event) => {
    event.preventDefault();
    renderer.setAnimationLoop(null);
  };
  canvas.addEventListener("webglcontextlost", onLost);

  // Warm up shaders before the curtain opens, so the first frame doesn't stall.
  await renderer.compileAsync(scene, camera);
  options.onProgress(1);
  renderer.setAnimationLoop(frame);

  return {
    setStory(nextMinutes, nextBeat) {
      minutes = nextMinutes;
      beat = nextBeat;
      placeSun();
    },
    setPointer(x, y) {
      pointer.set(x, y);
    },
    setPaused(next) {
      paused = next || options.reducedMotion;
    },
    sunScreenPosition() {
      const p = sunDisc.position.clone().project(camera);
      if (p.z > 1) return null;
      const rect = canvas.getBoundingClientRect();
      return { x: rect.left + ((p.x + 1) / 2) * rect.width, y: rect.top + ((1 - p.y) / 2) * rect.height };
    },
    revealSun() {
      sunReveal = true;
    },
    dispose() {
      renderer.setAnimationLoop(null);
      window.removeEventListener("resize", layout);
      canvas.removeEventListener("webglcontextlost", onLost);
      mixer.stopAllAction();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
          o.geometry.dispose();
          const materials = Array.isArray(o.material) ? o.material : [o.material];
          materials.forEach((m: THREE.Material & { map?: THREE.Texture | null }) => {
            m.map?.dispose();
            m.dispose();
          });
        }
      });
      screenTexture.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
}
