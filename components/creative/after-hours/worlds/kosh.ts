import {
  BackSide,
  BoxGeometry,
  BufferAttribute,
  DataTexture,
  DoubleSide,
  DynamicDrawUsage,
  FloatType,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  RedFormat,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ease, type World, type WorldOptions } from "./world";

/**
 * Kosh from the inside: a city where every tower is one number on a busy
 * dashboard. An update lands and exactly one of them changes. Spotting it is
 * the problem Kosh was written for, so first you try, then Kosh shows you.
 */
const N = 26;
const COUNT = N * N;
const WIDTH = 0.76;
const PER_UNIT = 1840;

// Every surface traces the sun through the same grid of heights, so towers
// throw real shadows across the streets and up each other's walls.
const city = /* glsl */ `
  uniform highp sampler2D heights;
  uniform float tallest, flash, dusk;
  uniform vec2 change;
  const vec3 SUN = normalize(vec3(-.66,.56,.5));
  const vec3 AIR = vec3(.9,.95,.42);
  float grain(vec2 p) { return fract(52.982 * fract(dot(p, vec2(.06711056, .00583715)))) - .5; }
  float tall(ivec2 c) {
    if (c.x<0||c.y<0||c.x>=${N}||c.y>=${N}) return 0.;
    return texelFetch(heights, c, 0).r;
  }
  float sunlight(vec3 p) {
    vec2 dir = normalize(SUN.xz);
    float slope = SUN.y/length(SUN.xz);
    vec2 g = p.xz + ${(N / 2).toFixed(1)};
    ivec2 cell = ivec2(floor(g));
    ivec2 way = ivec2(sign(dir));
    vec2 gap = abs(1./dir);
    vec2 next = (vec2(cell) + max(vec2(way),0.) - g)/dir;
    float lit = 1.;
    for (int i=0; i<STEPS; i++) {
      float h = tall(cell);
      if (h > .01) {
        vec2 mid = vec2(cell)+.5;
        vec2 a = (mid - ${(WIDTH / 2).toFixed(2)} - g)/dir, b = (mid + ${(WIDTH / 2).toFixed(2)} - g)/dir;
        vec2 lo = min(a,b), hi = max(a,b);
        float enter = max(lo.x,lo.y), leave = min(hi.x,hi.y);
        if (leave > enter && enter > .004) {
          float y = p.y + enter*slope;
          float soft = .035 + enter*.055;
          float graze = smoothstep(0., .05+enter*.03, leave-enter);
          lit = min(lit, 1.-graze*(1.-clamp((y-h)/soft+.5,0.,1.)));
        }
      }
      if (next.x < next.y) { if (p.y+next.x*slope > tallest) break; cell.x += way.x; next.x += gap.x; }
      else { if (p.y+next.y*slope > tallest) break; cell.y += way.y; next.y += gap.y; }
    }
    return lit;
  }
  // Streets are darker where the neighbours crowd in.
  float open(vec3 p, vec3 n) {
    vec2 g = p.xz + n.xz*.5 + ${(N / 2).toFixed(1)};
    ivec2 c = ivec2(floor(g));
    float o = 0.;
    o += clamp((tall(c+ivec2(1,0))-p.y)*.5,0.,1.);
    o += clamp((tall(c-ivec2(1,0))-p.y)*.5,0.,1.);
    o += clamp((tall(c+ivec2(0,1))-p.y)*.5,0.,1.);
    o += clamp((tall(c-ivec2(0,1))-p.y)*.5,0.,1.);
    return 1. - o*.16;
  }
  vec3 finishing(vec3 col, vec3 world) {
    float far = length(world - cameraPosition);
    vec3 air = mix(AIR, vec3(.05,.08,.02), dusk);
    col = mix(col, air, smoothstep(17.,74.,far));
    col *= 1. - dusk*.25;
    col = mix(col, AIR, flash);
    return col + grain(gl_FragCoord.xy)*.03;
  }
`;

