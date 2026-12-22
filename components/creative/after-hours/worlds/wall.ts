import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  DynamicDrawUsage,
  Euler,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ease } from "./world";

/**
 * The ending. The computer you have been talking to turns out to be one of
 * hundreds, and every one of them is looking at your cursor. The faces are
 * the computer's own inventions, made from a seed in the shader. The only
 * one a person drew is the one in the middle.
 */
export const SPACE = 3.78;

const vertexShader = /* glsl */ `
  attribute float part;
  attribute vec4 who; // seed, paint, mood, power
  attribute vec2 look;
  varying vec3 normalV, eye, local;
  varying vec2 st, gaze;
  varying vec4 self;
  varying float kind, far;
  void main() {
    vec4 q = instanceMatrix*vec4(position,1.);
    vec4 p = modelViewMatrix*q;
    normalV = normalMatrix*(mat3(instanceMatrix)*normal);
    local = position; eye = -p.xyz; st = uv; kind = part; self = who; gaze = look;
    far = length(instanceMatrix[3].xy*vec2(.62,1.));
    gl_Position = projectionMatrix*p;
  }
`;
const fragmentShader = /* glsl */ `
  uniform float time, dark;
  varying vec3 normalV, eye, local;
  varying vec2 st, gaze;
  varying vec4 self;
  varying float kind, far;
  float grain(vec2 p) { return fract(52.982 * fract(dot(p, vec2(.06711056, .00583715)))) - .5; }
  float box(vec2 p, vec2 b, float blur) { vec2 d = abs(p)-b; return 1.-smoothstep(-blur,blur,max(d.x,d.y)); }
  float dice(float k) { return fract(sin(self.x*91.7+k*47.3)*4375.85); }
  float arc(vec2 p, float w, float h) {
    float x = clamp(p.x/w,-1.,1.);
    return length(vec2(max(abs(p.x)-w,0.), p.y-h*x*x));
  }
  float soft;
  float ink(float d, float w) { return 1.-smoothstep(w-soft,w+soft,d); }
  float face(vec2 p) {
    p -= gaze;
    bool glad = self.z>.5;
    float eyes = glad ? 2. : floor(dice(1.)*7.99);
    float mouth = glad ? 3. : floor(dice(2.)*7.99);
    float beat = mod(time*(.8+.4*dice(5.))+dice(4.)*9., 4.7);
    float blink = smoothstep(.02,.12,abs(beat-3.9));
    float gap = .24+.1*dice(3.), side = sign(p.x);
    vec2 e = vec2(abs(p.x)-gap, p.y-.14);
    float d;
    if (eyes<1.) d = ink(length(vec2(e.x,max(abs(e.y)-.1*blink,0.))),.07);
    else if (eyes<2.) d = ink(length(e/vec2(1.,max(.2,blink))),.088);
    else if (eyes<3.) d = ink(arc(e-vec2(0.,.06),.115,-.13),.042);
    else if (eyes<4.) d = ink(abs(length(e/vec2(1.,max(.25,blink)))-.105),.036);
    else if (eyes<5.) d = side<0. ? ink(length(vec2(max(abs(e.x)-.1,0.),e.y)),.04) : ink(length(vec2(e.x,max(abs(e.y)-.1*blink,0.))),.07);
    else if (eyes<6.) d = ink(arc(e,.115,.1),.04);
    else if (eyes<7.) d = max(ink(abs(length(e)-.17),.03), max(ink(length(e),.055*blink), ink(length(vec2(max(abs(p.x)-.12,0.),p.y-.17)),.026)));
    else d = max(ink(length(vec2(max(abs(e.x)-.085,0.),max(abs(e.y)-.085*blink,0.))),.022), ink(length(vec2(max(abs(e.x)-.12,0.),e.y-.24+side*.03)),.03));
    float w = .17+.15*dice(6.);
    vec2 m = p+vec2(0.,.29);
    float l;
    if (mouth<1.) l = ink(arc(m+vec2(0.,.03),w,.13),.04);
    else if (mouth<2.) l = ink(length(vec2(max(abs(m.x)-w*.8,0.),m.y)),.038);
    else if (mouth<3.) l = ink(abs(length(m)-.085),.036);
    else if (mouth<4.) l = max(length(m-vec2(0.,.06))<.21+.05*dice(7.) && m.y<.06 ? 1. : 0., ink(length(vec2(max(abs(m.x)-.2,0.),m.y-.06)),.034));
    else if (mouth<5.) l = ink(abs(m.y-.28*m.x)*.96+max(0.,abs(m.x)-w)*2.,.038);
    else if (mouth<6.) l = ink(abs(m.y-.045*sin(m.x*25.))+max(0.,abs(m.x)-w*1.2)*2.,.034);
    else if (mouth<7.) l = ink(arc(vec2(abs(m.x)-.115,m.y),.115,.09),.036);
    else l = max(ink(arc(m,w,.1),.036), ink(length(vec2(m.x-.09,max(abs(m.y+.05)-.03,0.))),.06));
    return max(d,l);
  }
  vec3 paint(float n) {
    if (n<.5) return vec3(1.,.941,.812);
    if (n<1.5) return vec3(.98,.85,.62);
    if (n<2.5) return vec3(1.,.36,.09);
    if (n<3.5) return vec3(.8,.89,.12);
    if (n<4.5) return vec3(.07,.6,.38);
    return vec3(.2,.29,.9);
  }
  void main() {
    if (kind>4.5) {
      vec2 p = (st*2.-1.)*vec2(1.,.746);
      vec2 c = p*(1.+.065*dot(p,p));
      // Chunky cells up close, clean lines once a cell is smaller than a pixel.
      float wide = fwidth(p.x);
      float cells = 24.;
      soft = max(.012,wide*.7);
      float chunk = 1.-smoothstep(.35,.8,wide*cells);
      float lit = mix(face(c), face(floor(c*cells+.5)/cells), chunk);
      float halo = 0.;
      soft = .16;
      halo = face(c);
      float on = self.w;
      vec3 col = vec3(.075,.062,.052)+vec3(.1,.045,.014)*max(0.,1.-dot(p,p));
      col += on*(vec3(1.,.58,.18)*lit*(.93+.07*cos(p.y*160.)*chunk)+vec3(.62,.22,.04)*halo*.55);
      col += vec3(1.,.5,.2)*(1.-on)*step(.02,on)*exp(-abs(p.y)*30.);
      vec3 n = normalize(normalV), v = normalize(eye), r = reflect(-v,n);
      col += vec3(.24,.21,.18)*box(r.xy-vec2(-.4,.5),vec2(.6,.1),.06)*smoothstep(-.1,.7,p.y);
      col *= .55+.45*smoothstep(0.,.09,min(1.-abs(p.x),.746-abs(p.y)));
      gl_FragColor = vec4(col,1.);
      return;
    }
    vec3 n = normalize(normalV), v = normalize(eye), r = reflect(-v,n);
    vec3 tint = kind<.5 ? paint(self.y) : kind<1.5 ? paint(self.y)*.9 : kind<2.5 ? vec3(.15,.135,.125) : kind<3.5 ? vec3(1.,.32,.05) : vec3(.66,.63,.6);
    float rim = pow(1.-max(0.,dot(n,v)),3.);
    float key = max(0.,dot(n,normalize(vec3(-.62,.83,.62))));
    vec3 light = vec3(.41,.35,.32)+key*vec3(.67,.69,.71)+max(0.,n.y)*.13+max(0.,-n.y)*vec3(.46,.175,.065)+vec3(.34,.119,.038)*max(n.x,0.);
    light *= 1.+clamp(local.y,-1.,1.)*.085;
    vec3 col = tint*light;
    float shine = box(r.xy-vec2(-.38,.76),vec2(.5,.14),.085)+box(r.xy-vec2(.91,.23),vec2(.06,.41),.065);
    col += .16*shine*vec3(1.,.94,.82)+vec3(1.,.72,.47)*rim*.16;
    col += vec3(1.,.43,.16)*pow(max(0.,dot(n,normalize(vec3(.85,.22,-.45)))),5.)*.85;
    col = min(col,.88+.12*(1.-exp(-max(col-.88,vec3(0.))*8.)));
    // A pool of light in the middle; the far ones sink into the room.
    col = mix(col,col*vec3(.86,.44,.25),.2+.62*smoothstep(3.,24.,far));
    vec3 night = tint*light*vec3(.2,.085,.065)+tint*vec3(1.,.5,.15)*(pow(max(0.,n.z),3.)*.13+rim*.6);
    col = mix(col,night,dark);
    gl_FragColor = vec4(col+grain(gl_FragCoord.xy)*.05,1.);
  }
`;

