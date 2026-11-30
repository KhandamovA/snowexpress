import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawBarnabas, drawNauticalLantern } from "../entities/npcs.js";

// Chapter 6 Co-op Minigame #2: «Лопни хрустальные пузыри!» (Upgraded Challenge & Rich Harbor Panorama!)
// Faster spawns, gusty curved wind paths, 4 bubble types (Rainbow, Splitting Frost Crystal, Nimble Sapphire, Fast Golden Star),
// combo streak multiplier (x2 / x3) & rich Nordic harbor night sky with cottages, lighthouse, aurora & «Полярная звёздочка»!
export function createBubblesMinigame({ audio, onScoreChange, onFinish }) {
  let active = false;
  let phase = "tutorial"; // "tutorial" | "play" | "done"
  let tutTimer = 5.0;
  let playTimer = 30.0;
  let spawnTimer = 0.2;
  let myScore = 0;
  let partnerScore = 0;
  let showPartnerScore = true;
  let poppedCount = 0;
  let streak = 0;
  let gustPhase = 0;

  const bubbles = []; // { x, y, vx, vy, r, age, kind, phase, swayAmp, swayFreq }
  const fx = [];
  const floatTexts = [];
  const stars = Array.from({ length: 64 }, (_, i) => ({
    x: (i * 37 + (i % 5) * 11) % VIEW_W,
    y: 14 + ((i * 19) % 68),
    phase: i * 0.7,
    big: i % 9 === 0,
  }));
  const snow = Array.from({ length: 42 }, (_, i) => ({
    x: (i * 23) % VIEW_W, y: (i * 17) % VIEW_H, vx: -10 - (i % 4) * 3, vy: 12 + (i % 4) * 4,
  }));

  const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

  function start(isSolo) {
    showPartnerScore = !isSolo;
    active = true;
    phase = "tutorial";
    tutTimer = 5.0;
    playTimer = 30.0;
    spawnTimer = 0.18;
    myScore = 0;
    partnerScore = 0;
    poppedCount = 0;
    streak = 0;
    gustPhase = 0;
    bubbles.length = 0;
    fx.length = 0;
    floatTexts.length = 0;
    if (onScoreChange) onScoreChange(0, false);
    if (audio) audio.chime(659.25, 0.18);
  }

  function stop() {
    active = false;
    bubbles.length = 0;
    fx.length = 0;
    floatTexts.length = 0;
  }

  function skipTutorial() {
    if (active && phase === "tutorial") {
      phase = "play";
      tutTimer = 0;
      if (audio) audio.chime(783.99, 0.16);
    }
  }

  function spawnBubble() {
    const roll = Math.random();
    let kind = "normal";
    if (roll < 0.16) kind = "gold";
    else if (roll < 0.38) kind = "sapphire";
    else if (roll < 0.68) kind = "frost";

    const speedBoost = 1 + (30 - playTimer) * 0.018; // Gradually speeds up over the 30s!
    bubbles.push({
      x: 42 + Math.random() * 20,
      y: 108 + Math.random() * 14,
      vx: (kind === "gold" ? 68 : (kind === "sapphire" ? 52 : 34)) * speedBoost + Math.random() * 26,
      vy: -(kind === "gold" ? 28 : (kind === "sapphire" ? 32 : 20)) * speedBoost - Math.random() * 16,
      r: kind === "gold" ? 6 : (kind === "sapphire" ? 6 : (kind === "frost" ? 9 : 8)),
      age: 0,
      kind,
      phase: Math.random() * 6.28,
      swayAmp: kind === "sapphire" ? 28 : (kind === "gold" ? 22 : 14),
      swayFreq: kind === "sapphire" ? 5.2 : 3.6,
    });
  }

  function popBubbleAtIndex(idx) {
    const b = bubbles[idx];
    if (!b) return;
    streak += 1;
    const mult = streak >= 8 ? 3 : (streak >= 4 ? 2 : 1);
    const basePts = b.kind === "gold" ? 40 : (b.kind === "sapphire" ? 25 : (b.kind === "frost" ? 20 : 10));
    const pts = basePts * mult;
    myScore += pts;
    poppedCount += 1;
    const col = b.kind === "gold" ? PAL.gold : (b.kind === "sapphire" ? "#6ce6ff" : "#b8f2ff");
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const sp = 20 + Math.random() * 30;
      fx.push({ x: b.x, y: b.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.35 + Math.random() * 0.25, col });
    }
    // Frost crystal bubbles split into 2 tiny bonus fast sapphire bubbles when popped!
    if (b.kind === "frost" && bubbles.length < 13) {
      for (const dy of [-1, 1]) {
        bubbles.push({
          x: b.x + 3, y: b.y + dy * 4,
          vx: 44 + Math.random() * 18, vy: dy * 24 - 14,
          r: 5, age: 0, kind: "sapphire", phase: Math.random() * 6.28, swayAmp: 16, swayFreq: 4.5,
        });
      }
    }
    floatTexts.push({
      x: b.x, y: b.y - 4,
      text: mult > 1 ? `+${pts} x${mult}` : `+${pts}`,
      col: mult > 1 ? PAL.gold : col,
      life: 0.75,
    });
    bubbles.splice(idx, 1);
    if (audio) audio.chime(PENTATONIC[Math.min(PENTATONIC.length - 1, (streak - 1) % PENTATONIC.length)], 0.18);
    if (onScoreChange) onScoreChange(myScore, false);
  }

  function handleClick(vx, vy) {
    if (!active) return;
    if (phase === "tutorial") { skipTutorial(); return; }
    if (phase !== "play") return;
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      if (Math.hypot(vx - b.x, vy - b.y) <= b.r + 4) {
        popBubbleAtIndex(i);
        return;
      }
    }
    // Missed click resets combo streak (no score penalty!)
    streak = 0;
  }

  function popNearest() {
    if (!active) return;
    if (phase === "tutorial") { skipTutorial(); return; }
    if (phase !== "play" || bubbles.length === 0) return;
    // Spacebar pops a bubble only if one is within the central zone (r <= 46 from center)
    let best = -1, bestD = 46;
    for (let i = 0; i < bubbles.length; i++) {
      const d = Math.hypot(bubbles[i].x - 132, bubbles[i].y - 68);
      if (d < bestD) { bestD = d; best = i; }
    }
    if (best !== -1) popBubbleAtIndex(best);
    else streak = 0;
  }

  function update(dt) {
    if (!active) return;
    gustPhase += dt;
    for (const s of snow) {
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < 0) s.x += VIEW_W;
      if (s.y > VIEW_H) { s.y = -2; s.x = Math.random() * VIEW_W; }
    }
    for (let i = fx.length - 1; i >= 0; i--) {
      const p = fx[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) fx.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y -= 15 * dt; ft.life -= dt;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }

    if (phase === "tutorial") {
      tutTimer -= dt;
      if (tutTimer <= 0) skipTutorial();
      return;
    }

    if (phase === "play") {
      playTimer -= dt;
      spawnTimer -= dt;
      const interval = Math.max(0.24, 0.44 - (30 - playTimer) * 0.006);
      if (spawnTimer <= 0 && bubbles.length < 14) {
        spawnBubble();
        spawnTimer = interval + Math.random() * 0.16;
      }
      const windGust = Math.sin(gustPhase * 1.9) * 16;
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.age += dt;
        b.x += (b.vx + windGust + Math.sin(b.age * b.swayFreq + b.phase) * b.swayAmp) * dt;
        b.y += (b.vy + Math.cos(b.age * 2.8 + b.phase) * 12) * dt;
        if (b.x > VIEW_W + 14 || b.y < 10) bubbles.splice(i, 1);
      }

      if (playTimer <= 0) {
        playTimer = 0;
        phase = "done";
        active = false;
        const total = myScore + (showPartnerScore ? partnerScore : 0);
        if (onScoreChange) onScoreChange(myScore, true);
        if (onFinish) onFinish(myScore, partnerScore, total, poppedCount);
      }
    }
  }

  function draw(R, ctx, t) {
    if (!active) return;
    const { px, drawSoftGlow } = R;

    // 1. Rich Frozen Harbor Panorama Night Sky + 3-Layer Aurora + Crescent Moon + Stars
    px(0, 0, VIEW_W, 24, "#060e21");
    px(0, 24, VIEW_W, 26, "#0d1c3d");
    px(0, 50, VIEW_W, 46, "#152b54");
    px(0, 96, VIEW_W, 48, "#183359");
    for (let sx = 0; sx < VIEW_W; sx += 2) {
      const y1 = Math.floor(18 + Math.sin(sx * 0.032 + t * 0.9) * 5);
      px(sx, y1, 2, 13, "rgba(62, 232, 182, 0.18)");
      px(sx, y1 + 4, 2, 9, "rgba(92, 202, 255, 0.13)");
      px(sx, y1 + 7, 2, 6, "rgba(155, 118, 250, 0.12)");
    }
    drawSoftGlow(214, 26, 18, "rgba(215, 238, 255, 0.15)");
    const mRows = ["...xxxx...", ".xxxx.....", "xxxx......", "xxx.......", "xxx.......", "xxxx......", ".xxxx.....", "...xxxx..."];
    for (let r = 0; r < mRows.length; r++) for (let c = 0; c < mRows[r].length; c++) if (mRows[r][c] === "x") px(209 + c, 22 + r, 1, 1, PAL.cream);
    for (const st of stars) {
      const tw = Math.sin(t * 2.5 + st.phase);
      if (tw > -0.45) {
        px(st.x, st.y, 1, 1, st.big ? PAL.gold : PAL.snowCrisp);
      }
    }

    // Distant Snowy Mountains, Harbor Cottages & Lighthouse!
    for (let sx = 0; sx < VIEW_W; sx += 2) {
      const h = Math.floor(8 + Math.sin(sx * 0.025) * 5 + Math.cos(sx * 0.05) * 3);
      px(sx, 96 - h, 2, h + 2, "#132340");
      px(sx, 96 - h, 2, 2, "#83a9d1");
    }
    // Distant Nordic cottages with glowing windows & ice reflections
    for (const [cx0, cw, ch, col] of [[92, 18, 11, "#5c2a30"], [114, 15, 9, "#2c4663"], [134, 17, 10, "#634126"]]) {
      px(cx0, 96 - ch, cw, ch, col);
      px(cx0 - 1, 96 - ch - 2, cw + 2, 3, PAL.snowCrisp);
      px(cx0 + 4, 96 - ch + 3, 3, 3, PAL.lantern);
      px(cx0 + 5, 99, 2, 6, "rgba(255, 206, 104, 0.25)");
    }
    // Distant red-and-white lighthouse
    px(155, 76, 5, 20, "#d9e4f0"); px(155, 81, 5, 2, "#c43d3d"); px(155, 87, 5, 2, "#c43d3d");
    px(156, 73, 3, 3, PAL.lantern); drawSoftGlow(157, 74, 10, "rgba(255, 224, 120, 0.22)");

    // Detailed Silhouette of «Полярная звёздочка» with Festive Garlands on Right Ice!
    px(172, 88, 76, 14, "#101e36");
    px(174, 90, 72, 10, "#1d3152");
    px(194, 46, 3, 44, "#101e36"); px(224, 52, 3, 38, "#101e36");
    px(178, 60, 34, 3, "#101e36"); px(210, 65, 28, 3, "#101e36");
    px(180, 59, 30, 2, PAL.snowCrisp); px(212, 64, 24, 2, PAL.snowCrisp);
    for (const lx of [180, 194, 208, 222, 236]) {
      px(lx, 93, 3, 3, PAL.lantern);
      px(lx, 104, 2, 6, "rgba(255, 210, 110, 0.22)");
    }
    // Festive twinkling mast lights
    for (let i = 0; i < 8; i++) {
      const col = i % 2 === 0 ? PAL.gold : "#6ce6ff";
      px(182 + i * 8, 56 + (i % 3) * 3, 2, 2, col);
    }

    // Wooden Pier Foreground + Ornate Street Lamp + Captain Barnabas!
    px(0, 124, 88, 20, PAL.ink);
    px(0, 126, 86, 18, "#593824");
    px(0, 125, 86, 2, PAL.snowCrisp);
    // Tiny pier lamp on far left
    px(7, 94, 2, 31, "#38475c"); px(8, 92, 6, 2, "#38475c");
    drawNauticalLantern(R, 14, 98, t, { hanging: true });
    drawBarnabas(R, 34, 134, t, { flip: false, blowingBubble: true });

    // Falling snow
    for (const s of snow) px(Math.floor(s.x), Math.floor(s.y), 1, 1, "rgba(235, 246, 255, 0.7)");

    // Iridescent Spherical Crystal Bubbles!
    for (const b of bubbles) {
      const bx = Math.floor(b.x), by = Math.floor(b.y), r = b.r;
      const glow = b.kind === "gold" ? "rgba(255, 214, 92, 0.36)" : (b.kind === "sapphire" ? "rgba(92, 228, 255, 0.36)" : "rgba(155, 232, 255, 0.3)");
      drawSoftGlow(bx, by, r + 5, glow);
      const cTop = b.kind === "gold" ? PAL.gold : (b.kind === "sapphire" ? "#5ce1ff" : "#9ce8ff");
      const cBot = b.kind === "gold" ? "#ff9e44" : (b.kind === "sapphire" ? "#4f8cff" : "#d9a8ff");
      const cRight = b.kind === "gold" ? "#ffe699" : "#ffd1f0";
      const rIn = (r - 1.2) * (r - 1.2), rOut = (r + 0.3) * (r + 0.3);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 >= rIn && d2 <= rOut) {
            px(bx + dx, by + dy, 1, 1, dy < 0 ? (dx > 1 ? cRight : cTop) : cBot);
          } else if (d2 < rIn) {
            px(bx + dx, by + dy, 1, 1, b.kind === "gold" ? "rgba(255,220,120,0.14)" : "rgba(165,235,255,0.12)");
          }
        }
      }
      px(bx - Math.floor(r * 0.45), by - Math.floor(r * 0.45), 2, 1, PAL.snowCrisp);
      if (b.kind === "frost" || b.kind === "gold") {
        const sc = b.kind === "gold" ? PAL.cream : "#d4f7ff";
        px(bx, by - 3, 1, 7, sc);
        px(bx - 3, by, 7, 1, sc);
      }
    }

    for (const p of fx) px(Math.floor(p.x), Math.floor(p.y), 2, 2, p.col);

    // Crisp Tiny5 HUD with Combo Multiplier!
    ctx.save();
    ctx.font = "8px 'Tiny5', monospace";
    ctx.textBaseline = "top";
    px(0, 0, VIEW_W, 14, "rgba(10, 18, 36, 0.85)");
    ctx.fillStyle = PAL.gold;
    ctx.textAlign = "left";
    ctx.fillText(`ОЧКИ: ${myScore}`, 6, 3);
    if (streak >= 4) {
      ctx.fillStyle = "#ff85a2";
      ctx.fillText(`КОМБО x${streak >= 8 ? 3 : 2}!`, 76, 3);
    } else if (showPartnerScore) {
      ctx.fillStyle = "#8cf0ff";
      ctx.fillText(`ДРУГ: ${partnerScore}`, 76, 3);
    }
    ctx.fillStyle = PAL.snowCrisp;
    ctx.textAlign = "right";
    ctx.fillText(`${Math.ceil(playTimer)}с`, VIEW_W - 6, 3);

    for (const ft of floatTexts) {
      ctx.textAlign = "center";
      ctx.fillStyle = ft.col;
      ctx.fillText(ft.text, Math.floor(ft.x), Math.floor(ft.y));
    }

    if (phase === "tutorial") {
      px(18, 28, 220, 86, "rgba(10, 18, 36, 0.92)");
      px(18, 28, 220, 2, PAL.gold);
      px(18, 112, 220, 2, PAL.gold);
      ctx.textAlign = "center";
      ctx.fillStyle = PAL.gold;
      ctx.fillText("ЛОПНИ ХРУСТАЛЬНЫЕ ПУЗЫРИ!", 128, 36);
      ctx.fillStyle = PAL.snowCrisp;
      ctx.fillText("КЛИКАЙ ЛКМ ПО БЫСТРЫМ ПУЗЫРЯМ!", 128, 50);
      ctx.fillStyle = "#8cf0ff";
      ctx.fillText("КРИСТАЛЛЫ ДЕЛЯТСЯ НА 2 БОНУСА,", 128, 63);
      ctx.fillText("А СЕРИЯ БЕЗ ПРОМАХОВ ДАЁТ x2 / x3!", 128, 75);
      ctx.fillStyle = PAL.gold;
      ctx.fillText("ЛОВИ БЫСТРЫЕ ЗОЛОТЫЕ (+40)!", 128, 87);
      ctx.fillStyle = PAL.cream;
      ctx.fillText(`СТАРТ ЧЕРЕЗ ${Math.ceil(tutTimer)}с (КЛИК - СРАЗУ)`, 128, 100);
    }
    ctx.restore();
  }

  return {
    start, stop, skipTutorial, handleClick, popNearest, update, draw,
    isActive: () => active,
    setPartnerScore: (sc) => { partnerScore = sc; },
  };
}