const towerVertex = /* glsl */ `
  attribute float tier;
  attribute vec4 state; // height, heat, seed, press
  varying vec3 world, face;
  varying vec2 plan;
  varying vec4 mood;
  varying float roof;
  void main() {
    mood = state;
    roof = tier;
    face = normal;
    plan = position.xz;
    vec3 p = position;
    if (tier > .5) {
      // A small lift house, somewhere different on every roof.
      p.x = p.x*(.5+.4*fract(state.z*7.)) + (fract(state.z*13.)-.5)*.26;
      p.z = p.z*(.5+.5*fract(state.z*17.)) + (fract(state.z*29.)-.5)*.26;
      p.y = state.x + p.y*(.07+.17*fract(state.z*23.))*step(.45,fract(state.z*5.))*min(1.,state.x);
    } else p.y *= state.x;
    vec4 q = instanceMatrix*vec4(p,1.);
    world = q.xyz;
    gl_Position = projectionMatrix*viewMatrix*q;
  }
`;
const towerFragment = /* glsl */ `
  ${city}
  varying vec3 world, face;
  varying vec2 plan;
  varying vec4 mood;
  varying float roof;
  void main() {
    vec3 n = normalize(face);
    vec3 view = normalize(cameraPosition - world);
    float side = 1.-abs(n.y);
    float far = 1.-smoothstep(.02,.1,fwidth(world.y));
    vec3 paint = mix(vec3(1.,.975,.9), vec3(1.,.92,.76), fract(mood.z*3.)*.6);
    // Only the part that is new turns red, so the size of the change is visible.
    float fresh = mood.y*(.1+.9*smoothstep(change.x-.012,change.x+.012,world.y+n.y*.02));
    paint = mix(paint, vec3(1.,.25,.07), fresh);
    float direct = max(0., dot(n, SUN));
    float shade = direct > 0. ? sunlight(world + n*.003) : 0.;
    float air = open(world, n);
    // Floors, and on some towers fins, cut into the walls.
    float along = abs(n.x) > .5 ? plan.y : plan.x;
    float band = abs(fract(world.y/.24)-.5);
    float w = fwidth(world.y/.24);
    float slab = 1.-smoothstep(.16-w,.16+w,band);
    float bay = abs(fract((along/${WIDTH.toFixed(2)}+.5)*(mood.z>.5?4.:3.))-.5);
    float wb = fwidth(along)*6.;
    float glass = slab*smoothstep(.1-wb,.1+wb,.5-bay)*step(world.y,mood.x-.12)*step(.12,world.y);
    if (mood.z > .72) glass = smoothstep(.2-wb,.2+wb,.5-bay)*step(world.y,mood.x-.1);
    glass *= side*far*(1.-roof);
    // Bounce from the lime ground, sky above, warm sun over the lot.
    vec3 light = mix(vec3(.52,.58,.3), vec3(.63,.68,.62), n.y*.5+.5)*air;
    light = mix(vec3(.44,.56,.12), light, smoothstep(-.5,1.7,world.y));
    light += vec3(.62,.5,.42)*direct*shade*1.14;
    vec3 col = paint*light;
    vec3 window = mix(vec3(.42,.52,.14), vec3(.98,.98,.6), pow(1.-max(0.,dot(view,n)),2.)*.8+.12*shade);
    window = mix(window, vec3(.62,.09,.03), fresh);
    col = mix(col, window*(.62+.5*direct*shade), glass*.72);
    // A parapet around each flat roof.
    if (n.y > .5 && roof < .5) {
      vec2 e = abs(plan)/${(WIDTH / 2).toFixed(2)};
      float lip = smoothstep(.8,.84,max(e.x,e.y));
      col *= mix(.86,1.06,lip);
      col *= 1.-.26*(1.-lip)*smoothstep(.62,.8,max(-plan.x,plan.y)/${(WIDTH / 2).toFixed(2)})*shade;
    }
    // Light catches the corners.
    float corner = smoothstep(.90,.99,abs(along)/${(WIDTH / 2).toFixed(2)})*side;
    col += corner*.09*(.4+shade);
    col += fresh*vec3(.2,.02,0.)*(.5+.5*side) + mood.w*vec3(.12,.12,.06);
    gl_FragColor = vec4(finishing(col, world), 1.);
  }
`;

