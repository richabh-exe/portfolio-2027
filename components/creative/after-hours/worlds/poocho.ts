import {
  BackSide,
  CanvasTexture,
  CustomBlending,
  CylinderGeometry,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  OneFactor,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  ZeroFactor,
} from "three";
import { ease, type World, type WorldOptions } from "./world";

/**
 * Poocho from the inside: a storm of folded classroom notes going round a
 * tunnel of graph paper. Every note is a real sheet with two creases. Catch
 * one and it opens; the red ones never get that far.
 *
 * The questions and answers describe the product, from its public pages.
 */
export const notes: { ask: string; answer: string }[] = [
  { ask: "Will they know it was me?", answer: "No. Poocho never asks for your name." },
  { ask: "क्या मैं हिंदी में पूछ सकता हूँ?", answer: "हाँ। Hindi, English, or both at once." },
  { ask: "Who reads the cruel ones?", answer: "A filter catches them before the host does." },
  { ask: "Where do the answers go?", answer: "Onto story cards you can share." },
  { ask: "Can I pay to find out who asked?", answer: "No paid hints. Not even one." },
  { ask: "Why folded paper?", answer: "It’s how notes crossed Indian classrooms." },
];

const WIDTH = 1.5,
  HEIGHT = 1;
const FAR = 78;

const sheetVertex = /* glsl */ `
  uniform float time;
  #ifdef USE_INSTANCING
    attribute vec4 trait; // fold, kind, seed, glow
  #else
    uniform vec4 trait;
    uniform vec2 creases;
    uniform float crumple;
  #endif
  varying vec3 seen;
  varying vec2 sheet;
  varying vec4 mark;

  float bump(vec3 p) {
    return sin(p.x*9.1+p.y*4.3)*sin(p.y*11.7-p.z*5.)*.5 + sin(p.x*21.+p.y*17.)*.25;
  }
  // Swing everything past a crease through the angle, about that crease.
  vec3 creaseX(vec3 p, float a) {
    if (p.x > 0.) return vec3(p.x*cos(a) - p.z*sin(a), p.y, p.z*cos(a) + p.x*sin(a) + .012*sin(a*.5));
    return p;
  }
  vec3 creaseY(vec3 p, float a) {
    if (p.y > 0.) return vec3(p.x, p.y*cos(a) - p.z*sin(a), p.z*cos(a) + p.y*sin(a) + .02*sin(a*.5));
    return p;
  }
  void main() {
    sheet = position.xy;
    mark = trait;
    vec3 p = position;
    #ifdef USE_INSTANCING
      vec2 fold = vec2(trait.x, clamp(trait.x*1.5-.35, 0., 1.));
      float crush = 0.;
      p.z += .07*sin(p.x*3.2 + time*(3.+trait.z*2.) + trait.z*40.)*(1.-trait.x);
    #else
      vec2 fold = creases;
      float crush = crumple;
      p.z += .035*sin(p.x*2.4 + time*1.3) * (1.-crush);
      p.z += -.05*p.x*p.x;
    #endif
    p = creaseX(p, fold.x*3.08);
    p = creaseY(p, fold.y*3.02);
    if (crush > 0.) {
      float n = bump(position*1.2);
      vec3 ball = normalize(vec3(position.xy*vec2(1.5,2.1), .42*sin(position.x*8.+position.y*6.)) + .001);
      ball *= .29 + .1*n;
      p = mix(p, ball, smoothstep(0.,1.,crush));
      p += (1.-abs(crush*2.-1.))*.16*n*vec3(.3,.3,1.);
    }
    vec4 q = vec4(p, 1.);
    #ifdef USE_INSTANCING
      q = instanceMatrix*q;
    #endif
    q = modelViewMatrix*q;
    seen = q.xyz;
    gl_Position = projectionMatrix*q;
  }
`;

