// audio.js — tiny WebAudio synth for shots, hits and pickups. No audio files.
let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type, vol, slideTo) {
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + dur);
    g.gain.setValueAtTime(vol, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
    o.connect(g).connect(a.destination);
    o.start(); o.stop(a.currentTime + dur);
  } catch { /* sound is optional */ }
}
export const sfx = {
  shoot() { tone(880, 0.07, "square", 0.05, 440); },
  boom() { tone(160, 0.25, "sawtooth", 0.12, 40); },
  bigBoom() { tone(90, 0.6, "sawtooth", 0.18, 30); },
  hit() { tone(220, 0.15, "triangle", 0.14, 110); },
  pickup() { tone(660, 0.12, "sine", 0.1, 990); },
  bomb() { tone(60, 0.8, "sawtooth", 0.2, 24); },
};