const groundFragment = /* glsl */ `
  ${city}
  uniform vec4 ring; // x, z, age, strength
  varying vec3 world;
  void main() {
    vec3 p = vec3(world.x, 0., world.z);
    float shade = sunlight(p);
    vec2 g = p.xz + ${(N / 2).toFixed(1)};
    vec2 f = abs(fract(g)-.5);
    vec2 w = fwidth(g);
    float inside = step(0.,min(g.x,g.y))*step(max(g.x,g.y),${N.toFixed(1)});
    float road = smoothstep(.43-w.x,.43+w.x,max(f.x,f.y))*(1.-smoothstep(.1,.5,w.x));
    vec3 paint = mix(vec3(.76,.88,.05), vec3(.88,.95,.3), road*inside*.55);
    float air = mix(1., open(p, vec3(0.,1.,0.)), inside);
    // Crowded streets sit a shade deeper than open ones.
    vec3 light = vec3(.44,.56,.4)*air + vec3(.6,.47,.35)*shade;
    vec3 col = paint*light;
    float r = length(p.xz-ring.xy);
    float wave = exp(-abs(r-ring.z*7.)*2.4)*exp(-ring.z*1.5)*ring.w;
    col = mix(col, vec3(1.,.3,.1), clamp(wave,0.,1.)*.85);
    gl_FragColor = vec4(finishing(col, world), 1.);
  }
`;

type Phase = "calm" | "refresh" | "changed" | "shown";

