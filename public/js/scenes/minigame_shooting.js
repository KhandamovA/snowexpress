import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawSparrow } from "../entities/npcs.js";

// Detailed pixel-art target matrices for the Snowball Shooting Gallery!
const TARGET_SNOWMAN = [
  "....kkkkkk....",
  "...kbbbbbbk...",
  "..kbbbbbbbbk..",
  "..kkkkkkkkkk..",
  "...kWWWWWWk...",
  "..kWWkWWkWWk..",
  "..kWWWoookWk..",
  "..kWWpWWpWWk..",
  "...krrrrrrk...",
  "..krrRrrRrrk..",
  ".kWWkrrrrkWWk.",
  ".kWWWWkkWWWWk.",
  ".kWWWWWWWWWWk.",
  ".kssWWkkWWssk.",
  "..kssssssssk..",
  "...kkkkkkkk...",
];

const TARGET_STAR = [
  "......kk......",
  ".....kWWk.....",
  ".....kGGk.....",
  ".kkkkkGGkkkkk.",
  "kWWGGGGGGGGWWk",
  ".kGGGGWWGGGGk.",
  "..kGGGGGGGGk..",
  "..kGGgGGgGGk..",
  ".kGGgk..kgGGk.",
  ".kkkk....kkkk.",
];

const TARGET_BELL = [
  "....krrrrk....",
  "...krrRrrrk...",
  "....kggggk....",
  "...kgGGGGgk...",
  "..kgGGWWGGgk..",
  "..kgGGWWGGgk..",
  ".kgGGGGGGGGgk.",
  ".kggggggggggk.",
  "..kkkkGGkkkk..",
  ".....kkkk.....",
];

