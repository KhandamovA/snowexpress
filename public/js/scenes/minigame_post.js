import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawNyusha, drawBulk } from "../entities/npcs.js";

// Chapter 4 Co-op Minigame: «Сортировочка чудес!»
// 5s visual tutorial countdown -> 30s conveyor sorting:
// LMB (left click) -> Letters fly to the left half & pile up wherever they bounce!
// RMB (right click) -> Parcels fly to the right half & pile up wherever they bounce!
// Wrong sort -> -2 points + funny bounce & red flash!
export function createPostMinigame({ audio, onScoreChange, onFinish }) {
  let active = false;
  let phase = "tutorial"; // "tutorial" | "playing"
  let tutTimer = 5.0;
  let timeLeft = 30.0;
  let myScore = 0;
  let partnerScore = 0;
  let showPartnerScore = true;
  let beltOffset = 0;
  let stampPressT = 0;
  let shakeT = 0;
  let msg = "";
  let msgT = 0;
  let msgCol = PAL.gold;

  // 5 letter styles & 5 parcel styles!
  const LETTER_VARIANTS = ["classic", "gold", "snowflake", "heart", "scroll"];
  const PARCEL_VARIANTS = ["emerald", "berry", "kraft", "blue", "striped"];

  const queue = [];
  const flying = [];
  const landed = []; // Every sorted item stays scattered on the floor!
  const fx = [];

  function makeItem() {
    const isLetter = Math.random() < 0.5;
    const list = isLetter ? LETTER_VARIANTS : PARCEL_VARIANTS;
    return {
      kind: isLetter ? "letter" : "parcel",
      variant: list[Math.floor(Math.random() * list.length)],
    };
  }

  function start(isSolo) {
    showPartnerScore = !isSolo;
    active = true;
    phase = "tutorial";
    tutTimer = 5.0;
    timeLeft = 30.0;
    myScore = 0;
    partnerScore = 0;
    stampPressT = 0;
    shakeT = 0;
    msg = "";
    msgT = 0;
    queue.length = 0;
    flying.length = 0;
    landed.length = 0;
    fx.length = 0;
    for (let i = 0; i < 6; i++) queue.push(makeItem());
    if (onScoreChange) onScoreChange(0, false);
    if (audio) audio.chime(523.25, 0.18);
  }

  function stop() {
    active = false;
    queue.length = 0;
    flying.length = 0;
    landed.length = 0;
    fx.length = 0;
  }

  function skipTutorial() {
    if (active && phase === "tutorial") {
      phase = "playing";
      tutTimer = 0;
      if (audio) audio.chime(659.25, 0.18);
    }
  }

  function spawnSparkles(x, y, col, count = 8) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 22 + Math.random() * 44;
      fx.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 16, life: 0.38 + Math.random() * 0.22, col });
    }
  }

  function sortAction(side) {
    if (!active) return;
    if (phase === "tutorial") { skipTutorial(); return; }
    if (!queue.length) return;

    const cur = queue[0];
    const isCorrect = (side === "left" && cur.kind === "letter") || (side === "right" && cur.kind === "parcel");
    stampPressT = 0.22;

    if (isCorrect) {
      queue.shift();
      queue.push(makeItem());
      myScore += 1;
      if (onScoreChange) onScoreChange(myScore, false);
      if (audio) audio.targetDing(myScore % 5 === 0);

      // Pick a fun random landing spot on the corresponding half of the room!
      const tx = side === "left"
        ? (12 + Math.random() * 78)
        : (166 + Math.random() * 78);
      const ty = 42 + Math.random() * 92;
      const dx = tx - 128;
      const dy = ty - 98;
      const dur = 0.36 + Math.random() * 0.16;
      flying.push({
        kind: cur.kind,
        variant: cur.variant,
        x: 128, y: 98,
        vx: dx / dur,
        vy: (dy / dur) - 70,
        targetY: ty,
        bounced: false,
        rot: (Math.random() - 0.5) * 4,
        wrong: false,
      });
      spawnSparkles(128, 96, side === "left" ? PAL.auroraGreen : PAL.gold, 8);
      msg = side === "left" ? "+1 Письмо!" : "+1 Посылка!";
      msgCol = PAL.auroraGreen;
      msgT = 0.45;
    } else {
      // Wrong sort -> remove item from belt cleanly (no duplicate!), flash red & ricochet!
      queue.shift();
      queue.push(makeItem());
      myScore = Math.max(0, myScore - 2);
      shakeT = 0.28;
      if (onScoreChange) onScoreChange(myScore, false);
      if (audio) audio.chime(240, 0.16);
      flying.push({
        kind: cur.kind,
        variant: cur.variant,
        x: 128, y: 96,
        vx: (side === "left" ? -1 : 1) * (55 + Math.random() * 45),
        vy: -95 - Math.random() * 30,
        targetY: 160,
        bounced: true,
        wrong: true,
        life: 0.45,
      });
      spawnSparkles(128, 96, PAL.berry2, 10);
      msg = cur.kind === "letter" ? "-2! Письмо — ЛКМ!" : "-2! Посылка — ПКМ!";
      msgCol = PAL.berry2;
      msgT = 0.72;
    }
  }

  function update(dt) {
    if (!active) return;
    beltOffset = (beltOffset + dt * 32) % 12;
    if (stampPressT > 0) stampPressT = Math.max(0, stampPressT - dt);
    if (shakeT > 0) shakeT = Math.max(0, shakeT - dt);
    if (msgT > 0) msgT = Math.max(0, msgT - dt);

    if (phase === "tutorial") {
      tutTimer -= dt;
      if (tutTimer <= 0) {
        phase = "playing";
        tutTimer = 0;
        if (audio) audio.chime(659.25, 0.22);
      }
      return;
    }

    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      active = false;
      if (onScoreChange) onScoreChange(myScore, true);
      if (audio) {
        audio.chime(523.25, 0.16);
        setTimeout(() => audio.chime(659.25, 0.18), 110);
        setTimeout(() => audio.chime(783.99, 0.28), 220);
      }
      if (onFinish) onFinish(myScore, partnerScore, myScore + partnerScore);
      return;
    }

    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i];
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += 340 * dt;
      if (f.wrong) {
        f.life -= dt;
        if (f.life <= 0) flying.splice(i, 1);
        continue;
      }
      if (f.y >= f.targetY && f.vy > 0) {
        if (!f.bounced) {
          // Cute little comical bounce before settling on the floor!
          f.y = f.targetY;
          f.vy = -48 - Math.random() * 24;
          f.vx *= 0.42;
          f.bounced = true;
          spawnSparkles(f.x, f.y, PAL.cream, 3);
        } else {
          // Settle permanently onto the growing chaotic floor pile!
          landed.push({
            kind: f.kind,
            variant: f.variant,
            x: Math.max(8, Math.min(VIEW_W - 10, f.x)),
            y: Math.max(36, Math.min(VIEW_H - 8, f.targetY)),
          });
          if (landed.length > 180) landed.shift();
          flying.splice(i, 1);
        }
      }
    }

    for (let i = fx.length - 1; i >= 0; i--) {
      const p = fx[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; p.life -= dt;
      if (p.life <= 0) fx.splice(i, 1);
    }
  }

  function drawItemIcon(spx, kind, variant, cx, cy, big = false) {
    const rx = Math.floor(cx), ry = Math.floor(cy);
    if (kind === "letter") {
      if (variant === "scroll") {
        // Rolled parchment scroll tied with crimson ribbon!
        const w = big ? 16 : 11, h = big ? 9 : 6;
        spx(rx - Math.floor(w / 2), ry - Math.floor(h / 2), w, h, PAL.ink);
        spx(rx - Math.floor(w / 2) + 1, ry - Math.floor(h / 2) + 1, w - 2, h - 2, "#f2dfb8");
        spx(rx - Math.floor(w / 2) + 1, ry - Math.floor(h / 2) + 1, 2, h - 2, "#d8bd8c");
        spx(rx + Math.floor(w / 2) - 3, ry - Math.floor(h / 2) + 1, 2, h - 2, "#d8bd8c");
        spx(rx - 1, ry - Math.floor(h / 2), 3, h, PAL.berry2);
        return;
      }
      const w = big ? 18 : 12, h = big ? 12 : 8;
      const bodyCol = variant === "gold" ? PAL.gold
        : variant === "snowflake" ? "#dceeff"
        : variant === "heart" ? "#ffdbe6"
        : PAL.cream;
      const flapCol = variant === "gold" ? "#d49635"
        : variant === "snowflake" ? "#7ea8d4"
        : variant === "heart" ? "#e07b9b"
        : "#d6c09c";
      const sealCol = variant === "snowflake" ? "#3b74b8" : PAL.berry2;
      spx(rx - Math.floor(w / 2), ry - Math.floor(h / 2), w, h, PAL.ink);
      spx(rx - Math.floor(w / 2) + 1, ry - Math.floor(h / 2) + 1, w - 2, h - 2, bodyCol);
      spx(rx - Math.floor(w / 2) + 2, ry - Math.floor(h / 2) + 2, w - 4, 1, flapCol);
      spx(rx - 1, ry - 1, big ? 4 : 2, big ? 4 : 2, sealCol);
      if (variant === "gold" && big) spx(rx - 6, ry - 4, 2, 1, "#ffffff");
    } else {
      // 5 distinct cozy gift parcel styles!
      const isTall = variant === "striped";
      const w = big ? (isTall ? 14 : 18) : (isTall ? 10 : 12);
      const h = big ? (isTall ? 18 : 14) : (isTall ? 12 : 10);
      const boxCol = variant === "emerald" ? PAL.emerald1
        : variant === "berry" ? PAL.berry1
        : variant === "kraft" ? "#b5814f"
        : variant === "blue" ? "#35649c"
        : "#c94c5b";
      const ribCol = variant === "kraft" ? "#f2e2c4"
        : variant === "blue" ? "#ffffff"
        : variant === "striped" ? PAL.emerald2
        : PAL.gold;
      spx(rx - Math.floor(w / 2), ry - Math.floor(h / 2), w, h, PAL.ink);
      spx(rx - Math.floor(w / 2) + 1, ry - Math.floor(h / 2) + 1, w - 2, h - 2, boxCol);
      if (variant === "striped") {
        for (let sx = rx - Math.floor(w / 2) + 2; sx < rx + Math.floor(w / 2) - 1; sx += 3) {
          spx(sx, ry - Math.floor(h / 2) + 1, 1, h - 2, "#f4e6d2");
        }
      }
      // Ribbon cross + cute top bow
      spx(rx - 1, ry - Math.floor(h / 2) + 1, 2, h - 2, ribCol);
      spx(rx - Math.floor(w / 2) + 1, ry - 1, w - 2, 2, ribCol);
      spx(rx - 3, ry - Math.floor(h / 2) - 2, 6, 2, ribCol);
      if (variant === "kraft" && big) {
        spx(rx + 2, ry - 4, 4, 3, PAL.cream); // tiny paper address tag
      }
    }
  }

  function draw(R, ctx, t) {
    const { spx } = R;
    const shx = shakeT > 0 ? Math.round(Math.sin(t * 60) * 2) : 0;

    // 1. Cozy warm wooden post office sorting room floor & top wainscoting
    spx(0, 0, VIEW_W, VIEW_H, "#4f2f21");
    for (let y = 26; y < VIEW_H; y += 7) {
      spx(0, y, VIEW_W, 1, "#3b2117");
      spx(0, y + 1, VIEW_W, 1, "#5d3928");
    }
    // Warm woven carpet runner under the conveyor
    spx(88, 28, 80, 114, "#5a1f2c");
    spx(90, 30, 76, 110, "#752b3b");
    spx(91, 30, 1, 110, PAL.gold);
    spx(164, 30, 1, 110, PAL.gold);

    // Cozy festive pine garland + twinkling bulbs along the top wall
    spx(0, 0, VIEW_W, 24, "#2c1914");
    for (let x = 4; x < VIEW_W - 4; x += 6) {
      const sag = Math.round(Math.sin(x * 0.08) * 2);
      spx(x, 19 + sag, 6, 3, PAL.emerald0);
      spx(x + 1, 19 + sag, 4, 2, PAL.emerald2);
      if (x % 18 === 4) {
        spx(x + 2, 22 + sag, 2, 2, Math.sin(t * 4 + x) > -0.2 ? PAL.gold : PAL.berry2);
      }
    }

    // Soft warm lamp halos over sorting zones
    R.drawSoftGlow(50, 86, 42, "rgba(130, 230, 185, 0.07)");
    R.drawSoftGlow(206, 86, 42, "rgba(255, 212, 120, 0.08)");
    R.drawSoftGlow(128, 84, 44, "rgba(255, 224, 150, 0.13)");

    // 2. Left & Right sorting zone mats/crates (behind scattered floor items)
    // Left Letter Crate
    spx(8, 114, 76, 26, PAL.ink);
    spx(9, 115, 74, 24, "#2a445e");
    spx(10, 116, 72, 22, "#35587a");
    spx(9, 115, 74, 2, PAL.auroraGreen);
    // Right Parcel Crate
    spx(172, 114, 76, 26, PAL.ink);
    spx(173, 115, 74, 24, "#5c3923");
    spx(174, 116, 72, 22, "#754b2f");
    spx(173, 115, 74, 2, PAL.gold);

    // 3. ALL LANDED ITEMS scattered wherever they bounced! (As many as you sort!)
    for (const it of landed) {
      drawItemIcon(spx, it.kind, it.variant, it.x, it.y, false);
    }

    // 4. Central wooden conveyor belt with rotating brass rollers
    const bx = 104 + shx;
    spx(bx, 26, 48, 102, PAL.ink);
    spx(bx + 1, 27, 46, 100, PAL.wood2);
    spx(bx + 3, 28, 42, 98, "#302d3d");
    for (let y = 30 + Math.floor(beltOffset); y < 124; y += 12) {
      spx(bx + 4, y, 40, 2, "#4a465c");
    }
    // Side brass gears
    for (const gy of [36, 68, 100]) {
      spx(bx - 2, gy, 3, 6, PAL.gold);
      spx(bx + 47, gy, 3, 6, PAL.gold);
    }
    // Active sorting highlight zone at bottom of conveyor
    const zoneCol = shakeT > 0 ? PAL.berry2 : (stampPressT > 0 ? PAL.auroraGreen : PAL.gold);
    spx(bx + 3, 84, 42, 28, shakeT > 0 ? "rgba(235, 86, 102, 0.25)" : "rgba(255, 217, 120, 0.16)");
    spx(bx + 3, 84, 42, 1, zoneCol);
    spx(bx + 3, 111, 42, 1, zoneCol);

    // Queue items riding down the belt (index 0 is active big item!)
    if (queue.length > 0) {
      if (queue[2]) drawItemIcon(spx, queue[2].kind, queue[2].variant, 128 + shx, 42, false);
      if (queue[1]) drawItemIcon(spx, queue[1].kind, queue[1].variant, 128 + shx, 66, false);
      drawItemIcon(spx, queue[0].kind, queue[0].variant, 128 + shx, 98, true);
    }

    // Nyusha & cute Bulk cheering beside the conveyor!
    drawNyusha(R, 88, 86, t, false);
    drawBulk(R, 168, 86, t, true);

    // 5. Flying items + sparkles
    for (const f of flying) {
      drawItemIcon(spx, f.kind, f.variant, f.x, f.y, true);
      if (f.wrong) spx(Math.floor(f.x) - 8, Math.floor(f.y) - 6, 16, 12, "rgba(235, 52, 76, 0.55)");
    }
    for (const p of fx) spx(p.x, p.y, 2, 2, p.col);

    // 6. Crisp HUD bar + crate labels
    ctx.save();
    ctx.font = "8px 'Tiny5', monospace";
    spx(6, 4, VIEW_W - 12, 14, "rgba(18, 12, 24, 0.88)");
    spx(6, 4, VIEW_W - 12, 1, PAL.gold);
    ctx.fillStyle = PAL.gold;
    const scoreTxt = showPartnerScore
      ? `Ты: ${myScore}  Друг: ${partnerScore}  Всего: ${myScore + partnerScore}`
      : `Разобрано: ${myScore}`;
    ctx.fillText(scoreTxt, 12, 13);
    ctx.fillStyle = timeLeft <= 7 ? PAL.berry2 : PAL.cream;
    ctx.fillText(`${Math.ceil(timeLeft)}с`, VIEW_W - 28, 13);

    // Crate labels
    ctx.fillStyle = PAL.cream;
    ctx.fillText("ЛКМ: ПИСЬМА", 16, 131);
    ctx.fillText("ПКМ: ПОСЫЛКИ", 179, 131);

    if (msgT > 0 && msg) {
      ctx.fillStyle = msgCol;
      ctx.fillText(msg, 94, 136);
    }

    // 7. 5-SECOND VISUAL TUTORIAL OVERLAY
    if (phase === "tutorial") {
      spx(16, 20, VIEW_W - 32, 102, "rgba(18, 12, 24, 0.95)");
      spx(16, 20, VIEW_W - 32, 2, PAL.gold);
      spx(16, 120, VIEW_W - 32, 2, PAL.gold);
      ctx.fillStyle = PAL.gold;
      ctx.fillText("СОРТИРОВОЧКА ЧУДЕС! (30 СЕК)", 56, 32);

      // Left card: Letters -> LMB
      spx(24, 38, 96, 50, "#212838");
      spx(24, 38, 96, 1, PAL.auroraGreen);
      drawItemIcon(spx, "letter", "gold", 60, 54, true);
      drawItemIcon(spx, "letter", "scroll", 84, 54, false);
      ctx.fillStyle = PAL.cream;
      ctx.fillText("ПИСЬМА И СВИТКИ", 33, 68);
      ctx.fillStyle = PAL.auroraGreen;
      ctx.fillText("ЛКМ (левая)", 42, 79);

      // Right card: Parcels -> RMB
      spx(136, 38, 96, 50, "#2b1d22");
      spx(136, 38, 96, 1, PAL.gold);
      drawItemIcon(spx, "parcel", "emerald", 172, 54, true);
      drawItemIcon(spx, "parcel", "striped", 196, 54, false);
      ctx.fillStyle = PAL.cream;
      ctx.fillText("ПОСЫЛКИ И КОРОБКИ", 142, 68);
      ctx.fillStyle = PAL.gold;
      ctx.fillText("ПКМ (правая)", 152, 79);

      ctx.fillStyle = PAL.cream;
      ctx.fillText(`Старт через: ${Math.ceil(tutTimer)} сек (или кликни)`, 36, 100);
      ctx.fillStyle = PAL.berry2;
      ctx.fillText("Ошибка: -2 балла! Без проигравших!", 38, 111);
    }
    ctx.restore();
  }

  return { start, stop, skipTutorial, sortAction, isActive: () => active, setPartnerScore: (s) => { partnerScore = Number(s) || 0; }, update, draw };
}
