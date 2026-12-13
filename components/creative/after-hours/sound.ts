// A quiet detuned chord with a sequenced bell. No network or autoplay.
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
