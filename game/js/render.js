// render.js — all canvas drawing: starfield, ships, HUD screens.
import { W, H } from "./entities.js";

function ship(ctx, x, y, color, flip) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - 18 * flip);
  ctx.lineTo(x - 13, y + 12 * flip);
  ctx.lineTo(x - 5, y + 6 * flip);
  ctx.lineTo(x + 5, y + 6 * flip);
  ctx.lineTo(x + 13, y + 12 * flip);
  ctx.closePath(); ctx.fill();
}

export function draw(ctx, g) {
  ctx.save();
  if (g.shake > 0) ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
  ctx.fillStyle = "#040512"; ctx.fillRect(-20, -20, W + 40, H + 40);
  ctx.fillStyle = "#9fd8ff";
  for (const s of g.stars) ctx.fillRect(s.x, s.y, s.s, s.s * 2);
  // pickups
  const pkColor = { weapon: "#c9a7ff", shield: "#7df9ff", bomb: "#b8ff5e", life: "#ff5e7a" };
  const pkLabel = { weapon: "W", shield: "S", bomb: "B", life: "+" };
  for (const pk of g.pickups) {
    ctx.fillStyle = pkColor[pk.type];
    ctx.beginPath(); ctx.arc(pk.x, pk.y, pk.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#040512"; ctx.font = "bold 13px monospace"; ctx.textAlign = "center";
    ctx.fillText(pkLabel[pk.type], pk.x, pk.y + 4);
  }
  // bullets
  for (const b of g.bullets) { ctx.fillStyle = b.friendly ? "#ffe45e" : "#ff8a5e"; ctx.fillRect(b.x - 2, b.y - 6, 4, 10); }
  // enemies
  for (const e of g.enemies) {
    if (e.kind === "drone") ship(ctx, e.x, e.y, "#ff5e7a", -1);
    else if (e.kind === "weaver") ship(ctx, e.x, e.y, "#ffb35e", -1);
    else if (e.kind === "carrier") { ctx.fillStyle = "#c95eff"; ctx.fillRect(e.x - 26, e.y - 16, 52, 32); ctx.fillStyle = "#fff"; ctx.fillRect(e.x - 6, e.y - 6, 12, 12); }
    else if (e.kind === "boss") {
      ctx.fillStyle = "#ff3b6b"; ctx.fillRect(e.x - 58, e.y - 30, 116, 56);
      ctx.fillStyle = "#ffd35e"; ctx.fillRect(e.x - 16, e.y - 12, 32, 24);
      ctx.fillStyle = "#7df9ff"; ctx.fillRect(e.x - 50, e.y - 44, 100 * Math.max(0, e.hp) / (60 + g.wave * 12), 6);
    }
  }
  // player
  const p = g.player;
  if (g.mode !== "over" && !(p.invuln > 0 && Math.floor(g.time * 12) % 2 === 0)) {
    ship(ctx, p.x, p.y, "#7df9ff", 1);
    ctx.fillStyle = "#ffe45e";
    ctx.beginPath(); ctx.moveTo(p.x - 4, p.y + 14); ctx.lineTo(p.x + 4, p.y + 14); ctx.lineTo(p.x, p.y + 24 + Math.random() * 6); ctx.fill();
    if (p.shield > 0) { ctx.strokeStyle = "#7df9ff"; ctx.beginPath(); ctx.arc(p.x, p.y, 24, 0, Math.PI * 2); ctx.stroke(); }
  }
  for (const pt of g.particles) { ctx.globalAlpha = Math.max(0, pt.life / pt.max); ctx.fillStyle = pt.color; ctx.fillRect(pt.x - 2, pt.y - 2, 4, 4); }
  ctx.globalAlpha = 1;
  if (g.flash > 0) { ctx.fillStyle = `rgba(255,240,200,${g.flash * 0.8})`; ctx.fillRect(-20, -20, W + 40, H + 40); }
  ctx.restore();
  if (g.bannerTimer > 0 && g.mode === "play") bigText(ctx, g.banner, 330, 40, "#b8ff5e");
  if (g.mode === "title") drawTitle(ctx);
  if (g.mode === "over") drawOver(ctx, g);
}

function bigText(ctx, text, y, size, color) {
  ctx.fillStyle = color; ctx.font = `bold ${size}px monospace`; ctx.textAlign = "center";
  ctx.fillText(text, W / 2, y);
}

function drawTitle(ctx) {
  ctx.fillStyle = "rgba(4,5,18,0.72)"; ctx.fillRect(0, 0, W, H);
  bigText(ctx, "STARFORGE", 240, 72, "#7df9ff");
  bigText(ctx, "BLAST THE VOID SWARM · SURVIVE THE WAVES", 292, 20, "#d7f9ff");
  bigText(ctx, "MOVE: ARROWS / WASD / MOUSE    FIRE: SPACE / CLICK", 380, 19, "#ffe45e");
  bigText(ctx, "BOMB: X    PAUSE: P", 412, 19, "#ffe45e");
  bigText(ctx, "POINT-BLANK KILLS PAY DOUBLE — FLY CLOSE, SCORE BIG", 452, 18, "#ffb35e");
  bigText(ctx, "PRESS ENTER OR CLICK TO LAUNCH", 540, 26, "#b8ff5e");
}

function drawOver(ctx, g) {
  ctx.fillStyle = "rgba(4,5,18,0.78)"; ctx.fillRect(0, 0, W, H);
  bigText(ctx, "GAME OVER", 250, 64, "#ff5e7a");
  bigText(ctx, `FINAL SCORE  ${g.score}`, 330, 34, "#ffe45e");
  bigText(ctx, `REACHED WAVE ${g.wave} · BEST ${g.best}`, 380, 22, "#7df9ff");
  bigText(ctx, "PRESS ENTER TO FLY AGAIN", 470, 24, "#b8ff5e");
}
