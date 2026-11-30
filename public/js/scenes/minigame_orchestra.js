import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import {
  drawArkady, drawActorHedgehog, drawShyBunny, drawBullfinch, drawForestFox,
} from "../entities/npcs.js";

// Chapter 7 Co-op Rhythm Minigame: «Оркестровая яма»!
// TOP HALF: Rich glowing theater stage with scalloped velvet curtains, swaying spotlights, starry aurora,
// fairy lights & 5 forest animals (Bunny, Arkady, Large Hedgehog, Fox, Bullfinch) dancing with lively moves!
// BOTTOM HALF: Ornate wooden orchestra pit with music stands, reactive EQ bars, beat lines & 3 glowing A/S/D lanes!
export function createOrchestraMinigame({ audio, onScoreChange, onFinish }) {
  let active = false;
  let phase = "tutorial"; // "tutorial" | "play" | "done"
  let tutTimer = 5.0;
  let playTimer = 32.0;
  let songT = 0;
  let myScore = 0;
  let partnerScore = 0;
  let showPartnerScore = true;
  let streak = 0;
  let danceEnergy = 0;
  let beatPulse = 0;
  let feedback = { text: "", col: PAL.gold, t: 0 };

  const LANE_X = [84, 128, 172];
  const LANE_KEYS = ["A", "S", "D"];
  const LANE_COLS = ["#ff6b81", "#ffd154", "#6ce6ff"];
  const HIT_Y = 128;
  const laneFlash = [0, 0, 0];
  const eqBars = [2, 4, 3, 5, 3, 4];

  const MELODY_NOTES = [
    523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 523.25, 783.99,
    880.00, 783.99, 659.25, 587.33, 659.25, 783.99, 659.25, 523.25,
  ];
  let melodyIdx = 0;

  const notes = [];
  const fx = [];
  const stageNotes = []; // tiny floating musical notes & hearts rising from happy dancing animals!
  let nextSpawnT = 0.4;

  function start(isSolo) {
    showPartnerScore = !isSolo;
    active = true;
    phase = "tutorial";
    tutTimer = 5.0;
    playTimer = 32.0;
    songT = 0;
    myScore = 0;
    partnerScore = 0;
    streak = 0;
    danceEnergy = 0;
    beatPulse = 0;
    melodyIdx = 0;
    nextSpawnT = 0.35;
    notes.length = 0;
    fx.length = 0;
    stageNotes.length = 0;
    feedback = { text: "", col: PAL.gold, t: 0 };
    if (onScoreChange) onScoreChange(0, false);
    if (audio) audio.chime(523.25, 0.18);
  }

  function stop() {
    active = false;
    notes.length = 0;
    fx.length = 0;
    stageNotes.length = 0;
  }

  function skipTutorial() {
    if (active && phase === "tutorial") {
      phase = "play";
      tutTimer = 0;
      if (audio) audio.chime(659.25, 0.16);
    }
  }

  function spawnSparkles(x, y, col, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 14 + Math.random() * 30;
      fx.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 10, life: 0.35 + Math.random() * 0.25, col });
    }
  }

  function spawnStageCheer(col) {
    const spots = [48, 86, 128, 168, 206];
    const sx = spots[Math.floor(Math.random() * spots.length)];
    stageNotes.push({ x: sx, y: 40, vy: -14 - Math.random() * 8, life: 0.9, col, heart: Math.random() > 0.5 });
  }

  function hitLane(lane) {
    if (!active) return;
    if (phase === "tutorial") { skipTutorial(); return; }
    if (phase !== "play") return;
    laneFlash[lane] = 0.22;

    let best = null, bestDist = 18;
    for (const n of notes) {
      if (n.lane !== lane || n.hit || n.missed) continue;
      const d = Math.abs(n.y - HIT_Y);
      if (d < bestDist) { bestDist = d; best = n; }
    }

    if (best) {
      best.hit = true;
      streak += 1;
      danceEnergy = 1.0;
      beatPulse = 1.0;
      for (let b = 0; b < eqBars.length; b++) eqBars[b] = 8 + Math.floor(Math.random() * 14);
      const perfect = bestDist <= 7;
      const mult = streak >= 8 ? 2 : 1;
      const pts = (perfect ? 25 : 15) * mult;
      myScore += pts;
      feedback = { text: perfect ? `ОТЛИЧНО! +${pts}` : `ХОРОШО! +${pts}`, col: perfect ? PAL.gold : "#8cf0ff", t: 0.65 };
      spawnSparkles(LANE_X[lane], HIT_Y, LANE_COLS[lane], perfect ? 16 : 10);
      spawnStageCheer(LANE_COLS[lane]);
      if (perfect) spawnStageCheer(PAL.gold);
      if (audio) audio.chime(best.freq, 0.22);
      if (onScoreChange) onScoreChange(myScore, false);
    } else {
      streak = 0;
      feedback = { text: "ПИСК!", col: "#ff99aa", t: 0.45 };
      if (audio) audio.chime(240, 0.08);
    }
  }

  function handleClick(vx) {
    if (!active) return;
    if (phase === "tutorial") { skipTutorial(); return; }
    if (vx < 106) hitLane(0);
    else if (vx < 150) hitLane(1);
    else hitLane(2);
  }

  function update(dt) {
    if (!active) return;
    for (let i = 0; i < 3; i++) if (laneFlash[i] > 0) laneFlash[i] = Math.max(0, laneFlash[i] - dt);
    if (danceEnergy > 0) danceEnergy = Math.max(0, danceEnergy - dt * 1.1);
    if (beatPulse > 0) beatPulse = Math.max(0, beatPulse - dt * 3.0);
    for (let b = 0; b < eqBars.length; b++) eqBars[b] = Math.max(3, eqBars[b] - dt * 18);
    if (feedback.t > 0) feedback.t = Math.max(0, feedback.t - dt);

    for (let i = fx.length - 1; i >= 0; i--) {
      const p = fx[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) fx.splice(i, 1);
    }
    for (let i = stageNotes.length - 1; i >= 0; i--) {
      const sn = stageNotes[i];
      sn.y += sn.vy * dt; sn.life -= dt;
      if (sn.life <= 0) stageNotes.splice(i, 1);
    }

    if (phase === "tutorial") {
      tutTimer -= dt;
      if (tutTimer <= 0) skipTutorial();
      return;
    }

    if (phase === "play") {
      playTimer -= dt;
      songT += dt;
      if (songT >= nextSpawnT && playTimer > 1.8) {
        const lane = Math.floor(Math.random() * 3);
        const freq = MELODY_NOTES[melodyIdx % MELODY_NOTES.length];
        melodyIdx += 1;
        notes.push({ lane, y: 68, hit: false, missed: false, freq });
        const step = Math.max(0.42, 0.64 - (32 - playTimer) * 0.006);
        nextSpawnT = songT + step;
      }

      const speed = 46;
      for (let i = notes.length - 1; i >= 0; i--) {
        const n = notes[i];
        n.y += speed * dt;
        if (!n.hit && !n.missed && n.y > HIT_Y + 14) {
          n.missed = true;
          streak = 0;
        }
        if (n.hit || n.y > VIEW_H + 10) notes.splice(i, 1);
      }

      if (playTimer <= 0) {
        playTimer = 0;
        phase = "done";
        active = false;
        const total = myScore + (showPartnerScore ? partnerScore : 0);
        if (onScoreChange) onScoreChange(myScore, true);
        if (onFinish) onFinish(myScore, partnerScore, total);
      }
    }
  }

  function draw(R, ctx, t) {
    if (!active) return;
    const { px, drawSoftGlow } = R;

    // ===== 1. TOP HALF: RICH FESTIVE THEATER STAGE WITH LIVELY DANCING ANIMALS! (y=0..66) =====
    px(0, 0, VIEW_W, 66, "#09142e");
    // Starry backdrop + 3-layer glowing aurora + crescent moon
    for (let sx = 24; sx < VIEW_W - 24; sx += 3) {
      const aw = Math.floor(Math.sin(sx * 0.04 + t * 2.1) * 3);
      px(sx, 20 + aw, 3, 9, "rgba(68, 240, 188, 0.18)");
      px(sx, 24 + aw, 3, 6, "rgba(165, 118, 255, 0.13)");
    }
    for (let sx = 30; sx < VIEW_W - 30; sx += 16) {
      const sy = 16 + ((sx * 7) % 24);
      if (Math.sin(t * 3 + sx) > -0.4) px(sx, sy, 1, 1, sx % 32 === 0 ? PAL.gold : PAL.snowCrisp);
    }
    // Swaying warm theatrical spotlight beams sweeping across the dancers!
    const spotA = 0.1 + beatPulse * 0.08;
    const sw1 = Math.round(Math.sin(t * 1.8) * 18);
    const sw2 = Math.round(Math.cos(t * 1.6) * 18);
    drawSoftGlow(92 + sw1, 44, 28, `rgba(255, 224, 130, ${spotA.toFixed(2)})`);
    drawSoftGlow(164 + sw2, 44, 28, `rgba(120, 220, 255, ${spotA.toFixed(2)})`);

    // Pleated crimson velvet curtains on left & right + scalloped top valance + fairy bulbs!
    px(0, 13, 24, 53, "#80182a");
    for (let cx0 = 3; cx0 < 20; cx0 += 6) px(cx0, 13, 3, 53, "#a8243a");
    px(22, 13, 2, 53, PAL.gold);
    px(VIEW_W - 24, 13, 24, 53, "#80182a");
    for (let cx0 = VIEW_W - 20; cx0 < VIEW_W - 2; cx0 += 6) px(cx0, 13, 3, 53, "#a8243a");
    px(VIEW_W - 24, 13, 2, 53, PAL.gold);
    for (let vx = 24; vx < VIEW_W - 24; vx += 16) {
      px(vx, 13, 14, 5, "#751b2b"); px(vx + 2, 18, 10, 2, "#9e2438"); px(vx + 3, 20, 8, 1, PAL.gold);
      const bCol = (Math.floor(t * 3) + vx) % 2 === 0 ? PAL.gold : "#ff88a8";
      px(vx + 6, 15, 2, 2, bCol);
    }

    // Warm wooden stage floor with planks & glowing footlights!
    px(0, 58, VIEW_W, 8, "#6e4429"); px(0, 58, VIEW_W, 2, "#96603b");
    for (let lx = 32; lx < VIEW_W - 24; lx += 24) {
      px(lx, 56, 6, 3, PAL.ink); px(lx + 1, 57, 4, 2, PAL.lantern);
      drawSoftGlow(lx + 3, 55, 11 + Math.round(beatPulse * 4), "rgba(255, 214, 110, 0.24)");
    }

    // ===== 5 LIVELY DANCING FOREST ANIMALS WITH CUTE CHOREOGRAPHY! =====
    const spd = danceEnergy > 0.1 ? 10.5 : 5.2;
    const amp = danceEnergy > 0.1 ? 5 : 2.5;
    const hop1 = Math.round(Math.abs(Math.sin(t * spd)) * -amp);
    const hop2 = Math.round(Math.abs(Math.sin(t * spd + 1.2)) * -amp);
    const hop3 = Math.round(Math.abs(Math.sin(t * spd + 2.4)) * -amp);
    const sway1 = Math.round(Math.sin(t * (spd * 0.5)) * 3);
    const sway2 = Math.round(Math.cos(t * (spd * 0.5)) * 3);
    const flipBeat = Math.sin(t * (spd * 0.45)) > 0;

    // 1. Cute Shy Bunny — raised cleanly onto the stage floor (y=46!) + hops & turns playfully!
    drawShyBunny(R, 48 + sway1, 46 + hop1, t, flipBeat);
    // 2. Rabbit Director Arkady — sways side-to-side, hops & conducts enthusiastically!
    drawArkady(R, 88 + sway2, 58 + hop2, t, { flip: !flipBeat, excited: true });
    // 3. LARGE 18x17 Actor Hedgehog — star of the show, center stage, high joyful hops & arm waves!
    drawActorHedgehog(R, 128 + sway1, 58 + hop1, t, { asleep: false, dancing: true });
    // 4. Forest Fox in teal scarf — wags tail, hops & spins in rhythm!
    drawForestFox(R, 168 + sway2, 58 + hop3, t, flipBeat);
    // 5. Bullfinch — flutters happily in a figure-8 arc above the right stage!
    const birdY = 44 + Math.round(Math.sin(t * (spd * 0.7)) * 4);
    drawBullfinch(R, 204 + sway1, birdY, t, !flipBeat);

    // Floating hearts & musical notes rising from the happy dancers!
    for (const sn of stageNotes) {
      const sx = Math.floor(sn.x), sy = Math.floor(sn.y);
      if (sn.heart) {
        px(sx - 2, sy, 2, 2, sn.col); px(sx + 1, sy, 2, 2, sn.col);
        px(sx - 1, sy + 2, 3, 2, sn.col); px(sx, sy + 4, 1, 1, sn.col);
      } else {
        px(sx, sy, 3, 2, sn.col); px(sx + 2, sy - 4, 1, 5, sn.col); px(sx + 3, sy - 4, 2, 1, PAL.cream);
      }
    }

    // ===== 2. BOTTOM HALF: ORNATE WOODEN ORCHESTRA PIT + 3 GLOWING NOTE LANES (A / S / D) =====
    px(0, 66, VIEW_W, 78, "#0f172b");
    px(0, 66, VIEW_W, 2, PAL.gold);

    // Cozy left & right orchestra pit wooden stands + reactive music EQ bars!
    for (const sideX of [10, 206]) {
      // Wooden music stand with glowing sheet music & candle!
      px(sideX + 16, 114, 3, 24, "#593520");
      px(sideX + 10, 136, 15, 3, "#593520");
      px(sideX + 8, 104, 19, 12, PAL.ink); px(sideX + 9, 105, 17, 10, "#754829");
      px(sideX + 11, 106, 13, 8, PAL.cream); // sheet music pages
      px(sideX + 13, 108, 9, 1, "#526075"); px(sideX + 13, 110, 9, 1, "#526075");
      // Tiny glowing candle on stand!
      drawSoftGlow(sideX + 17, 100, 9, "rgba(255, 214, 110, 0.25)");
      px(sideX + 17, 100, 2, 4, PAL.cream); px(sideX + 17, 98, 2, 2, PAL.gold);
      // Reactive golden/teal EQ bars dancing to your hits!
      for (let b = 0; b < 6; b++) {
        const bh = Math.round(eqBars[b]);
        const bx0 = sideX + 4 + b * 5;
        px(bx0, 92 - bh, 3, bh, b % 2 === 0 ? PAL.gold : "#6ce6ff");
      }
    }

    // 3 Glowing Note Highway Lanes (A / S / D) with scrolling beat lines!
    const scrollOff = Math.floor((t * 46) % 16);
    for (let i = 0; i < 3; i++) {
      const lx = LANE_X[i];
      const bg = laneFlash[i] > 0 ? "rgba(255, 224, 130, 0.24)" : "rgba(24, 38, 68, 0.85)";
      px(lx - 18, 68, 36, 76, bg);
      px(lx - 19, 68, 1, 76, "#324a78");
      px(lx + 18, 68, 1, 76, "#324a78");
      // Subtle scrolling rhythm beat bars
      for (let by = 68 + scrollOff; by < 142; by += 16) {
        px(lx - 17, by, 34, 1, "rgba(130, 165, 220, 0.14)");
      }
      // Illuminated Key Target Pad at HIT_Y (y=128)
      if (laneFlash[i] > 0) drawSoftGlow(lx, HIT_Y, 16, "rgba(255, 228, 140, 0.35)");
      px(lx - 13, HIT_Y - 6, 26, 12, PAL.ink);
      px(lx - 12, HIT_Y - 5, 24, 10, laneFlash[i] > 0 ? LANE_COLS[i] : "#24375c");
      px(lx - 11, HIT_Y - 4, 22, 8, laneFlash[i] > 0 ? "#1f2e4f" : "#111a30");
      px(lx - 11, HIT_Y - 4, 22, 1, LANE_COLS[i]);
    }

    // Ornate Plush Velvet Pit Balcony Trim & Golden Harp Silhouettes!
    px(0, 66, VIEW_W, 4, "#8c1b2e"); px(0, 66, VIEW_W, 1, PAL.gold); px(0, 70, VIEW_W, 1, PAL.gold);
    for (let tx = 8; tx < VIEW_W; tx += 18) px(tx, 71, 2, 3, PAL.gold); // hanging gold tassels!
    // Golden concert harp silhouette in left pit & warm cello in right pit!
    px(38, 82, 2, 24, PAL.gold); px(38, 82, 8, 2, PAL.gold); px(45, 84, 2, 20, "#c48a2b");
    for (let sx = 40; sx <= 44; sx += 2) px(sx, 84, 1, 18, "rgba(255, 240, 180, 0.55)");

    // GORGEOUS CRISP drawMatrix MUSICAL EIGHTH-NOTES & BEAMED DOUBLE-NOTES!
    const MAT_NOTE_1 = [
      ".....kkkkk..",
      ".....kccck..",
      ".....kckkk..",
      ".....kck....",
      ".....kck....",
      "..kkkkck....",
      ".kcwwcck....",
      "kcwwcccck...",
      "kccccccck...",
      ".kccccck....",
      "..kkkkk.....",
    ];
    const MAT_NOTE_2 = [
      "....kkkkkkkkk.",
      "....kccccccck.",
      "....kckkkkcck.",
      "....kck...kck.",
      "....kck...kck.",
      ".kkkkckkkkkck.",
      "kcwwcckcwwcck.",
      "kccccckccccck.",
      ".kkkkk..kkkkk.",
    ];
    for (const n of notes) {
      const nx = LANE_X[n.lane], ny = Math.floor(n.y), col = LANE_COLS[n.lane];
      drawSoftGlow(nx, ny, 12, n.lane === 0 ? "rgba(255,110,145,0.28)" : (n.lane === 1 ? "rgba(255,220,110,0.28)" : "rgba(110,225,255,0.28)"));
      if (n.lane === 1) {
        R.drawMatrix(MAT_NOTE_2, nx - 7, ny - 6, { k: PAL.ink, c: col, w: "#ffffff" });
      } else {
        R.drawMatrix(MAT_NOTE_1, nx - 6, ny - 7, { k: PAL.ink, c: col, w: "#ffffff" });
      }
    }

    for (const p of fx) px(Math.floor(p.x), Math.floor(p.y), 2, 2, p.col);

    // ===== 3. CRISP Tiny5 HUD =====
    ctx.save();
    ctx.font = "8px 'Tiny5', monospace";
    ctx.textBaseline = "top";
    px(0, 0, VIEW_W, 13, "rgba(10, 18, 36, 0.88)");
    ctx.fillStyle = PAL.gold;
    ctx.textAlign = "left";
    ctx.fillText(`ОЧКИ: ${myScore}`, 6, 3);
    if (streak >= 4) {
      ctx.fillStyle = "#ff85a2";
      ctx.fillText(`СЕРИЯ x${streak}`, 74, 3);
    } else if (showPartnerScore) {
      ctx.fillStyle = "#8cf0ff";
      ctx.fillText(`ДРУГ: ${partnerScore}`, 74, 3);
    }
    ctx.fillStyle = PAL.snowCrisp;
    ctx.textAlign = "right";
    ctx.fillText(`${Math.ceil(playTimer)}с`, VIEW_W - 6, 3);

    ctx.textAlign = "center";
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = laneFlash[i] > 0 ? PAL.cream : LANE_COLS[i];
      ctx.fillText(LANE_KEYS[i], LANE_X[i], HIT_Y - 3);
    }
    if (feedback.t > 0) {
      ctx.fillStyle = PAL.ink;
      ctx.fillText(feedback.text, 129, 73);
      ctx.fillStyle = feedback.col;
      ctx.fillText(feedback.text, 128, 72);
    }

    if (phase === "tutorial") {
      px(18, 26, 220, 88, "rgba(10, 18, 36, 0.93)");
      px(18, 26, 220, 2, PAL.gold);
      px(18, 112, 220, 2, PAL.gold);
      ctx.fillStyle = PAL.gold;
      ctx.fillText("ОРКЕСТРОВАЯ ЯМА", 128, 34);
      ctx.fillStyle = PAL.snowCrisp;
      ctx.fillText("ЖМИ  A / S / D  (ИЛИ КЛИКАЙ)", 128, 49);
      ctx.fillText("КОГДА НОТКИ ДОЛЕТАЮТ ДО НИЗА!", 128, 61);
      ctx.fillStyle = "#8cf0ff";
      ctx.fillText("ЗВЕРУШКИ НА СЦЕНЕ ТАНЦУЮТ В ТАКТ!", 128, 76);
      ctx.fillStyle = PAL.cream;
      ctx.fillText(`СТАРТ ЧЕРЕЗ ${Math.ceil(tutTimer)}с (КЛИК - СРАЗУ)`, 128, 96);
    }
    ctx.restore();
  }

  return {
    start, stop, skipTutorial, hitLane, handleClick, update, draw,
    isActive: () => active,
    setPartnerScore: (sc) => { partnerScore = sc; },
  };
}
