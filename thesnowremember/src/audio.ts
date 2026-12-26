import { settings } from "./guidance";
import { musicMix } from "./music";
let ambientMix: GainNode;
export function mix() {
  musicMix(settings.music, muted);
  if (ac)
    ambientMix.gain.setTargetAtTime(
      settings.effects / 100,
      ac.currentTime,
      0.04,
    );
}
import { outside } from "./places";
let bus: GainNode;
export function volume(v: number, d = 0.75) {
  bus.gain.setTargetAtTime(v, ac.currentTime, d);
}
export function engine() {
  const start = ac.currentTime;
  for (const tone of [1, 2, 3]) {
    const o = ac.createOscillator(),
      g = ac.createGain();
    o.type = "triangle";
    o.frequency.value = 29 * tone;
    for (const [t, hz] of [
      [0.28, 41],
      [0.5, 35],
      [0.77, 59],
      [1.16, 46],
      [2.5, 53],
      [4.5, 88],
      [6.3, 96],
    ])
      o.frequency.linearRampToValueAtTime(hz * tone, start + t);
    g.gain.value = 0.0001;
    g.gain.linearRampToValueAtTime(0.063 / tone, start + 0.33);
    g.gain.setValueAtTime(0.059 / tone, start + 3);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 7);
    o.connect(g).connect(bus);
    o.start();
    o.stop(start + 7);
  }
}
export function hush(on: boolean) {
  bus.gain.setTargetAtTime(on ? 0.13 : 1, ac.currentTime, 0.64);
}
let ac: AudioContext, wind: GainNode, radio: GainNode, buffer: AudioBuffer;
export let muted = false;
export function start() {
  if (ac) return;
  ac = new AudioContext();
  bus = ac.createGain();
  ambientMix = ac.createGain();
  bus.connect(ambientMix).connect(ac.destination);
  mix();
  buffer = ac.createBuffer(1, ac.sampleRate * 5, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  wind = noise(345, 0);
  radio = noise(3200, 0);
  const lfo = ac.createOscillator(),
    gain = ac.createGain();
  lfo.frequency.value = 0.117;
  gain.gain.value = 0.053;
  lfo.connect(gain);
  gain.connect(wind.gain);
  lfo.start();
  if (muted) void ac.suspend();
}
function noise(f: number, duration: number) {
  const n = ac.createBufferSource(),
    g = ac.createGain(),
    filter = ac.createBiquadFilter();
  n.buffer = buffer;
  n.loop = true;
  filter.type = "bandpass";
  filter.frequency.value = f;
  n.connect(filter).connect(g).connect(bus);
  g.gain.value = 0;
  n.start(0, Math.random() * 3);
  if (duration) n.stop(ac.currentTime + duration);
  return g;
}
export function ambience(area: string) {
  wind.gain.setTargetAtTime(outside(area) ? 0.19 : 0.038, ac.currentTime, 0.4);
  radio.gain.setTargetAtTime(area === "home" ? 0.014 : 0, ac.currentTime, 0.3);
}
export function toggle() {
  muted = !muted;
  musicMix(settings.music, muted);
  if (ac) void (muted ? ac.suspend() : ac.resume());
}
export function effect(kind: "snow" | "wood" | "door" | "key") {
  const t = ac.currentTime,
    door = kind === "door",
    wood = kind === "wood",
    key = kind === "key";
  const g = noise(key ? 1900 : wood ? 300 : 1150, 0.38);
  g.gain.setValueAtTime(key ? 0.033 : 0.16, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + (key ? 0.038 : 0.29));
  if (wood || door) {
    const osc = ac.createOscillator(),
      v = ac.createGain(),
      d = door ? 0.82 : 0.19;
    osc.type = door ? "triangle" : "sine";
    osc.frequency.value = door ? 220 : 103;
    osc.frequency.exponentialRampToValueAtTime(door ? 465 : 45, t + d);
    v.gain.setValueAtTime(0.054, t);
    v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    osc.connect(v).connect(bus);
    osc.start();
    osc.stop(t + d);
  }
}
