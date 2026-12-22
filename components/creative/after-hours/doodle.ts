import { DataTexture, LinearFilter, RedFormat } from "three";

/**
 * The visitor's face, drawn on the tube. One byte per phosphor cell, so what
 * you draw is made of exactly the same pixels as the computer's own smile.
 * It is kept in this browser and sent nowhere.
 */
const W = 96,
  H = 72,
  KEY = "after-hours-face";

export function createDoodle() {
  const cells = new Uint8Array(W * H);
  const texture = new DataTexture(cells, W, H, RedFormat);
  texture.minFilter = texture.magFilter = LinearFilter;
  let kept = false;

  function dab(x: number, y: number, radius: number) {
    for (let j = Math.ceil(y - radius); j <= y + radius; j++)
      for (let i = Math.ceil(x - radius); i <= x + radius; i++)
        if (i > 1 && j > 1 && i < W - 2 && j < H - 2 && (i - x) ** 2 + (j - y) ** 2 <= radius * radius)
          cells[j * W + i] = 255;
    texture.needsUpdate = true;
  }
  function line(ax: number, ay: number, bx: number, by: number, radius = 2.1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 1.5));
    for (let i = 0; i <= steps; i++) dab(ax + ((bx - ax) * i) / steps, ay + ((by - ay) * i) / steps, radius);
  }
  function curve(at: (t: number) => [number, number], radius?: number) {
    let last = at(0);
    for (let i = 1; i <= 28; i++) {
      const next = at(i / 28);
      line(...last, ...next, radius);
      last = next;
    }
  }
  const empty = () => cells.every((cell) => !cell);

  try {
    const bits = atob(localStorage.getItem(KEY) ?? "");
    if (bits.length === cells.length / 8) {
      for (let i = 0; i < cells.length; i++) cells[i] = (bits.charCodeAt(i >> 3) >> (i & 7)) & 1 ? 255 : 0;
      kept = !empty();
      texture.needsUpdate = true;
    }
  } catch {}

  return {
    texture,
    line,
    empty,
    /** True once a face has been hung up, now or on an earlier visit. */
    kept: () => kept,
    clear() {
      cells.fill(0);
      texture.needsUpdate = true;
    },
    save() {
      kept = true;
      let bits = "";
      for (let i = 0; i < cells.length; i += 8) {
        let byte = 0;
        for (let k = 0; k < 8; k++) if (cells[i + k]) byte |= 1 << k;
        bits += String.fromCharCode(byte);
      }
      try {
        localStorage.setItem(KEY, btoa(bits));
      } catch {}
    },
    /** For anyone who would rather not draw, or can't. */
    invent() {
      cells.fill(0);
      const pick = (n: number) => Math.floor(Math.random() * n);
      const cx = 48,
        cy = 43,
        gap = 11 + Math.random() * 5,
        eyes = pick(5),
        mouth = pick(5),
        wide = 9 + Math.random() * 7;
      for (const side of [-1, 1]) {
        const x = cx + side * gap;
        if (eyes === 0) line(x, cy - 4, x, cy + 4, 3);
        else if (eyes === 1) dab(x, cy, 4);
        else if (eyes === 2) curve((t) => [x + (t - 0.5) * 11, cy - 2 + Math.sin(t * Math.PI) * 6]);
        else if (eyes === 3) curve((t) => [x + Math.cos(t * 6.29) * 6, cy + Math.sin(t * 6.29) * 6]);
        else if (side < 0) line(x - 5, cy, x + 5, cy);
        else line(x, cy - 4, x, cy + 4, 3);
      }
      const y = cy - 20;
      if (mouth === 0) curve((t) => [cx + (t * 2 - 1) * wide, y - 3 + (t * 2 - 1) ** 2 * 7]);
      else if (mouth === 1) curve((t) => [cx + Math.cos(t * 6.29) * 5, y + Math.sin(t * 6.29) * 5]);
      else if (mouth === 2) line(cx - wide * 0.8, y - 2, cx + wide * 0.8, y + 2);
      else if (mouth === 3) curve((t) => [cx + (t * 2 - 1) * wide, y + Math.sin(t * 14) * 2.6]);
      else for (let k = 0; k < 7; k++) line(cx - Math.sqrt(49 - k * k) * 1.6, y + 3 - k, cx + Math.sqrt(49 - k * k) * 1.6, y + 3 - k, 1);
      if (pick(3) === 0) for (const side of [-1, 1]) line(cx + side * (gap - 5), cy + 11, cx + side * (gap + 5), cy + 11 + side * (pick(2) ? 3 : -3), 1.6);
    },
  };
}
