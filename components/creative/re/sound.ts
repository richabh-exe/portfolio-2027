/**
 * The afternoon, synthesised: no recordings, so nothing to license and
 * nothing to download. Off until the visitor turns it on.
 *
 *  - Traffic: brown noise under a low-pass, breathing slowly.
 *  - The ceiling fan: filtered noise with a soft whoosh each turn.
 *  - Now and then, a pressure horn two streets over.
 */

export type Ambience = { start: () => void; stop: () => void; dispose: () => void };

export function createAfternoon(): Ambience {
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let hornTimer = 0;

  function noiseBuffer(context: AudioContext, brown: boolean) {
    const length = context.sampleRate * 4;
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.2;
      } else {
        data[i] = white * 0.5;
      }
    }
    return buffer;
  }

  function loop(context: AudioContext, buffer: AudioBuffer) {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    return source;
  }

  function horn(context: AudioContext, out: AudioNode) {
    const now = context.currentTime;
    const gain = context.createGain();
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 900; // far away: the highs are gone
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.05, now + 0.04);
    gain.gain.setValueAtTime(0.05, now + 0.42);
    gain.gain.linearRampToValueAtTime(0.0001, now + 0.7);
    [415, 523].forEach((frequency) => {
      const osc = context.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = frequency;
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + 0.75);
    });
    filter.connect(gain).connect(out);
  }

  function build() {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const traffic = loop(ctx, noiseBuffer(ctx, true));
    const trafficFilter = ctx.createBiquadFilter();
    trafficFilter.type = "lowpass";
    trafficFilter.frequency.value = 380;
    const trafficGain = ctx.createGain();
    trafficGain.gain.value = 0.32;
    const breathe = ctx.createOscillator();
    breathe.frequency.value = 0.07;
    const breatheDepth = ctx.createGain();
    breatheDepth.gain.value = 0.1;
    breathe.connect(breatheDepth).connect(trafficGain.gain);
    traffic.connect(trafficFilter).connect(trafficGain).connect(master);

    const fan = loop(ctx, noiseBuffer(ctx, false));
    const fanFilter = ctx.createBiquadFilter();
    fanFilter.type = "bandpass";
    fanFilter.frequency.value = 520;
    fanFilter.Q.value = 0.7;
    const fanGain = ctx.createGain();
    fanGain.gain.value = 0.05;
    const whoosh = ctx.createOscillator();
    whoosh.frequency.value = 3.4;
    const whooshDepth = ctx.createGain();
    whooshDepth.gain.value = 0.018;
    whoosh.connect(whooshDepth).connect(fanGain.gain);
    fan.connect(fanFilter).connect(fanGain).connect(master);

    [traffic, breathe, fan, whoosh].forEach((node) => node.start());

    const scheduleHorn = () => {
      hornTimer = window.setTimeout(() => {
        if (ctx && master) horn(ctx, master);
        scheduleHorn();
      }, 14_000 + Math.random() * 22_000);
    };
    scheduleHorn();
  }

  return {
    start() {
      if (!ctx) build();
      void ctx!.resume();
      master!.gain.cancelScheduledValues(ctx!.currentTime);
      master!.gain.linearRampToValueAtTime(0.7, ctx!.currentTime + 1.2);
    },
    stop() {
      if (!ctx || !master) return;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
      window.setTimeout(() => void ctx?.suspend(), 700);
    },
    dispose() {
      window.clearTimeout(hornTimer);
      void ctx?.close();
      ctx = null;
    },
  };
}
