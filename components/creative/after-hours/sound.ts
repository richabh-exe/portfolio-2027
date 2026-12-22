export type Effect = "paper" | "thud" | "chime" | "latch" | "disk" | "click";

// A quiet detuned chord with a sequenced bell, plus the computer's own noises.
// Everything is synthesised: no network, and nothing plays until it's asked to.
export function createSound() {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  const notes = [110, 164.81, 220.3, 246.94, 329.63];
  for (const hz of notes) {
    const tone = ctx.createOscillator();
    tone.frequency.value = hz;
    tone.connect(master);
    tone.start();
  }
  let beat = 0;
  const sequence = [2, 4, 3, 1, 2, 3, 4, 1];
  function bell() {
    const t = ctx.currentTime;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(0.88, t + 0.045);
    env.gain.exponentialRampToValueAtTime(0.001, t + 3.2);
    const tone = ctx.createOscillator();
    tone.frequency.value = notes[sequence[beat++ % sequence.length]] * 2;
    tone.connect(env).connect(master);
    tone.start(t);
    tone.stop(t + 3.3);
  }
  // One second of noise, shaped into every mechanical sound below.
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const grains = noise.getChannelData(0);
  for (let i = 0; i < grains.length; i++) grains[i] = Math.random() * 2 - 1;
  const effects = ctx.createGain();
  effects.gain.value = 0.16;
  effects.connect(ctx.destination);
  function brush(hz: number, q: number, peak: number, attack: number, length: number, delay = 0) {
    const t = ctx.currentTime + delay;
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(hz, t);
    filter.frequency.exponentialRampToValueAtTime(hz * 0.6, t + length);
    filter.Q.value = q;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(peak, t + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t + length);
    source.connect(filter).connect(env).connect(effects);
    source.start(t, Math.random() * 0.5);
    source.stop(t + length + 0.05);
  }
  function tone(hz: number, to: number, peak: number, length: number, delay = 0) {
    const t = ctx.currentTime + delay;
    const voice = ctx.createOscillator();
    voice.type = "triangle";
    voice.frequency.setValueAtTime(hz, t);
    voice.frequency.exponentialRampToValueAtTime(to, t + length);
    const env = ctx.createGain();
    env.gain.setValueAtTime(peak, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + length);
    voice.connect(env).connect(effects);
    voice.start(t);
    voice.stop(t + length + 0.05);
  }
  const effect = {
    paper: () => {
      brush(3200, 0.7, 0.5, 0.02, 0.16);
      brush(4300, 0.8, 0.4, 0.02, 0.2, 0.32);
      brush(2600, 0.7, 0.35, 0.03, 0.22, 0.58);
    },
    thud: () => {
      brush(900, 0.6, 0.9, 0.01, 0.3);
      tone(150, 60, 0.7, 0.22);
    },
    chime: () => {
      tone(659.3, 659.3, 0.4, 1.3);
      tone(988.9, 988.9, 0.24, 1.6, 0.07);
    },
    latch: () => {
      brush(2100, 3, 1, 0.003, 0.05);
      tone(210, 120, 0.6, 0.09, 0.03);
    },
    // The drive takes the disk: a slide, a clunk, then the head seeking.
    disk: () => {
      brush(1300, 0.8, 0.5, 0.1, 0.42);
      brush(700, 1.4, 1, 0.004, 0.09, 0.5);
      tone(120, 62, 0.8, 0.16, 0.5);
      for (let i = 0; i < 5; i++) brush(1700, 5, 0.6, 0.004, 0.045, 0.7 + i * 0.085);
    },
    click: () => {
      brush(2600, 2.4, 1, 0.002, 0.035);
      brush(1500, 2.4, 0.6, 0.002, 0.04, 0.06);
    },
  };
  // Snow between stations. One loop, faded rather than restarted.
  const snow = ctx.createBufferSource();
  snow.buffer = noise;
  snow.loop = true;
  const snowGain = ctx.createGain();
  snowGain.gain.value = 0;
  const snowTone = ctx.createBiquadFilter();
  snowTone.type = "highpass";
  snowTone.frequency.value = 1400;
  snow.connect(snowTone).connect(snowGain).connect(effects);
  snow.start();
  let timer = 0,
    stop = 0,
    enabled = false;
  function sync() {
    const on = enabled && !document.hidden;
    clearTimeout(stop);
    clearInterval(timer);
    master.gain.setTargetAtTime(on ? 0.035 : 0, ctx.currentTime, 0.1);
    if (on) {
      void ctx.resume();
      bell();
      timer = window.setInterval(bell, 1450);
    } else {
      stop = window.setTimeout(() => void ctx.suspend(), 480);
    }
  }
  document.addEventListener("visibilitychange", sync);
  return {
    play(name: keyof typeof effect) {
      if (enabled && !document.hidden) effect[name]();
    },
    snow(level: number) {
      snowGain.gain.setTargetAtTime(enabled ? level * 0.35 : 0, ctx.currentTime, 0.04);
    },
    toggle(on: boolean) {
      enabled = on;
      sync();
    },
    dispose() {
      document.removeEventListener("visibilitychange", sync);
      clearTimeout(stop);
      clearInterval(timer);
      void ctx.close();
    },
  };
}
