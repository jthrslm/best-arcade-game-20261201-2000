// main.js — bootstrap: fixed-step loop, HUD sync, start/restart keys.
import { newGame, startWave, update, useBomb } from "./state.js";
import { draw } from "./render.js";
import { initInput, pressed, mouse } from "./input.js";

const canvas = document.getElementById("screen");
const ctx = canvas.getContext("2d");
initInput(canvas);

let g = newGame();
let paused = false;
let last = performance.now();
let bombLatch = false, startLatch = false, pauseLatch = false;

const el = (id) => document.getElementById(id);
function syncHud() {
  el("hud-score").textContent = `SCORE ${g.score}`;
  el("hud-wave").textContent = `WAVE ${g.wave}`;
  el("hud-lives").textContent = `SHIPS ${"◆".repeat(Math.max(0, g.lives + 1))}`;
  el("hud-bombs").textContent = `BOMBS ${"●".repeat(g.bombs)}`;
  el("hud-weapon").textContent = `BLASTER Lv${g.player.weapon}${g.player.shield ? " · SHIELD " + g.player.shield : ""}`;
  const mult = 1 + Math.floor(g.combo / 8);
  el("hud-combo").textContent = g.combo >= 4 ? `COMBO x${mult} (${g.combo})` : "";
}

function begin() {
  g = newGame();
  g.mode = "play";
  startWave(g);
  paused = false;
}

function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  const startKey = pressed("Enter") || mouse.down;
  if (g.mode !== "play" && startKey && !startLatch) begin();
  startLatch = startKey;
  const pauseKey = pressed("KeyP");
  if (pauseKey && !pauseLatch && g.mode === "play") paused = !paused;
  pauseLatch = pauseKey;
  const bombKey = pressed("KeyX") || pressed("KeyB");
  if (bombKey && !bombLatch) useBomb(g);
  bombLatch = bombKey;
  if (!paused) {
    update(g, dt, {
      left: pressed("ArrowLeft") || pressed("KeyA"),
      right: pressed("ArrowRight") || pressed("KeyD"),
      up: pressed("ArrowUp") || pressed("KeyW"),
      down: pressed("ArrowDown") || pressed("KeyS"),
      fire: pressed("Space") || pressed("KeyZ"),
      mouseDown: mouse.down,
      mouseActive: mouse.x > 0,
      mx: mouse.x, my: mouse.y,
    });
  }
  draw(ctx, g);
  if (paused && g.mode === "play") {
    ctx.fillStyle = "#ffe45e"; ctx.font = "bold 40px monospace"; ctx.textAlign = "center";
    ctx.fillText("PAUSED", canvas.width / 2, canvas.height / 2);
  }
  syncHud();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Screenshot hooks: ?demo=title|play|boss|over seeds a lively frame for captures.
const demo = new URLSearchParams(location.search).get("demo");
if (demo) {
  begin();
  const { makeDrone, makeWeaver, makeCarrier, makeBoss, makeBullet } = await import("./entities.js");
  if (demo === "title") { g.mode = "title"; }
  if (demo === "play" || demo === "boss") {
    g.score = 18450; g.wave = demo === "boss" ? 5 : 3; g.combo = 17; g.comboTimer = 2;
    g.player.weapon = 3; g.player.shield = 1; g.lives = 3; g.bombs = 2;
    g.enemies = [makeDrone(200, 1), makeDrone(420, 2), makeWeaver(640, 1), makeCarrier(760, 0), makeDrone(300, 3)];
    g.enemies.forEach((e, i) => { e.y = 90 + i * 55; });
    if (demo === "boss") { const b = makeBoss(5); b.y = 110; b.hp -= 25; g.enemies.push(b); }
    for (let i = 0; i < 9; i++) g.bullets.push(makeBullet(430 + i * 14, 520 - i * 42, 0, -520, true));
    for (let i = 0; i < 5; i++) g.bullets.push(makeBullet(260 + i * 110, 240 + i * 30, 0, 240, false));
  }
  if (demo === "over") { g.score = 96300; g.best = 96300; g.wave = 7; g.mode = "over"; }
}
