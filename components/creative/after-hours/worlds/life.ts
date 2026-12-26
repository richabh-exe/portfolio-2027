import {
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CylinderGeometry,
  DoubleSide,
  DynamicDrawUsage,
  Euler,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  type Material,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { finish } from "../materials";
import { ease, type World, type WorldOptions } from "./world";

/**
 * Life OS from the inside: a filing wall with no top. A machine arm files
 * every note it is given, and it can open any drawer but one. That drawer is
 * the project's real rule: the assistant can capture and organise, but only
 * the owner can publish, confirm a meeting or mark work done.
 */
const RADIUS = 12;
const PITCH = 1.54;
const ROW = 0.84;
const drawers = ["Journal", "Goals", "Contacts", "Work"];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Sample notes. The screen says so.
const notes = [
  { text: "What if the screen could blink?", drawer: 0 },
  { text: "Learn one new shader trick a week", drawer: 1 },
  { text: "Say hello after the meetup", drawer: 2 },
  { text: "Check the page limit twice", drawer: 3 },
];
const requests = [
  { text: "Mark this task done", ask: "It wants to mark a task done." },
  { text: "Confirm this meeting", ask: "It wants to confirm a meeting." },
  { text: "Publish this page", ask: "It wants to publish a page." },
];

const wallVertex = /* glsl */ `
  attribute float part;
  attribute vec4 slot; // open, seed, shadow from above, glow
  varying vec3 normalV, eye, local;
  varying vec2 st, screen;
  varying vec4 state;
  varying float kind, high;
  void main() {
    st = uv; local = position; state = slot; kind = part;
    vec3 p = position;
    p.z += slot.x;
    // Nobody can see inside a closed drawer.
    if (part > 1.5 && part < 2.6 && slot.x < .02) p *= 0.;
    vec4 q = instanceMatrix*vec4(p,1.);
    high = q.y;
    normalV = normalMatrix*(mat3(instanceMatrix)*normal);
    vec4 m = viewMatrix*q;
    eye = -m.xyz;
    gl_Position = projectionMatrix*m;
    screen = gl_Position.xy/gl_Position.w;
  }
`;
const air = /* glsl */ `
  uniform float dusk, aspect;
  uniform vec2 torch;
  float grain(vec2 p) { return fract(52.982 * fract(dot(p, vec2(.06711056, .00583715)))) - .5; }
  // Daylight comes down the shaft from somewhere far above.
  vec3 haze(vec3 col, float high, float far) {
    float up = smoothstep(1.2, 9.5, high);
    vec3 glow = mix(vec3(.36,.8,.36), vec3(1.,1.,.74), up);
    col += vec3(.1,.17,.06)*smoothstep(-1.,5.,high)*(1.-dusk);
    col = mix(col, glow*(1.-.85*dusk), pow(up,1.25)*.97);
    col = mix(col, vec3(.01,.2,.14), smoothstep(-.8,-5.,high)*.75);
    return col;
  }
`;
const wallFragment = /* glsl */ `
  ${air}
  uniform sampler2D labels;
  varying vec3 normalV, eye, local;
  varying vec2 st, screen;
  varying vec4 state;
  varying float kind, high;
  float box(vec2 p, vec2 b, float blur) { vec2 d = abs(p)-b; return 1.-smoothstep(-blur,blur,max(d.x,d.y)); }
  void main() {
    vec3 n = normalize(normalV), v = normalize(eye);
    vec3 r = reflect(-v,n);
    float rim = pow(1.-max(0.,dot(n,v)),3.);
    float key = max(0., dot(n, normalize(vec3(-.45,.85,.6))));
    float shine = box(r.xy-vec2(-.3,.72), vec2(.55,.12), .1) + box(r.xy-vec2(.8,.2),vec2(.05,.4),.08);
    vec3 green = mix(vec3(.03,.44,.29), vec3(.07,.55,.34), fract(state.y*9.));
    vec3 light = vec3(.5,.56,.5) + key*vec3(.66,.66,.5) + max(0.,n.y)*vec3(.2,.26,.16);
    vec3 col = green*light + shine*vec3(.5,.62,.44)*.34 + rim*vec3(.2,.42,.2)*.55;
    if (kind > .5 && kind < 1.5) {
      // Brass
      col = vec3(.3,.19,.05) + vec3(.86,.66,.27)*(.34+.5*key+.42*(.5+.5*sin(9.*r.y+2.*r.x))) + shine*.6 + rim*.3;
    } else if (kind > 1.5 && kind < 2.2) {
      // Cards, standing in rows
      col = vec3(1.,.95,.8)*light*.98;
      col *= .5+.5*smoothstep(-.3,.24,local.y);
    } else if (kind > 2.2 && kind < 2.6) {
      col = green*light*.5;
      col *= .55+.45*smoothstep(-1.5,-.1,local.z);
    } else if (kind > 2.6) {
      float id = floor(state.y*47.99);
      vec2 cell = vec2(mod(id,4.), floor(id/4.));
      vec2 at = (cell + vec2(st.x, 1.-st.y))/vec2(4.,12.);
      float ink = texture2D(labels, vec2(at.x, 1.-at.y)).r;
      col = mix(vec3(.12,.17,.1), vec3(1.,.96,.83), ink)*(.5+.5*key+.22);
    }
    // The gap round each front, and the shadow of an open drawer above.
    if (kind < .5) {
      vec2 e = vec2(.73,.38)-abs(local.xy);
      col *= .5+.5*smoothstep(0.,.05,min(e.x,e.y));
    }
    float cover = state.z*smoothstep(-.75,.35,local.y)*(1.-smoothstep(.05,.7,state.x));
    col *= 1.-cover*.62;
    // A little lamp follows the pointer across the enamel.
    float beam = exp(-dot((screen-torch)*vec2(aspect,1.),(screen-torch)*vec2(aspect,1.))*5.);
    // Light gathers where the work is and leaves the corners deep.
    float pool = exp(-dot(screen*vec2(.95,.8),screen*vec2(.95,.8)));
    col *= mix(1., .46+.72*pool, 1.-dusk);
    col *= 1.+beam*(.5+.5*shine);
    col += state.w*vec3(.1,.13,.05);
    col = haze(col, high, eye.z);
    col *= 1.-.32*dusk;
    gl_FragColor = vec4(col + grain(gl_FragCoord.xy)*.04, 1.);
  }
`;

const paperVertex = /* glsl */ `
  uniform float sway;
  varying vec2 st;
  varying vec3 normalV, eye;
  void main() {
    st = uv;
    vec3 p = position;
    float hang = .36-p.y; // held by the top edge
    p.z += hang*hang*sway*1.4 + .02*sin(p.x*3.);
    vec4 q = modelViewMatrix*vec4(p,1.);
    eye = -q.xyz; normalV = normalMatrix*normalize(vec3(0., hang*sway*2.8, 1.));
    gl_Position = projectionMatrix*q;
  }
`;
const paperFragment = /* glsl */ `
  uniform sampler2D ink;
  varying vec2 st;
  varying vec3 normalV, eye;
  float grain(vec2 p) { return fract(52.982 * fract(dot(p, vec2(.06711056, .00583715)))) - .5; }
  void main() {
    vec4 pen = texture2D(ink, st);
    if (pen.a < .5) discard;
    vec3 n = normalize(normalV);
    if (!gl_FrontFacing) n = -n;
    float key = max(0., dot(n, normalize(vec3(-.45,.7,.8))));
    vec3 col = (gl_FrontFacing ? pen.rgb : vec3(1.,.95,.82))*(.62+.46*key);
    gl_FragColor = vec4(col + grain(gl_FragCoord.xy)*.035, 1.);
  }
`;

type Phase = "idle" | "fetch" | "bring" | "lower" | "rise" | "knock" | "asking" | "unlock" | "leave";

export function createLife({ compact, say, play, fonts }: WorldOptions): World {
  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.1, 80);
  const COLUMNS = compact ? 14 : 28,
    BELOW = 9,
    ROWS = 44;
  const COUNT = COLUMNS * ROWS;
  let seed = 4711;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const angleOf = (column: number) => ((column - (COLUMNS - 1) / 2) * PITCH) / RADIUS;
  const heightOf = (row: number) => (row - BELOW) * ROW;

  // Labels for every drawer: four subjects, twelve months.
  const sheet = document.createElement("canvas");
  sheet.width = 1024;
  sheet.height = 1024;
  const labels = new CanvasTexture(sheet);
  labels.anisotropy = 8;
  {
    const ctx = sheet.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.fillStyle = "#000";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 38px ${fonts.sans}`;
    for (let i = 0; i < 48; i++)
      ctx.fillText(`${drawers[i % 4]} ${months[Math.floor(i / 4)]}`, ((i % 4) + 0.5) * 256, (Math.floor(i / 4) + 0.5) * (1024 / 12), 236);
  }

  const shared = {
    dusk: { value: 1 },
    torch: { value: new Vector2(0, 0) },
    aspect: { value: 1.6 },
    labels: { value: labels },
  };

  function tagged(geometry: BufferGeometry, part: number, x = 0, y = 0, z = 0) {
    const piece = geometry.index ? geometry.toNonIndexed() : geometry;
    piece.translate(x, y, z);
    piece.setAttribute("part", new BufferAttribute(new Float32Array(piece.attributes.position.count).fill(part), 1));
    return piece;
  }
  function tray(width: number) {
    const pieces = [
      tagged(new BoxGeometry(0.035, 0.5, 1.5), 2.4, -width / 2 + 0.05, -0.05, -0.8),
      tagged(new BoxGeometry(0.035, 0.5, 1.5), 2.4, width / 2 - 0.05, -0.05, -0.8),
      tagged(new BoxGeometry(width - 0.1, 0.03, 1.5), 2.4, 0, -0.3, -0.8),
    ];
    for (let i = 0; i < 9; i++)
      pieces.push(
        tagged(new BoxGeometry(width - 0.2, 0.46 + ((i * 7) % 4) * 0.025, 0.02), 2, ((i * 5) % 3) * 0.02 - 0.02, -0.03, -0.55 - i * 0.1),
      );
    return pieces;
  }
  const pull = () => new TorusGeometry(0.15, 0.03, 6, 12, Math.PI).rotateX(2.05);
  const wallShape = mergeGeometries([
    tagged(new RoundedBoxGeometry(1.46, 0.76, 0.1, 1, 0.032), 0),
    tagged(new RoundedBoxGeometry(0.72, 0.25, 0.03, 1, 0.012), 1, 0, 0.1, 0.06),
    tagged(new PlaneGeometry(0.62, 0.17), 3, 0, 0.1, 0.0765),
    tagged(pull(), 1, 0, -0.12, 0.07),
    ...tray(1.46),
  ]);
  const slots = new InstancedBufferAttribute(new Float32Array(COUNT * 4), 4);
  slots.setUsage(DynamicDrawUsage);
  wallShape.setAttribute("slot", slots);
  const wall = new InstancedMesh(
    wallShape,
    new ShaderMaterial({ uniforms: shared, vertexShader: wallVertex, fragmentShader: wallFragment }),
    COUNT,
  );
  wall.frustumCulled = false;
  const ajar = new Float32Array(COUNT),
    open = new Float32Array(COUNT),
    wish = new Float32Array(COUNT),
    seeds = new Float32Array(COUNT);
  const own = [COLUMNS / 2 - 1, COLUMNS / 2].map((c) => BELOW * COLUMNS + c);
  {
    const matrix = new Matrix4(),
      turn = new Quaternion(),
      at = new Vector3(),
      size = new Vector3();
    for (let i = 0; i < COUNT; i++) {
      const a = angleOf(i % COLUMNS),
        y = heightOf(Math.floor(i / COLUMNS));
      seeds[i] = random();
      // A few were never quite shut.
      const near = Math.abs(i % COLUMNS - (COLUMNS - 1) / 2) < 2.6 && Math.abs(y) < 1.4;
      ajar[i] = !near && random() < 0.17 ? 0.2 + random() * 0.8 : 0;
      at.set(Math.sin(a) * RADIUS, y, -Math.cos(a) * RADIUS);
      turn.setFromEuler(new Euler(0, -a, 0));
      size.setScalar(own.includes(i) ? 0 : 1);
      wall.setMatrixAt(i, matrix.compose(at, turn, size));
    }
  }
  scene.add(wall);

  const back = new Mesh(
    new CylinderGeometry(RADIUS + 0.06, RADIUS + 0.06, 60, 64, 1, true).translate(0, 18, 0),
    new ShaderMaterial({
      uniforms: shared,
      side: BackSide,
      vertexShader: "varying float high; void main(){ high = position.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: `${air} varying float high; void main(){ gl_FragColor = vec4(haze(vec3(.012,.15,.1), high, 1.), 1.); }`,
    }),
  );
  scene.add(back);

  // The one drawer it can't open.
  const ivory = finish("#fff6e4", 0.22),
    brass = finish("#e0ac4a", 0.5, 0.42),
    orange = finish("#ff5a14", 0.3),
    ink = finish("#1d2a22", 0.3),
    chrome = finish("#e9ece4", 0.6, 0.8);
  const solid = (parent: Group, geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const vault = new Group();
  vault.position.set(0, 0, -RADIUS);
  scene.add(vault);
  const body = new Group();
  vault.add(body);
  solid(body, new RoundedBoxGeometry(3, 0.78, 0.2, 3, 0.06), orange, 0, 0, 0.04);
  solid(body, new BoxGeometry(0.05, 0.5, 1.5), ink, -1.4, -0.05, -0.8);
  solid(body, new BoxGeometry(0.05, 0.5, 1.5), ink, 1.4, -0.05, -0.8);
  solid(body, new BoxGeometry(2.8, 0.04, 1.5), ink, 0, -0.3, -0.8);
  for (let i = 0; i < 7; i++)
    solid(body, new BoxGeometry(2.64, 0.44 + (i % 3) * 0.04, 0.02), ivory, 0, -0.04, -0.6 - i * 0.12);
  solid(body, new TorusGeometry(0.2, 0.038, 8, 20, Math.PI).rotateX(2.05), brass, 0.92, 0.06, 0.14);
  const plate = document.createElement("canvas");
  plate.width = 768;
  plate.height = 192;
  const plateMap = new CanvasTexture(plate);
  plateMap.anisotropy = 8;
  {
    const ctx = plate.getContext("2d")!;
    ctx.fillStyle = "#1b3d2d";
    ctx.fillRect(0, 0, 768, 192);
    ctx.fillStyle = "#fff0d2";
    ctx.textBaseline = "middle";
    ctx.font = `400 132px ${fonts.display}`;
    ctx.fillText("OWNER ONLY", 40, 102, 690);
  }
  const signSkin = new ShaderMaterial({
    uniforms: { map: { value: plateMap } },
    vertexShader: "varying vec2 st; void main(){ st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "uniform sampler2D map; varying vec2 st; void main(){ gl_FragColor=vec4(texture2D(map,st).rgb,1.); }",
  });
  solid(body, new PlaneGeometry(1.28, 0.32), signSkin, -0.62, 0.02, 0.145);
  solid(body, new RoundedBoxGeometry(1.4, 0.42, 0.03, 2, 0.02), brass, -0.62, 0.02, 0.128);
  const latch = new Group();
  latch.position.set(0.34, 0.02, 0.17);
  body.add(latch);
  solid(latch, new CylinderGeometry(0.17, 0.19, 0.07, 28).rotateX(Math.PI / 2), brass);
  solid(latch, new RoundedBoxGeometry(0.1, 0.52, 0.09, 2, 0.03), brass, 0, 0, 0.06);
  const lampSkin = new ShaderMaterial({
    uniforms: { tint: { value: new Vector3(1, 0.62, 0.12) }, level: { value: 0.2 } },
    vertexShader:
      "varying vec3 n; void main(){ n=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader:
      "uniform vec3 tint; uniform float level; varying vec3 n; void main(){ float f=normalize(n).z; vec3 c=tint*(.28+.9*level*f)+vec3(1.,.95,.8)*pow(max(0.,normalize(n).y*.7+f*.6),14.)*.5; gl_FragColor=vec4(c,1.); }",
  });
  solid(body, new SphereGeometry(0.075, 20, 14), lampSkin, 1.32, 0.22, 0.13);

  // The arm: the same ivory and orange as the computer it lives in.
  const arm = new Group();
  scene.add(arm);
  const head = new Group();
  arm.add(head);
  solid(head, new CylinderGeometry(0.045, 0.045, 18, 14), chrome, 0, 9.6, 0);
  solid(head, new CylinderGeometry(0.1, 0.1, 12, 18), ivory, 0, 7.2, 0);
  solid(head, new CylinderGeometry(0.12, 0.12, 0.13, 18), orange, 0, 1.22, 0);
  solid(head, new SphereGeometry(0.15, 22, 16), ink, 0, 0.56, 0);
  solid(head, new RoundedBoxGeometry(0.66, 0.36, 0.4, 3, 0.1), ivory, 0, 0.26, 0);
  solid(head, new RoundedBoxGeometry(0.67, 0.07, 0.41, 2, 0.03), orange, 0, 0.12, 0);
  // Two pixels for eyes, borrowed from the face on the screen.
  const eyeSkin = lampSkin.clone();
  eyeSkin.uniforms.tint.value = new Vector3(1, 0.72, 0.24);
  eyeSkin.uniforms.level.value = 1;
  const eyes = new Group();
  eyes.position.set(0, 0.3, 0.2);
  head.add(eyes);
  solid(eyes, new RoundedBoxGeometry(0.4, 0.19, 0.02, 2, 0.05), ink, 0, 0, 0);
  const eyeL = solid(eyes, new BoxGeometry(0.045, 0.1, 0.01), eyeSkin, -0.075, 0, 0.012),
    eyeR = solid(eyes, new BoxGeometry(0.045, 0.1, 0.01), eyeSkin, 0.075, 0, 0.012);
  const fingers = [1, -1].map((side) => {
    const finger = solid(head, new RoundedBoxGeometry(0.34, 0.17, 0.05, 2, 0.02), ink, 0, 0.015, side * 0.05);
    return { finger, side };
  });

  const writing = document.createElement("canvas");
  writing.width = 1024;
  writing.height = 640;
  const written = new CanvasTexture(writing);
  written.anisotropy = 8;
  const cardSkin = new ShaderMaterial({
    uniforms: { ink: { value: written }, sway: { value: 0 } },
    vertexShader: paperVertex,
    fragmentShader: paperFragment,
    side: DoubleSide,
  });
  const card = new Mesh(new PlaneGeometry(1.16, 0.725, 8, 8), cardSkin);
  scene.add(card);

  async function write(text: string, tab: string, urgent: boolean) {
    const ctx = writing.getContext("2d")!;
    const font = `700 116px ${fonts.note}`;
    await document.fonts.load(font, text).catch(() => {});
    ctx.clearRect(0, 0, 1024, 640);
    ctx.fillStyle = "#fff3d4";
    ctx.beginPath();
    ctx.roundRect(0, 78, 1024, 562, 22);
    ctx.roundRect(urgent ? 560 : 60, 0, 404, 140, 26);
    ctx.fill();
    ctx.fillStyle = urgent ? "#e0470c" : "#0c7a4d";
    ctx.beginPath();
    ctx.roundRect(urgent ? 560 : 60, 0, 404, 92, 26);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `800 50px ${fonts.sans}`;
    ctx.textAlign = "center";
    ctx.fillText(tab, urgent ? 762 : 262, 64);
    ctx.textAlign = "left";
    ctx.fillStyle = "#0c7a4d38";
    for (let y = 236; y < 620; y += 112) ctx.fillRect(48, y, 928, 4);
    ctx.fillStyle = "#1a3a2b";
    ctx.font = font;
    let line = "",
      y = ctx.measureText(text).width > 900 ? 330 : 442;
    for (const word of text.split(" ")) {
      const longer = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(longer).width > 900) {
        ctx.fillText(line, 60, y);
        line = word;
        y += 112;
      } else line = longer;
    }
    ctx.fillText(line, 60, y);
    written.needsUpdate = true;
  }

  let phase: Phase = "idle",
    clock = 0,
    turn = 0, // which note is next
    filed = 0,
    asked = 0,
    slot = -1,
    held = false,
    dropped = false,
    greeted = false,
    inside = false,
    ratio = 1.6,
    knocks = 0;
  let a = 0,
    y = 9,
    reach = 0,
    va = 0,
    wantA = 0,
    wantY = 9,
    grip = 0,
    sway = 0,
    vsway = 0,
    latched = 1,
    ajarOwn = 0,
    lamp = 0,
    hovered = -1;
  const aim = new Vector2(),
    origin = new Vector3(),
    ray = new Vector3(),
    spot = new Vector3();
  const OVER = 1.06, // card clear of the drawer
    IN = 0.36; // card standing among the others

  function begin() {
    if (phase !== "idle") return;
    const owner = turn % 3 === 2;
    phase = "fetch";
    clock = 0;
    held = true;
    dropped = false;
    card.visible = true;
    if (owner) {
      const { text } = requests[asked % requests.length];
      slot = -1;
      wantA = 0;
      void write(text, "Needs you", true);
    } else {
      const note = notes[filed % notes.length];
      // Somewhere in view, in a drawer whose label matches the note.
      const span = compact ? 1.4 : 1.6;
      const choices: number[] = [];
      for (let i = 0; i < COUNT; i++) {
        const c = Math.abs(i % COLUMNS - (COLUMNS - 1) / 2),
          h = heightOf(Math.floor(i / COLUMNS));
        if (c > span || Math.abs(h) > 1.3 || own.includes(i) || ajar[i]) continue;
        if (Math.floor(seeds[i] * 47.99) % 4 === note.drawer) choices.push(i);
      }
      slot = choices[Math.floor(random() * choices.length)] ?? own[0] - 1;
      wantA = angleOf(slot % COLUMNS);
      void write(note.text, drawers[note.drawer], false);
    }
    say({ text: owner ? "" : "One note, coming down.", state: "busy", count: filed });
  }
  const level = () => (slot < 0 ? 0 : heightOf(Math.floor(slot / COLUMNS)));
  function next(to: Phase) {
    phase = to;
    clock = 0;
  }
  function decide(yes: boolean) {
    if (phase !== "asking") return;
    asked++;
    if (yes) {
      play("latch");
      next("unlock");
      say({ text: "You turned the latch.", state: "busy", count: filed });
    } else {
      play("paper");
      next("leave");
      say({
        text: "Put back. It can ask again, but it can’t get in.",
        state: "rest",
        count: filed,
      });
    }
  }

  function under(at: Vector2) {
    origin.setFromMatrixPosition(camera.matrixWorld);
    ray.set(at.x, at.y, 0.5).unproject(camera).sub(origin).normalize();
    const p = ray.x ** 2 + ray.z ** 2,
      q = origin.x * ray.x + origin.z * ray.z,
      s = origin.x ** 2 + origin.z ** 2 - RADIUS * RADIUS;
    const t = (-q + Math.sqrt(Math.max(0, q * q - p * s))) / p;
    spot.copy(origin).addScaledVector(ray, t);
    const c = Math.round((Math.atan2(spot.x, -spot.z) * RADIUS) / PITCH + (COLUMNS - 1) / 2),
      r = Math.round(spot.y / ROW) + BELOW;
    return c < 0 || r < 0 || c >= COLUMNS || r >= ROWS ? -1 : r * COLUMNS + c;
  }

  return {
    scene,
    camera,
    hover: () => hovered >= 0,
    press(at) {
      const i = under(at);
      if (i < 0) return;
      if (own.includes(i)) return phase === "asking" ? decide(true) : play("latch");
      if (i !== slot) {
        wish[i] = 1.6;
        play("thud");
      }
    },
    act(name) {
      if (name === "approve") decide(true);
      else if (name === "refuse") decide(false);
      else begin();
    },
    update({ dt, elapsed, depth, pointer, still, aspect }) {
      ratio = aspect;
      inside = depth > 0.98;
      const step = still ? 1 : dt;
      aim.set(ease(aim.x, pointer.x, 3, dt), ease(aim.y, pointer.y, 3, dt));
      const narrow = Math.max(0, 1.2 - ratio);
      camera.fov = 42 + narrow * 14;
      camera.aspect = ratio;
      camera.position.set(aim.x * 0.5 * depth, 0.15 - 1.05 * depth + aim.y * 0.3 * depth, 6 - 10.4 * depth);
      camera.rotation.set(0.04 + 0.2 * depth + aim.y * 0.06 * depth + narrow * 0.03, -aim.x * 0.1 * depth, 0, "YXZ");
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      shared.aspect.value = ratio;
      shared.torch.value.set(inside && !still ? aim.x : 0, inside && !still ? aim.y : 0.1);
      const dawn = Math.min(1, Math.max(0, (depth - 0.12) / 0.5));
      shared.dusk.value = 1 - dawn * dawn * (3 - 2 * dawn);

      // The first note comes by itself, so the arm introduces itself.
      if (inside && !greeted) {
        greeted = true;
        begin();
      }
      clock += still ? 9 : dt;
      // On the tube it is already hard at work.
      if (!inside && phase === "idle" && !still && depth < 0.02 && clock > 1.2 && !greeted) begin();

      const base = level();
      const reached = still || (Math.abs(a - wantA) < 0.006 && Math.abs(y - wantY) < 0.02);
      switch (phase) {
        case "idle":
          wantY = 8.5;
          break;
        case "fetch":
          wantY = base + 6.5;
          if (clock > 0.35 && (still || Math.abs(a - wantA) < 0.02)) next("bring");
          break;
        case "bring":
          wantY = base + OVER;
          if (reached && clock > 0.5) next(slot < 0 ? "knock" : "lower");
          break;
        case "lower":
          wantY = base + IN;
          if (reached && clock > 0.3) {
            held = false;
            dropped = true;
            play("paper");
            next("rise");
          }
          break;
        case "rise":
          if (clock > 0.22) wantY = base + 7;
          if (clock > 1.25) {
            play("thud");
            const owner = slot < 0;
            filed += owner ? 0 : 1;
            turn++;
            card.visible = false;
            dropped = false;
            const name = owner ? "" : drawers[Math.floor(seeds[slot] * 47.99) % 4];
            say({
              text: owner
                ? "Approved and filed. That lock is in the database, not in a prompt."
                : `Filed under ${name}. The assistant can do that all day.`,
              state: "rest",
              count: filed,
            });
            next("idle");
          }
          break;
        case "knock": {
          // It tries the drawer twice. Nothing gives.
          const beat = Math.floor(clock / 0.34);
          reach = still ? 0 : Math.max(0, Math.sin((clock / 0.34) * Math.PI * 2)) * 0.3;
          if (beat > knocks && beat < 3) {
            knocks = beat;
            play("latch");
          }
          if (clock > 0.95) {
            knocks = 0;
            next("asking");
            say({
              text: `${requests[asked % requests.length].ask} It can’t open this one. Only the owner can, and right now that’s you.`,
              state: "asking",
              count: filed,
            });
          }
          break;
        }
        case "asking":
          wantY = base + OVER + 0.02;
          break;
        case "unlock":
          if (clock > 0.55) next("lower");
          break;
        case "leave":
          wantY = base + 8;
          if (clock > 1.3) {
            turn++;
            card.visible = false;
            next("idle");
          }
          break;
      }
      if (phase !== "knock") reach = ease(reach, 0, 12, step);

      // The arm swings like something with weight on the end of it.
      if (still) {
        a = wantA;
        y = wantY;
        sway = vsway = va = 0;
      } else {
        va += ((wantA - a) * 26 - va * 9) * dt;
        a += va * dt;
        const slow = phase === "lower" ? 5.5 : phase === "rise" || phase === "leave" ? 4 : 5;
        y = ease(y, wantY, slow, dt);
        vsway += (-va * 5.5 - sway * 60 - vsway * 5) * dt;
        sway += vsway * dt;
      }
      const r = RADIUS - 0.62 - reach * -1;
      arm.position.set(Math.sin(a) * r, y, -Math.cos(a) * r);
      arm.rotation.y = -a;
      head.rotation.z = still ? 0 : sway * 0.08;
      grip = ease(grip, held ? 0 : 1, still ? 1000 : 14, step);
      for (const { finger, side } of fingers) finger.position.z = side * (0.045 + grip * 0.075);
      const blink = still || Math.abs((elapsed % 3.7) - 3) > 0.07 ? 1 : 0.12;
      const puzzled = phase === "asking" ? 0.55 : 1;
      eyeL.scale.y = blink * puzzled;
      eyeR.scale.y = blink;
      eyes.position.x = aim.x * 0.02;

      if (held) {
        card.position.set(0, -0.36, 0).applyMatrix4(arm.matrixWorld.compose(arm.position, arm.quaternion, arm.scale));
        card.rotation.set(0, -a, still ? 0 : sway * 0.5);
        cardSkin.uniforms.sway.value = still ? 0 : reach * 0.4 + Math.abs(sway) * 0.15;
      } else if (dropped) {
        // Let go: it stands in the drawer and rides home with it.
        const slid = slot < 0 ? ajarOwn : open[slot];
        const depthIn = RADIUS + 0.43 - slid;
        card.position.set(Math.sin(a) * depthIn, base + IN - 0.36, -Math.cos(a) * depthIn);
        card.rotation.set(0, -a, 0);
        card.visible = slid > 0.12;
      }

      // Drawers
      hovered = -1;
      const over = inside && !still ? under(pointer) : -1;
      if (phase === "asking" && own.includes(inside ? under(pointer) : -1)) hovered = over;
      else if (over >= 0 && !own.includes(over)) hovered = over;
      const filing = phase === "bring" || phase === "lower" || (phase === "rise" && clock < 0.5);
      for (let i = COUNT - 1; i >= 0; i--) {
        wish[i] = Math.max(0, wish[i] - dt);
        let target = ajar[i];
        if (i === slot) target = filing ? 1.05 : 0;
        else if (wish[i] > 0) target = 0.95;
        else if (i === over) target = Math.max(target, 0.17);
        open[i] = ease(open[i], target, still ? 1000 : i === slot ? 7 : 9, step);
        const above = i + COLUMNS < COUNT ? (own.includes(i + COLUMNS) ? ajarOwn : open[i + COLUMNS]) : 0;
        slots.setXYZW(i, open[i], seeds[i], Math.min(1, above * 1.3), i === over ? 1 : 0);
      }
      slots.needsUpdate = true;

      const letIn = slot < 0 && (phase === "unlock" || phase === "lower" || (phase === "rise" && clock < 0.5));
      latched = ease(latched, letIn || (slot < 0 && phase === "rise") ? 0 : 1, still ? 1000 : 9, step);
      latch.rotation.z = (1 - latched) * (Math.PI / 2);
      ajarOwn = ease(ajarOwn, letIn && (still || latched < 0.12) ? 1.05 : 0, still ? 1000 : 7, step);
      body.position.z = ajarOwn - (phase === "knock" ? reach * 0.05 : 0);
      const waiting = phase === "asking" || phase === "knock";
      lamp = ease(lamp, waiting ? 0.75 + (still ? 0.25 : 0.25 * Math.sin(elapsed * 6)) : letIn ? 1 : 0.12, 12, step);
      lampSkin.uniforms.level.value = lamp;
      if (letIn) lampSkin.uniforms.tint.value.set(0.35, 1, 0.42);
      else lampSkin.uniforms.tint.value.set(1, 0.6, 0.12);
    },
    dispose() {
      const materials = new Set<Material>();
      scene.traverse((node) => {
        if (!(node instanceof Mesh)) return;
        node.geometry.dispose();
        materials.add(node.material);
      });
      for (const material of materials) material.dispose();
      wall.dispose();
      labels.dispose();
      plateMap.dispose();
      written.dispose();
    },
  };
}
