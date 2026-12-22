import {
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CylinderGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SphereGeometry,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
  type Material,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { finish, phosphor, setTint } from "./materials";

type Point = [number, number, number];
type Profile = [width: number, height: number, radius: number, depth: number];

// Sweep a rounded rectangle through the bezel profile. Winding runs from
// the outside edge to the screen centre, so the lip casts into the recess.
function bezel(rings: Profile[]) {
  const positions: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  const steps = 12,
    count = 4 * (steps + 1);
  const [width, height] = rings[0];
  rings.forEach(([w, h, r, z], ring) => {
    for (let i = 0; i < count; i++) {
      const corner = Math.floor(i / (steps + 1));
      const angle = ((corner + (i % (steps + 1)) / steps) * Math.PI) / 2;
      const x = (corner === 0 || corner === 3 ? 1 : -1) * (w / 2 - r) + Math.cos(angle) * r;
      const y = (corner < 2 ? 1 : -1) * (h / 2 - r) + Math.sin(angle) * r;
      positions.push(x, y, z);
      uv.push(x / width + 0.5, y / height + 0.5);
      if (ring) {
        const a = (ring - 1) * count + i,
          b = (ring - 1) * count + ((i + 1) % count);
        indices.push(a, b, a + count, b, b + count, a + count);
      }
    }
  });
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Batch rigid details (louvres, screws, chip pins) by material within
// each independently animated assembly.
function batch(group: Group) {
  const batches = new Map<Material, Mesh[]>();
  for (const child of group.children) {
    if (!(child instanceof Mesh)) continue;
    const bucket = batches.get(child.material) ?? [];
    bucket.push(child);
    batches.set(child.material, bucket);
  }
  for (const [mat, parts] of batches) {
    if (parts.length < 2) continue;
    const pieces = parts.map((mesh) => {
      mesh.updateMatrix();
      const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
      return geometry.applyMatrix4(mesh.matrix);
    });
    group.add(new Mesh(mergeGeometries(pieces), mat));
    group.remove(...parts);
    for (const piece of pieces) piece.dispose();
  }
}

export function buildMachine() {
  const rig = new Group();
  const shell = new Group(),
    board = new Group(),
    face = new Group(),
    display = new Group();
  rig.add(shell, board, face, display);
  const ivory = finish("#fff0cf"),
    edge = finish("#d3c4a8"),
    bone = finish("#ebdcbc");
  const rubber = finish("#262321", 0.075),
    inset = finish("#0b0807", 0.025);
  const orange = finish("#ff520d", 0.28),
    chrome = finish("#aaa49a", 0.35, 0.92);
  const amber = new MeshBasicMaterial({ color: "#ffbb49" });
  const screen = phosphor();
  const sketch = { value: 0 };
  // 0 with the room lights on, 1 when the power key has put them out.
  const dark = { value: 0 };

  function part(group: Group, geometry: BufferGeometry, material: Material, pos: Point) {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(...pos);
    group.add(mesh);
    return mesh;
  }
  function box(group: Group, mat: Material, size: Point, pos: Point, radius = 0.025) {
    return part(group, new RoundedBoxGeometry(...size, radius > 0.09 ? 5 : 2, radius), mat, pos);
  }
  function disc(group: Group, mat: Material, radius: number, depth: number, pos: Point) {
    const mesh = part(group, new CylinderGeometry(radius, radius, depth, 36), mat, pos);
    mesh.rotation.x = Math.PI / 2;
    return mesh;
  }
  function cable(group: Group, path: Point[], radius: number, mat: Material) {
    const curve = new CatmullRomCurve3(path.map((p) => new Vector3(...p)));
    part(group, new TubeGeometry(curve, Math.max(40, path.length * 5), radius, 12, false), mat, [0, 0, 0]);
  }
  function print(group: Group, label: string, width: number, pos: Point, back = false) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 96;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#32261e";
    ctx.font = "bold 76px monospace";
    ctx.textAlign = "center";
    ctx.fillText(label, 256, 74, 510);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    const mat = new MeshBasicMaterial({ map, transparent: true, depthWrite: false });
    part(group, new PlaneGeometry(width, (width * 96) / 512), mat, pos).rotation.y = back ? Math.PI : 0;
  }

  // Split case, recessed rear panel, rubber feet and ventilation louvres.
  box(shell, bone, [3.12, 2.76, 1.86], [0, 0, -0.26], 0.23);
  box(shell, edge, [2.85, 2.51, 0.28], [0, 0.005, -1.104], 0.14);
  box(shell, rubber, [3.08, 2.72, 0.15], [0, 0, 0.672], 0.074);
  box(face, ivory, [3.16, 2.8, 0.48], [0, 0, 0.94], 0.19);
  for (const side of [-1, 1]) {
    for (const z of [-0.83, 0.84]) {
      box(shell, rubber, [0.48, 0.15, 0.42], [side * 1.12, -1.405, z], 0.07);
    }
    for (let k = 0; k < 10; k++) {
      const z = -0.865 + k * 0.116;
      box(shell, edge, [0.018, 0.94, 0.076], [side * 1.555, 0.43, z], 0.009);
      box(shell, rubber, [0.02, 0.907, 0.059], [side * 1.558, 0.443, z], 0.01);
      box(shell, inset, [0.022, 0.87, 0.04], [side * 1.56, 0.455, z + 0.006], 0.01);
    }
    for (const y of [-0.98, 1.02]) {
      disc(shell, rubber, 0.071, 0.015, [side * 1.16, y, -1.25]);
      disc(shell, chrome, 0.047, 0.018, [side * 1.16, y, -1.26]);
      box(shell, inset, [0.065, 0.014, 0.008], [side * 1.16, y, -1.273]).rotation.z = 0.74;
    }
    for (let i = 0; i < 7; i++) {
      box(shell, rubber, [0.69, 0.019, 0.06], [side * 0.83, 1.38, -0.84 + i * 0.116]);
    }
  }
  for (let i = 0; i < 18; i++) {
    box(shell, rubber, [0.069, 0.55, 0.018], [-0.985 + i * 0.116, 0.73, -1.246]);
  }
  box(shell, bone, [1.42, 0.53, 0.046], [0, -0.18, -1.25]);
  print(shell, "AFTER HOURS", 1.16, [0, -0.16, -1.278], true);
  box(shell, rubber, [1.48, 0.24, 0.05], [-0.36, -0.81, -1.26]);
  for (let i = 0; i < 4; i++) box(shell, chrome, [0.24, 0.085, 0.04], [-0.82 + i * 0.315, -0.81, -1.286]);

  // Retractable aerial.
  const antenna = new Group();
  antenna.position.set(0.65, 1.35, -0.42);
  shell.add(antenna);
  antenna.rotation.z = -0.46;
  part(antenna, new SphereGeometry(0.159, 22, 16), rubber, [0, 0, 0]);
  for (const [y, r, h] of [
    [0.26, 0.053, 0.34],
    [0.65, 0.032, 0.53],
    [0.446, 0.064, 0.065],
    [0.928, 0.049, 0.09],
  ]) {
    part(antenna, new CylinderGeometry(r, r, h, 20), chrome, [0, y, 0]);
  }
  part(antenna, new SphereGeometry(0.123, 32, 24), orange, [0, 1.04, 0]);

  // A slack, looped lead with a ridged plug.
  const lead = new Group();
  shell.add(lead);
  lead.position.set(0.84, -0.83, -1.27);
  const cord: Point[] = [
    [0, 0, 0],
    [0.14, -0.42, -0.43],
    [0.63, -0.96, -0.44],
    [1.24, -1.13, -0.3],
    [1.62, -0.88, -0.04],
    [1.54, -0.62, 0.135],
    [1.23, -0.65, 0.24],
    [1.2, -0.9, 0.31],
    [1.55, -1.15, 0.5],
    [2.2, -1.04, 0.68],
  ];
  cable(lead, cord, 0.045, rubber);
  const plug = new Group();
  lead.add(plug);
  plug.position.set(...cord[cord.length - 1]);
  plug.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), new Vector3(0.88, 0.46, 0.22).normalize());
  disc(plug, rubber, 0.094, 0.32, [0, 0, 0.125]);
  for (let i = 0; i < 5; i++) disc(plug, inset, 0.102, 0.022, [0, 0, i * 0.045]);
  disc(plug, orange, 0.105, 0.09, [0, 0, 0.294]);
  disc(plug, chrome, 0.042, 0.26, [0, 0, 0.462]);
  disc(plug, inset, 0.044, 0.027, [0, 0, 0.544]);

  // The board is tucked between the two halves until the case opens.
  box(board, finish("#215149"), [2.93, 2.52, 0.08], [0, 0, 0.72], 0.04);
  for (let i = 0; i < 9; i++) {
    const x = ((i % 3) - 1) * 0.89,
      y = (Math.floor(i / 3) - 1) * 0.76;
    box(board, rubber, [0.54, 0.42, 0.18], [x, y, 0.82]);
    for (let j = 0; j < 5; j++) {
      box(board, chrome, [0.032, 0.57, 0.04], [x - 0.185 + j * 0.093, y, 0.78]);
    }
    disc(board, amber, 0.038, 0.06, [x + 0.33, y, 0.79]);
  }

  const center: Point = [0, 0.218, 0];
  part(
    face,
    bezel([
      [2.95, 2.12, 0.33, 1.17],
      [2.93, 2.1, 0.32, 1.205],
      [2.88, 2.05, 0.31, 1.236],
      [2.73, 1.93, 0.26, 1.237],
      [2.68, 1.88, 0.25, 1.22],
      [2.6, 1.8, 0.23, 1.18],
    ]),
    bone,
    center,
  );
  part(
    display,
    bezel([
      [2.72, 1.923, 0.26, 1.217],
      [2.687, 1.898, 0.26, 1.239],
      [2.65, 1.864, 0.26, 1.253],
      [2.57, 1.79, 0.238, 1.245],
      [2.51, 1.73, 0.227, 1.19],
    ]),
    rubber,
    center,
  );
  const glass: Profile[] = [];
  for (let i = 0; i <= 32; i++) {
    const s = 1 - i / 32;
    glass.push([2.59 * s, 1.81 * s, 0.238 * s, 1.39 - 0.195 * s * s]);
  }
  const pane = part(display, bezel(glass), screen.material, center);
  box(display, inset, [2.61, 1.85, 0.065], [0, 0.218, 1.161], 0.032);

  // The lower strip carries a maker's mark, disk slot, lamp and power key.
  for (let i = 0; i < 3; i++) {
    box(
      face,
      i === 0 ? orange : rubber,
      [0.066, 0.207, 0.025],
      [-1.281 + i * 0.087, -1.047, 1.183],
      0.01,
    ).rotation.z = -0.32;
  }
  print(face, "RS–01", 0.49, [-0.773, -1.045, 1.186]);
  box(face, edge, [1.12, 0.182, 0.046], [0.204, -1.035, 1.182]);
  box(face, rubber, [1.063, 0.117, 0.04], [0.204, -1.035, 1.196]);
  box(face, inset, [1.01, 0.059, 0.044], [0.204, -1.025, 1.203]);
  disc(face, rubber, 0.052, 0.027, [0.918, -1.035, 1.186]);
  disc(face, amber, 0.035, 0.031, [0.918, -1.035, 1.191]);
  box(face, rubber, [0.295, 0.285, 0.056], [1.197, -1.035, 1.191], 0.028);
  // The key rocks on its own pivot, so it can't be merged into the face.
  const power = new Group();
  power.position.set(1.197, -1.033, 1.219);
  face.add(power);
  box(power, orange, [0.242, 0.228, 0.107], [0, 0, 0], 0.044);
  box(power, ivory, [0.025, 0.099, 0.009], [0, 0.001, 0.054]);

  // One floppy, re-labelled for whichever project is on screen.
  const disk = new Group();
  face.add(disk);
  const plastic = finish("#2f45e0", 0.2);
  box(disk, plastic, [0.92, 0.052, 0.92], [0, 0, 0], 0.024);
  box(disk, chrome, [0.4, 0.06, 0.25], [-0.04, 0, -0.33], 0.012);
  box(disk, inset, [0.1, 0.064, 0.17], [0.045, 0, -0.33], 0.008);
  box(disk, inset, [0.07, 0.056, 0.07], [0.39, 0, 0.39], 0.008);
  const sleeve = document.createElement("canvas");
  sleeve.width = 640;
  sleeve.height = 448;
  const sleeveMap = new CanvasTexture(sleeve);
  sleeveMap.colorSpace = SRGBColorSpace;
  sleeveMap.anisotropy = 8;
  const paper = new MeshBasicMaterial({ map: sleeveMap });
  const sticker = part(
    disk,
    new PlaneGeometry(0.7, 0.49),
    paper,
    [0, 0.028, 0.16],
  );
  sticker.rotation.x = -Math.PI / 2;
  function label(name: string, hex: string, family: string) {
    setTint(plastic, hex);
    const ctx = sleeve.getContext("2d")!;
    ctx.fillStyle = "#fff5d9";
    ctx.fillRect(0, 0, 640, 448);
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, 640, 92);
    ctx.fillStyle = "#32261e33";
    for (let y = 356; y < 440; y += 34) ctx.fillRect(36, y, 568, 4);
    ctx.fillStyle = "#32261e";
    ctx.textBaseline = "alphabetic";
    ctx.font = `400 196px ${family}, Impact, sans-serif`;
    ctx.fillText(name.toUpperCase(), 34, 306, 572);
    sleeveMap.needsUpdate = true;
  }

  // Generous, invisible targets: the real parts are only a few pixels wide.
  const ghost = new MeshBasicMaterial({ visible: false });
  box(power, ghost, [0.46, 0.44, 0.2], [0, 0, 0.02]);
  part(antenna, new SphereGeometry(0.34, 10, 8), ghost, [0, 0.98, 0]);
  part(antenna, new CylinderGeometry(0.17, 0.17, 1, 8), ghost, [0, 0.5, 0]);
  box(disk, ghost, [1.05, 0.26, 1.05], [0, 0, 0]);

  for (const assembly of [shell, board, face, plug, antenna]) batch(assembly);
  rig.traverse((node) => {
    if (!(node instanceof Mesh) || !node.material.uniforms?.sketch) return;
    node.material.uniforms.sketch = sketch;
    node.material.uniforms.dark = dark;
  });
  return { rig, lead, shell, board, face, display, screen, sketch, dark, antenna, power, disk, pane, paper, label };
}
