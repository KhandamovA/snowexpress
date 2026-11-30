import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawYuzu, drawParych } from "../entities/npcs.js";

// Chapter 5 Co-op Minigame: «Мандариновый кёрлинг!»
// 5s visual tutorial -> 6 cozy throws down a snowy bamboo-and-ice lane into Yuzu's glowing turquoise hot spring!
// Hold LMB or Space to charge power, release to slide the mandarin!
// Real 2D elastic mandarin-to-mandarin bumping physics — push mandarins right into the golden ring!
export function createCurlingMinigame({ audio, onScoreChange, onFinish }) {
  let active = false;
  let phase = "tutorial"; // "tutorial" | "aim" | "sliding" | "done"
  let tutTimer = 5.0;
  let throwsLeft = 6;
  let maxThrows = 6;
  let aimY = 78;
  let aimDir = 1;
  let charging = false;
  let power = 0; // 0..1
  let powerDir = 1;
  let myScore = 0;
  let partnerScore = 0;
  let showPartnerScore = true;
  let settleTimer = 0;
  let msg = "";
  let msgT = 0;

  const TARGET_X = 188;
  const TARGET_Y = 78;
  const LANE_TOP = 38;
  const LANE_BOT = 118;

  const stones = []; // { x, y, vx, vy, r, inWater }
  const fx = [];
  const bgSnow = Array.from({ length: 36 }, (_, i) => ({
    x: (i * 23) % VIEW_W, y: (i * 19) % VIEW_H, vy: 8 + (i % 4) * 3,
  }));
  const steam = Array.from({ length: 14 }, (_, i) => ({
    x: 142 + ((i * 17) % 94), y: 42 + ((i * 13) % 72), life: (i * 0.25) % 2.0,
  }));

  function start(isSolo) {
    showPartnerScore = !isSolo;
    active = true;
    phase = "tutorial";
    tutTimer = 5.0;
    throwsLeft = maxThrows;
    aimY = TARGET_Y;
    aimDir = 1;
    charging = false;
    power = 0;
    powerDir = 1;
    myScore = 0;
    partnerScore = 0;
    settleTimer = 0;
    msg = "";
    msgT = 0;
    stones.length = 0;
    fx.length = 0;
    if (onScoreChange) onScoreChange(0, false);
    if (audio) audio.chime(523.25, 0.18);
  }

  function stop() {
    active = false;
    stones.length = 0;
    fx.length = 0;
  }

  function skipTutorial() {
    if (active && phase === "tutorial") {
      phase = "aim";
      tutTimer = 0;
      if (audio) audio.chime(659.25, 0.18);
    }
  }

  function spawnSplash(x, y, col = "#9df2f7", count = 8) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 14 + Math.random() * 28;
      fx.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.35 + Math.random() * 0.25, col });
    }
  }

  function beginCharge() {
    if (!active) return;
    if (phase === "tutorial") { skipTutorial(); return; }
    if (phase !== "aim") return;
    charging = true;
    power = 0.08;
    powerDir = 1;
  }

  function releaseThrow() {
    if (!active || phase !== "aim" || !charging) return;
    charging = false;
    const speed = 105 + power * 185;
    stones.push({
      x: 34, y: aimY,
      vx: speed, vy: (TARGET_Y - aimY) * 0.14,
      r: 5.5, inWater: false,
    });
    throwsLeft -= 1;
    phase = "sliding";
    settleTimer = 0;
    if (audio) audio.chime(587.33 + power * 240, 0.16);
    spawnSplash(36, aimY, PAL.snowCrisp, 7);
  }

  function recalcScore() {
    let total = 0;
    for (const s of stones) {
      const d = Math.hypot(s.x - TARGET_X, s.y - TARGET_Y);
      if (d <= 12) total += 30;
      else if (d <= 24) total += 20;
      else if (d <= 36) total += 10;
    }
    myScore = total;
    if (onScoreChange) onScoreChange(myScore, false);
  }

  function update(dt, keys) {
    if (!active) return;
    if (msgT > 0) msgT = Math.max(0, msgT - dt);

    for (const sf of bgSnow) {
      sf.y += sf.vy * dt; sf.x -= 3 * dt;
      if (sf.y > VIEW_H) { sf.y = -2; sf.x = Math.random() * VIEW_W; }
      if (sf.x < 0) sf.x += VIEW_W;
    }
    for (const st of steam) {
      st.life += dt;
      st.y -= 5 * dt;
      if (st.life >= 2.0) { st.life = 0; st.y = 44 + Math.random() * 68; st.x = 144 + Math.random() * 88; }
    }

    if (phase === "tutorial") {
      tutTimer -= dt;
      if (tutTimer <= 0) skipTutorial();
      return;
    }

    if (phase === "aim") {
      if (keys) {
        if (keys["w"] || keys["ц"] || keys["arrowup"]) aimY -= 44 * dt;
        else if (keys["s"] || keys["ы"] || keys["arrowdown"]) aimY += 44 * dt;
        else if (!charging) {
          aimY += aimDir * 24 * dt;
          if (aimY > LANE_BOT - 14) { aimY = LANE_BOT - 14; aimDir = -1; }
          if (aimY < LANE_TOP + 14) { aimY = LANE_TOP + 14; aimDir = 1; }
        }
      }
      aimY = Math.max(LANE_TOP + 10, Math.min(LANE_BOT - 10, aimY));

      if (charging) {
        power += powerDir * dt * 1.15;
        if (power >= 1) { power = 1; powerDir = -1; }
        if (power <= 0.08) { power = 0.08; powerDir = 1; }
      }
    }

    let anyMoving = false;
    for (const s of stones) {
      const prevInWater = s.inWater;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.inWater = s.x > 134;
      if (s.inWater && !prevInWater) {
        spawnSplash(s.x, s.y, "#9df2f7", 12);
        if (audio) audio.chime(660, 0.12);
      }

      const drag = s.inWater ? 1.85 : 0.72;
      const factor = Math.max(0, 1 - drag * dt);
      s.vx *= factor;
      s.vy *= factor;

      if (s.y < LANE_TOP + 7) { s.y = LANE_TOP + 7; s.vy = Math.abs(s.vy) * 0.65; }
      if (s.y > LANE_BOT - 7) { s.y = LANE_BOT - 7; s.vy = -Math.abs(s.vy) * 0.65; }
      if (s.x > VIEW_W - 22) { s.x = VIEW_W - 22; s.vx = -Math.abs(s.vx) * 0.5; }

      if (Math.hypot(s.vx, s.vy) < 4) { s.vx = 0; s.vy = 0; }
      else anyMoving = true;
    }

    // Elastic mandarin-to-mandarin collisions!
    for (let i = 0; i < stones.length; i++) {
      for (let j = i + 1; j < stones.length; j++) {
        const a = stones[i], b = stones[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minD = a.r + b.r;
        if (dist > 0.01 && dist < minD) {
          const nx = dx / dist, ny = dy / dist;
          const overlap = (minD - dist) * 0.5;
          a.x -= nx * overlap; a.y -= ny * overlap;
          b.x += nx * overlap; b.y += ny * overlap;
          const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
          const vn = rvx * nx + rvy * ny;
          if (vn < 0) {
            const imp = -0.92 * vn;
            a.vx -= imp * nx; a.vy -= imp * ny;
            b.vx += imp * nx; b.vy += imp * ny;
            spawnSplash((a.x + b.x) / 2, (a.y + b.y) / 2, "#ffb84d", 8);
            if (audio) audio.targetDing(false);
          }
        }
      }
    }

    if (phase === "sliding" && !anyMoving) {
      settleTimer += dt;
      if (settleTimer > 0.35) {
        recalcScore();
        const last = stones[stones.length - 1];
        if (last) {
          const d = Math.hypot(last.x - TARGET_X, last.y - TARGET_Y);
          if (d <= 12) { msg = "В ЯБЛОЧКО! +30"; spawnSplash(TARGET_X, TARGET_Y, PAL.gold, 16); if (audio) audio.targetDing(true); }
          else if (d <= 24) { msg = "ОТЛИЧНО! +20"; }
          else if (d <= 36) { msg = "В КУПАЛЬНЕ! +10"; }
          else { msg = "БУЛЬК!"; }
          msgT = 1.1;
        }
        if (throwsLeft <= 0) {
          phase = "done";
          active = false;
          if (onScoreChange) onScoreChange(myScore, true);
          if (audio) {
            audio.chime(523.25, 0.16);
            setTimeout(() => audio.chime(659.25, 0.18), 120);
            setTimeout(() => audio.chime(783.99, 0.28), 240);
          }
          if (onFinish) onFinish(myScore, partnerScore, myScore + partnerScore);
          return;
        }
        phase = "aim";
      }
    }

    for (let i = fx.length - 1; i >= 0; i--) {
      const p = fx[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) fx.splice(i, 1);
    }
  }

  function drawMandarin(spx, x, y) {
    const rx = Math.floor(x), ry = Math.floor(y);
    spx(rx - 5, ry - 4, 10, 9, PAL.ink);
    spx(rx - 4, ry - 5, 8, 11, PAL.ink);
    spx(rx - 4, ry - 4, 8, 9, "#f28322");
    spx(rx - 3, ry - 3, 4, 3, "#ffb84d");
    spx(rx - 1, ry - 6, 3, 2, PAL.emerald2);
  }

  function draw(R, ctx, t) {
    const { spx } = R;

    // 1. Atmospheric winter onsen courtyard background (snowy stones + warm corner lanterns!)
    spx(0, 0, VIEW_W, VIEW_H, "#13213a");
    spx(0, 20, VIEW_W, VIEW_H - 20, "#243652");
    // Decorative snowy stone flagstones framing the arena
    for (let x = 4; x < VIEW_W; x += 26) {
      spx(x, 22, 22, 10, "#2d4363");
      spx(x + 2, 23, 18, 2, "#89a8c9");
      spx(x, 126, 22, 14, "#2d4363");
    }
    // Warm glowing rounded corner chochin lanterns!
    for (const [lx, ly] of [[78, 26], [148, 26], [220, 26]]) {
      R.drawSoftGlow(lx, ly, 12, "rgba(255, 198, 104, 0.22)");
      spx(lx - 2, ly - 3, 5, 6, "#c93b3b");
      spx(lx - 1, ly - 2, 3, 4, "#ffad42");
      spx(lx, ly - 1, 1, 2, "#fff8d6");
    }

    // 2. Carved wooden & ice curling chute (x=10..136) with green snow-dusted bamboo side rails!
    spx(10, LANE_TOP - 5, 128, LANE_BOT - LANE_TOP + 10, PAL.ink);
    // Bamboo side rails (top & bottom)
    spx(11, LANE_TOP - 4, 126, 4, "#4e8052");
    spx(11, LANE_TOP - 4, 126, 1, PAL.snowCrisp);
    spx(11, LANE_BOT, 126, 4, "#4e8052");
    spx(11, LANE_BOT + 3, 126, 1, "#2a4a30");
    // Smooth wet wooden planks + icy gleam
    spx(12, LANE_TOP, 124, LANE_BOT - LANE_TOP, "#6b412a");
    for (let y = LANE_TOP + 8; y < LANE_BOT; y += 10) spx(12, y, 124, 1, "#52301e");
    spx(26, LANE_TOP + 3, 106, LANE_BOT - LANE_TOP - 6, "rgba(160, 235, 248, 0.16)");
    // Launch line & distance chevrons
    spx(42, LANE_TOP + 2, 2, LANE_BOT - LANE_TOP - 4, PAL.gold);
    for (let cx = 64; cx < 124; cx += 22) {
      spx(cx, TARGET_Y - 1, 5, 2, "rgba(255, 224, 140, 0.35)");
    }

    // 3. Sculpted stone-rimmed glowing turquoise hot spring pool (x=134..246)!
    spx(133, LANE_TOP - 7, 114, LANE_BOT - LANE_TOP + 14, PAL.ink);
    spx(135, LANE_TOP - 5, 110, LANE_BOT - LANE_TOP + 10, "#5c6f85");
    spx(138, LANE_TOP - 2, 104, LANE_BOT - LANE_TOP + 4, "#2d9aa8");
    spx(140, LANE_TOP, 100, LANE_BOT - LANE_TOP, "#46bfcc");
    // Snow-dusted stone boulders around pool corners
    for (const [bx, by] of [[134, 30], [234, 30], [134, 118], [234, 118]]) {
      spx(bx, by, 12, 7, "#6d8299");
      spx(bx + 1, by, 10, 2, PAL.snowCrisp);
    }

    // Glowing concentric target rings right in front of Yuzu!
    R.drawSoftGlow(TARGET_X, TARGET_Y, 36, "rgba(130, 240, 245, 0.24)");
    R.drawSoftGlow(TARGET_X, TARGET_Y, 24, "rgba(255, 184, 77, 0.32)");
    R.drawSoftGlow(TARGET_X, TARGET_Y, 12, "rgba(255, 234, 138, 0.62)");
    spx(TARGET_X - 2, TARGET_Y - 2, 4, 4, "#ffffff");

    // Cute yellow bath ducky bobbing in the upper corner of the pool
    const db = Math.sin(t * 3.5) > 0 ? 1 : 0;
    spx(152, 44 + db, 5, 4, PAL.gold); spx(155, 42 + db, 3, 3, PAL.gold); spx(158, 43 + db, 2, 1, "#f28322");

    // Adorable newly redrawn Capybara Yuzu & detailed Badger Parych!
    drawYuzu(R, 228, 62, t, { inBath: true, hasMandarin: true, flip: false });
    drawParych(R, 26, 8, t, false);

    // 4. Sliding & floating mandarins
    for (const s of stones) {
      if (s.inWater) spx(Math.floor(s.x) - 6, Math.floor(s.y) + 2, 12, 3, "rgba(220, 252, 255, 0.5)");
      drawMandarin(spx, s.x, s.y);
    }

    // 5. Ready mandarin + aim dots + glowing power gauge!
    if (phase === "aim") {
      drawMandarin(spx, 34, aimY);
      for (let i = 1; i <= 6; i++) spx(34 + i * 14, aimY, 3, 2, "rgba(255, 240, 190, 0.78)");
      spx(42, 126, 172, 12, PAL.ink);
      spx(43, 127, 170, 10, "#1d1626");
      // Ideal power sweet-spot marker!
      spx(114, 127, 36, 10, "rgba(255, 217, 120, 0.16)");
      if (charging) {
        const pw = Math.floor(power * 168);
        const pCol = power > 0.78 ? PAL.berry2 : (power > 0.42 ? PAL.gold : PAL.auroraGreen);
        spx(44, 128, pw, 8, pCol);
      }
    }

    // Rising steam, sparkles & gentle snow
    for (const st of steam) {
      const a = Math.sin((st.life / 2.0) * Math.PI) * 0.22;
      if (a > 0.02) R.drawSoftGlow(st.x, st.y, 6, `rgba(235, 248, 255, ${a.toFixed(2)})`);
    }
    for (const p of fx) spx(p.x, p.y, 2, 2, p.col);
    for (const sf of bgSnow) spx(sf.x, sf.y, 1, 1, "rgba(235, 245, 255, 0.65)");

    // 6. Crisp Tiny5 HUD & 5-second visual tutorial!
    ctx.save();
    ctx.font = "8px 'Tiny5', monospace";
    spx(6, 4, VIEW_W - 12, 14, "rgba(18, 12, 24, 0.9)");
    spx(6, 4, VIEW_W - 12, 1, PAL.gold);
    ctx.fillStyle = PAL.gold;
    const scTxt = showPartnerScore
      ? `Очки: ${myScore}   Друг: ${partnerScore}`
      : `Очки: ${myScore}`;
    ctx.fillText(scTxt, 12, 13);
    ctx.fillStyle = PAL.cream;
    ctx.fillText(`Бросков: ${throwsLeft}/${maxThrows}`, VIEW_W - 74, 13);

    if (phase === "aim" && !charging) {
      ctx.fillStyle = PAL.cream;
      ctx.fillText("Зажми ЛКМ или Пробел — сила!", 60, 135);
    }
    if (msgT > 0 && msg) {
      ctx.fillStyle = PAL.gold;
      ctx.fillText(msg, 94, 30);
    }

    if (phase === "tutorial") {
      spx(16, 20, VIEW_W - 32, 102, "rgba(18, 12, 24, 0.95)");
      spx(16, 20, VIEW_W - 32, 2, PAL.gold);
      spx(16, 120, VIEW_W - 32, 2, PAL.gold);
      ctx.fillStyle = PAL.gold;
      ctx.fillText("МАНДАРИНОВЫЙ КЁРЛИНГ!", 74, 34);
      drawMandarin(spx, 74, 56);
      spx(90, 55, 46, 2, PAL.gold);
      R.drawSoftGlow(164, 56, 14, "rgba(255, 224, 128, 0.48)");
      spx(162, 54, 4, 4, "#ffffff");

      ctx.fillStyle = PAL.cream;
      ctx.fillText("1. Зажми ЛКМ / Пробел — выбери силу", 28, 76);
      ctx.fillText("2. Отпусти — закати мандарин в центр!", 28, 88);
      ctx.fillStyle = PAL.auroraGreen;
      ctx.fillText("Можно толкать другие мандаринки!", 40, 100);
      ctx.fillStyle = PAL.snowMist;
      ctx.fillText(`Старт через ${Math.ceil(tutTimer)} сек (или кликни)`, 48, 113);
    }
    ctx.restore();
  }

  return {
    start, stop, skipTutorial, beginCharge, releaseThrow,
    isActive: () => active,
    setPartnerScore: (s) => { partnerScore = Number(s) || 0; },
    update, draw,
  };
}