export function createKosh({ compact, say, play, pin }: WorldOptions): World {
  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.1, 160);
  let seed = 90210;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const spot = (i: number) => [(i % N) - N / 2 + 0.5, Math.floor(i / N) - N / 2 + 0.5] as const;
  const goal = new Float32Array(COUNT),
    drawn = new Float32Array(COUNT),
    speed = new Float32Array(COUNT),
    heat = new Float32Array(COUNT),
    press = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    const [x, z] = spot(i);
    const core = Math.exp(-((x + 1.5) ** 2 + (z + 2.5) ** 2) / 46);
    const east = Math.exp(-((x - 8) ** 2 + (z + 6) ** 2) / 14);
    const near = 1 - 0.72 * Math.min(1, Math.max(0, (z - 3) / 8));
    goal[i] = (0.42 + random() * 0.85 + (core * 5 + east * 3.2) * Math.pow(random(), 1.35)) * near;
  }
  const map = new DataTexture(new Float32Array(COUNT), N, N, RedFormat, FloatType);
  const shared = {
    heights: { value: map },
    tallest: { value: 7 },
    flash: { value: 0 },
    // On the tube the sky goes dark, so the skyline reads as lit pixels.
    dusk: { value: 1 },
    change: { value: new Vector2(0, 0) },
  };
  const defines = { STEPS: compact ? 9 : 15 };

  const body = new BoxGeometry(WIDTH, 1, WIDTH).translate(0, 0.5, 0);
  const hut = new BoxGeometry(WIDTH * 0.5, 1, WIDTH * 0.5).translate(0, 0.5, 0);
  for (const [part, tier] of [
    [body, 0],
    [hut, 1],
  ] as const)
    part.setAttribute("tier", new BufferAttribute(new Float32Array(part.attributes.position.count).fill(tier), 1));
  const geometry = mergeGeometries([body, hut]);
  const moods = new InstancedBufferAttribute(new Float32Array(COUNT * 4), 4);
  moods.setUsage(DynamicDrawUsage);
  geometry.setAttribute("state", moods);
  const seeds = Array.from({ length: COUNT }, random);
  const towers = new InstancedMesh(
    geometry,
    new ShaderMaterial({ uniforms: shared, defines, vertexShader: towerVertex, fragmentShader: towerFragment }),
    COUNT,
  );
  towers.frustumCulled = false;
  const matrix = new Matrix4();
  for (let i = 0; i < COUNT; i++) {
    const [x, z] = spot(i);
    towers.setMatrixAt(i, matrix.makeTranslation(x, 0, z));
  }
  scene.add(towers);

  const ring = { value: { x: 0, y: 0, z: 9, w: 0 } };
  const place = /* glsl */ `
    varying vec3 world;
    void main() { vec4 q = modelMatrix*vec4(position,1.); world = q.xyz; gl_Position = projectionMatrix*viewMatrix*q; }
  `;
  const ground = new Mesh(
    new PlaneGeometry(220, 220).rotateX(-Math.PI / 2),
    new ShaderMaterial({ uniforms: { ...shared, ring }, defines, vertexShader: place, fragmentShader: groundFragment }),
  );
  scene.add(ground);

  const sky = new Mesh(
    new SphereGeometry(120, 32, 20),
    new ShaderMaterial({
      uniforms: shared,
      side: BackSide,
      depthWrite: false,
      vertexShader: place,
      fragmentShader: /* glsl */ `
        uniform float flash, dusk;
        varying vec3 world;
        float grain(vec2 p) { return fract(52.982 * fract(dot(p, vec2(.06711056, .00583715)))) - .5; }
        void main() {
          vec3 d = normalize(world - cameraPosition);
          vec3 col = mix(vec3(.9,.95,.42), vec3(.66,.83,.03), smoothstep(0.,.3,d.y));
          // A pale sun coming up behind the tallest towers.
          float r = length(d - normalize(vec3(.02,.03,-1.)));
          col += vec3(.16,.13,.1)*exp(-max(0.,r-.12)*6.)*smoothstep(0.,.07,d.y);
          col = mix(col, vec3(1.,.985,.8), 1.-smoothstep(.12,.1225,r));
          col = mix(col, vec3(.05,.08,.02), dusk);
          col = mix(col, vec3(.9,.95,.42), flash);
          gl_FragColor = vec4(col + grain(gl_FragCoord.xy)*.03, 1.);
        }
      `,
    }),
  );
  sky.renderOrder = -1;
  scene.add(sky);

  // Where the tower used to end. The gap between the two is the change.
  const ghost = new Mesh(
    new BoxGeometry(WIDTH, 1, WIDTH).translate(0, 0.5, 0),
    new ShaderMaterial({
      uniforms: { fade: { value: 0 }, tall: { value: 1 } },
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      vertexShader: /* glsl */ `
        uniform float tall;
        varying vec2 spot;
        varying vec2 size;
        void main() {
          size = vec2(${WIDTH.toFixed(2)}, abs(normal.y) > .5 ? ${WIDTH.toFixed(2)} : tall);
          spot = uv*size;
          gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float fade;
        varying vec2 spot;
        varying vec2 size;
        void main() {
          vec2 e = min(spot, size-spot);
          float line = 1.-smoothstep(.018,.026,min(e.x,e.y));
          float hatch = smoothstep(.36,.42,abs(fract((spot.x+spot.y)*7.)-.5));
          gl_FragColor = vec4(.86,.15,.02, fade*max(line, hatch*.5+.08));
        }
      `,
    }),
  );
  ghost.visible = false;
  scene.add(ghost);

  let phase: Phase = "calm",
    clock = 0,
    focus = -1,
    before = 0,
    pushes = 0,
    spotted = 0,
    hovered = -1,
    closeness = 0,
    inside = false,
    ratio = 1.6;
  const aim = new Vector2(),
    eye = new Vector3(),
    look = new Vector3(),
    target = new Vector3(),
    origin = new Vector3(),
    ray = new Vector3(),
    tip = new Vector3(),
    under = new Vector2(99, 99),
    peek = new Vector2();

  /** The tower a screen point lands on, by testing the ray against each box. */
  function find(at: Vector2) {
    origin.setFromMatrixPosition(camera.matrixWorld);
    ray.set(at.x, at.y, 0.5).unproject(camera).sub(origin).normalize();
    let best = -1,
      nearest = Infinity;
    const half = WIDTH / 2 + 0.06;
    for (let i = 0; i < COUNT; i++) {
      const [x, z] = spot(i);
      const ax = (x - half - origin.x) / ray.x,
        bx = (x + half - origin.x) / ray.x;
      const az = (z - half - origin.z) / ray.z,
        bz = (z + half - origin.z) / ray.z;
      const ay = (0 - origin.y) / ray.y,
        by = (drawn[i] + 0.1 - origin.y) / ray.y;
      const enter = Math.max(Math.min(ax, bx), Math.min(ay, by), Math.min(az, bz));
      const leave = Math.min(Math.max(ax, bx), Math.max(ay, by), Math.max(az, bz));
      if (enter < leave && leave > 0 && enter < nearest) {
        nearest = enter;
        best = i;
      }
    }
    return best;
  }

  function push() {
    if (phase === "refresh") return;
    focus = -1;
    ghost.visible = false;
    pin(null);
    phase = "refresh";
    clock = 0;
    pushes++;
    play("click");
    say({ text: "New data is landing.", state: "refresh", count: spotted, total: pushes });
  }

  /** Swap one number in while the page is blank, the way a refresh does. */
  function swap() {
    // Somewhere you could have seen: central, unhidden, and tall enough.
    let pick = 0;
    for (let tries = 0; tries < 200; tries++) {
      pick = Math.floor(random() * COUNT);
      const [x, z] = spot(pick);
      if (Math.abs(x) > (compact ? 3.5 : 7) || z < -8 || z > 4 || goal[pick] < 0.7) continue;
      tip.set(x, goal[pick] * 0.75, z).project(camera);
      // In plain sight: never at the edge, or under the words along the bottom.
      if (Math.abs(tip.x) < 0.8 && tip.y > -0.45 && tip.y < 0.8 && find(peek.set(tip.x, tip.y)) === pick) break;
    }
    focus = pick;
    before = goal[pick];
    const grow = before < 2.6 ? 1 : random() < 0.5 ? 1 : -1;
    goal[pick] = Math.max(0.5, before + grow * (0.9 + random() * 0.9));
    drawn[pick] = goal[pick];
    phase = "changed";
    say({
      text: "One tower just changed. Press it if you saw which.",
      state: "changed",
      count: spotted,
      total: pushes,
    });
  }

  function reveal(guess: number) {
    if (phase !== "changed") return;
    const right = guess === focus;
    if (right) spotted++;
    phase = "shown";
    clock = 0;
    // Play the change again, this time with somewhere for the eye to go.
    drawn[focus] = before;
    speed[focus] = 0;
    const [x, z] = spot(focus);
    const low = Math.min(before, goal[focus]),
      high = Math.max(before, goal[focus]);
    shared.change.value.set(goal[focus] > before ? low : high, high);
    // A number that fell leaves its old height hanging in the air.
    ghost.position.set(x, low, z);
    ghost.scale.y = ghost.material.uniforms.tall.value = high - low;
    ghost.visible = goal[focus] < before;
    ring.value.x = x;
    ring.value.y = z;
    ring.value.z = 0;
    ring.value.w = 1;
    pin({ from: Math.round(before * PER_UNIT), to: Math.round(goal[focus] * PER_UNIT) });
    play("chime");
    const change = `${Math.round(before * PER_UNIT).toLocaleString("en-US")} to ${Math.round(goal[focus] * PER_UNIT).toLocaleString("en-US")}`;
    say({
      text: right
        ? `You saw it. It went from ${change}.`
        : `${guess < 0 ? "Easy to miss." : "Not that one."} This one went from ${change}.`,
      state: "shown",
      count: spotted,
      total: pushes,
    });
  }

  return {
    scene,
    camera,
    hover: () => hovered >= 0,
    press(at) {
      const i = find(at);
      if (i >= 0) press[i] = 1;
      if (phase === "changed" && i >= 0) reveal(i);
    },
    act(name) {
      if (name === "push") push();
      else reveal(-1);
    },
    update({ dt, elapsed, depth, pointer, still, aspect }) {
      ratio = aspect;
      inside = depth > 0.98;
      const step = still ? 1 : dt;
      aim.set(ease(aim.x, pointer.x, 3, dt), ease(aim.y, pointer.y, 3, dt));
      clock += still ? 9 : dt;
      if (phase === "refresh") {
        shared.flash.value = still ? 0 : Math.min(1, Math.sin(Math.min(1, clock / 0.42) * Math.PI) * 1.7);
        if (clock > 0.21 && focus < 0) swap();
      } else shared.flash.value = Math.max(0, shared.flash.value - step / 0.2);

      // Close in on the change, then drift back out for the next one.
      closeness = ease(closeness, phase === "shown" ? 1 : 0, still ? 1000 : phase === "shown" ? 2.3 : 3.2, step);
      const narrow = Math.max(0, 1.25 - ratio);
      camera.fov = 38 + narrow * 15;
      camera.aspect = ratio;
      const turn = -0.24 + aim.x * 0.16 * depth + (still ? 0 : Math.sin(elapsed * 0.13) * 0.05);
      const reach = 27 - 9 * depth + narrow * 4;
      const rise = 13 - 7.7 * depth + aim.y * 0.8 * depth;
      const dawn = Math.min(1, Math.max(0, (depth - 0.12) / 0.5));
      shared.dusk.value = 1 - dawn * dawn * (3 - 2 * dawn);
      eye.set(Math.sin(turn) * reach, rise, Math.cos(turn) * reach);
      look.set(0.2, 2.9 + narrow * 1.6, -1.5);
      if (focus >= 0 && closeness > 0.001) {
        const [x, z] = spot(focus);
        target.set(x, goal[focus] * 0.72, z);
        const k = closeness * closeness * (3 - 2 * closeness);
        look.lerp(target, k * 0.86);
        target.set(x + Math.sin(turn) * 9.5, goal[focus] + 5.4, z + Math.cos(turn) * (9.5 + narrow * 6));
        eye.lerp(target, k * 0.8);
      }
      camera.position.copy(eye);
      camera.lookAt(look);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();

      // The street under the pointer swells a little as you pass over it.
      if (inside && !still) {
        origin.setFromMatrixPosition(camera.matrixWorld);
        ray.set(pointer.x, pointer.y, 0.5).unproject(camera).sub(origin);
        const t = -(origin.y - 1.2) / ray.y;
        if (t > 0) {
          tip.copy(origin).addScaledVector(ray, t);
          under.set(ease(under.x > 90 ? tip.x : under.x, tip.x, 7, dt), ease(under.y > 90 ? tip.z : under.y, tip.z, 7, dt));
        }
      }
      hovered = inside && phase === "changed" ? find(pointer) : -1;

      const data = map.image.data as Float32Array;
      let top = 0;
      for (let i = 0; i < COUNT; i++) {
        const [x, z] = spot(i);
        // On the tube the city is an equaliser. Arriving, it stands up in a
        // wave from the middle.
        const r = Math.hypot(x, z);
        const up = Math.min(1, Math.max(0, (depth - 0.32 - r * 0.014) / 0.34));
        const surge = up * up * (3 - 2 * up);
        const pulse = 0.36 + 0.3 * Math.sin(elapsed * 2.3 + x * 0.62 + Math.sin(z * 0.5) * 1.4);
        const hill = still || !inside ? 0 : 0.42 * Math.exp(-((x - under.x) ** 2 + (z - under.y) ** 2) / 5);
        let want = goal[i] * (still && depth < 1 ? 0.6 : pulse + (1 - pulse) * surge) + hill;
        if (closeness > 0.01 && focus >= 0 && i !== focus) {
          // The neighbours in front duck, so nothing stands between you and it.
          const [fx, fz] = spot(focus);
          const ahead = (x - fx) * Math.sin(turn) + (z - fz) * Math.cos(turn);
          const across = (x - fx) * Math.cos(turn) - (z - fz) * Math.sin(turn);
          const near = Math.exp(-(across * across) / 3.2) * Math.min(1, Math.max(0, ahead * 0.8)) * Math.exp(-ahead / 7);
          want *= 1 - closeness * near * 0.8;
        }
        if (still) drawn[i] = want;
        else {
          // A springy arrival for the tower that changed, a firm one for the rest.
          const stiff = i === focus ? 62 : 190,
            damp = i === focus ? 8.2 : 24;
          speed[i] += ((want - drawn[i]) * stiff - speed[i] * damp) * dt;
          drawn[i] += speed[i] * dt;
        }
        heat[i] = ease(heat[i], i === focus && phase === "shown" ? 1 : 0, still ? 1000 : 7, step);
        press[i] = ease(press[i], i === hovered ? 0.6 : 0, still ? 1000 : 9, step);
        const h = Math.max(0.02, drawn[i] - press[i] * 0.12);
        data[i] = h;
        top = Math.max(top, h);
        moods.setXYZW(i, h, heat[i], seeds[i], press[i]);
      }
      shared.tallest.value = top;
      map.needsUpdate = true;
      moods.needsUpdate = true;
      ring.value.z += still ? 9 : dt;
      ghost.material.uniforms.fade.value = phase === "shown" ? closeness * 0.9 : 0;

      if (phase === "shown" && focus >= 0) {
        const [x, z] = spot(focus);
        tip.set(x, Math.max(drawn[focus], before) + 0.35, z).project(camera);
        pin({ x: tip.x, y: tip.y });
      }
    },
    dispose() {
      pin(null);
      for (const mesh of [towers, ground, sky, ghost]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      body.dispose();
      hut.dispose();
      towers.dispose();
      map.dispose();
    },
  };
}
