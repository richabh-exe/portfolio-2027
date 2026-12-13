import { MathUtils, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, WebGLRenderer } from "three";
import { defaults, end, stops, type Settings } from "./chapters";
import { buildMachine } from "./machine";

export type Stage = ReturnType<typeof createStage>;

export function createStage(canvas: HTMLCanvasElement, handle: HTMLElement) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) throw new Error("No WebGL 2");
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(36, 1, 0.1, 48);
  camera.position.z = 11;
  const { rig, lead, shell, board, face, display, screen, sketch } = buildMachine();
  scene.add(rig);
  const { lerp, clamp, smootherstep } = MathUtils;
  let frame = 0,
    last = 0,
    elapsed = 0,
    paused = false;
  let pointerX = 0,
    pointerY = 0,
    yaw = 0,
    pitch = 0,
    turn = 0,
    tilt = 0;
  let dragging = false,
    startX = 0,
    startY = 0;
  let progress = 0,
    compact = false;
  let ratio = Math.min(window.devicePixelRatio, 1.8);
  let slowFrames = 0;
  const controller = new AbortController();
  const { signal } = controller;
  const tau = Math.PI * 2;
  let settings: Settings = defaults;
  let processStep = 0;
  // One pose per chapter. Blend neighbouring poses as the page moves.
  // Pitch, yaw, roll, separation, desktop scale, phone scale, cable length.
  const poses = {
    intro: [0.14, -0.42, -0.115, 0, 0.936, 0.96, 1],
    about: [0.06, 0.32, 0.095, 0, 1.05, 0.92, 0.6],
    kosh: [0.21, -0.81, 0.085, 1, 0.89, 0.76, 0.06],
    life: [-0.12, 0.34 + tau, -0.14, 0, 1.16, 0.92, 0.57],
    poocho: [0.16, -0.27 + tau, 0.12, 0.12, 1.06, 0.88, 0.1],
    lab: [0.01, 0.02 + tau, -0.018, 0, 1.08, 0.9, 0.04],
    process: [0.23, -0.58 + tau, -0.04, 0, 1, 0.87, 0.1],
    contact: [0.04, 0.16 + tau, -0.055, 0, 1.06, 0.93, 0.54],
  };
  const frames = stops.map((stop) => poses[stop.id]);

  function draw(now: number) {
    frame = 0;
    if (document.hidden || context?.isContextLost()) return;
    const dt = Math.min((now - last) / 1000, 0.06);
    last = now;
    if (!paused) {
      elapsed += dt;
      slowFrames = dt > 0.033 ? slowFrames + 1 : 0;
      if (slowFrames > 24 && ratio > 1) {
        ratio = Math.max(1, ratio - 0.35);
        renderer.setPixelRatio(ratio);
        slowFrames = 0;
      }
    }
    const ease = paused ? 1 : 1 - Math.exp(-dt * (dragging ? 23 : 8));
    if (!dragging) {
      yaw = lerp(yaw, Math.round(yaw / tau) * tau, ease * 0.42);
      pitch = lerp(pitch, 0, ease * 0.48);
    }
    turn = lerp(turn, yaw + (paused ? 0 : pointerX * 0.11), ease);
    tilt = lerp(tilt, pitch + (paused ? 0 : pointerY * 0.06), ease);
    const i = Math.min(end - 1, Math.floor(progress));
    const t = smootherstep(progress - i, 0, 1);
    const arc = Math.sin(t * Math.PI);
    const mix = (slot: number) => lerp(frames[i][slot], frames[i + 1][slot], t);
    const focus = (id: string) => lerp(Number(stops[i].id === id), Number(stops[i + 1].id === id), t);
    processStep = lerp(processStep, settings.step, ease);
    const assembly = focus("process") * Math.max(0, 1 - Math.abs(processStep - 1));
    const polished = focus("process") * Math.max(0, processStep - 1);
    sketch.value = focus("process") * Math.max(0, 1 - processStep);
    const split = mix(3) + assembly;
    const separating = compact ? 0.62 : 1;
    shell.position.z = -split * 1.68 * separating;
    board.position.z = -split * 0.62 * separating;
    face.position.z = split * 0.32 * separating;
    display.position.z = split * 0.84 * separating;
    rig.rotation.order = "ZXY";
    rig.rotation.set(
      mix(0) - 0.2 * polished + tilt + 0.029 * Math.cos(elapsed * 0.93) + 0.37 * arc,
      mix(1) - assembly * 0.38 + polished * 0.37 + turn,
      mix(2) + assembly * 0.17 - polished * 0.06 + Math.sin(elapsed * 0.81) * 0.028 + arc * 0.33,
    );
    rig.position.y = Math.sin(elapsed * 1.47) * 0.074;
    board.visible = split > 0.002;
    const scale = mix(compact ? 5 : 4) - assembly * 0.13 + polished * 0.055;
    rig.scale.setScalar(scale * (1 + arc * (compact ? 0.09 : 0.23)));
    lead.scale.setScalar(mix(6) * (1 - (compact ? 0.45 : 0) * focus("intro")) * (1 - 0.85 * arc));
    const u = screen.uniforms;
    u.time.value = elapsed;
    u.chapter.value = progress;
    u.pattern.value = stops[Math.round(progress)].signal;
    u.night.value = Number(settings.night);
    u.petals.value = settings.petals;
    u.stepIndex.value = settings.step;
    u.gaze.value.set(paused ? 0 : pointerX * 0.093, paused ? 0 : -pointerY * 0.085);
    u.blink.value = paused ? 1 : smootherstep(Math.abs((elapsed % 4.6) - 3.8), 0.01, 0.115);
    renderer.render(scene, camera);
    if (!paused) requestDraw();
  }
  function requestDraw() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function resize() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    compact = window.matchMedia("(max-aspect-ratio: 4/5)").matches;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    requestDraw();
  }
  function release() {
    dragging = false;
    if (paused) {
      turn = yaw = tilt = pitch = 0;
      requestDraw();
    }
  }
  handle.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      handle.setPointerCapture(e.pointerId);
    },
    { signal },
  );
  handle.addEventListener("lostpointercapture", release, { signal });
  window.addEventListener(
    "pointermove",
    (e) => {
      if (!e.isPrimary) return;
      pointerX = (e.clientX / innerWidth) * 2 - 1;
      pointerY = (e.clientY / innerHeight) * 2 - 1;
      if (!dragging) return;
      yaw += ((e.clientX - startX) * tau) / handle.clientWidth;
      pitch = clamp(pitch + (e.clientY - startY) * 0.01, -0.85, 0.85);
      startX = e.clientX;
      startY = e.clientY;
      requestDraw();
    },
    { signal },
  );
  document.addEventListener("visibilitychange", requestDraw, { signal });
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  return {
    configure(next: Settings) {
      settings = next;
      requestDraw();
    },
    update(next: number, still: boolean) {
      paused = still;
      progress = still ? Math.round(next) : next;
      requestDraw();
    },
    dispose() {
      cancelAnimationFrame(frame);
      controller.abort();
      observer.disconnect();
      const materials = new Set<Mesh["material"]>();
      rig.traverse((obj) => {
        if (!(obj instanceof Mesh)) return;
        obj.geometry.dispose();
        materials.add(obj.material);
      });
      for (const material of materials) {
        if (material instanceof MeshBasicMaterial) material.map?.dispose();
        if (!Array.isArray(material)) material.dispose();
      }
      renderer.dispose();
    },
  };
}
