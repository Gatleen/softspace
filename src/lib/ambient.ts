/**
 * Ambient soundscapes for Focus mode.
 *
 * The original build pointed at /audio/*.mp3 files that were never added to
 * the repo, so the sound toggle played silence. Each track now tries its MP3
 * first (drop real files into public/audio/ any time) and otherwise falls back
 * to a soundscape synthesised live with the Web Audio API — no assets needed.
 */
export type AmbientKind = "meadows" | "ocean" | "forest" | "space" | "rain" | "cafe" | "lofi";

let ctx: AudioContext | null = null;
const getCtx = () => (ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)());

const noiseBuffer = (ac: AudioContext, kind: "white" | "pink" | "brown") => {
  const len = ac.sampleRate * 4;
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === "white") d[i] = w * 0.5;
    else if (kind === "pink") { b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.12; }
    else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
  }
  return buf;
};

interface Handle { stop: () => void; setVolume: (v: number) => void }

const synth = (kind: AmbientKind, volume: number): Handle => {
  const ac = getCtx();
  if (ac.state === "suspended") ac.resume();
  const master = ac.createGain();
  master.gain.value = 0;
  master.gain.linearRampToValueAtTime(volume, ac.currentTime + 1.2);
  master.connect(ac.destination);
  const nodes: AudioScheduledSourceNode[] = [];
  const timers: number[] = [];

  const noise = (type: "white" | "pink" | "brown", filter: BiquadFilterType, freq: number, gain: number, q = 0.7) => {
    const src = ac.createBufferSource(); src.buffer = noiseBuffer(ac, type); src.loop = true;
    const f = ac.createBiquadFilter(); f.type = filter; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain(); g.gain.value = gain;
    src.connect(f).connect(g).connect(master); src.start(); nodes.push(src);
    return { f, g };
  };
  const lfo = (param: AudioParam, rate: number, depth: number) => {
    const o = ac.createOscillator(); o.frequency.value = rate;
    const g = ac.createGain(); g.gain.value = depth;
    o.connect(g).connect(param); o.start(); nodes.push(o);
  };
  const tone = (freq: number, type: OscillatorType, gain: number, detune = 0) => {
    const o = ac.createOscillator(); o.type = type; o.frequency.value = freq; o.detune.value = detune;
    const g = ac.createGain(); g.gain.value = gain;
    o.connect(g).connect(master); o.start(); nodes.push(o);
    return { o, g };
  };
  const chirp = (base: number) => {
    const t = ac.currentTime;
    const o = ac.createOscillator(); o.type = "sine";
    const g = ac.createGain(); g.gain.value = 0;
    o.frequency.setValueAtTime(base, t);
    o.frequency.exponentialRampToValueAtTime(base * 1.6, t + 0.08);
    o.frequency.exponentialRampToValueAtTime(base * 1.1, t + 0.16);
    g.gain.linearRampToValueAtTime(0.05, t + 0.02); g.gain.linearRampToValueAtTime(0, t + 0.18);
    o.connect(g).connect(master); o.start(t); o.stop(t + 0.2);
  };
  const every = (fn: () => void, min: number, max: number) => {
    const loop = () => { fn(); timers.push(window.setTimeout(loop, min + Math.random() * (max - min))); };
    timers.push(window.setTimeout(loop, min));
  };

  switch (kind) {
    case "rain": noise("pink", "highpass", 900, 0.9); noise("brown", "lowpass", 400, 0.5); break;
    case "ocean": { const n = noise("brown", "lowpass", 600, 0.9); lfo(n.g.gain, 0.09, 0.6); noise("pink", "highpass", 2500, 0.08); break; }
    case "forest": noise("pink", "lowpass", 1200, 0.35); every(() => { chirp(2200 + Math.random() * 1400); setTimeout(() => chirp(2600 + Math.random() * 900), 180); }, 1800, 5200); break;
    case "meadows": { const n = noise("pink", "bandpass", 700, 0.6, 0.5); lfo(n.f.frequency, 0.07, 400); every(() => chirp(3000 + Math.random() * 800), 2500, 7000); break; }
    case "space": { const a = tone(55, "sine", 0.18); tone(82.4, "sine", 0.1, 6); tone(110, "triangle", 0.05, -8); lfo(a.g.gain, 0.05, 0.08); const n = noise("pink", "lowpass", 300, 0.15); lfo(n.f.frequency, 0.03, 200); break; }
    case "cafe": noise("brown", "bandpass", 500, 0.7, 0.4); noise("pink", "bandpass", 1800, 0.06, 1.5);
      every(() => { const t = ac.currentTime; const o = ac.createOscillator(); o.frequency.value = 2400 + Math.random() * 1600; const g = ac.createGain(); g.gain.setValueAtTime(0.03, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4); o.connect(g).connect(master); o.start(t); o.stop(t + 0.42); }, 2500, 8000); break;
    case "lofi": {
      const chords = [[261.6, 329.6, 392, 493.9], [220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 349.2]];
      const pads = [0, 1, 2, 3].map(() => tone(220, "triangle", 0.035));
      let i = 0;
      const step = () => { chords[i % 4].forEach((f, k) => pads[k].o.frequency.setTargetAtTime(f / 2, ac.currentTime, 0.4)); i++; };
      step(); every(step, 3200, 3200);
      noise("white", "highpass", 5000, 0.015);
      every(() => { const t = ac.currentTime; const s = ac.createBufferSource(); s.buffer = noiseBuffer(ac, "white"); const g = ac.createGain(); g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.02); s.connect(g).connect(master); s.start(t); s.stop(t + 0.03); }, 300, 1400);
      break;
    }
  }

  return {
    setVolume: (v) => master.gain.setTargetAtTime(v, ac.currentTime, 0.2),
    stop: () => {
      timers.forEach(clearTimeout);
      master.gain.setTargetAtTime(0, ac.currentTime, 0.25);
      setTimeout(() => { nodes.forEach((n) => { try { n.stop(); } catch { /* already stopped */ } }); master.disconnect(); }, 900);
    },
  };
};

const fileExists = new Map<string, Promise<boolean>>();
const probe = (src: string) => {
  if (!fileExists.has(src)) {
    fileExists.set(src, fetch(src, { method: "HEAD" }).then((r) => r.ok && (r.headers.get("content-type") || "").startsWith("audio")).catch(() => false));
  }
  return fileExists.get(src)!;
};

/** Start a soundscape. Returns a handle with stop()/setVolume(). */
export const playAmbient = async (kind: AmbientKind, volume = 0.4): Promise<Handle> => {
  const src = `/audio/${kind === "meadows" ? "meadows" : kind}-ambient.mp3`;
  if (await probe(src)) {
    const a = new Audio(src); a.loop = true; a.volume = volume;
    await a.play().catch(() => {});
    return { stop: () => a.pause(), setVolume: (v) => { a.volume = v; } };
  }
  return synth(kind, volume * 0.6);
};
