// entities.js — factories and per-frame updates for ships, shots and pickups.
export const W = 960, H = 720;

export function makePlayer() {
  return { x: W / 2, y: H - 90, r: 14, speed: 330, cool: 0, weapon: 1, shield: 0, invuln: 0, dead: false };
}
export function makeDrone(x, t) { return { kind: "drone", x, y: -30, r: 15, hp: 1, t, score: 100 }; }
export function makeWeaver(x, t) { return { kind: "weaver", x, y: -30, r: 16, hp: 3, t, score: 250 }; }
export function makeCarrier(x, t) { return { kind: "carrier", x, y: -40, r: 24, hp: 10, t, score: 600 }; }
export function makeBoss(wave) { return { kind: "boss", x: W / 2, y: -70, r: 52, hp: 60 + wave * 12, t: 0, score: 5000, phase: 0 }; }
export function makeBullet(x, y, vx, vy, friendly) { return { x, y, vx, vy, r: 4, friendly }; }
export function makePickup(x, y, type) { return { x, y, r: 11, type }; } // weapon | shield | bomb | life
export function makeParticle(x, y, vx, vy, life, color) { return { x, y, vx, vy, life, max: life, color }; }

export function updateEnemy(e, dt, t) {
  e.t += dt;
  if (e.kind === "drone") { e.y += 120 * dt; e.x += Math.sin(e.t * 2.2) * 60 * dt; }
  else if (e.kind === "weaver") { e.y += 85 * dt; e.x += Math.sin(e.t * 3.4) * 170 * dt; }
  else if (e.kind === "carrier") { e.y += 55 * dt; }
  else if (e.kind === "boss") {
    if (e.y < 110) e.y += 45 * dt;
    else { e.x = W / 2 + Math.sin(e.t * 0.7) * 260; e.phase = e.hp < 30 ? 1 : 0; }
  }
  e.x = Math.max(24, Math.min(W - 24, e.x));
}

export function dist2(a, b) { const dx = a.x - b.x, dy = a.y - b.y; return dx * dx + dy * dy; }