export function createShootingMinigame({ audio, onScoreChange, onFinish }) {
  let active = false;
  let timeLeft = 45;
  let myScore = 0;
  let partnerScore = 0;
  let showPartnerScore = false;
  let spawnAcc = 0;
  let aimX = 128, aimY = 74;
  let cooldown = 0;
  let msg = "";
  let msgT = 0;

  const targets = [];
  const shots = [];
  const pops = [];
  const fx = [];

  function start(isSolo) {
    showPartnerScore = !isSolo;
    active = true;
    timeLeft = 45;
    myScore = 0;
    partnerScore = 0;
    spawnAcc = 0.2;
    aimX = 128; aimY = 72;
    cooldown = 0;
    msg = "Целься мышкой и жми ЛКМ или Пробел!";
    msgT = 3.0;
    targets.length = 0;
    shots.length = 0;
    pops.length = 0;
    fx.length = 0;
    spawnTarget(1);
    spawnTarget(0);
    if (onScoreChange) onScoreChange(0, false);
    if (audio) audio.chime(587.33, 0.2);
  }

  function stop() {
    active = false;
    targets.length = 0;
    shots.length = 0;
    pops.length = 0;
    fx.length = 0;
  }

  function setPartnerScore(val) { partnerScore = Number(val) || 0; }
  function isActive() { return active; }

  function spawnTarget(forceRow = null) {
    const row = forceRow !== null ? forceRow : (Math.random() < 0.45 ? 0 : 1);
    const fromLeft = Math.random() < 0.5;
    const r = Math.random();
    let kind = "snowman", pts = 1, speed = 34 + Math.random() * 18;
    if (row === 0) {
      if (r < 0.52) { kind = "star"; pts = 2; speed = 42 + Math.random() * 16; }
      else if (r < 0.84) { kind = "bell"; pts = 4; speed = 54 + Math.random() * 16; }
      else { kind = "sparrow"; pts = -1; speed = 36 + Math.random() * 12; }
    } else {
      if (r < 0.70) { kind = "snowman"; pts = 1; speed = 30 + Math.random() * 15; }
      else if (r < 0.88) { kind = "star"; pts = 2; speed = 40 + Math.random() * 14; }
      else { kind = "sparrow"; pts = -1; speed = 34 + Math.random() * 12; }
    }
    targets.push({
      kind, pts, row,
      x: fromLeft ? 20 : VIEW_W - 20,
      y: row === 0 ? 48 : 88,
      vx: fromLeft ? speed : -speed,
      hitT: 0,
      phase: Math.random() * 6.28,
    });
  }

  function spawnConfetti(x, y, cols, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 18 + Math.random() * 38;
      fx.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 14,
        col: cols[i % cols.length], life: 0.45 + Math.random() * 0.3,
      });
    }
  }

  function fire() {
    if (!active || cooldown > 0) return;
    cooldown = 0.22;
    shots.push({ sx: 128, sy: 132, tx: aimX, ty: aimY, p: 0 });
    if (audio) audio.chime(360, 0.06);
  }

  function update(dt, keys, mouseVx, mouseVy, useMouse) {
    if (!active) return;

    timeLeft = Math.max(0, timeLeft - dt);
    if (cooldown > 0) cooldown = Math.max(0, cooldown - dt);
    if (msgT > 0) msgT = Math.max(0, msgT - dt);

    if (timeLeft <= 0) {
      active = false;
      if (onScoreChange) onScoreChange(myScore, true);
      if (audio) {
        audio.chime(523.25, 0.16);
        setTimeout(() => audio.chime(659.25, 0.18), 110);
        setTimeout(() => audio.chime(783.99, 0.28), 220);
      }
      if (onFinish) onFinish(myScore, partnerScore, showPartnerScore);
      return;
    }

    let dx = 0, dy = 0;
    if (keys["a"] || keys["ф"] || keys["arrowleft"]) dx -= 1;
    if (keys["d"] || keys["в"] || keys["arrowright"]) dx += 1;
    if (keys["w"] || keys["ц"] || keys["arrowup"]) dy -= 1;
    if (keys["s"] || keys["ы"] || keys["arrowdown"]) dy += 1;
    if (dx || dy) {
      aimX += dx * 150 * dt;
      aimY += dy * 120 * dt;
    } else if (useMouse && typeof mouseVx === "number" && typeof mouseVy === "number") {
      aimX = mouseVx;
      aimY = mouseVy;
    }
    aimX = Math.max(22, Math.min(VIEW_W - 22, aimX));
    aimY = Math.max(26, Math.min(108, aimY));

    spawnAcc -= dt;
    if (spawnAcc <= 0 && targets.length < 7) {
      spawnTarget();
      spawnAcc = Math.max(0.55, 1.05 - (45 - timeLeft) * 0.01);
    }

    for (let i = targets.length - 1; i >= 0; i--) {
      const tg = targets[i];
      if (tg.hitT > 0) {
        tg.hitT -= dt;
        if (tg.hitT <= 0) targets.splice(i, 1);
        continue;
      }
      tg.x += tg.vx * dt;
      if (tg.x < 10 || tg.x > VIEW_W - 10) targets.splice(i, 1);
    }

    for (let i = shots.length - 1; i >= 0; i--) {
      const sh = shots[i];
      sh.p += dt * 4.8;
      if (sh.p >= 1) {
        let hitAny = false;
        for (const tg of targets) {
          if (tg.hitT > 0) continue;
          const bob = tg.kind === "star" ? Math.sin(tg.phase + performance.now() * 0.005) * 4 : 0;
          if (Math.hypot(sh.tx - tg.x, sh.ty - (tg.y + bob)) < 15) {
            tg.hitT = 0.25;
            hitAny = true;
            myScore = Math.max(0, myScore + tg.pts);
            if (onScoreChange) onScoreChange(myScore, false);
            if (tg.pts > 0) {
              if (audio) audio.targetDing(tg.kind === "bell");
              const cols = tg.kind === "bell"
                ? [PAL.gold, PAL.cream, PAL.berry2, PAL.ice2]
                : (tg.kind === "star" ? [PAL.gold, PAL.cream] : [PAL.snowCrisp, "#ffffff"]);
              spawnConfetti(tg.x, tg.y, cols, tg.kind === "bell" ? 18 : 10);
              pops.push({ x: tg.x, y: tg.y - 8, txt: "+" + tg.pts, col: tg.kind === "bell" ? PAL.gold : PAL.cream, life: 0.75 });
              if (tg.kind === "bell") { msg = "Дзинь! Золотой колокольчик!"; msgT = 1.6; }
            } else {
              if (audio) audio.chime(260, 0.14);
              spawnConfetti(tg.x, tg.y, [PAL.snowCrisp], 6);
              pops.push({ x: tg.x, y: tg.y - 8, txt: "Чирик!", col: PAL.berry2, life: 0.85 });
              msg = "Воробей обиженно чирикнул!";
              msgT = 1.6;
            }
            break;
          }
        }
        if (!hitAny) spawnConfetti(sh.tx, sh.ty, [PAL.snowCrisp, PAL.snowMist], 5);
        shots.splice(i, 1);
      }
    }

    for (let i = pops.length - 1; i >= 0; i--) {
      pops[i].y -= 16 * dt;
      pops[i].life -= dt;
      if (pops[i].life <= 0) pops.splice(i, 1);
    }
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i];
      f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 55 * dt; f.life -= dt;
      if (f.life <= 0) fx.splice(i, 1);
    }
  }

  function drawMatScreen(spx, mat, x, y, map, flip = false) {
    const rx = Math.floor(x), ry = Math.floor(y);
    const cols = mat[0].length;
    for (let r = 0; r < mat.length; r++) {
      for (let c = 0; c < cols; c++) {
        const ch = mat[r][flip ? cols - 1 - c : c];
        const col = map[ch];
        if (col) spx(rx + c, ry + r, 1, 1, col);
      }
    }
  }

  function drawTarget(R, tg, t) {
    const { spx, drawSoftGlow } = R;
    const x = Math.floor(tg.x);
    const bob = tg.kind === "star" ? Math.round(Math.sin(tg.phase + t * 5) * 4) : 0;
    const y = Math.floor(tg.y + bob);
    if (tg.hitT > 0) {
      spx(x - 6, y + 6, 12, 3, PAL.cream);
      return;
    }

    if (tg.kind === "snowman") {
      spx(x - 1, y + 6, 2, 12, PAL.wood2);
      drawMatScreen(spx, TARGET_SNOWMAN, x - 7, y - 10, {
        k: PAL.ink, b: PAL.winter1, W: "#ffffff", s: PAL.snowCrisp,
        o: PAL.tangerine, p: PAL.blush, r: PAL.berry1, R: PAL.berry2,
      });
    } else if (tg.kind === "star") {
      spx(x - 1, y + 4, 2, 12, PAL.wood2);
      drawSoftGlow(x, y, 9, "rgba(255, 224, 130, 0.16)", true);
      drawMatScreen(spx, TARGET_STAR, x - 7, y - 5, {
        k: PAL.ink, W: PAL.cream, G: PAL.gold, g: PAL.amber,
      });
    } else if (tg.kind === "bell") {
      const sw = Math.round(Math.sin(t * 8 + tg.phase) * 2);
      spx(x + sw, 20, 1, y - 24, PAL.gold);
      drawSoftGlow(x + sw, y, 10, "rgba(255, 217, 120, 0.22)", true);
      drawMatScreen(spx, TARGET_BELL, x - 7 + sw, y - 5, {
        k: PAL.ink, r: PAL.berry1, R: PAL.berry2, g: PAL.amber, G: PAL.gold, W: PAL.cream,
      });
    } else if (tg.kind === "sparrow") {
      drawSparrow({
        px: spx,
        drawMatrix: (m, mx, my, mp, fl) => drawMatScreen(spx, m, mx, my, mp, fl),
        drawSoftGlow,
      }, x, y - 6, t, "chik", false, tg.vx < 0);
    }
  }

  function draw(R, ctx, t) {
    if (!active) return;
    const { spx, drawLushPine, drawSoftGlow } = R;

    // 1. Cozy painted starry night & snowy pine theater backdrop
    spx(0, 0, VIEW_W, 56, PAL.skyTop);
    spx(0, 56, VIEW_W, 38, PAL.skyMid);
    spx(0, 94, VIEW_W, 30, PAL.skyLow);
    for (let i = 0; i < 32; i++) {
      const sx = 20 + (i * 41) % 216;
      const sy = 22 + (i * 17) % 52;
      if (Math.sin(t * 2.5 + i) > -0.3) spx(sx, sy, 1, 1, i % 3 === 0 ? PAL.gold : PAL.snowCrisp);
    }
    // Painted moon & snowy pine silhouettes
    drawSoftGlow(204, 34, 8, "rgba(255, 245, 220, 0.16)", true);
    drawSoftGlow(204, 34, 5, PAL.cream, true);
    drawSoftGlow(206, 33, 4, PAL.skyTop, true);
    if (drawLushPine) {
      [34, 62, 106, 152, 188, 222].forEach((px0, i) => {
        drawLushPine(px0, 106, 4 + (i % 2), { screen: true, darkOnly: i % 2 === 0, baseHalf: 3, stepW: 3, tierH: 7 });
      });
    }
    // Painted snowy hills along bottom of booth
    for (let x = 14; x < VIEW_W - 14; x += 2) {
      const h = 16 + Math.round(Math.sin(x * 0.045) * 4);
      spx(x, 122 - h, 2, h, PAL.snowMist);
      spx(x, 122 - h, 2, 2, PAL.snowCrisp);
    }

    // Two detailed wooden target rails with snow tufts
    spx(14, 58, VIEW_W - 28, 4, PAL.ink);
    spx(14, 59, VIEW_W - 28, 2, PAL.wood2);
    spx(14, 98, VIEW_W - 28, 5, PAL.ink);
    spx(14, 99, VIEW_W - 28, 3, PAL.wood3);

    // Targets
    for (const tg of targets) drawTarget(R, tg, t);

    // Draped pleated velvet curtains on left & right with gold tie-backs
    for (let y = 18; y < 122; y++) {
      const pinch = Math.round(Math.sin(((y - 18) / 104) * Math.PI) * 5);
      const wL = 18 - pinch;
      spx(0, y, wL, 1, PAL.berry0);
      spx(Math.max(0, wL - 4), y, 3, 1, PAL.berry1);
      spx(Math.max(0, wL - 1), y, 1, 1, PAL.ink);
      const wR = 18 - pinch;
      spx(VIEW_W - wR, y, wR, 1, PAL.berry0);
      spx(VIEW_W - wR + 1, y, 3, 1, PAL.berry1);
      spx(VIEW_W - wR, y, 1, 1, PAL.ink);
    }
    // Gold curtain tie-backs
    spx(0, 68, 13, 3, PAL.gold);
    spx(VIEW_W - 13, 68, 13, 3, PAL.gold);

    // Top striped awning with scalloped valance & warm glowing bulbs
    for (let x = 0; x < VIEW_W; x += 16) {
      const isRed = (x / 16) % 2 === 0;
      spx(x, 0, 16, 17, isRed ? PAL.berry1 : PAL.cream);
      spx(x + 2, 17, 12, 3, isRed ? PAL.berry2 : PAL.cream);
      spx(x, 19, 16, 1, PAL.ink);
      if (Math.sin(t * 5 + x * 0.1) > -0.3) {
        spx(x + 7, 18, 2, 2, PAL.gold);
        drawSoftGlow(x + 8, 19, 6, "rgba(255, 217, 120, 0.16)", true);
      }
    }

    // Woodgrain counter + rounded snowball pyramid + pine swag
    spx(0, 120, VIEW_W, 24, PAL.ink);
    spx(0, 122, VIEW_W, 22, PAL.wood2);
    spx(0, 122, VIEW_W, 3, PAL.wood3);
    for (let x = 8; x < VIEW_W; x += 24) spx(x, 125, 1, 19, PAL.wood1);
    // Rounded snowball pyramid at center of counter
    for (const [bx, by] of [[116, 118], [122, 118], [128, 118], [134, 118], [119, 114], [125, 114], [131, 114], [125, 110]]) {
      spx(bx, by, 5, 5, PAL.ink);
      spx(bx + 1, by + 1, 3, 3, PAL.snowCrisp);
      spx(bx + 1, by + 1, 2, 1, "#ffffff");
    }

    // Flying snowballs
    for (const sh of shots) {
      const p = sh.p;
      const x = sh.sx + (sh.tx - sh.sx) * p;
      const y = sh.sy + (sh.ty - sh.sy) * p - Math.sin(p * Math.PI) * 26;
      const r = Math.max(2, Math.round(5 - p * 3));
      spx(x - r, y - r, r * 2, r * 2, PAL.ink);
      spx(x - r + 1, y - r + 1, Math.max(1, r * 2 - 2), Math.max(1, r * 2 - 2), "#ffffff");
    }

    for (const f of fx) spx(f.x, f.y, 2, 2, f.col);

    // Crisp rounded aiming reticle
    const rx = Math.floor(aimX), ry = Math.floor(aimY);
    spx(rx - 6, ry, 4, 1, PAL.gold);
    spx(rx + 3, ry, 4, 1, PAL.gold);
    spx(rx, ry - 6, 1, 4, PAL.gold);
    spx(rx, ry + 3, 1, 4, PAL.gold);
    spx(rx - 4, ry - 4, 2, 1, PAL.cream);
    spx(rx + 3, ry - 4, 2, 1, PAL.cream);
    spx(rx - 4, ry + 4, 2, 1, PAL.cream);
    spx(rx + 3, ry + 4, 2, 1, PAL.cream);
    spx(rx, ry, 1, 1, "#ffffff");

    // Clean HUD bar
    ctx.save();
    ctx.font = "8px 'Tiny5', monospace";
    ctx.textBaseline = "top";
    const hudStr = showPartnerScore
      ? `ТИР  ТЫ:${myScore}  ДРУГ:${partnerScore}   ${Math.ceil(timeLeft)}с`
      : `ЯРМАРОЧНЫЙ ТИР   СЧЁТ: ${myScore}   ${Math.ceil(timeLeft)}с`;
    spx(20, 3, VIEW_W - 40, 11, "rgba(18, 12, 24, 0.80)");
    ctx.fillStyle = PAL.gold;
    ctx.fillText(hudStr, 26, 5);

    for (const pop of pops) {
      ctx.fillStyle = PAL.ink;
      ctx.fillText(pop.txt, Math.floor(pop.x) - 5, Math.floor(pop.y) + 1);
      ctx.fillStyle = pop.col;
      ctx.fillText(pop.txt, Math.floor(pop.x) - 6, Math.floor(pop.y));
    }

    if (msgT > 0 && msg) {
      spx(18, 130, VIEW_W - 36, 11, "rgba(18, 12, 24, 0.84)");
      ctx.fillStyle = PAL.cream;
      ctx.fillText(msg, 24, 132);
    }
    ctx.restore();
  }

  return { start, stop, fire, isActive, setPartnerScore, update, draw };
}