const sheetFragment = /* glsl */ `
  uniform float haze, dim;
  uniform sampler2D ink;
  uniform float written;
  varying vec3 seen;
  varying vec2 sheet;
  varying vec4 mark;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
  float noise(float x) { float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(hash(vec2(i,mark.z)),hash(vec2(i+1.,mark.z)),f); }
  float grain(vec2 p) { return fract(52.982 * fract(dot(p, vec2(.06711056, .00583715)))) - .5; }

  void main() {
    // Torn along the top, cut clean on the other three sides.
    float tear = ${(HEIGHT / 2).toFixed(2)} - .018 - .05*noise(sheet.x*9.+3.) - .018*noise(sheet.x*41.);
    float edge = (tear - sheet.y)/max(fwidth(sheet.y)*1.2,.0005);
    float alpha = clamp(edge + .5, 0., 1.);
    if (alpha < .02) discard;

    vec3 n = normalize(cross(dFdx(seen), dFdy(seen)));
    vec3 v = normalize(-seen);
    if (dot(n,v) < 0.) n = -n;
    float key = max(0., dot(n, normalize(vec3(-.5,.78,.62))));
    float back = max(0., dot(-n, normalize(vec3(-.5,.78,.62))));

    vec3 paper = vec3(1.,.985,.935);
    if (mark.y > .5) paper = vec3(1.,.835,.25);
    if (mark.y > 1.5) paper = vec3(.96,.31,.35);
    // Ruled lines fade out before they can shimmer in the distance.
    float fw = fwidth(sheet.y);
    float far = 1. - smoothstep(.012,.04,fw);
    float rule = 1.-smoothstep(.0035,.0035+fw*1.3, abs(fract(sheet.y/.125+.5)-.5)*.125);
    rule *= step(sheet.y,.36);
    float margin = 1.-smoothstep(.004,.004+fwidth(sheet.x)*1.3,abs(sheet.x+.53));
    vec3 line = mark.y > 1.5 ? vec3(.8,.16,.24) : vec3(.55,.66,.95);
    paper = mix(paper, line, rule*.75*far);
    paper = mix(paper, mark.y>1.5 ? vec3(.7,.1,.2) : vec3(.96,.38,.44), margin*.85*far);
    if (written > .001 && gl_FrontFacing) {
      vec4 pen = texture2D(ink, sheet/vec2(${WIDTH.toFixed(1)},${HEIGHT.toFixed(1)}) + .5);
      paper = mix(paper, pen.rgb, pen.a*written);
    }
    // The creases stay visible after the sheet is flat again.
    float cx = exp(-abs(sheet.x)*90.), cy = exp(-abs(sheet.y)*90.);
    paper *= 1. - .13*max(cx,cy);
    paper += .05*(exp(-abs(sheet.x-.02)*70.)+exp(-abs(sheet.y-.02)*70.));

    // Cool light bouncing off the walls, warm light from the mouth ahead.
    vec3 light = vec3(.62,.64,.84) + key*vec3(.46,.42,.26) + back*vec3(.2,.17,.05);
    if (mark.y > .5) light = mix(light, vec3(dot(light, vec3(.4))+.12), .75);
    light += vec3(.12,.11,.03)*pow(1.-abs(dot(n,v)),2.);
    #ifndef USE_INSTANCING
      light = mix(light, vec3(1.02,1.,.95), .62); // the one you're reading
    #endif
    vec3 col = paper*light;
    col += mark.w*vec3(.16,.15,.1);
    col += grain(gl_FragCoord.xy)*.03;
    float depth = smoothstep(6., ${FAR.toFixed(1)}, -seen.z);
    vec3 air = mix(vec3(.16,.25,.86), vec3(.98,.86,.6), smoothstep(.35,1.,depth));
    col = mix(col, air, pow(depth,.72)*haze);
    col = mix(col, vec3(.13,.2,.72), dim);
    gl_FragColor = vec4(col, alpha);
  }
`;

const tunnelVertex = /* glsl */ `
  varying vec3 spot;
  void main() {
    spot = position;
    gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`;
