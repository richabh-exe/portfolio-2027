import {
  Color,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Quaternion,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
  type Object3D,
} from "three";
import { defaults, end, stops, type Settings, type WorldId } from "./chapters";
import { createDoodle } from "./doodle";
import { buildMachine } from "./machine";
import type { Wall } from "./worlds/wall";
import type { World, WorldOptions } from "./worlds/world";

export type Stage = ReturnType<typeof createStage>;
/** The parts of the computer that do something. */
export type Part = "power" | "aerial" | "disk" | "glass";

export type StageEvents = {
  onHover: (part: Part | null, x: number, y: number) => void;
  onPress: (part: Part) => void;
  /** While the aerial is held: the station it is nearest to, or null in the snow. */
  onTune: (station: number | null, x: number, y: number) => void;
  onTuned: (station: number | null) => void;
  onInside: (inside: boolean) => void;
  world: Pick<WorldOptions, "say" | "play" | "pin" | "fonts">;
};

const VIEW = Math.tan(MathUtils.degToRad(18)); // The lens the case was composed for.
const DISTANCE = 11;
const worlds: Record<WorldId, () => Promise<(options: WorldOptions) => World>> = {
  kosh: () => import("./worlds/kosh").then((m) => m.createKosh),
  life: () => import("./worlds/life").then((m) => m.createLife),
  poocho: () => import("./worlds/poocho").then((m) => m.createPoocho),
};

const stations = stops.map((stop, index) => ({ index, project: stop.project })).filter((s) => s.project);
/** Aerial angles for each project, evenly spread across its swing. */
const dial = (i: number) => 0.62 - (i / Math.max(1, stations.length - 1)) * 1.5;

