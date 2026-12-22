import type { PerspectiveCamera, Scene, Vector2 } from "three";

/** What the page around the canvas needs to know about a world. */
export type WorldNote = {
  /** Read out by the caption. */
  text: string;
  /** Changes the main button and the counter. */
  state?: string;
  count?: number;
  total?: number;
};

/** A number that hangs over something in the world: where it is, or what it says. */
export type Pin = { x: number; y: number } | { from: number; to: number } | null;

export type Frame = {
  /** Seconds since the last frame. Zero when motion is paused. */
  dt: number;
  elapsed: number;
  /** 0 while the world is a picture on the tube, 1 once you are inside it. */
  depth: number;
  pointer: Vector2;
  still: boolean;
  aspect: number;
};

export type World = {
  scene: Scene;
  camera: PerspectiveCamera;
  update(frame: Frame): void;
  /** True when something under the pointer can be pressed. */
  hover(): boolean;
  /** A click or tap in the world, in normalised device coordinates. */
  press(at: Vector2): void;
  /** The same action as pressing, for the keyboard and the main button. */
  act(name: string): void;
  dispose(): void;
};

export type WorldOptions = {
  compact: boolean;
  say: (note: WorldNote) => void;
  play: (sound: "paper" | "thud" | "chime" | "latch" | "click") => void;
  pin: (pin: Pin) => void;
  /** Font families as next/font named them. */
  fonts: { display: string; note: string; sans: string };
};

/** Critically damped spring step that can't blow up on a long frame. */
export function ease(current: number, target: number, rate: number, dt: number) {
  return current + (target - current) * (1 - Math.exp(-rate * dt));
}
