// The Last Ferry — tiny WebAudio river bells: no audio files, every tone is
// synthesised, so the game stays a handful of static files with no network.

let ctx = null;

function tone(freq, at, dur, type = "sine", gain = 0.08) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ctx.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(ctx.currentTime + at);
  osc.stop(ctx.currentTime + at + dur);
}

export function unlockAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx?.state === "suspended") ctx.resume();
}

export function playSound(kind) {
  if (!ctx) return;
  if (kind === "card") { tone(660, 0, 0.12, "triangle"); tone(990, 0.05, 0.14, "triangle"); }
  else if (kind === "hit") { tone(140, 0, 0.22, "sawtooth", 0.06); tone(90, 0.04, 0.3, "square", 0.04); }
  else if (kind === "shield") { tone(420, 0, 0.2, "sine"); tone(630, 0.07, 0.24, "sine"); }
  else if (kind === "bell") { tone(880, 0, 0.7, "sine", 0.1); tone(1318, 0.02, 0.5, "sine", 0.05); }
  else if (kind === "win") { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.14, 0.5, "triangle", 0.1)); }
  else if (kind === "loss") { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.18, 0.55, "sine", 0.09)); }
}