function piece(geometry: BufferGeometry, part: number, x = 0, y = 0, z = 0) {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry;
  flat.translate(x, y, z);
  flat.setAttribute("part", new BufferAttribute(new Float32Array(flat.attributes.position.count).fill(part), 1));
  return flat;
}

/** The same computer in about a thousand triangles. */
function smallMachine() {
  const aerial = new Matrix4().makeRotationZ(-0.46).setPosition(0.65, 1.35, -0.42);
  const rod = piece(new CylinderGeometry(0.045, 0.055, 1, 8), 4, 0, 0.5, 0).applyMatrix4(aerial);
  const ball = piece(new SphereGeometry(0.14, 12, 8), 3, 0, 1.04, 0).applyMatrix4(aerial);
  return mergeGeometries([
    piece(new RoundedBoxGeometry(3.12, 2.76, 1.86, 2, 0.23), 1, 0, 0, -0.26),
    piece(new RoundedBoxGeometry(3.16, 2.8, 0.48, 2, 0.19), 0, 0, 0, 0.94),
    piece(new RoundedBoxGeometry(2.78, 1.98, 0.08, 1, 0.03), 2, 0, 0.218, 1.17),
    piece(new PlaneGeometry(2.58, 1.8), 5, 0, 0.218, 1.216),
    piece(new BoxGeometry(1.06, 0.12, 0.03), 2, 0.204, -1.035, 1.185),
    piece(new RoundedBoxGeometry(0.25, 0.24, 0.1, 1, 0.04), 3, 1.197, -1.033, 1.2),
    piece(new BoxGeometry(0.24, 0.2, 0.02), 2, -1.19, -1.047, 1.183),
    piece(new BoxGeometry(0.48, 0.15, 0.42), 2, -1.12, -1.405, 0.84),
    piece(new BoxGeometry(0.48, 0.15, 0.42), 2, 1.12, -1.405, 0.84),
    rod,
    ball,
  ]);
}

