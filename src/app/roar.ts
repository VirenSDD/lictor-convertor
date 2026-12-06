// Synthesized Tyranid roar: no audio file to download, works offline.
let ctx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function getNoise(ac: AudioContext) {
  if (!noiseBuffer) {
    noiseBuffer = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return noiseBuffer;
}

function distortionCurve(amount: number) {
  const n = 1024;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    curve[i] = Math.tanh(amount * x);
  }
  return curve;
}

export function roar(intensity = 1) {
  if (typeof window === "undefined") return;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  const ac = ctx;
  const t = ac.currentTime;
  const d = 1.1 + 0.4 * intensity;

  // Master envelope -> lowpass -> compressor -> speakers
  const master = ac.createGain();
  master.gain.setValueAtTime(0.0001, t);
  master.gain.exponentialRampToValueAtTime(0.8, t + 0.07);
  master.gain.setValueAtTime(0.8, t + d * 0.45);
  master.gain.exponentialRampToValueAtTime(0.0001, t + d);

  const lowpass = ac.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.setValueAtTime(1800, t);
  lowpass.frequency.exponentialRampToValueAtTime(3200, t + 0.25);
  lowpass.frequency.exponentialRampToValueAtTime(500, t + d);

  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -12;
  comp.ratio.value = 8;

  master.connect(lowpass).connect(comp).connect(ac.destination);

  // Growl: fast amplitude rattle
  const growl = ac.createGain();
  growl.gain.value = 0.6;
  const rattle = ac.createOscillator();
  rattle.frequency.setValueAtTime(22, t);
  rattle.frequency.linearRampToValueAtTime(34, t + d);
  const rattleDepth = ac.createGain();
  rattleDepth.gain.value = 0.4;
  rattle.connect(rattleDepth).connect(growl.gain);

  const shaper = ac.createWaveShaper();
  shaper.curve = distortionCurve(6);
  shaper.oversample = "2x";
  growl.connect(shaper).connect(master);

  // Throat: detuned saws with a pitch sweep up then down
  const base = 70 + Math.random() * 20;
  for (const detune of [-14, 0, 11]) {
    const osc = ac.createOscillator();
    osc.type = "sawtooth";
    osc.detune.value = detune;
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(base * 1.8, t + 0.22);
    osc.frequency.exponentialRampToValueAtTime(base * 0.7, t + d);
    const g = ac.createGain();
    g.gain.value = 0.25;
    osc.connect(g).connect(growl);
    osc.start(t);
    osc.stop(t + d);
  }

  // Breath: band-passed noise
  const noise = ac.createBufferSource();
  noise.buffer = getNoise(ac);
  const band = ac.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 0.9;
  band.frequency.setValueAtTime(500, t);
  band.frequency.exponentialRampToValueAtTime(1400, t + 0.2);
  band.frequency.exponentialRampToValueAtTime(350, t + d);
  const ng = ac.createGain();
  ng.gain.value = 0.9;
  noise.connect(band).connect(ng).connect(growl);
  noise.start(t);
  noise.stop(t + d);

  rattle.start(t);
  rattle.stop(t + d);
}