export function createStage(
  canvas: HTMLCanvasElement,
  handle: HTMLElement,
  frameBox: HTMLElement,
  events: StageEvents,
) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) throw new Error("No WebGL 2");
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setClearColor(0, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(36, 1, 0.05, 60);
  camera.position.z = DISTANCE;
  const machine = buildMachine();
  const { rig, lead, shell, board, face, display, screen, sketch, dark, antenna, power, disk, pane, paper } = machine;
  scene.add(rig);
  // Two samples, not four: at four, this picture alone costs half the frame rate
  // of the dive on a laptop's built-in graphics.
  const portal = new WebGLRenderTarget(4, 4, { samples: 2 });
  portal.scissorTest = true;
  screen.uniforms.portal.value = portal.texture;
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
  // Which side faces out after pressing "Drag me!" with motion off.
  let quarter = 0;
  let dragging = false,
    tuning = false,
    moved = 0,
    startX = 0,
    startY = 0;
  let progress = 0,
    compact = false;
  let width = 1,
    height = 1;
  let ratio = Math.min(window.devicePixelRatio, 1.75);
  let slowFrames = 0;
  // Shaders compile off the main thread before anything is drawn.
  let warm = false;
  const controller = new AbortController();
  const { signal } = controller;
  const tau = Math.PI * 2;
  let settings: Settings = defaults;
  let processStep = 0;

  // The dive. `loaded` slides the disk home, then `depth` flies the camera.
  let world: World | null = null,
    worldId: WorldId | null = null,
    pending: WorldId | null = null;
  let going = false,
    loaded = 0,
    depth = 0,
    tune = 0,
    lock = 0,
    settled = 0,
    inside = false,
    told = false;
  let swing = -0.46,
    swingTo = -0.46,
    hiss = 0,
    key = 0,
    lights = true;
  let hovered: Part | null = null,
    looking = false;
  let labelled = "";
  // The last chapter: draw on the glass, then the camera backs away.
  const doodle = createDoodle();
  screen.uniforms.doodle.value = doodle.texture;
  let wall: Wall | null = null,
    wallArrival: Promise<boolean> | null = null;
  let mural = false,
    hung = false,
    back = 0,
    painting = false,
    penX = NaN,
    penY = NaN;
  const span = new Vector2(1, 1),
    glance = new Quaternion();
  // Seconds since the star from the main site hit the glass. -1 while it's on its way.
  let greeting = 9;
  let arrival: Promise<boolean> = Promise.resolve(false);
  const pointer = new Vector2(),
    at = new Vector2(9, 9),
    ray = new Raycaster(),
    corner = new Vector3(),
    pose = new Quaternion(),
    front = new Quaternion(),
    middle = new Vector3(),
    ember = new Color(0.34, 0.13, 0.05);

  // One pose per chapter. Blend neighbouring poses as the page moves.
  // Pitch, yaw, roll, separation, desktop scale, phone scale, cable length.
  const poses = {
    intro: [0.14, -0.42, -0.115, 0, 0.936, 0.96, 1],
    about: [0.06, 0.32, 0.095, 0, 1.05, 0.92, 0.6],
    kosh: [0.21, -0.81, 0.085, 1, 0.89, 0.76, 0.06],
    life: [0.15, 0.4 + tau, -0.11, 0, 1.06, 0.86, 0.57],
    poocho: [0.2, -0.36 + tau, 0.09, 0, 1.02, 0.84, 0.1],
    lab: [0.01, 0.02 + tau, -0.018, 0, 1.08, 0.9, 0.04],
    process: [0.23, -0.58 + tau, -0.04, 0, 1, 0.87, 0.1],
    contact: [0.04, 0.16 + tau, -0.055, 0, 1.06, 0.93, 0.54],
  };
  const frames = stops.map((stop) => poses[stop.id]);

  /** Fetch the world for the chapter on screen, and let go of the last one. */
  function prepare(id: WorldId | null) {
    if (id === worldId || id === pending) return;
    if (!id || depth > 0) return;
    pending = id;
    arrival = worlds[id]()
      .then(async (create) => {
        const next = create({ compact, ...events.world });
        // Compile for both destinations now, not on the first frame of the dive.
        renderer.setRenderTarget(portal);
        const small = renderer.compileAsync(next.scene, next.camera);
        renderer.setRenderTarget(null);
        await Promise.all([small, renderer.compileAsync(next.scene, next.camera)]);
        // The first use of a program stalls. Have it here, not at the landing.
        renderer.info.programs?.forEach((program) => program.getUniforms());
        if (signal.aborted || pending !== id) {
          next.dispose();
          return false;
        }
        world?.dispose();
        world = next;
        worldId = id;
        pending = null;
        settled = 0;
        requestDraw();
        return true;
      })
      .catch(() => {
        if (pending === id) pending = null;
        return false;
      });
  }

  function prepareWall() {
    wallArrival ??= import("./worlds/wall")
      .then(async ({ createWall }) => {
        const next = createWall(compact, dark);
        scene.add(next.mesh);
        next.mesh.visible = true;
        await renderer.compileAsync(next.mesh, camera, scene);
        if (signal.aborted) {
          next.dispose();
          return false;
        }
        next.mesh.visible = false;
        if (wall) {
          scene.remove(wall.mesh);
          wall.dispose();
        }
        wall = next;
        requestDraw();
        return true;
      })
      .catch(() => {
        wallArrival = null;
        return false;
      });
    return wallArrival;
  }

  /** Where on the drawing grid the pointer is, or null when it's off the glass. */
  function nib(x: number, y: number) {
    at.set((x / width) * 2 - 1, 1 - (y / height) * 2);
    ray.setFromCamera(at, camera);
    const uv = ray.intersectObject(pane)[0]?.uv;
    if (!uv) return null;
    const px = uv.x * 2 - 1,
      py = (uv.y * 2 - 1) * 0.746,
      bow = 1 + 0.065 * (px * px + py * py);
    return [px * bow * 48 + 48, py * bow * 48 + 36] as const;
  }
  function stroke(x: number, y: number) {
    const spot = nib(x, y);
    if (spot) {
      const fresh = Number.isNaN(penX);
      doodle.line(fresh ? spot[0] : penX, fresh ? spot[1] : penY, spot[0], spot[1]);
      [penX, penY] = spot;
    } else penX = NaN;
    requestDraw();
  }

  function partUnder(): Part | null {
    ray.setFromCamera(at, camera);
    const hit = ray.intersectObject(rig, true)[0];
    if (!hit) return null;
    for (let node: Object3D | null = hit.object; node; node = node.parent) {
      if (node === power) return "power";
      if (node === antenna) return "aerial";
      if (node === disk) return disk.visible ? "disk" : null;
      if (node === pane) {
        const stop = stops[Math.round(progress)];
        return (stop.wall ? wall : stop.world && world) ? "glass" : null;
      }
    }
    return null;
  }

  function look() {
    looking = false;
    if (dragging || tuning || going || depth > 0) return;
    const part = Math.abs(at.x) > 1 ? null : partUnder();
    if (part || hovered) events.onHover(part, ((at.x + 1) / 2) * width, ((1 - at.y) / 2) * height);
    hovered = part;
    handle.style.cursor = part === "aerial" ? "ew-resize" : part ? "pointer" : "";
  }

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
        fit();
        slowFrames = 0;
      }
    }

    // Travel
    if (going) {
      if (!mural) loaded = paused ? 1 : Math.min(1, loaded + dt / 0.62);
      if (loaded >= 1 || mural) depth = paused ? 1 : Math.min(1, depth + dt / (mural ? 1.15 : 1.7));
    } else if (back < 0.3) {
      depth = paused ? 0 : Math.max(0, depth - dt / 1.25);
      if (depth <= 0) loaded = paused ? 0 : Math.max(0, loaded - dt / 0.5);
    }
    if (paused) back = Number(hung);
    else back = clamp(back + (hung && depth >= 1 ? dt / 2.9 : -dt / 1.3), 0, 1);
    inside = depth >= 1 && !mural;
    // The page's own words wait until the case has nearly landed again.
    if (told ? !going && depth < 0.24 : depth >= 1) {
      told = !told;
      events.onInside(told);
    }
    const trip = depth * depth * depth * (depth * (6 * depth - 15) + 10);
    // One trip goes into the glass. The other stops at it, then backs away.
    const fly = mural ? 0 : trip,
      held = mural ? trip : 0,
      out = smootherstep(back, 0, 1);
    const slot = loaded * loaded * (3 - 2 * loaded);

    if (inside && world) {
      // Fully in: the world has the screen to itself.
      place(world, 1, 0, 0, dt);
      renderer.setRenderTarget(null);
      renderer.render(world.scene, world.camera);
      if (!paused) requestDraw();
      return;
    }

    const ease = paused ? 1 : 1 - Math.exp(-dt * (dragging ? 23 : 8));
    if (!dragging) {
      yaw = paused ? (quarter * tau) / 4 : lerp(yaw, Math.round(yaw / tau) * tau, ease * 0.42);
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
    // An open case snaps shut as the disk goes in.
    const split = (mix(3) + assembly) * (1 - slot);
    const separating = compact ? 0.62 : 1;
    shell.position.z = -split * 1.68 * separating;
    board.position.z = -split * 0.62 * separating;
    face.position.z = split * 0.32 * separating;
    display.position.z = split * 0.84 * separating;
    const bob = (1 - fly) * (1 - held) * (paused ? 0 : 1);
    rig.rotation.order = "ZXY";
    rig.rotation.set(
      mix(0) - 0.2 * polished + tilt + 0.029 * Math.cos(elapsed * 0.93) * bob + 0.37 * arc,
      mix(1) - assembly * 0.38 + polished * 0.37 + turn,
      mix(2) + assembly * 0.17 - polished * 0.06 + Math.sin(elapsed * 0.81) * 0.028 * bob + arc * 0.33,
    );
    // A swallowed disk makes the whole case gulp.
    const gulp = Math.sin(clamp((loaded - 0.72) / 0.28, 0, 1) * Math.PI) * (depth > 0 ? 0 : 1);
    rig.rotation.x += gulp * 0.07;
    if (greeting >= 0 && greeting < 2) greeting += dt;
    const jolt = greeting < 2 && greeting >= 0 && !paused ? Math.sin(greeting * 17) * Math.exp(-greeting * 5) : 0;
    rig.rotation.x -= jolt * 0.2;
    pose.setFromEuler(rig.rotation);
    rig.quaternion.copy(pose.slerp(front, Math.max(fly, held)));
    rig.position.set(0, Math.sin(elapsed * 1.47) * 0.074 * bob - gulp * 0.06, 0);
    board.visible = split > 0.002;
    const scale = mix(compact ? 5 : 4) - assembly * 0.13 + polished * 0.055;
    rig.scale.setScalar(scale * (1 + arc * (compact ? 0.09 : 0.23)));
    lead.scale.setScalar(
      Math.max(0.001, (1 - held) * mix(6) * (1 - (compact ? 0.45 : 0) * focus("intro")) * (1 - 0.85 * arc)),
    );

    // Moving parts
    key = lerp(key, lights ? 0 : 1, paused ? 1 : 1 - Math.exp(-dt * 20));
    power.rotation.x = lerp(-0.13, 0.2, key);
    power.position.z = 1.219 - (hovered === "power" ? 0.012 : 0);
    dark.value = lerp(dark.value, lights ? 0 : 1 - fly, paused ? 1 : 1 - Math.exp(-dt * 7));
    paper.color.setRGB(1, 1, 1).lerp(ember, dark.value);
    if (!tuning) swingTo = -0.46;
    swing = lerp(swing, swingTo, paused ? 1 : 1 - Math.exp(-dt * (tuning ? 26 : 9)));
    antenna.rotation.z = swing + (paused ? 0 : Math.sin(elapsed * 0.81 + 1) * 0.012);
    const chapter = stops[Math.round(progress)];
    const near = 1 - Math.min(1, Math.abs(progress - Math.round(progress)) * 3.2);
    const carry = chapter.world ? near : 0;
    disk.visible = carry > 0.02;
    if (chapter.world && labelled !== chapter.id) {
      labelled = chapter.id;
      machine.label(chapter.title, chapter.ink ?? "#2f45e0", events.world.fonts.display);
    }
    if (disk.visible) {
      const float = paused ? 0 : Math.sin(elapsed * 1.9) * 0.035;
      const reach = hovered === "disk" ? 0.12 : 0;
      const line = smootherstep(clamp(loaded / 0.45, 0, 1), 0, 1); // turn to face the slot
      const home = Math.pow(clamp((loaded - 0.38) / 0.62, 0, 1), 1.7); // then go in
      disk.position.set(
        0.204,
        lerp(-1.34 + float, -1.022, line),
        lerp(lerp(2.12 - reach, 1.78, line), 0.72, home),
      );
      disk.rotation.set(lerp(0.92 + float * 0.6, 0, line), lerp(-0.12, 0, line), lerp(0.07, 0, line));
      disk.scale.setScalar(Math.max(0.001, carry * carry * (3 - 2 * carry)));
    }

    // Lens. The case keeps its exact perspective wherever the layout puts it,
    // because the projection slides instead of the object.
    const box = frameBox.getBoundingClientRect();
    const cx = (((box.left + box.width / 2) / width) * 2 - 1) * (1 - fly) * (1 - held);
    const cy = (1 - ((box.top + box.height / 2) / height) * 2) * (1 - fly) * (1 - held);
    const half = (VIEW * height) / box.height;
    const aspect = width / height;
    const s = rig.scale.x;
    const glassZ = (1.3 + display.position.z) * s;
    const close = (Math.min(0.8 * s, (1.17 * s) / aspect) / half) * 0.9;
    // Constant rate of approach: each moment closes the same share of the gap.
    const travelled = (DISTANCE - glassZ) * Math.pow(close / (DISTANCE - glassZ), fly);
    camera.position.set(0, 0.218 * s * fly, glassZ + travelled);
    camera.near = out > 0 ? 0.6 : 0.05;
    camera.far = out > 0 ? 220 : 60;
    if (held > 0) {
      // Square on to the glass, then far enough away to see the whole room.
      const fit = Math.max((1.81 * s) / (2 * half * 0.48), (2.59 * s) / (2 * half * aspect * 0.86));
      const room = ((compact ? 11.5 : 9.6) * 3.78 * s) / (2 * half);
      const near = lerp(DISTANCE, glassZ + fit, held);
      camera.position.z = near * Math.pow(room / near, out);
      camera.position.y = lerp(0, 0.218 * s - 0.075 * 2 * half * fit, held) * (1 - out) - out * 0.5;
      camera.position.x = out * (paused ? 0 : turn - yaw) * 26;
      span.set(half * aspect * camera.position.z, half * camera.position.z).divideScalar(s);
      if (wall) {
        wall.mesh.scale.setScalar(s);
        wall.update(paused ? 0 : dt, elapsed, out, pointer, span, paused);
        const { mine } = wall;
        glance.setFromEuler(rig.rotation.set(mine.pitch, mine.yaw, 0));
        rig.quaternion.copy(pose.slerp(glance, out));
        // Yours stands a step forward, a little larger than the rest.
        rig.position.set(0, mine.lift * s, (mine.z + 3) * s * out);
        rig.scale.setScalar(s * (1 + 0.24 * out));
      }
    } else wall?.update(0, elapsed, 0, pointer, span, paused);
    camera.fov = MathUtils.radToDeg(Math.atan(half)) * 2;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = -cx;
    camera.projectionMatrix.elements[9] = -cy;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
    scene.updateMatrixWorld();

    // Reception
    settled = near > 0.95 && chapter.world === worldId && worldId ? settled + dt : 0;
    const receiving = world && chapter.world === worldId && near > 0.6;
    const wanted = !receiving || tuning ? 0 : going || depth > 0 || settled > 1.5 || paused ? 1 : 0;
    tune = paused ? wanted : lerp(tune, wanted, 1 - Math.exp(-dt * (wanted ? 3.4 : 9)));
    const colour = Math.max(fly > 0 ? smootherstep(depth, 0.18, 0.72) : 0, hovered === "glass" || hovered === "disk" ? 0.34 : 0);
    lock = paused ? colour : lerp(lock, colour, 1 - Math.exp(-dt * (fly > 0 ? 30 : 7)));
    const u = screen.uniforms;
    if (tuning) {
      let nearest = 0;
      stations.forEach((_, n) => {
        if (Math.abs(dial(n) - swing) < Math.abs(dial(nearest) - swing)) nearest = n;
      });
      const off = Math.abs(dial(nearest) - swing);
      hiss = smootherstep(off, 0.05, 0.24);
      u.pattern.value = stops[stations[nearest].index].signal;
      events.onTune(
        off < 0.17 ? stations[nearest].index : null,
        ((at.x + 1) / 2) * width,
        ((1 - at.y) / 2) * height,
      );
    } else {
      hiss = lerp(hiss, world && settled > 1.3 && tune < 0.6 && !paused ? 0.5 : 0, paused ? 1 : 1 - Math.exp(-dt * 8));
      const guest = greeting < 0 ? 10 : greeting < 0.62 ? 9 : 0;
      const drawn = mural && depth > 0 ? depth > 0.3 : chapter.wall && doodle.kept();
      u.pattern.value = drawn ? 8 : chapter.id === "intro" ? guest : chapter.signal;
    }
    u.time.value = elapsed;
    u.chapter.value = progress;
    u.night.value = Number(settings.night);
    u.petals.value = settings.petals;
    u.stepIndex.value = settings.step;
    u.gaze.value.set(paused ? 0 : pointerX * 0.093, paused ? 0 : -pointerY * 0.085);
    u.blink.value = paused ? 1 : smootherstep(Math.abs((elapsed % 4.6) - 3.8), 0.01, 0.115);
    u.tune.value = tune;
    u.lock.value = Math.max(lock, out);
    // The tube loses its picture for a moment as it's handed over to you.
    const landed = greeting >= 0 && greeting < 1 && !paused ? Math.max(0, 1 - Math.min(greeting, Math.abs(greeting - 0.62)) * 7) : 0;
    u.hiss.value = Math.max(hiss, landed, mural && !paused && back === 0 ? smootherstep(depth, 0.08, 0.26) * (1 - smootherstep(depth, 0.36, 0.7)) : 0);

    if (world && tune > 0.004) {
      // Fit the world's whole picture to the glass, wherever it is.
      let left = 9,
        right = -9,
        low = 9,
        high = -9;
      for (const [x, y] of [
        [-1.295, -0.905],
        [1.295, -0.905],
        [1.295, 0.905],
        [-1.295, 0.905],
      ]) {
        corner.set(x, 0.218 + y, 1.3);
        display.localToWorld(corner).project(camera);
        left = Math.min(left, corner.x);
        right = Math.max(right, corner.x);
        low = Math.min(low, corner.y);
        high = Math.max(high, corner.y);
      }
      const fill = clamp(Math.max(right - left, high - low) / 2, 0.02, 1);
      const settle = smootherstep(depth, 0.7, 1);
      middle.set(((left + right) / 2) * (1 - settle), ((low + high) / 2) * (1 - settle), 0);
      place(world, lerp(fill, 1, settle), middle.x, middle.y, dt);
      const w = portal.width,
        h = portal.height;
      const l = clamp(((left + 1) / 2) * w - 2, 0, w),
        b = clamp(((low + 1) / 2) * h - 2, 0, h);
      portal.scissor.set(
        l,
        b,
        Math.max(1, clamp(((right + 1) / 2) * w + 2, 0, w) - l),
        Math.max(1, clamp(((high + 1) / 2) * h + 2, 0, h) - b),
      );
      renderer.setRenderTarget(portal);
      renderer.render(world.scene, world.camera);
      renderer.setRenderTarget(null);
    }
    renderer.render(scene, camera);
    if (looking) look();
    if (!paused || depth !== Number(going) || back !== Number(hung)) requestDraw();
  }

  /** Update a world, then shrink and slide its picture onto the glass. */
  function place(view: World, size: number, x: number, y: number, dt: number) {
    view.update({
      dt: paused ? 0 : dt,
      elapsed,
      depth: depth * depth * (3 - 2 * depth),
      pointer,
      still: paused,
      aspect: width / height,
    });
    const m = view.camera.projectionMatrix.elements;
    if (size !== 1 || x || y) {
      m[0] *= size;
      m[5] *= size;
      m[8] = m[8] * size - x;
      m[9] = m[9] * size - y;
    }
  }

  function requestDraw() {
    if (!frame && warm && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function fit() {
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    renderer.getDrawingBufferSize(screen.uniforms.resolution.value);
    // Seen through the glass, more than 1.2 pixels a point doesn't show.
    const fine = Math.min(1, 1.2 / ratio);
    portal.setSize(
      Math.round(screen.uniforms.resolution.value.x * fine),
      Math.round(screen.uniforms.resolution.value.y * fine),
    );
    portal.scissorTest = true;
  }
  function resize() {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    const narrow = window.matchMedia("(max-aspect-ratio: 4/5)").matches;
    if (narrow !== compact) {
      compact = narrow;
      // Turned the phone round? The wall has to be a different shape.
      if (wall) {
        wallArrival = null;
        void prepareWall();
      }
    }
    fit();
    requestDraw();
  }
  function track(e: PointerEvent) {
    at.set((e.clientX / width) * 2 - 1, 1 - (e.clientY / height) * 2);
    pointer.copy(at);
    pointerX = at.x;
    pointerY = -at.y;
  }
  function release() {
    if (tuning) {
      tuning = false;
      let nearest = 0;
      stations.forEach((_, n) => {
        if (Math.abs(dial(n) - swing) < Math.abs(dial(nearest) - swing)) nearest = n;
      });
      events.onTuned(moved > 6 ? stations[nearest].index : null);
    }
    dragging = false;
    if (paused) quarter = turn = yaw = tilt = pitch = 0;
    requestDraw();
  }
  handle.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary || e.button !== 0 || going || depth > 0) return;
      track(e);
      moved = 0;
      hovered = partUnder();
      if (hovered === "aerial") {
        tuning = true;
        swingTo = swing;
      } else dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      handle.setPointerCapture(e.pointerId);
      requestDraw();
    },
    { signal },
  );
  handle.addEventListener(
    "pointerup",
    () => {
      if (hovered && hovered !== "aerial" && moved < 7) events.onPress(hovered);
    },
    { signal },
  );
  handle.addEventListener(
    "pointerleave",
    () => {
      if (dragging || tuning) return;
      if (hovered) events.onHover(null, 0, 0);
      hovered = null;
    },
    { signal },
  );
  handle.addEventListener("lostpointercapture", release, { signal });
  window.addEventListener(
    "pointermove",
    (e) => {
      if (!e.isPrimary) return;
      track(e);
      const dx = e.clientX - startX,
        dy = e.clientY - startY;
      if (tuning) {
        moved += Math.abs(dx);
        swingTo = clamp(swingTo - (dx / handle.clientWidth) * 3.1, -1.02, 0.76);
      } else if (dragging) {
        moved += Math.hypot(dx, dy);
        yaw += (dx * tau) / handle.clientWidth;
        pitch = clamp(pitch + dy * 0.01, -0.85, 0.85);
      } else {
        looking = e.pointerType !== "touch" && e.target === handle;
        if (looking || depth > 0) requestDraw();
        return;
      }
      startX = e.clientX;
      startY = e.clientY;
      requestDraw();
    },
    { signal },
  );
  // Inside a world the whole canvas listens.
  let pressX = 0,
    pressY = 0;
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      track(e);
      pressX = e.clientX;
      pressY = e.clientY;
      if (mural && depth >= 1 && !hung && back === 0) {
        painting = true;
        penX = NaN;
        canvas.setPointerCapture(e.pointerId);
        if (nib(e.clientX, e.clientY)) events.world.play("click");
        stroke(e.clientX, e.clientY);
      }
      requestDraw();
    },
    { signal },
  );
  canvas.addEventListener(
    "pointerup",
    (e) => {
      if (painting) {
        painting = false;
        if (!doodle.empty()) events.world.say({ text: "", state: "draw", count: 1 });
        return;
      }
      if (hung && back >= 1 && wall && e.isPrimary && !paused) {
        track(e);
        wall.press();
        events.world.play("thud");
        return requestDraw();
      }
      if (!inside || !world || !e.isPrimary || Math.hypot(e.clientX - pressX, e.clientY - pressY) > 12) return;
      track(e);
      world.press(at);
      requestDraw();
    },
    { signal },
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (painting) for (const p of e.getCoalescedEvents?.() ?? [e]) stroke(p.clientX, p.clientY);
      canvas.style.cursor =
        mural && !hung ? "crosshair" : (mural ? wall?.hover() : inside && world?.hover()) ? "pointer" : "";
    },
    { signal },
  );
  document.addEventListener("visibilitychange", requestDraw, { signal });
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  const started = renderer.compileAsync(scene, camera).then(() => {
    warm = true;
    if (!signal.aborted) requestDraw();
  });
  return {
    started,
    configure(next: Settings) {
      settings = next;
      requestDraw();
    },
    update(next: number, still: boolean) {
      if (still !== paused || Math.round(next) !== Math.round(progress)) quarter = 0;
      paused = still;
      progress = still ? Math.round(next) : next;
      const id = stops[Math.round(progress)].world ?? null;
      // Fetch a chapter early: the picture should be waiting when you arrive.
      const ahead = stops[Math.min(end, Math.round(progress) + 1)].world ?? null;
      prepare(id ?? ahead);
      if (stops[Math.round(progress)].wall || stops[Math.min(end, Math.round(progress) + 1)].wall) void prepareWall();
      requestDraw();
    },
    /** The middle of the glass, in canvas pixels. */
    glass() {
      display.localToWorld(corner.set(0, 0.218, 1.3)).project(camera);
      return { x: ((corner.x + 1) / 2) * canvas.clientWidth, y: ((1 - corner.y) / 2) * canvas.clientHeight };
    },
    /** The button that does what dragging does: one full turn, or a quarter with motion off. */
    spin() {
      if (going || depth > 0) return;
      if (paused) quarter = (quarter + 1) % 4;
      else yaw += tau;
      requestDraw();
    },
    /** The graphics were lost. Be outside, facing front, when they come back. */
    reset() {
      going = hung = painting = dragging = tuning = told = inside = false;
      depth = loaded = back = quarter = 0;
      turn = yaw = tilt = pitch = 0;
    },
    greet(when: "wait" | "now") {
      greeting = when === "wait" ? -1 : 0;
      requestDraw();
    },
    lights(on: boolean) {
      lights = on;
      requestDraw();
    },
    /** Resolves true once the dive has begun, false if the world never came. */
    async enter() {
      const id = stops[Math.round(progress)].world ?? null;
      mural = Boolean(stops[Math.round(progress)].wall);
      if (mural) {
        if (!(await prepareWall()) || signal.aborted) return (mural = false);
        hung = false;
        events.world.say({ text: "", state: "draw", count: Number(!doodle.empty()) });
      } else {
        prepare(id);
        await arrival;
        if (!world || id !== worldId || signal.aborted) return false;
      }
      going = true;
      hovered = null;
      yaw = Math.round(yaw / tau) * tau;
      requestDraw();
      return true;
    },
    leave() {
      going = hung = painting = false;
      canvas.style.cursor = "";
      requestDraw();
    },
    act(name: string) {
      requestDraw();
      if (!mural) return world?.act(name);
      const { say, play } = events.world;
      if (name === "wave") {
        wall?.wave();
        play("thud");
      } else if (name === "again") {
        hung = false;
        say({ text: "", state: "draw", count: 1 });
      } else if (name === "clear") {
        doodle.clear();
        play("paper");
        say({ text: "", state: "draw", count: 0 });
      } else if (name === "invent") {
        doodle.invent();
        play("click");
        say({ text: "", state: "draw", count: 1 });
      } else if (doodle.empty()) {
        say({ text: "Draw something first. Two dots will do.", state: "draw", count: 0 });
      } else {
        doodle.save();
        hung = true;
        play("chime");
        say({
          text: "That’s yours in the middle. The computer made up all the others, and they’re watching you.",
          state: "wall",
          count: 1,
        });
      }
    },
    /** Development only: freeze the machine at a point in the dive. */
    inspect(values: { loaded?: number; depth?: number }) {
      loaded = values.loaded ?? loaded;
      depth = values.depth ?? depth;
      requestDraw();
    },
    dispose() {
      cancelAnimationFrame(frame);
      controller.abort();
      observer.disconnect();
      world?.dispose();
      wall?.dispose();
      doodle.texture.dispose();
      portal.dispose();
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
