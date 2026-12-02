// state.js — the whole run: score, lives, waves, spawning and collisions.
import { W, H, makePlayer, makeDrone, makeWeaver, makeCarrier, makeBoss, makeBullet, makePickup, makeParticle, updateEnemy, dist2 } from "./entities.js";
import { sfx } from "./audio.js";

export function newGame() {
  return {
    mode: "title", // title | play | over
    score: 0, lives: 3, bombs: 2, wave: 1,
    combo: 0, comboTimer: 0, best: 0,
    player: makePlayer(),
    enemies: [], bullets: [], pickups: [], particles: [],
    stars: Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: 0.4 + Math.random() * 1.6 })),
    spawnQueue: [], spawnTimer: 0, waveState: "fight", shake: 0, flash: 0, time: 0,
    banner: "", bannerTimer: 0,
  };
}

export function startWave(g) {
  g.waveState = "fight";
  const n = 6 + g.wave * 2;
  g.spawnQueue = [];
  for (let i = 0; i < n; i++) {
    const roll = Math.random();
    const x = 60 + Math.random() * (W - 120);
    if (g.wave >= 3 && roll > 0.88) g.spawnQueue.push(makeCarrier(x, i));
    else if (roll > 0.55) g.spawnQueue.push(makeWeaver(x, i));
    else g.spawnQueue.push(makeDrone(x, i));
  }
  if (g.wave % 5 === 0) g.spawnQueue.push(makeBoss(g.wave));
  g.spawnTimer = 0.5;
}

function burst(g, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 190;
    g.particles.push(makeParticle(x, y, Math.cos(a) * v, Math.sin(a) * v, 0.4 + Math.random() * 0.5, color));
  }
}

function killEnemy(g, e) {
  const close = dist2(e, g.player) < 150 * 150;
  g.combo = Math.min(g.combo + 1, 40);
  g.comboTimer = 2.2;
  const mult = 1 + Math.floor(g.combo / 8);
  g.score += e.score * mult * (close ? 2 : 1); // point-blank kills pay double: risk is rewarded
  burst(g, e.x, e.y, e.kind === "boss" ? "#ffb35e" : "#ff5e7a", e.kind === "boss" ? 60 : 14);
  g.shake = Math.max(g.shake, e.kind === "boss" ? 14 : 4);
  if (e.kind === "boss") { sfx.bigBoom(); g.bombs = Math.min(g.bombs + 1, 4); }
  else sfx.boom();
  const drop = Math.random();
  if (e.kind === "carrier" || drop > 0.9) {
    const types = ["weapon", "shield", "bomb", "life"];
    g.pickups.push(makePickup(e.x, e.y, types[Math.floor(Math.random() * types.length)]));
  }
}

function playerHit(g) {
  const p = g.player;
  if (p.invuln > 0) return;
  if (p.shield > 0) { p.shield--; p.invuln = 1; sfx.hit(); return; }
  g.lives--; g.combo = 0; p.weapon = Math.max(1, p.weapon - 1); p.invuln = 2; g.flash = 0.35; g.shake = 12;
  burst(g, p.x, p.y, "#7df9ff", 24); sfx.hit();
  if (g.lives < 0) { g.mode = "over"; g.best = Math.max(g.best, g.score); }
}

export function useBomb(g) {
  if (g.bombs <= 0 || g.mode !== "play") return;
  g.bombs--; g.flash = 0.5; g.shake = 18; sfx.bomb();
  for (const e of [...g.enemies]) { e.hp -= 25; if (e.hp <= 0) { killEnemy(g, e); g.enemies.splice(g.enemies.indexOf(e), 1); } }
  g.bullets = g.bullets.filter((b) => b.friendly);
}

