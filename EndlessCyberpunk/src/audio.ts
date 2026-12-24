export class Motor {
  ctx = new AudioContext();
  master = this.ctx.createGain();
  tone = this.ctx.createOscillator();
  wind = this.ctx.createBiquadFilter();
  hiss = this.ctx.createGain();
  passing = this.ctx.createOscillator();
  volume = this.ctx.createGain();
  lastHorn = -10;
  traffic(speed: number, level: number, horn: boolean) {
    const c = this.ctx,
      now = c.currentTime;
    this.passing.frequency.setTargetAtTime(58 + speed * 2.7, now, 0.13);
    this.volume.gain.setTargetAtTime(level * 0.31, now, 0.09);
    if (horn && now - this.lastHorn > 7) {
      this.lastHorn = now;
      for (const f of [338, 422]) {
        const tone = c.createOscillator(),
          gain = c.createGain();
        tone.type = "triangle";
        tone.frequency.value = f;
        gain.gain.setValueAtTime(0.32, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        tone.connect(gain).connect(this.master);
        tone.start();
        tone.stop(now + 0.4);
      }
    }
  }
  constructor() {
    this.volume.gain.value = 0;
    this.passing.type = "triangle";
    this.passing.connect(this.volume).connect(this.master);
    this.passing.start();
    const c = this.ctx;
    this.master.gain.value = 0.18;
    this.master.connect(c.destination);
    const filter = c.createBiquadFilter();
    filter.frequency.value = 370;
    this.tone.type = "sawtooth";
    this.tone.connect(filter).connect(this.master);
    this.tone.start();
    const buffer = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const noise = c.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    noise.start();
    noise.connect(this.wind).connect(this.hiss).connect(this.master);
  }
  drive(speed: number, turn: number) {
    const t = this.ctx.currentTime;
    this.wind.frequency.setTargetAtTime(1300 + speed * 24, t, 0.08);
    this.hiss.gain.setTargetAtTime(
      0.32 + speed * 0.006 + Math.abs(turn) * 0.045,
      t,
      0.05,
    );
    this.tone.frequency.setTargetAtTime(
      39 + speed * 0.83 + (speed % 16) * 2.7,
      t,
      0.07,
    );
  }
  impact(severe: boolean, speed: number) {
    const c = this.ctx,
      t = c.currentTime;
    const source = c.createBufferSource(),
      filter = c.createBiquadFilter(),
      gain = c.createGain();
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const samples = b.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    source.buffer = b;
    filter.type = severe ? "lowpass" : "bandpass";
    filter.frequency.setValueAtTime(severe ? 6500 : 3800, t);
    filter.frequency.exponentialRampToValueAtTime(
      severe ? 170 : 1900,
      t + 0.38,
    );
    gain.gain.setValueAtTime(severe ? 2 + speed / 20 : 1, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + (severe ? 0.94 : 0.32));
    source.connect(filter).connect(gain).connect(this.master);
    source.start();
    if (severe) {
      this.event(true);
      // Secondary metal and glass transients during the slide.
      for (let i = 0; i < Math.min(5, Math.floor(speed / 16)); i++) {
        const burst = c.createBufferSource(),
          bp = c.createBiquadFilter(),
          env = c.createGain();
        const at = t + 0.14 + i * 0.193;
        burst.buffer = b;
        bp.type = "bandpass";
        bp.frequency.value = i % 2 ? 4800 : 940;
        env.gain.setValueAtTime(0.9 - i * 0.13, at);
        env.gain.exponentialRampToValueAtTime(0.001, at + 0.39);
        burst.connect(bp).connect(env).connect(this.master);
        burst.start(at, i * 0.08, 0.42);
      }
    }
  }
  event(crash: boolean) {
    const c = this.ctx,
      o = c.createOscillator(),
      gain = c.createGain(),
      t = c.currentTime;
    o.type = crash ? "sawtooth" : "sine";
    o.frequency.value = crash ? 245 : 742;
    o.frequency.exponentialRampToValueAtTime(crash ? 18 : 235, t + 0.29);
    gain.gain.value = crash ? 2 : 0.58;
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    o.connect(gain).connect(this.master);
    o.start();
    o.stop(t + 0.51);
  }
}