const tunnelFragment = /* glsl */ `
  uniform float time, travel;
  varying vec3 spot;
  float grain(vec2 p) { return fract(52.982 * fract(dot(p, vec2(.06711056, .00583715)))) - .5; }
  void main() {
    float z = spot.y;                      // along the tunnel, mouth at +
    float depth = clamp((z + 38.)/88., 0., 1.);
    float a = atan(spot.z, spot.x)/6.28318;
    a += .16*depth + time*.006;            // a slow twist
    vec2 g = vec2(a*56., (z + travel)*.5);
    vec2 w = fwidth(g);
    vec2 near = abs(fract(g-.5)-.5)/max(w,vec2(.0001));
    // The angle wraps once; hide the seam in fwidth's spike.
    if (w.x > 2.) near.x = 9.;
    float line = 1.-min(1.,min(near.x,near.y)*.8);
    vec2 g5 = g/5.; vec2 w5=fwidth(g5);
    vec2 n5 = abs(fract(g5-.5)-.5)/max(w5,vec2(.0001));
    if (w5.x > 1.) n5.x = 9.;
    float bold = 1.-min(1.,min(n5.x,n5.y)*.55);
    vec3 col = mix(vec3(.105,.155,.66), vec3(.19,.29,.93), smoothstep(0.,.45,depth));
    col = mix(col, vec3(.46,.58,1.), smoothstep(.42,.92,depth));
    float fade = 1.-smoothstep(.5,.86,depth);
    col += (line*.075 + bold*.1)*fade*vec3(.8,.9,1.);
    // Light from the far mouth catches the wall in soft bands.
    float sweep = .5+.5*sin(a*18.85 + z*.05 - time*.35);
    col += sweep*sweep*.06*vec3(.7,.85,1.)*(1.-depth*.6);
    // Daylight at the far end, brightest in the middle of the mouth.
    float mouth = smoothstep(.62,1.,depth);
    col = mix(col, vec3(1.,.86,.42), mouth*mouth*.8);
    float core = step(51.9, spot.y)*(1.-smoothstep(0.,15.,length(spot.xz)));
    col = mix(col, vec3(1.,.97,.8), core);
    gl_FragColor = vec4(col + grain(gl_FragCoord.xy)*.035, 1.);
  }
`;

type Slip = {
  angle: number;
  radius: number;
  z: number;
  drift: number;
  spin: Vector3;
  tumble: number;
  fold: number;
  size: number;
  shown: number;
  glow: number;
  kind: number;
  seed: number;
};