export function update(g, dt, input) {
  g.time += dt;
  for (const s of g.stars) { s.y += 30 * s.s * dt; if (s.y > H) { s.y = -2; s.x = Math.random() * W; } }
  if (g.mode !== "play") return;
  const p = g.player;
  if (input.left) p.x -= p.speed * dt;
  if (input.right) p.x += p.speed * dt;
  if (input.up) p.y -= p.speed * dt;
  if (input.down) p.y += p.speed * dt;
  if (input.mouseActive) { p.x += (input.mx - p.x) * Math.min(1, dt * 18); p.y += (input.my - p.y) * Math.min(1, dt * 18); }
  p.x = Math.max(20, Math.min(W - 20, p.x));
  p.y = Math.max(40, Math.min(H - 24, p.y));
  p.invuln = Math.max(0, p.invuln - dt);
  p.cool -= dt;
  if ((input.fire || input.mouseDown) && p.cool <= 0) {
    p.cool = 0.16;
    const spread = p.weapon;
    for (let i = 0; i < spread; i++) {
      const off = (i - (spread - 1) / 2) * 11;
      g.bullets.push(makeBullet(p.x + off, p.y - 16, off * 4, -520, true));
    }
    sfx.shoot();
  }
  // spawning
  if (g.spawnQueue.length) {
    g.spawnTimer -= dt;
    if (g.spawnTimer <= 0) { g.enemies.push(g.spawnQueue.shift()); g.spawnTimer = Math.max(0.35, 1.1 - g.wave * 0.06); }
  } else if (!g.enemies.length && g.mode === "play") {
    const clearBonus = 250 * g.wave;
    g.score += clearBonus;
    g.banner = `WAVE ${g.wave} CLEAR  +${clearBonus}`;
    g.bannerTimer = 1.6;
    g.wave++; startWave(g);
  }
  // enemies fire
  for (const e of g.enemies) {
    updateEnemy(e, dt, g.time);
    if (e.kind === "weaver" && Math.random() < dt * 0.7) g.bullets.push(makeBullet(e.x, e.y + 14, 0, 240, false));
    if (e.kind === "carrier" && Math.random() < dt * 0.9) {
      for (const dx of [-60, 0, 60]) g.bullets.push(makeBullet(e.x, e.y + 20, dx, 200, false));
    }
    if (e.kind === "boss" && e.y > 60 && Math.random() < dt * (e.phase ? 2.4 : 1.4)) {
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + e.t; g.bullets.push(makeBullet(e.x, e.y, Math.cos(a) * 150, Math.sin(a) * 150 + 60, false)); }
    }
  }
  g.enemies = g.enemies.filter((e) => e.y < H + 60);
  // bullets
  for (const b of g.bullets) { b.x += b.vx * dt; b.y += b.vy * dt; }
  g.bullets = g.bullets.filter((b) => b.y > -20 && b.y < H + 20 && b.x > -20 && b.x < W + 20);
  // collisions
  for (const b of [...g.bullets]) {
    if (b.friendly) {
      for (const e of [...g.enemies]) {
        if (dist2(b, e) < (b.r + e.r) ** 2) {
          g.bullets.splice(g.bullets.indexOf(b), 1);
          e.hp--;
          if (e.hp <= 0) { killEnemy(g, e); g.enemies.splice(g.enemies.indexOf(e), 1); }
          break;
        }
      }
    } else if (dist2(b, p) < (b.r + p.r) ** 2) {
      g.bullets.splice(g.bullets.indexOf(b), 1);
      playerHit(g);
    }
  }
  for (const e of [...g.enemies]) {
    if (dist2(e, p) < (e.r + p.r) ** 2) { killEnemy(g, e); g.enemies.splice(g.enemies.indexOf(e), 1); playerHit(g); }
  }
  // pickups
  for (const pk of [...g.pickups]) {
    pk.y += 110 * dt;
    if (dist2(pk, p) < (pk.r + p.r + 6) ** 2) {
      g.pickups.splice(g.pickups.indexOf(pk), 1);
      if (pk.type === "weapon") p.weapon = Math.min(4, p.weapon + 1);
      if (pk.type === "shield") p.shield = Math.min(3, p.shield + 1);
      if (pk.type === "bomb") g.bombs = Math.min(4, g.bombs + 1);
      if (pk.type === "life") g.lives = Math.min(5, g.lives + 1);
      g.score += 50; sfx.pickup();
    }
  }
  g.pickups = g.pickups.filter((pk) => pk.y < H + 20);
  for (const pt of g.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; }
  g.particles = g.particles.filter((pt) => pt.life > 0);
  if (g.comboTimer > 0) { g.comboTimer -= dt; if (g.comboTimer <= 0) g.combo = 0; }
  if (g.bannerTimer > 0) g.bannerTimer -= dt;
  g.shake = Math.max(0, g.shake - dt * 30);
  g.flash = Math.max(0, g.flash - dt);
}
