// Every sound is synthesized with WebAudio — no audio files, no network.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16, slideTo = null) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  unlock() { ensureContext(); },
  click() { tone(660, 0, 0.07, 'triangle', 0.08); },
  find(combo = 1) {
    const lift = Math.min(combo - 1, 6) * 40;
    tone(784 + lift, 0, 0.14, 'sine', 0.18);
    tone(1175 + lift, 0.07, 0.22, 'sine', 0.16);
    tone(1568 + lift, 0.14, 0.18, 'triangle', 0.07);
  },
  wrong() { tone(196, 0, 0.22, 'sawtooth', 0.07, 130); },
  hint() { [1047, 1319, 1568].forEach((f, i) => tone(f, i * 0.07, 0.16, 'triangle', 0.1)); },
  tick() { tone(980, 0, 0.05, 'square', 0.04); },
  complete() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.15)); },
  fail() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, 'triangle', 0.13)); },
};