export function createPoocho({ compact, say, play, fonts }: WorldOptions): World {
  const scene = new Scene();
  const camera = new PerspectiveCamera(52, 1, 0.1, 160);
  const time = { value: 0 };
  const haze = { value: 1 };
  const blank = new CanvasTexture(document.createElement("canvas"));

  function sheet(extra: Record<string, { value: unknown }>) {
    return new ShaderMaterial({
      uniforms: {
        time,
        haze,
        dim: { value: 0 },
        ink: { value: blank },
        written: { value: 0 },
        ...extra,
      },
      vertexShader: sheetVertex,
      fragmentShader: sheetFragment,
      side: DoubleSide,
      alphaToCoverage: true,
      // Soften the torn edge without punching holes in the canvas's own alpha.
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: ZeroFactor,
      blendSrcAlpha: ZeroFactor,
      blendDstAlpha: OneFactor,
    });
  }

  const tunnel = new Mesh(
    new CylinderGeometry(15, 15, 104, 144, 40, false),
    new ShaderMaterial({
      uniforms: { time, travel: { value: 0 } },
      vertexShader: tunnelVertex,
      fragmentShader: tunnelFragment,
      side: BackSide,
    }),
  );
  // The cylinder's +y end becomes the far mouth.
  tunnel.rotation.x = -Math.PI / 2;
  tunnel.position.z = -38;
  scene.add(tunnel);

  // A fixed sequence, so the storm is the same storm on every visit.
  let state = 20270112;
  const random = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const count = compact ? 96 : 176;
  const slips: Slip[] = Array.from({ length: count }, (_, i) => {
    const roll = random();
    return {
      angle: random() * Math.PI * 2,
      radius: 2.5 + Math.pow(random(), 0.8) * 7.6,
      z: -FAR * random() + 4,
      drift: 1.7 + random() * 2.2,
      spin: new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize(),
      tumble: 0.35 + random() * 1.15,
      fold: random() < 0.42 ? 0.5 + random() * 0.45 : random() * 0.34,
      size: 0.72 + random() * 0.62,
      shown: 1,
      glow: 0,
      kind: i % 13 === 5 ? 2 : roll < 0.2 ? 1 : 0,
      seed: random(),
    };
  });
  const geometry = new PlaneGeometry(WIDTH, HEIGHT, 10, 8);
  const traits = new InstancedBufferAttribute(new Float32Array(count * 4), 4);
  slips.forEach((s, i) => traits.setXYZW(i, s.fold, s.kind, s.seed, 0));
  geometry.setAttribute("trait", traits);
  const stormSkin = sheet({});
  const storm = new InstancedMesh(geometry, stormSkin, count);
  storm.frustumCulled = false;
  scene.add(storm);

  // Two hands: one opens the next note while the other lets the last one go.
  const page = new PlaneGeometry(WIDTH, HEIGHT, 48, 32);
  function hand() {
    const canvas = document.createElement("canvas");
    canvas.width = 1536;
    canvas.height = 1024;
    const ink = new CanvasTexture(canvas);
    ink.anisotropy = 8;
    const creases = new Vector2(1, 1);
    const skin = sheet({
      creases: { value: creases },
      crumple: { value: 0 },
      trait: { value: { x: 0, y: 0, z: 0.3, w: 0 } },
    });
    skin.uniforms.ink.value = ink;
    skin.uniforms.haze = { value: 0 };
    const mesh = new Mesh(page, skin);
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, skin, ink, canvas, creases, from: new Vector3(), turn: new Quaternion(), age: 1 };
  }
  let held = hand(),
    gone = hand();

  let caught = -1,
    age = 0,
    crushed = false,
    next = 0,
    read = 0,
    hovered = -1,
    travel = 0,
    slow = 1,
    aspect = 1.6,
    inside = false;
  const start = new Vector3(),
    startTurn = new Quaternion(),
    rest = new Vector3(),
    faceTurn = new Quaternion(),
    away = new Vector3();
  const matrix = new Matrix4(),
    position = new Vector3(),
    turn = new Quaternion(),
    scale = new Vector3(),
    probe = new Vector3(),
    aim = new Vector2(9, 9);
  const axisX = new Vector3(1, 0, 0),
    axisY = new Vector3(0, 1, 0),
    twist = new Quaternion();

  function place(s: Slip, elapsed: number) {
    // The eye of the storm leans the way you point.
    const lean = Math.min(1, Math.max(0, -s.z / 46));
    const a = s.angle;
    position.set(
      Math.cos(a) * s.radius + aim.x * lean * 3.4 * Number(inside),
      Math.sin(a) * s.radius * 0.84 + aim.y * lean * 2.3 * Number(inside),
      s.z,
    );
    turn.setFromAxisAngle(s.spin, elapsed * s.tumble + s.seed * 40);
    scale.setScalar(s.size * s.shown * (1 + s.glow * 0.28));
  }

  /** Break into as few lines as fit, then even them out. */
  function balance(ctx: CanvasRenderingContext2D, text: string, width: number) {
    const count = wrap(ctx, text, width).length;
    let narrow = width;
    while (narrow > 300 && wrap(ctx, text, narrow - 40).length === count) narrow -= 40;
    return wrap(ctx, text, narrow);
  }
  function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
    const lines: string[] = [];
    let line = "";
    for (const word of text.split(" ")) {
      const longer = line ? line + " " + word : word;
      if (line && ctx.measureText(longer).width > width) {
        lines.push(line);
        line = word;
      } else line = longer;
    }
    lines.push(line);
    return lines;
  }

  async function write(index: number) {
    const { ask, answer } = notes[index];
    const into = held;
    const bold = `700 112px ${fonts.note}`,
      plain = `400 92px ${fonts.note}`;
    await Promise.all([document.fonts.load(bold, ask), document.fonts.load(plain, answer)]).catch(() => {});
    if (into !== held || caught < 0) return;
    const { canvas, ink, skin } = into;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const row = 128,
      left = 296;
    ctx.fillStyle = "#5c67a8";
    ctx.font = `700 40px ${fonts.sans}`;
    ctx.fillText("Anonymous question", left, row * 2 - 26);
    ctx.fillStyle = "#2338c8";
    ctx.font = bold;
    let y = 3;
    for (const line of balance(ctx, ask, 1140)) ctx.fillText(line, left, row * y++ - 22);
    ctx.fillStyle = "#191c44";
    ctx.font = plain;
    y = Math.max(y + 1, 6);
    ctx.fillText("→", 160, row * (y - 1) - 22);
    y--;
    for (const line of balance(ctx, answer, 1140)) ctx.fillText(line, left, row * y++ - 22);
    ink.needsUpdate = true;
    skin.uniforms.written.value = 1;
  }

  function grab(index: number) {
    if (index < 0) return;
    if (caught >= 0) drop();
    const s = slips[index];
    place(s, time.value);
    start.copy(position);
    startTurn.copy(turn);
    caught = index;
    age = 0;
    crushed = s.kind === 2;
    const { uniforms } = held.skin;
    uniforms.crumple.value = 0;
    uniforms.written.value = 0;
    uniforms.trait.value.y = s.kind;
    uniforms.trait.value.z = s.seed;
    held.creases.set(Math.max(0.55, s.fold), Math.max(0.55, s.fold));
    held.mesh.visible = true;
    play("paper");
    if (crushed) {
      say({ text: "That one was cruel. The filter crumpled it before anyone could read it.", state: "cruel", count: read });
    } else {
      const { ask, answer } = notes[next];
      void write(next);
      next = (next + 1) % notes.length;
      read = Math.min(notes.length, read + 1);
      say({ text: `${ask} ${answer}`, state: "reading", count: read });
    }
  }

  /** Send the open note back into the storm. */
  function drop() {
    slips[caught].shown = 0.001;
    slips[caught].z = -FAR * 0.55;
    caught = -1;
    held.from.copy(held.mesh.position);
    held.turn.copy(held.mesh.quaternion);
    held.age = 0;
    gone.mesh.visible = false;
    [held, gone] = [gone, held];
  }
  function release() {
    if (caught < 0) return;
    drop();
    play("paper");
    say({ text: "", state: "storm", count: read });
  }

  /** The nearest note to a point on screen, with a forgiving radius. */
  function find(at: Vector2) {
    let best = -1,
      score = 1;
    for (let i = 0; i < slips.length; i++) {
      const s = slips[i];
      if (s.z > -2.5 || s.z < -34 || i === caught) continue;
      place(s, time.value);
      probe.copy(position).applyMatrix4(camera.matrixWorldInverse);
      const distance = -probe.z;
      if (distance < 1.5) continue;
      probe.applyMatrix4(camera.projectionMatrix);
      if (Math.abs(probe.x) > 1 || Math.abs(probe.y) > 1) continue;
      const reach = Math.max(0.085, (s.size * 0.95) / (distance * Math.tan((camera.fov * Math.PI) / 360)));
      const d = Math.hypot((probe.x - at.x) * aspect, probe.y - at.y) / reach;
      if (d < score) {
        score = d;
        best = i;
      }
    }
    return best;
  }

  return {
    scene,
    camera,
    hover: () => hovered >= 0 || caught >= 0,
    press(at) {
      if (caught >= 0) {
        const other = find(at);
        // Clicking a different note swaps it; clicking anywhere else lets go.
        if (other >= 0 && Math.hypot(at.x * aspect, at.y) > 0.75) grab(other);
        else release();
      } else grab(find(at));
    },
    act(name) {
      if (name === "release") return release();
      // The nearest readable note ahead, so the button never does nothing.
      let best = -1,
        closest = 99;
      slips.forEach((s, i) => {
        if (i === caught || s.kind === 2 || s.z > -7 || s.shown < 0.9) return;
        const d = Math.abs(s.z + 13) + s.radius * 1.2;
        if (d < closest) {
          closest = d;
          best = i;
        }
      });
      grab(best);
    },
    update({ dt, elapsed, depth, pointer, still, aspect: ratio }) {
      aspect = ratio;
      inside = depth > 0.98;
      time.value = still ? 4 : elapsed;
      aim.set(ease(aim.x > 5 ? 0 : aim.x, pointer.x, 3, dt), ease(aim.y > 5 ? 0 : aim.y, pointer.y, 3, dt));
      // Falling in is a rush; reading is nearly still.
      const rush = depth > 0.02 && depth < 0.98 ? 5.5 : 1;
      slow = ease(slow, caught >= 0 ? 0.24 : rush, rush > 1 ? 5 : 3, dt);
      const flow = dt * slow;
      travel += flow * 2.6;
      tunnel.material.uniforms.travel.value = travel;

      camera.fov = compact ? 64 : 52;
      camera.aspect = ratio;
      camera.position.set(aim.x * 0.5 * depth, aim.y * 0.35 * depth, 9 - 9 * depth);
      camera.rotation.set(aim.y * 0.05 * depth, -aim.x * 0.07 * depth, -aim.x * 0.035 * depth);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();

      hovered = inside && !still ? find(pointer) : inside ? find(pointer) : -1;
      stormSkin.uniforms.dim.value = ease(
        stormSkin.uniforms.dim.value,
        caught >= 0 ? 0.34 : 0,
        still ? 1000 : 4,
        Math.max(dt, still ? 1 : 0),
      );
      for (let i = 0; i < slips.length; i++) {
        const s = slips[i];
        s.angle += (flow * 2.35) / (1.2 + s.radius * 0.62);
        s.z += flow * s.drift;
        if (s.z > 7) {
          s.z -= FAR;
          if (i !== caught) s.shown = Math.min(s.shown, 0.01);
        }
        s.glow = ease(s.glow, i === hovered ? 1 : 0, 12, dt);
        s.shown = i === caught ? 0.0001 : ease(s.shown, 1, 1.6, dt || (still ? 9 : 0));
        place(s, time.value);
        matrix.compose(position, turn, scale);
        storm.setMatrixAt(i, matrix);
        const flutter = s.fold + 0.1 * Math.sin(time.value * 1.7 + s.seed * 50) * (1 - s.fold);
        traits.setXYZW(i, Math.max(0, flutter * (1 - s.glow * 0.4)), s.kind, s.seed, s.glow);
      }
      storm.instanceMatrix.needsUpdate = true;
      traits.needsUpdate = true;

      if (caught >= 0) {
        age += still ? 9 : dt;
        const wide = Math.tan((camera.fov * Math.PI) / 360) * ratio * 2;
        // Fill a steady share of the screen whatever its shape.
        const distance = Math.max(WIDTH / (wide * (ratio < 0.9 ? 0.86 : 0.5)), ratio < 0.9 ? 0 : 1.95);
        const glide = 1 - Math.pow(1 - Math.min(1, age / 0.72), 4);
        const opening = (from: number, length: number) => {
          const t = Math.min(1, Math.max(0, (age - from) / length));
          return 1 - Math.pow(1 - t, 3) * (1 + 0.6 * Math.sin(t * Math.PI));
        };
        const { mesh, creases, skin } = held;
        rest
          .set(aim.x * 0.05, 0.12 + aim.y * 0.03 + 0.02 * Math.sin(time.value * 1.1), -distance)
          .applyMatrix4(camera.matrixWorld);
        faceTurn
          .copy(camera.quaternion)
          .multiply(twist.setFromAxisAngle(axisY, aim.x * 0.22 - 0.05))
          .multiply(twist.setFromAxisAngle(axisX, -aim.y * 0.16 - 0.03));
        mesh.position.lerpVectors(start, rest, glide);
        mesh.position.y += Math.sin(glide * Math.PI) * 0.5;
        mesh.quaternion.slerpQuaternions(startTurn, faceTurn, glide);
        mesh.scale.setScalar(slips[caught].size + (1 - slips[caught].size) * glide);
        const first = opening(0.34, 0.5),
          second = opening(0.6, 0.62);
        const from = Math.max(0.55, slips[caught].fold);
        creases.set(from * (1 - second), from * (1 - first));
        if (crushed) {
          // It starts to open, then the filter closes its fist.
          const fist = Math.min(1, Math.max(0, (age - 0.98) / 0.42));
          skin.uniforms.crumple.value = still ? 1 : fist * fist * (3 - 2 * fist);
          if (age > 0.98 && age - dt <= 0.98) play("thud");
          if (age > 2.1 && !still) release();
        }
      }
      if (gone.mesh.visible) {
        gone.age += still ? 9 : dt;
        const t = Math.min(1, gone.age / 0.8);
        const push = t * t;
        const ball = gone.skin.uniforms.crumple.value > 0.5;
        away.set(gone.from.x * 2 - 9, 5.5, -16);
        gone.mesh.position.lerpVectors(gone.from, away, push);
        gone.mesh.quaternion.copy(gone.turn).multiply(twist.setFromAxisAngle(axisX, -push * 5));
        gone.mesh.scale.setScalar(1 - push * 0.75);
        gone.creases.set(ball ? 0 : Math.min(1, t * 2.2), ball ? 0 : Math.min(1, Math.max(0, t * 2.2 - 0.35)));
        gone.mesh.visible = t < 1;
      }
    },
    dispose() {
      for (const mesh of [tunnel, storm, held.mesh, gone.mesh]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      storm.dispose();
      held.ink.dispose();
      gone.ink.dispose();
      blank.dispose();
    },
  };
}