export type Wall = ReturnType<typeof createWall>;

export function createWall(compact: boolean, dark: { value: number }) {
  const COLUMNS = compact ? 11 : 23,
    ROWS = compact ? 17 : 15;
  const COUNT = COLUMNS * ROWS - 1;
  let seed = 90210;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const uniforms = { time: { value: 0 }, dark };
  const geometry = smallMachine();
  const who = new InstancedBufferAttribute(new Float32Array(COUNT * 4), 4);
  const look = new InstancedBufferAttribute(new Float32Array(COUNT * 2), 2);
  who.setUsage(DynamicDrawUsage);
  look.setUsage(DynamicDrawUsage);
  geometry.setAttribute("who", who);
  geometry.setAttribute("look", look);
  const mesh = new InstancedMesh(geometry, new ShaderMaterial({ uniforms, vertexShader, fragmentShader }), COUNT);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.visible = false;

  // Index -1 is the real one, in the middle.
  const people = Array.from({ length: COUNT + 1 }, (_, n) => {
    const i = n - 1;
    if (i < 0) return { x: 0, y: 0, z: 0, far: 0, quick: 7, yaw: 0, pitch: 0, mood: 0, lift: 0, paint: 0, seed: 0, roll: 0 };
    const cell = i + Number(i >= (COLUMNS * ROWS - 1) / 2);
    const row = Math.floor(cell / COLUMNS) - (ROWS - 1) / 2,
      column = (cell % COLUMNS) - (COLUMNS - 1) / 2;
    const x = (column + (row % 2 ? 0.5 : 0)) * SPACE,
      y = row * SPACE * 0.98;
    const lucky = random();
    return {
      x,
      y,
      z: (random() - 0.5) * 2.2,
      far: Math.hypot(x, y),
      quick: 3 + random() * 6,
      yaw: 0,
      pitch: 0,
      mood: 0,
      lift: 0,
      // Mostly ivory. A few borrow the colours of the three projects.
      paint: lucky < 0.72 ? 0 : lucky < 0.86 ? 1 : lucky < 0.94 ? 2 : lucky < 0.96 ? 3 : lucky < 0.98 ? 4 : 5,
      seed: random(),
      roll: (random() - 0.5) * 0.1,
    };
  });
  const matrix = new Matrix4(),
    turn = new Quaternion(),
    euler = new Euler(),
    at = new Vector3(),
    size = new Vector3();
  const mine = { yaw: 0, pitch: 0, lift: 0, z: 0 };
  let wave = 99,
    waveX = 0,
    waveY = 0,
    nearest = -1,
    spread = 0;
  const reach = new Vector2();

  return {
    mesh,
    mine,
    wave(x = 0, y = 0) {
      wave = 0;
      waveX = x;
      waveY = y;
    },
    /** Sends the wave out from whichever computer was pressed. */
    press() {
      wave = 0;
      waveX = reach.x;
      waveY = reach.y;
    },
    hover: () => nearest >= 0,
    /**
     * `out` is how far the camera has pulled back. `half` is half the visible
     * size at the wall, and `pointer` runs from -1 to 1.
     */
    update(dt: number, elapsed: number, out: number, pointer: Vector2, half: Vector2, still: boolean) {
      mesh.visible = out > 0;
      if (!mesh.visible) {
        spread = 0;
        wave = 99;
        return;
      }
      uniforms.time.value = still ? 1 : elapsed;
      wave += dt;
      // They arrive in rings, a little behind the camera.
      spread = still ? 99 : ease(spread, out * 58, 5, dt);
      reach.set(pointer.x * half.x, pointer.y * half.y);
      const awake = still ? 0 : Math.min(1, Math.max(0, (out - 0.5) * 2));
      nearest = -1;
      let best = 2.1;
      if (awake === 1)
        people.forEach((one, n) => {
          const d = Math.max(Math.abs(one.x - reach.x), Math.abs(one.y - reach.y));
          if (d < best) {
            best = d;
            nearest = n;
          }
        });
      people.forEach((one, n) => {
        const dx = reach.x - one.x,
          dy = reach.y - one.y;
        const yaw = Math.max(-0.82, Math.min(0.82, Math.atan2(dx, 10) * 0.72)) * awake,
          pitch = Math.max(-0.55, Math.min(0.55, -Math.atan2(dy, 10) * 0.6)) * awake;
        const step = still ? 1 : dt;
        one.yaw = ease(one.yaw, yaw, still ? 1000 : one.quick, step);
        one.pitch = ease(one.pitch, pitch, still ? 1000 : one.quick, step);
        // A wave goes round the way it does in a stadium.
        const t = wave - Math.hypot(one.x - waveX, one.y - waveY) * 0.042;
        const hop = still || t < 0 || t > 0.62 ? 0 : Math.sin((t / 0.62) * Math.PI);
        one.lift = hop * 1.05;
        const glad = n === nearest || (t > 0 && t < 1.5 && !still);
        one.mood = ease(one.mood, Number(glad), 16, step);
        const z = one.z + ease(0, Number(n === nearest) * 1.5, 99, 1) * one.mood + hop * 0.8;
        if (n === 0) {
          mine.yaw = one.yaw;
          mine.pitch = one.pitch;
          mine.lift = one.lift;
          mine.z = z;
          return;
        }
        const i = n - 1;
        const k = Math.min(1, Math.max(0, (spread - one.far - 1) / 7));
        const pop = still ? 1 : k <= 0 ? 0 : 1 + 2.1 * (k - 1) ** 3 + 1.1 * (k - 1) ** 2;
        const bob = still ? 0 : Math.sin(elapsed * (1.1 + one.seed * 0.7) + one.seed * 40) * 0.07;
        at.set(one.x, one.y + one.lift + bob, z - (1 - pop) * 6);
        euler.set(one.pitch - hop * 0.2, one.yaw, one.roll + hop * (one.seed - 0.5) * 0.6);
        mesh.setMatrixAt(i, matrix.compose(at, turn.setFromEuler(euler), size.setScalar(Math.max(0.0001, pop))));
        who.setXYZW(i, one.seed, one.paint, one.mood, still ? 1 : Math.min(1, Math.max(0, (spread - one.far - 7 - one.seed * 6) / 5)));
        look.setXY(i, one.yaw * 0.14, -one.pitch * 0.16);
      });
      mesh.instanceMatrix.needsUpdate = who.needsUpdate = look.needsUpdate = true;
    },
    dispose() {
      geometry.dispose();
      mesh.material.dispose();
      mesh.dispose();
    },
  };
}
