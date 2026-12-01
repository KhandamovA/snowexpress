import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";
import {
  drawTimofey, drawArkady, drawLumen, drawActorHedgehog,
  drawShyBunny, drawBullfinch, drawNauticalLantern,
  drawForestFox, drawForestSquirrel, drawForestOwl,
} from "../entities/npcs.js";

// Chapter 7 Station: «Лесной театр под открытым небом» + Moored Hot-Air Balloon!
// Lush layered winter woodland, pitched snow-laden roofs with icicles & pine wreaths,
// ornate arched theater stage with scalloped velvet valance, 2-tier 10-seat amphitheater
// with organic pixel forest critters, rich festive decorations, heavy 3-layer snowfall & cozy interactions!
export function createCh7TheaterScene(getQuest) {
  const WORLD_W = 1660;

  const stars = Array.from({ length: 145 }, (_, i) => ({
    x: (i * 43 + (i % 7) * 19) % 1024,
    y: 2 + ((i * 17) % 44),
    phase: i * 0.63,
    big: i % 8 === 0,
    col: i % 5 === 0 ? PAL.gold : (i % 7 === 0 ? PAL.ice0 : (i % 11 === 0 ? "#ffd1eb" : PAL.snowCrisp)),
  }));

  // Heavy, cozy 3-layer winter snowfall (230 flakes: distant dust, mid flakes, large drifting foreground flakes!)
  const snow = Array.from({ length: 230 }, (_, i) => ({
    x: (i * 23 + (i % 11) * 17) % WORLD_W,
    y: (i * 13) % VIEW_H,
    vx: -9 - (i % 5) * 3.5,
    vy: 14 + (i % 6) * 4.5,
    phase: i * 0.7,
    layer: i % 3, // 0=far tiny, 1=mid, 2=near big fluffy
  }));

  const fx = [];
  const benchSeated = [false, false];
  let bellAnimT = 0;
  let gramophoneT = 0;
  let curtainOpenFrac = 0;
  let spotlightMode = 0;
  let posterIdx = 0;

  const SPOTLIGHT_THEMES = [
    { name: "Тёплый золотой",  beam: "rgba(255, 228, 130, 0.16)", glow: "rgba(255, 214, 110, 0.28)", bulb: PAL.lantern },
    { name: "Лунный голубой",  beam: "rgba(130, 215, 255, 0.17)", glow: "rgba(120, 210, 255, 0.28)", bulb: "#8be0ff" },
    { name: "Ягодный закат",   beam: "rgba(255, 130, 175, 0.16)", glow: "rgba(255, 120, 170, 0.28)", bulb: "#ff88b8" },
    { name: "Северное сияние", beam: "rgba(88, 240, 195, 0.16)",  glow: "rgba(88, 240, 195, 0.28)",  bulb: "#62f2c8" },
  ];

  const spots = {
    timofey:         { x: 146,  y: 118, radius: 28 },
    ticketBooth:     { x: 268,  y: 118, radius: 26 },
    posterKiosk:     { x: 334,  y: 118, radius: 22 },
    popcornCart:     { x: 416,  y: 118, radius: 26 },
    photobooth:      { x: 506,  y: 118, radius: 26 },
    gramophone:      { x: 574,  y: 118, radius: 22 },
    lumen:           { x: 646,  y: 118, radius: 28 },
    cocoaStall:      { x: 726,  y: 118, radius: 26 },
    theaterBell:     { x: 790,  y: 118, radius: 24 },
    arkady:          { x: 846,  y: 118, radius: 26 },
    stageRope:       { x: 902,  y: 116, radius: 24 },
    orchestraPit:    { x: 1002, y: 118, radius: 34 },
    stageRamp:       { x: 1094, y: 116, radius: 24 },
    spotlightSwitch: { x: 1152, y: 118, radius: 22 },
    confettiCannon:  { x: 1218, y: 118, radius: 24 },
    theaterBench:    { x: 1325, y: 116, radius: 26 },
    hotAirBalloon:   { x: 1520, y: 118, radius: 36 },
  };

  function clampWalkable(x, y) {
    return {
      x: Math.max(54, Math.min(WORLD_W - 44, x)),
      y: Math.max(108, Math.min(130, y)),
    };
  }

  function isBenchSeated(idx) { return Boolean(benchSeated[idx]); }
  function isLocked(idx) { return Boolean(benchSeated[idx]); }

  function toggleBench(idx, pl) {
    if (benchSeated[idx]) {
      benchSeated[idx] = false;
      pl.seated = false;
      pl.y = 120;
      return false;
    }
    benchSeated[idx] = true;
    pl.seated = true;
    pl.x = idx === 0 ? 1317 : 1333;
    pl.y = 113;
    pl.dir = 1;
    pl.moving = false;
    return true;
  }

  function resetActivities(players) {
    benchSeated[0] = false;
    benchSeated[1] = false;
    if (players) for (const pl of players) pl.seated = false;
  }

  function triggerBell() {
    bellAnimT = 1.2;
    spawnBurst(790, 90, PAL.gold, 14);
  }

  function triggerGramophone() {
    gramophoneT = 3.2;
    for (let i = 0; i < 8; i++) {
      fx.push({
        x: 574 + (Math.random() - 0.5) * 8,
        y: 88,
        vx: (Math.random() - 0.5) * 16,
        vy: -16 - Math.random() * 14,
        life: 0.9 + Math.random() * 0.5,
        col: i % 2 === 0 ? PAL.gold : "#ff88b8",
        floaty: true,
      });
    }
  }

  function cycleSpotlight() {
    spotlightMode = (spotlightMode + 1) % SPOTLIGHT_THEMES.length;
    spawnBurst(1152, 92, SPOTLIGHT_THEMES[spotlightMode].bulb, 14);
    return SPOTLIGHT_THEMES[spotlightMode].name;
  }

  function cyclePoster() {
    posterIdx = (posterIdx + 1) % 3;
    spawnBurst(334, 86, PAL.gold, 8);
    return posterIdx;
  }

  function fireConfetti() {
    const cols = [PAL.gold, "#ff6b81", "#62f2c8", "#8be0ff", PAL.cream, "#ff9f43"];
    for (let i = 0; i < 42; i++) {
      const a = -Math.PI * 0.85 + Math.random() * Math.PI * 0.5;
      const sp = 35 + Math.random() * 68;
      fx.push({
        x: 1216, y: 94,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 14,
        life: 1.0 + Math.random() * 0.9, col: cols[i % cols.length], confetti: true,
      });
    }
  }

  function spawnBurst(x, y, col = PAL.gold, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 14 + Math.random() * 34;
      fx.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 12, life: 0.4 + Math.random() * 0.45, col });
    }
  }

  function onSnowballHit(sx, sy, audio) {
    const q = getQuest ? getQuest() : {};
    if (!q.ch7FilmFound && Math.hypot(sx - 268, sy - 72) < 22) {
      spawnBurst(268, 72, "#ffe680", 16);
      if (audio) audio.chime(880, 0.2);
      return { hit: "ticket_reel" };
    }
    if (Math.hypot(sx - 790, sy - 90) < 18) {
      triggerBell();
      if (audio) audio.chime(783.99, 0.22);
      return { hit: "theater_bell" };
    }
    return null;
  }

  function getNearestSpot(pl) {
    const q = getQuest ? getQuest() : {};
    let best = null, bestD = Infinity;
    for (const [k, s] of Object.entries(spots)) {
      if (k === "stageRope" && q.ch7CurtainOpen) continue;
      if (k === "stageRamp" && q.ch7RampLit) continue;
      const d = Math.hypot(pl.x - s.x, pl.y - s.y);
      if (d < s.radius && d < bestD) { best = k; bestD = d; }
    }
    return best;
  }

  function update(dt, players) {
    const q = getQuest ? getQuest() : {};
    if (bellAnimT > 0) bellAnimT = Math.max(0, bellAnimT - dt);
    if (gramophoneT > 0) {
      gramophoneT = Math.max(0, gramophoneT - dt);
      if (Math.random() < dt * 4.5) {
        fx.push({
          x: 576 + (Math.random() - 0.5) * 4, y: 86,
          vx: (Math.random() - 0.5) * 10, vy: -14 - Math.random() * 8,
          life: 0.85, col: Math.random() > 0.5 ? PAL.gold : "#8be0ff", floaty: true,
        });
      }
    }
    const targetCurt = q.ch7CurtainOpen ? 1 : 0;
    curtainOpenFrac += (targetCurt - curtainOpenFrac) * Math.min(1, dt * 3.5);
    for (const s of snow) {
      s.phase += dt * 2.2;
      s.x += (s.vx + Math.sin(s.phase) * 4) * dt;
      s.y += s.vy * dt;
      if (s.x < 0) s.x += WORLD_W;
      if (s.y > VIEW_H) { s.y = -3; s.x = Math.random() * WORLD_W; }
    }
    for (let i = fx.length - 1; i >= 0; i--) {
      const p = fx[i];
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.confetti) { p.vx *= 0.985; p.vy += 22 * dt; }
      else if (!p.floaty) { p.vy += 32 * dt; }
      p.life -= dt;
      if (p.life <= 0) fx.splice(i, 1);
    }
    if (players) {
      for (let i = 0; i < players.length; i++) {
        if (benchSeated[i]) {
          players[i].seated = true;
          players[i].x = i === 0 ? 1317 : 1333;
          players[i].y = 113;
          players[i].moving = false;
        }
      }
    }
  }

  // Helper: Festive evergreen pine wreath with crimson bow & golden berries!
  function drawWreath(px, cx0, cy0) {
    px(cx0 - 4, cy0 - 3, 8, 6, "#144d3c");
    px(cx0 - 3, cy0 - 4, 6, 8, "#1c6b50");
    px(cx0 - 2, cy0 - 2, 4, 4, PAL.ink); // wreath hole
    px(cx0 - 2, cy0 - 3, 1, 1, PAL.gold); px(cx0 + 2, cy0, 1, 1, PAL.gold);
    px(cx0 - 2, cy0 + 2, 4, 2, "#d62d3d"); // red ribbon bow!
    px(cx0 - 1, cy0 + 4, 1, 2, "#d62d3d"); px(cx0 + 1, cy0 + 4, 1, 2, "#d62d3d");
  }

  // Helper: Pitched snowy gable roof with hanging icicles!
  function drawPitchedRoof(px, x0, yTop, w, h, roofCol) {
    for (let dy = 0; dy < h; dy++) {
      const inset = Math.floor(((h - 1 - dy) / Math.max(1, h)) * (w * 0.36));
      px(x0 + inset - 1, yTop + dy, w - inset * 2 + 2, 1, PAL.ink);
      px(x0 + inset, yTop + dy, w - inset * 2, 1, dy < 3 ? PAL.snowCrisp : roofCol);
    }
    // Delicate hanging translucent icicles along roof eaves!
    for (let ix = x0 + 3; ix < x0 + w - 3; ix += 7) {
      const ih = 2 + (ix % 3);
      px(ix, yTop + h, 1, ih, "#b5e8ff");
    }
  }

  // Helper: Detailed, round, non-square festive snowman with cozy hat, fluttering scarf, carrot nose & twig arms!
  const MAT_THEATER_SNOWMAN = [
    ".....kkkkkk.....",
    "....khhhhhhk....",
    "....khhhhhhk....",
    "....krrrrrrk....",
    "..kkkkkkkkkkkk..",
    "....kwwwwwwk....",
    "...kwwkwwkwwk...",
    "...kwwwwwoook...",
    "...kwwwsswwwk...",
    "....kssssssk....",
    "..b.krrrrrrk..b.",
    ".b.kwwwwwwrrkb..",
    "..kwwwkwwwwrk...",
    "..kwwwwwwwwrk...",
    "..kwwwkwwwssrk..",
    ".kwwwwwwwwsssk..",
    ".kwwwwwwwwsssk..",
    "kwwwwwwwwwssssk.",
    "kwwwwwwwwsssssk.",
    ".kwwwwwwsssssk..",
    "..ksssssssssk...",
    "...kkkkkkkkk....",
  ];
  function drawSnowman(R, x, y, scarfCol) {
    const { px, drawMatrix } = R;
    px(x - 7, y - 1, 14, 3, "rgba(25, 45, 78, 0.28)");
    drawMatrix(MAT_THEATER_SNOWMAN, x - 8, y - 22, {
      k: PAL.ink, h: "#232c45", r: scarfCol,
      w: "#f4faff", s: "#b2cde8", o: "#ff7b29", b: "#5c341d",
    });
  }

  // Helper: Vintage wrought-iron theater lamppost rooted in the snow with evergreen wreath & warm globe!
  function drawTheaterLamppost(R, lx, t) {
    const { px, drawSoftGlow } = R;
    // Snow shadow & cast-iron fluted pedestal base
    px(lx - 4, 108, 9, 2, "rgba(25, 45, 78, 0.28)");
    px(lx - 3, 103, 7, 6, "#161d2e");
    px(lx - 2, 100, 5, 4, "#25314d");
    // Tall slender wrought-iron pole
    px(lx - 1, 68, 3, 33, "#161d2e");
    px(lx, 69, 1, 31, "#334469");
    // Festive evergreen wreath & crimson bow wrapped around the post
    px(lx - 3, 84, 7, 4, "#15573e");
    px(lx - 1, 85, 3, 2, "#d92b44");
    // Ornate curved lantern cradle + glowing hexagonal glass lantern + snow-capped finial!
    px(lx - 4, 67, 9, 2, "#161d2e");
    px(lx - 4, 59, 9, 8, "#161d2e");
    px(lx - 3, 60, 7, 6, "#ffd870");
    px(lx - 2, 61, 5, 4, "#fff6cc");
    px(lx - 5, 57, 11, 3, "#1c263d");
    px(lx - 4, 56, 9, 2, "#e8f4ff"); // snow cap on lamp roof
    px(lx, 54, 1, 3, PAL.gold);
    drawSoftGlow(lx, 63, 16 + Math.round(Math.sin(t * 3 + lx) * 1), "rgba(255, 220, 125, 0.30)");
  }

  function draw(R, t, players, cam, activeIdx, snowballs, aim, showHint) {
    const { px, spx, drawSoftGlow, drawLushPine } = R;
    const q = getQuest ? getQuest() : {};
    const cx = Math.floor(cam.x);
    const theme = SPOTLIGHT_THEMES[spotlightMode];

    // ===== 1. DEEP MULTI-LAYER WINTER NIGHT SKY, AURORA & DISTANT MOUNTAINS =====
    spx(0, 0, VIEW_W, 18, "#050b1c");
    spx(0, 18, VIEW_W, 20, "#0b1633");
    spx(0, 38, VIEW_W, 24, "#13264d");
    spx(0, 62, VIEW_W, 30, "#1c3663");

    for (let sx = 0; sx < VIEW_W; sx += 3) {
      const wx = sx + cx * 0.16;
      const y1 = Math.floor(10 + Math.sin(wx * 0.025 + t * 0.55) * 4 + Math.cos(wx * 0.013 - t * 0.35) * 2);
      spx(sx, y1, 3, 13, "rgba(68, 232, 185, 0.16)");
      spx(sx, y1 + 4, 3, 9, "rgba(105, 195, 255, 0.12)");
      spx(sx, y1 + 8, 3, 6, "rgba(170, 118, 255, 0.1)");
    }

    const moonX = Math.floor(210 - cx * 0.045);
    drawSoftGlow(moonX, 16, 22, "rgba(218, 238, 255, 0.18)", true);
    const mRows = ["...xxxx...", ".xxxx.....", "xxxx......", "xxx.......", "xxx.......", "xxxx......", ".xxxx.....", "...xxxx..."];
    for (let r = 0; r < mRows.length; r++) for (let c = 0; c < mRows[r].length; c++) if (mRows[r][c] === "x") spx(moonX - 5 + c, 12 + r, 1, 1, PAL.cream);

    for (const st of stars) {
      const sx = Math.floor(((st.x - cx * 0.2) % 320 + 320) % 320 - 32);
      if (sx < -2 || sx > VIEW_W + 2) continue;
      const tw = Math.sin(t * 2.5 + st.phase);
      if (tw > -0.5) {
        spx(sx, st.y, 1, 1, st.col);
        if (st.big && tw > 0.35) spx(sx - 1, st.y, 3, 1, "rgba(255,250,235,0.35)");
      }
    }

    for (let sx = 0; sx < VIEW_W; sx += 4) {
      const wx = sx + cx * 0.24;
      const mh = 18 + Math.floor(Math.sin(wx * 0.022) * 9 + Math.cos(wx * 0.05) * 5);
      spx(sx, 92 - mh, 4, mh + 12, "#13284a");
      spx(sx, 92 - mh, 4, 2, "#5b7da6");
    }

    for (let sx = 0; sx < VIEW_W; sx += 3) {
      const wx = sx + cx * 0.42;
      const h = 12 + Math.floor(Math.sin(wx * 0.045) * 5 + Math.cos(wx * 0.11) * 5);
      spx(sx, 96 - h, 3, h + 10, "#0e1f36");
      if ((Math.floor(wx) % 9) < 3) spx(sx, 96 - h, 2, 2, "#7498c2");
    }

    // ===== 2. SNOWY FOREST CLEARING GROUND & LAYERED WOODLAND =====
    spx(0, 92, VIEW_W, 52, "#c6dcf0");
    spx(0, 96, VIEW_W, 48, "#dbeafa");
    spx(0, 128, VIEW_W, 16, "#b4cbe6");

    // Soft sculpted snow mounds & sparkling pathway lights
    for (let dx = 36; dx < WORLD_W; dx += 64) {
      px(dx, 95, 24, 3, "#edf6ff");
      px(dx + 4, 94, 16, 2, PAL.snowCrisp);
      px(dx + 16, 130, 20, 3, "#edf6ff");
    }

    // Distant snow layer (behind trees)
    for (const s of snow) {
      if (s.layer === 0) px(s.x, s.y, 1, 1, "rgba(220, 238, 255, 0.55)");
    }

    const bgTrees = [
      [172, 5, "#112b38", 11], [238, 6, "#0f2633", 12], [308, 4, "#153642", 10],
      [372, 6, "#102836", 12], [462, 5, "#14303a", 11], [546, 6, "#0f2633", 12],
      [608, 4, "#153642", 10], [690, 5, "#112b38", 11], [762, 6, "#102836", 12],
      [840, 6, "#0e2430", 13], [1156, 6, "#0e2430", 13], [1192, 5, "#14303a", 11],
      [1268, 6, "#102836", 12], [1374, 5, "#153642", 11], [1448, 6, "#0f2633", 12],
      [1588, 6, "#112b38", 12], [1632, 5, "#14303a", 10],
    ];
    for (const [tx, tiers, col, th] of bgTrees) {
      drawLushPine(tx, 98, tiers, { pineDark: col, tierH: th, stepW: 3 });
      // Twinkling warm fairy bulbs draped on select evergreen trees!
      if (tx % 2 === 0) {
        for (let b = 0; b < 3; b++) {
          const bx = tx - 4 + b * 4;
          const by = 66 + b * 10;
          px(bx, by, 2, 2, (Math.floor(t * 2) + b) % 2 === 0 ? PAL.gold : "#ff88a8");
        }
      }
    }
    for (const bx of [195, 444, 674, 1244, 1412]) {
      px(bx, 48, 3, 48, "#dce6f0");
      px(bx, 56, 2, 1, "#526075"); px(bx + 1, 68, 2, 1, "#526075"); px(bx, 80, 2, 1, "#526075");
      px(bx - 5, 44, 13, 6, "#c2d8ed"); px(bx - 3, 41, 9, 4, PAL.snowCrisp);
    }

    // Cute festive snowmen greeting guests along the meadow!
    drawSnowman(R, 180, 108, "#c93448");
    drawSnowman(R, 1384, 108, "#2aa6a6");

    // ===== 3. ICONIC SNOW EXPRESS TRAIN ON LEFT PLATFORM (x=0..124) =====
    px(0, 102, 134, 3, "#3c465c"); px(0, 103, 134, 1, "#8ca0bd");
    px(0, 56, 34, 46, PAL.ink); px(0, 57, 33, 28, PAL.navyCoat1); px(0, 85, 33, 16, PAL.berry1); px(0, 84, 33, 2, PAL.gold); px(0, 54, 35, 4, PAL.snowCrisp);
    px(8, 64, 18, 15, PAL.ink); px(9, 65, 16, 13, PAL.gold); px(16, 65, 2, 13, PAL.wood2);
    const vx = 38;
    px(vx, 52, 84, 50, PAL.ink); px(vx + 1, 53, 82, 30, PAL.navyCoat1); px(vx + 1, 83, 82, 18, PAL.berry1); px(vx + 1, 82, 82, 2, PAL.gold); px(vx - 1, 50, 86, 4, PAL.snowCrisp);
    px(vx + 64, 43, 7, 9, PAL.ink); px(vx + 65, 44, 5, 7, "#3a3e54"); px(vx + 63, 42, 9, 2, PAL.snowCrisp);
    for (let i = 0; i < 3; i++) {
      const wx = vx + 8 + i * 24;
      px(wx, 61, 17, 16, PAL.ink); px(wx + 1, 62, 15, 14, PAL.gold); px(wx + 2, 63, 13, 12, PAL.cream);
      px(wx + 1, 62, 4, 10, PAL.berry1); px(wx + 12, 62, 4, 10, PAL.berry1); px(wx + 8, 62, 1, 14, PAL.wood2);
    }
    for (const wx of [10, 26, vx + 12, vx + 38, vx + 64]) {
      px(wx - 3, 100, 7, 7, PAL.ink); px(wx - 2, 101, 5, 5, "#33384a"); px(wx - 1, 102, 3, 3, PAL.gold);
    }
    drawSoftGlow(vx + 83, 74, 14, "rgba(255, 217, 120, 0.22)");
    px(vx + 82, 71, 4, 6, PAL.ink); px(vx + 83, 72, 2, 4, PAL.gold);

    // ===== 4. ORNATE CARVED ENTRANCE ARCH WITH PITCHED SNOW ROOF & WREATH (x=192..238) =====
    px(198, 52, 5, 50, PAL.ink); px(199, 53, 3, 48, "#6e4228");
    px(225, 52, 5, 50, PAL.ink); px(226, 53, 3, 48, "#6e4228");
    drawPitchedRoof(px, 190, 38, 48, 10, "#751b2b");
    px(194, 48, 40, 6, "#751b2b");
    for (let ax = 197; ax < 231; ax += 6) {
      px(ax, 50, 2, 2, Math.sin(t * 4 + ax) > -0.2 ? PAL.gold : PAL.amber);
    }
    drawWreath(px, 214, 46);
    drawSoftGlow(214, 50, 18, "rgba(255, 214, 110, 0.2)");

    // Overhead festive pine garland + bunting pennants + warm fairy lights!
    for (let gx = 230; gx < 1430; gx += 12) {
      if (gx > 860 && gx < 1135) continue;
      const sag = Math.floor(Math.sin(((gx - 230) % 120) / 120 * Math.PI) * 9);
      const gy = 36 + sag;
      px(gx, gy, 12, 2, "#194d3e"); // lush green pine swag!
      const cols = [PAL.gold, "#ff758f", "#6ce6ff", PAL.lantern];
      px(gx + 5, gy + 2, 3, 3, cols[Math.floor(gx / 12) % cols.length]);
      px(gx + 6, gy + 2, 1, 2, PAL.cream);
      if (gx % 24 === 0) drawSoftGlow(gx + 6, gy + 3, 6, "rgba(255, 220, 130, 0.14)");
    }

    // ===== 5. REALISTIC ARCHED TICKET BOOTH (x=242..294) & DOMED POSTER KIOSK (x=320..348) =====
    // Wooden paneled kiosk body with chamfered snow eaves & warm arched ticket window!
    px(248, 66, 40, 40, PAL.ink);
    px(250, 68, 36, 36, "#66202e");
    px(250, 92, 36, 12, "#4f1722"); // lower wood paneling
    for (let wx = 254; wx < 284; wx += 6) px(wx, 94, 4, 8, "#6e2534");
    // Arched glowing ticket window with wooden sill, ticket stack & warm desk lamp inside!
    px(257, 73, 22, 16, PAL.ink);
    px(259, 71, 18, 2, PAL.ink); // rounded arch top!
    px(258, 74, 20, 14, "#3b2316");
    px(260, 72, 16, 14, PAL.lantern);
    drawSoftGlow(268, 80, 18, "rgba(255, 214, 110, 0.28)");
    // Brass window grille bars + cute ticket dispenser + desk lamp silhouette inside window
    px(263, 74, 1, 12, "#8c5d28"); px(272, 74, 1, 12, "#8c5d28");
    px(265, 83, 6, 4, PAL.cream); px(266, 84, 4, 2, "#c93448"); // golden ticket roll!
    px(254, 88, 28, 4, PAL.ink); px(255, 89, 26, 2, "#a36b3c"); // wooden counter ledge
    // Scalloped red/cream theater awning + pitched snowy roof + icicles!
    drawPitchedRoof(px, 240, 50, 56, 11, "#8c2335");
    for (let sx = 244; sx < 292; sx += 6) {
      const col = Math.floor(sx / 6) % 2 === 0 ? "#c93448" : PAL.cream;
      px(sx, 61, 6, 4, col);
      px(sx + 1, 65, 4, 2, col); // scalloped rounded awning fringe!
    }
    // Golden Ticket Sign Icon perched on roof front!
    px(261, 55, 14, 6, PAL.ink); px(262, 56, 12, 4, PAL.gold);
    px(264, 57, 8, 2, "#751b2b");
    // Detailed Round Film Reel with 4 dark spokes glinting under awning if not found!
    if (!q.ch7FilmFound) {
      drawSoftGlow(268, 69, 9, `rgba(255, 224, 110, ${(0.28 + 0.14 * Math.sin(t * 5)).toFixed(2)})`);
      const reelMat = [
        "..kkkk..",
        ".kggggk.",
        "kgkggkgk",
        "kggggggk",
        "kgkggkgk",
        ".kggggk.",
        "..kkkk..",
      ];
      R.drawMatrix(reelMat, 264, 65, { k: PAL.ink, g: PAL.gold }, false);
    }

    // Domed Parisian-style Poster Kiosk (Афишная тумба с круглым куполом!)
    px(324, 68, 20, 36, PAL.ink);
    px(325, 69, 18, 34, "#1e4047");
    px(326, 69, 3, 34, "#2d5c66"); // cylindrical highlight!
    px(327, 61, 14, 4, PAL.ink); px(328, 62, 12, 3, "#1d5c50");
    px(329, 59, 10, 3, PAL.snowCrisp); px(333, 55, 2, 5, PAL.gold);
    px(322, 65, 24, 4, PAL.ink); px(323, 66, 22, 2, PAL.gold);
    const pCols = ["#f5c656", "#ff88a8", "#8be0ff"];
    px(327, 73, 14, 18, PAL.ink); px(328, 74, 12, 16, pCols[posterIdx]);
    px(330, 76, 8, 2, PAL.ink); px(330, 80, 6, 6, "#751b2b"); px(330, 88, 8, 1, PAL.ink);

    // ===== 6. REALISTIC VINTAGE CARAMEL POPCORN CART WITH SPOKED WHEELS & HANDLE (x=392..442) =====
    // Curved push-handle on left side
    px(390, 84, 6, 2, PAL.ink); px(390, 84, 2, 12, PAL.ink); px(391, 85, 4, 1, PAL.gold);
    // Glass showcase cabinet with diagonal specular glass glints & fluffy textured popcorn heap!
    px(396, 72, 42, 30, PAL.ink);
    px(398, 74, 38, 14, "#7ccce8");
    px(400, 75, 2, 10, "#d4f5ff"); px(404, 75, 1, 8, "#d4f5ff"); // glass reflections!
    // Textured popcorn mound (not a flat rectangle!)
    for (let px0 = 400; px0 < 434; px0 += 3) {
      const mh = 4 + Math.floor(Math.sin((px0 - 400) * 0.14) * 3);
      px(px0, 88 - mh, 3, mh, (px0 % 2 === 0) ? "#ffe899" : "#f2c652");
      px(px0 + 1, 88 - mh, 1, 1, PAL.cream);
    }
    // Red wood lower body with brass trim & ornate gold emblem
    px(398, 88, 38, 13, "#b8293d");
    px(398, 88, 38, 2, PAL.gold);
    px(406, 92, 22, 6, "#7a1826"); px(408, 94, 18, 2, PAL.gold);
    // Rounded domed vintage red-and-cream striped canopy!
    drawPitchedRoof(px, 392, 62, 50, 9, "#d93b48");
    for (let sx = 396; sx < 438; sx += 6) px(sx, 70, 3, 3, PAL.cream);
    // Detailed Round Spoked Wheels via drawMatrix!
    const wheelMat = [
      "..kkkkk..",
      ".kgggggk.",
      "kgkgggkkg",
      "kggkgkggk",
      "kggkkgggk",
      "kggkgkggk",
      "kgkgggkkg",
      ".kgggggk.",
      "..kkkkk..",
    ];
    R.drawMatrix(wheelMat, 399, 98, { k: PAL.ink, g: PAL.gold }, false);
    R.drawMatrix(wheelMat, 426, 98, { k: PAL.ink, g: PAL.gold }, false);
    if (!q.ch7ActorAwake) {
      drawActorHedgehog(R, 416, 82, t, { asleep: true, dancing: false });
    }

    // ===== 7. REALISTIC VINTAGE PHOTOBOOTH WITH CAMERA ICON & DRAPED CURTAIN (x=482..530) =====
    px(484, 56, 46, 50, PAL.ink);
    px(486, 58, 42, 46, "#1f3759");
    px(486, 58, 42, 3, PAL.gold);
    drawPitchedRoof(px, 480, 45, 54, 11, "#8c2335");
    // Cute Pixel Camera Emblem on marquee!
    px(498, 56, 16, 9, PAL.ink); px(499, 57, 14, 7, PAL.gold);
    px(503, 58, 6, 5, PAL.ink); px(504, 59, 4, 3, "#8be0ff"); px(505, 60, 1, 1, "#ffffff"); // lens!
    px(510, 58, 2, 1, "#ff4d6d"); // flash bulb!
    // Soft pleated crimson curtain entrance with golden tie-back!
    px(490, 68, 23, 36, PAL.ink);
    px(491, 69, 21, 34, "#131c30"); // dark booth interior
    for (let cx0 = 491; cx0 < 509; cx0 += 3) {
      px(cx0, 69, 2, 34, (cx0 % 2 === 0) ? "#b8293d" : "#801a2a");
    }
    px(491, 86, 17, 2, PAL.gold); // golden curtain tie-back!
    // Sample 3-frame vertical photo strip mounted outside!
    px(516, 71, 9, 24, PAL.ink); px(517, 72, 7, 22, PAL.cream);
    px(518, 73, 5, 5, "#4287c7"); px(518, 80, 5, 5, "#c93448"); px(518, 87, 5, 5, "#278269");
    drawSoftGlow(506, 60, 15, "rgba(255, 224, 130, 0.22)");

    // ===== 8. REALISTIC VINTAGE BRASS GRAMOPHONE ON ROOTED STUMP (x=562..588) =====
    // Natural gnarled tree stump with roots & snow cap
    px(566, 94, 16, 11, PAL.ink); px(567, 95, 14, 9, "#663d24");
    px(563, 102, 4, 3, "#54301b"); px(581, 102, 4, 3, "#54301b"); // roots!
    px(566, 93, 16, 2, PAL.snowCrisp);
    // Detailed Vintage Gramophone via drawMatrix (curved brass flower horn + crank + vinyl record!)
    const gBob = gramophoneT > 0 ? Math.floor(Math.sin(t * 16) * 1.1) : 0;
    const gramMat = [
      "........kkkk...",
      ".......kggggk..",
      "......kggyyggk.",
      ".....kggyyyygk.",
      "....kggyykkygk.",
      "....kggyyyyggk.",
      "...kggkgggggk..",
      "..kggk..kkkk...",
      "..kgk..........",
      ".kwwk.kkkkkk...",
      "kbbbbkbbbbbbk..",
      "kbwwbbbbbbwbkk.",
      "kbbbbbbbbbbbkk.",
      ".kkkkkkkkkkk...",
    ];
    R.drawMatrix(gramMat, 567, 80 + gBob, {
      k: PAL.ink, g: PAL.gold, y: PAL.amber, b: "#854d29", w: "#242836",
    }, false);
    if (gramophoneT > 0) drawSoftGlow(578, 84, 13, "rgba(255, 220, 120, 0.3)");

    // ===== 9. REALISTIC CINEMA PROJECTOR BOLTED DIRECTLY ON 3-LEG TRIPOD & RACCOON LUMEN (x=612..662) =====
    // 3 splayed wooden tripod legs converging into a brass pan-tilt tripod head at (629, 87)!
    px(616, 106, 26, 3, "rgba(25, 45, 78, 0.25)");
    for (let i = 0; i < 18; i++) {
      px(627 - Math.floor(i * 0.55), 89 + i, 2, 1, "#5c3820");
      px(629, 89 + i, 2, 1, "#3d2415");
      px(631 + Math.floor(i * 0.55), 89 + i, 2, 1, "#5c3820");
    }
    // Brass tripod collar & mounting plate right under the camera body
    px(625, 87, 10, 3, PAL.ink);
    px(626, 87, 8, 2, PAL.gold);
    // Detailed Cinema Camera / Projector + 2 Round Spoked Film Reels seated flush on the tripod head!
    const rCol = q.ch7FilmFound ? PAL.gold : "#6a768f";
    const projMat = [
      "..kkkk....kkkk..",
      ".krrrrk..krrrrk.",
      "krkrrkrkkrkrrkrk",
      "krrrrrrkkrrrrrrk",
      ".krrrrk..krrrrk.",
      "..kkkk....kkkk..",
      ".kkkkkkkkkkkk...",
      "ksssssssssssskkk",
      "kssggssssssggkgg",
      "ksssssssssssskgg",
      "ksswwsssssswwkkk",
      ".kkkkkkkkkkkk...",
    ];
    R.drawMatrix(projMat, 622, 76, {
      k: PAL.ink, r: rCol, s: "#36404f", g: PAL.gold, w: "#8be0ff",
    }, false);
    if (q.ch7FilmFound) {
      drawSoftGlow(639, 84, 10, theme.glow);
      for (let i = 0; i < 26; i++) {
        const bx = 641 + i * 9;
        const spread = 3 + Math.floor(i * 0.8);
        px(bx, 84 - spread, 9, spread * 2, theme.beam);
      }
    }

    // ===== 10. REALISTIC HOT COCOA & TANGERINE STALL WITH SAMOVAR & BASKET (x=702..750) =====
    // Wooden support posts & warm paneled counter
    px(706, 70, 3, 35, "#593520"); px(743, 70, 3, 35, "#593520");
    px(706, 86, 40, 20, PAL.ink); px(708, 88, 36, 16, "#693e24");
    px(705, 85, 42, 3, "#965e38"); // wooden counter top
    drawPitchedRoof(px, 700, 56, 52, 11, "#1e6350");
    for (let sx = 704; sx < 748; sx += 6) {
      const col = Math.floor(sx / 6) % 2 === 0 ? "#246e5a" : PAL.cream;
      px(sx, 67, 6, 4, col); px(sx + 1, 71, 4, 2, col);
    }
    // Ornate Round Brass Samovar via drawMatrix + steaming cups!
    const samMat = [
      "...kkk...",
      "...kgk...",
      "..kgggk..",
      ".kgggggk.",
      "kggyyyggk",
      "kggyyyggk",
      ".kgggggk.",
      "..kgggk..",
      ".kgggggk.",
      ".kkkkkkk.",
    ];
    R.drawMatrix(samMat, 712, 75, { k: PAL.ink, g: PAL.gold, y: PAL.amber }, false);
    const stY = 72 - Math.floor((t * 8) % 5);
    px(716, stY, 2, 2, "rgba(240, 248, 255, 0.6)");
    // Steaming cocoa mug on counter
    px(723, 81, 4, 4, PAL.ink); px(724, 82, 2, 2, "#c93448");
    // Rounded woven basket piled high with bright tangerines & green leaves!
    px(729, 82, 13, 4, PAL.ink); px(730, 83, 11, 2, "#9c6236");
    for (const [tx, ty] of [[731, 79], [735, 79], [738, 79], [733, 77], [736, 77]]) {
      px(tx, ty, 3, 3, "#ff8c24"); px(tx + 1, ty - 1, 1, 1, "#278269");
    }
    drawSoftGlow(726, 80, 15, "rgba(255, 200, 110, 0.24)");

    // Ornate Wooden Belfry Arch & Detailed Flared Brass Theater Bell with Red Bow (x=778..802)!
    const bSw = bellAnimT > 0 ? Math.round(Math.sin(t * 26) * 2.5) : 0;
    // Twin carved wooden posts + pitched snowy belfry roof
    px(779, 76, 4, 30, PAL.ink); px(780, 77, 2, 28, "#6e4228");
    px(797, 76, 4, 30, PAL.ink); px(798, 77, 2, 28, "#6e4228");
    drawPitchedRoof(px, 776, 68, 28, 8, "#751b2b");
    px(782, 76, 16, 2, "#8c5733"); // wooden crossbar
    // Detailed Flared Golden Bell with Red Ribbon Bow & Swinging Clapper via drawMatrix!
    const bellMat = [
      "....krrk....",
      "...krrrrk...",
      "....kggk....",
      "...kgyygk...",
      "...kgyygk...",
      "..kggyyggk..",
      "..kggyyggk..",
      ".kgggyygggk.",
      "kggyyyyyyggk",
      "kkkkkkkkkkkk",
      "....kcck....",
      ".....kk.....",
    ];
    R.drawMatrix(bellMat, 784 + bSw, 77, {
      k: PAL.ink, r: "#d62d3d", g: PAL.gold, y: "#fff0a6", c: PAL.amber,
    }, false);
    // Hanging braided crimson pull-rope with golden tassel!
    px(790 + Math.round(bSw * 0.5), 89, 1, 9, "#c93448");
    px(789 + Math.round(bSw * 0.5), 98, 3, 3, PAL.gold);
    if (bellAnimT > 0) drawSoftGlow(790, 84, 14, "rgba(255, 224, 120, 0.34)");

    // ===== 11. ORNATE RECESSED OPEN-AIR STAGE WITH ARCHED CROWN, WREATHS & SCALLOPED VALANCE! =====
    drawLushPine(864, 96, 6, { pineDark: "#122b36", tierH: 13, stepW: 4 });
    drawLushPine(1136, 96, 6, { pineDark: "#122b36", tierH: 13, stepW: 4 });
    // Stage Backdrop & Wooden Proscenium Columns with wreaths
    px(880, 20, 240, 66, PAL.ink);
    px(882, 22, 236, 62, "#122447");
    for (let sx = 892; sx < 1110; sx += 18) px(sx, 30 + (sx % 11), 2, 2, PAL.gold);
    if (q.ch7RampLit) drawSoftGlow(1000, 56, 52, theme.glow);
    // Decorative arched golden proscenium crown + pine garland + twinkling marquee bulbs!
    px(876, 16, 248, 9, PAL.ink); px(878, 18, 244, 5, "#751b2b");
    px(958, 10, 84, 7, PAL.ink); px(960, 11, 80, 6, "#8c1d30"); // central arched crest!
    px(972, 8, 56, 3, PAL.gold); px(960, 10, 80, 2, PAL.snowCrisp);
    px(876, 14, 248, 3, PAL.snowCrisp);
    for (let bx = 884; bx < 1118; bx += 12) {
      px(bx, 19, 2, 2, Math.sin(t * 4 + bx) > -0.3 ? theme.bulb : PAL.amber);
    }
    // Actor Hedgehog rehearsing happily on stage once woken & curtain open!
    if (q.ch7ActorAwake && curtainOpenFrac > 0.3) {
      drawActorHedgehog(R, 1000, 79, t, { asleep: false, dancing: Boolean(q.ch7Completed) });
    }
    // Animated Red Velvet Curtains + Scalloped Top Valance!
    const cw = Math.max(18, Math.round(118 * (1 - curtainOpenFrac * 0.78)));
    px(882, 25, cw, 57, "#8c1d30");
    for (let fx0 = 886; fx0 < 882 + cw - 2; fx0 += 8) px(fx0, 25, 3, 57, "#b52a41");
    px(882 + cw - 3, 25, 3, 57, PAL.gold);
    px(1118 - cw, 25, cw, 57, "#8c1d30");
    for (let fx0 = 1118 - cw + 4; fx0 < 1114; fx0 += 8) px(fx0, 25, 3, 57, "#b52a41");
    px(1118 - cw, 25, 3, 57, PAL.gold);
    // Scalloped velvet top valance with golden fringe
    for (let vx0 = 884; vx0 < 1112; vx0 += 16) {
      px(vx0, 25, 14, 5, "#751b2b");
      px(vx0 + 2, 29, 10, 2, "#9e2438");
      px(vx0 + 3, 31, 8, 1, PAL.gold);
    }
    // Festive wreaths on both proscenium side pillars!
    drawWreath(px, 882, 46);
    drawWreath(px, 1118, 46);
    if (!q.ch7CurtainOpen) {
      px(897, 25, 2, 54, PAL.gold);
      px(895, 78, 6, 4, PAL.amber);
    }
    // Raised Wooden Stage Floor (y=82..92) + Warm Glowing Footlights
    px(874, 82, 252, 11, PAL.ink); px(876, 84, 248, 7, "#6e4429"); px(876, 84, 248, 2, "#8f5c39");
    for (let lx = 892; lx < 1110; lx += 22) {
      px(lx, 81, 6, 4, PAL.ink);
      px(lx + 1, 82, 4, 2, q.ch7RampLit ? theme.bulb : "#4a5366");
      if (q.ch7RampLit) drawSoftGlow(lx + 3, 80, 12, theme.glow);
    }
    for (const mx of [980, 1002, 1024]) {
      px(mx, 96, 2, 7, PAL.ink); px(mx - 2, 102, 6, 1, PAL.ink); // tripod stand
      px(mx - 5, 90, 12, 7, PAL.ink); px(mx - 4, 91, 10, 5, "#6e4228");
      px(mx - 3, 92, 8, 3, PAL.cream); px(mx - 2, 93, 6, 1, "#526075"); // sheet music!
      px(mx, 89, 2, 2, PAL.gold); // tiny stand clip light
    }

    // ===== 12. SPACIOUS 2-TIER AUDIENCE AMPHITHEATER WITH ORGANIC PIXEL CRITTERS! =====
    const bells = q.ch7BellsCount || 0;
    // Row 1 (Closer to stage, y=104): Curved wooden log benches with plush rounded cushions!
    for (const [bx0, bw, c1, c2] of [[884, 68, "#b83248", "#2b6b78"], [1048, 68, "#c47d2b", "#6e3b7a"]]) {
      px(bx0 + 2, 109, 4, 4, "#4a2c18"); px(bx0 + bw - 6, 109, 4, 4, "#4a2c18");
      px(bx0, 103, bw, 6, PAL.ink); px(bx0 + 1, 104, bw - 2, 4, "#6e4429");
      px(bx0 + 7, 101, 14, 4, c1); px(bx0 + 9, 100, 10, 2, PAL.cream);
      px(bx0 + 43, 101, 14, 4, c2); px(bx0 + 45, 100, 10, 2, PAL.cream);
    }
    // Row 2 (Foreground amphitheater row, y=128): Rounded snowy wooden logs + plush pillows!
    const row2Seats = [
      [888, "#b83248"], [928, "#2b6b78"], [968, "#c47d2b"],
      [1032, "#6e3b7a"], [1072, "#246e5a"], [1112, "#b83248"],
    ];
    for (const [sx0, col] of row2Seats) {
      px(sx0 - 9, 129, 18, 6, PAL.ink); px(sx0 - 8, 130, 16, 4, "#6b4226");
      px(sx0 - 7, 127, 14, 4, PAL.ink); px(sx0 - 6, 128, 12, 2, col);
      px(sx0 - 4, 127, 8, 1, PAL.cream);
    }
    // Organic drawMatrix Forest Spectators filling the 2-tier amphitheater!
    if (bells >= 1) {
      drawShyBunny(R, 898, 104, t, false);
      drawForestFox(R, 928, 130, t, false);
      drawBullfinch(R, 1062, 103, t, false);
    }
    if (bells >= 2) {
      drawForestSquirrel(R, 934, 104, t, false);
      drawShyBunny(R, 888, 130, t, false);
      drawForestOwl(R, 1072, 130, t, false);
    }
    if (bells >= 3) {
      drawForestFox(R, 1098, 104, t, true);
      drawBullfinch(R, 968, 129, t, false);
      drawShyBunny(R, 1032, 130, t, false);
      drawForestSquirrel(R, 1112, 130, t, true);
    }

    // ===== 13. THEATER SPOTLIGHT ON TRIPOD (x=1152) & ORNATE CONFETTI CANNON (x=1218) =====
    // 3-leg theater spotlight stand + angled brass lamp housing + colored gel lens!
    for (let i = 0; i < 12; i++) {
      px(1151 - Math.floor(i * 0.4), 94 + i, 1, 1, PAL.ink);
      px(1152, 94 + i, 2, 1, "#2f384a");
      px(1154 + Math.floor(i * 0.4), 94 + i, 1, 1, PAL.ink);
    }
    const spotMat = [
      "..kkkkkk...",
      ".kssssssk..",
      "kllssssggk.",
      "kllssssggk.",
      ".kssssssk..",
      "..kkkkkk...",
    ];
    R.drawMatrix(spotMat, 1147, 87, { k: PAL.ink, s: "#364054", g: PAL.gold, l: theme.bulb }, false);
    drawSoftGlow(1148, 89, 11, theme.glow);

    // Ornate Angled Festive Confetti Cannon on Round Spoked Wooden Wheel!
    const cannonMat = [
      "kk..........",
      "kggkk.......",
      ".kgrrkk.....",
      "..kgrrrkk...",
      "...kgrrrrkk.",
      "....krrrrggk",
      ".....krrrggk",
      "......kkkkk.",
    ];
    R.drawMatrix(cannonMat, 1208, 88, { k: PAL.ink, r: "#c43046", g: PAL.gold }, false);
    const cwMat = [
      "..kkkk..",
      ".kggggk.",
      "kgkggkgk",
      "kggkkggk",
      "kgkggkgk",
      ".kggggk.",
      "..kkkk..",
    ];
    R.drawMatrix(cwMat, 1214, 96, { k: PAL.ink, g: "#a66c3a" }, false);

    // ===== 14. CARVED PARK BENCH WITH SCROLL ARMRESTS & PLAID BLANKET =====
    px(1308, 100, 36, 12, PAL.ink);
    px(1309, 101, 34, 3, "#8a5634"); px(1309, 105, 34, 2, "#6e4228"); px(1309, 108, 34, 3, "#7a4c2d");
    px(1306, 103, 3, 9, PAL.ink); px(1343, 103, 3, 9, PAL.ink); // wrought-iron scroll armrests!
    px(1307, 102, 2, 2, PAL.gold); px(1343, 102, 2, 2, PAL.gold);
    // Cozy draped crimson plaid blanket on right half of bench + snow cap on left!
    px(1310, 99, 16, 2, PAL.snowCrisp);
    px(1328, 100, 12, 10, "#b8293d"); px(1330, 100, 2, 10, PAL.gold); px(1336, 100, 2, 10, "#1d5c50");
    px(1328, 104, 12, 1, PAL.gold); px(1310, 111, 3, 5, PAL.ink); px(1339, 111, 3, 5, PAL.ink);
    drawTheaterLamppost(R, 464, t);
    drawTheaterLamppost(R, 822, t);
    drawTheaterLamppost(R, 1358, t);
    drawTheaterLamppost(R, 1478, t);

    // ===== 15. MOORED STRIPED FESTIVE HOT-AIR BALLOON & BOARDING PLATFORM (x=1520)! =====
    const blX = 1520;
    const blY = Math.round(Math.sin(t * 1.5) * 2);
    px(blX - 28, 104, 56, 6, PAL.ink); px(blX - 27, 105, 54, 4, "#754829");
    drawSoftGlow(blX, 72 + blY, 26, "rgba(255, 190, 82, 0.28)");
    for (let dy = -26; dy <= 26; dy++) {
      const frac = dy / 26;
      const halfW = dy < 8 ? Math.floor(Math.sqrt(Math.max(0, 1 - frac * frac)) * 29) : Math.floor(Math.max(8, 27 * (1 - (dy - 8) / 26)));
      const y = 38 + dy + blY;
      px(blX - halfW - 1, y, halfW * 2 + 2, 1, PAL.ink);
      for (let dx = -halfW; dx < halfW; dx++) {
        const st = Math.floor(((dx + halfW) / Math.max(1, halfW * 2)) * 8);
        const col = st % 4 === 0 ? "#c43046" : (st % 4 === 1 ? "#f5c656" : (st % 4 === 2 ? "#28538c" : "#278269"));
        px(blX + dx, y, 1, 1, col);
      }
      if (dy >= 1 && dy <= 3) px(blX - halfW, y, halfW * 2, 1, PAL.gold);
    }
    px(blX - 2, 69 + blY, 4, 6, "#ff8c2e"); px(blX - 1, 71 + blY, 2, 3, PAL.cream);
    px(blX - 11, 64 + blY, 1, 24, "#c79e61"); px(blX + 10, 64 + blY, 1, 24, "#c79e61");
    px(blX - 15, 88 + blY, 30, 16, PAL.ink); px(blX - 14, 89 + blY, 28, 2, "#a3293e");
    px(blX - 14, 91 + blY, 28, 12, "#8c5b34");
    px(blX - 14, 95 + blY, 28, 1, "#5c391f"); px(blX - 14, 99 + blY, 28, 1, "#5c391f");
    px(blX - 24, 102, 3, 7, "#593520"); px(blX + 21, 102, 3, 7, "#593520");

    // ===== 16. NPCS & PLAYERS =====
    drawTimofey(R, 146, 94, t, true);
    drawLumen(R, 654, 114, t, { flip: true });
    drawArkady(R, 846, 114, t, { flip: false, excited: !q.ch7Completed });

    const sorted = [...players].sort((a, b) => a.y - b.y);
    for (const pl of sorted) drawPlayer(R, pl, t, 0);

    if (snowballs) {
      for (const sb of snowballs) { px(sb.x - 2, sb.y - 2, 4, 4, PAL.ink); px(sb.x - 1, sb.y - 1, 2, 2, PAL.snowCrisp); }
    }
    for (const p of fx) px(p.x, p.y, 2, 2, p.col);
    // Mid & heavy foreground snow flakes!
    for (const s of snow) {
      if (s.layer === 1) px(s.x, s.y, 1, 1, PAL.snowCrisp);
      else if (s.layer === 2) {
        px(s.x, s.y, 2, 2, PAL.snowCrisp);
        px(s.x + 1, s.y, 1, 1, "#ffffff");
      }
    }

    // Raised [E] Hint above nearest spot
    const near = showHint ? getNearestSpot(players[activeIdx]) : null;
    if (near && spots[near]) {
      const sp = spots[near];
      const hy = (near === "theaterBench" ? 52 : 66) + Math.floor(Math.sin(t * 5) * 2);
      px(sp.x - 6, hy, 12, 10, PAL.ink); px(sp.x - 5, hy + 1, 10, 8, PAL.gold);
      px(sp.x - 2, hy + 3, 4, 1, PAL.ink); px(sp.x - 2, hy + 5, 3, 1, PAL.ink);
      px(sp.x - 2, hy + 7, 4, 1, PAL.ink); px(sp.x - 2, hy + 3, 1, 5, PAL.ink);
    }
  }

  return {
    WORLD_W,
    worldWidth: WORLD_W,
    clampWalkable,
    getNearestSpot,
    isBenchSeated,
    isLocked,
    toggleBench,
    resetActivities,
    triggerBell,
    triggerGramophone,
    cycleSpotlight,
    cyclePoster,
    fireConfetti,
    spawnBurst,
    onSnowballHit, getNpcHitboxes: () => [{ key: 'timofey', x: 106, y: 112, r: 14 }, { key: 'arkady', x: 356, y: 112, r: 14 }, { key: 'lumen', x: 850, y: 112, r: 14 }],
    update,
    draw,
  };
}
