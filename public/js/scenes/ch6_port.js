import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";
import { drawTimofey, drawBarnabas, drawShkiper, drawHarborCrab, drawNauticalLantern } from "../entities/npcs.js";

// Chapter 6 Station: «Замёрзший порт «Тихая бухта»»
// Smooth dark-water -> floating ice floes -> glassy walkable skating ice (with rink-style sliding physics!),
// ornate wrought-iron nautical street lanterns, hanging rope ladder up to «Полярная звёздочка» deck (ch6_deck),
// cozy harbor extras (wish-bottle launch into bay + sailor snowman on ice), Ice Hole & Crabs on the walkable ice!
export function createCh6PortScene(getQuest) {
  const WORLD_W = 1560;

  const stars = Array.from({ length: 120 }, (_, i) => ({
    x: (i * 43 + (i % 7) * 19) % 1024,
    y: 3 + ((i * 17) % 44),
    phase: i * 0.63,
    big: i % 9 === 0,
    col: i % 5 === 0 ? PAL.gold : (i % 7 === 0 ? PAL.ice0 : PAL.snowCrisp),
  }));

  const snow = Array.from({ length: 95 }, (_, i) => ({
    x: (i * 29) % WORLD_W,
    y: (i * 19) % VIEW_H,
    vx: -7 - (i % 4) * 3,
    vy: 11 + (i % 5) * 4,
    big: i % 5 === 0,
  }));

  const ambientBubbles = Array.from({ length: 20 }, (_, i) => ({
    x: 240 + ((i * 73) % 1260),
    y: 22 + ((i * 23) % 74),
    r: 2 + (i % 3),
    vy: -4 - (i % 3) * 2,
    phase: i * 0.9,
  }));

  const farCottages = [
    { x: 110, w: 22, h: 14, col: "#5e2a30", roof: "#2a1b24", wins: 2 },
    { x: 140, w: 18, h: 12, col: "#2b425e", roof: "#1c283d", wins: 1 },
    { x: 255, w: 24, h: 15, col: "#6b4728", roof: "#302016", wins: 2 },
    { x: 288, w: 20, h: 13, col: "#4d2633", roof: "#24161e", wins: 2 },
    { x: 465, w: 22, h: 14, col: "#2c4b59", roof: "#1b2c38", wins: 2 },
    { x: 640, w: 24, h: 15, col: "#63322c", roof: "#2b1918", wins: 2 },
    { x: 672, w: 18, h: 12, col: "#3c4f3d", roof: "#1d291f", wins: 1 },
  ];

  const skyGulls = [
    { x: 120, y: 26, vx: 11, phase: 0 },
    { x: 420, y: 34, vx: -9, phase: 2.1 },
    { x: 780, y: 22, vx: 13, phase: 4.3 },
  ];

  const floatingBottles = []; // { x, y, vx, age }
  const fx = [];
  const benchSeated = [false, false];
  let iceCracks = 0;
  let acornCracks = 0;
  let snowmanStage = 0; // 0 -> 1 -> 2 (dressed sailor snowman!)

  const spots = {
    timofey:       { x: 146,  y: 118, radius: 28 },
    bottleLaunch:  { x: 318,  y: 118, radius: 26 },
    pierBench:     { x: 396,  y: 116, radius: 26 },
    barnabas:      { x: 522,  y: 118, radius: 30 },
    ropeLadder:    { x: 790,  y: 116, radius: 30 }, // Climb up onto «Полярная звёздочка» deck!
    // Walkable slippery frozen ice bay at pier's end (x >= 1190)!
    iceLantern:    { x: 1256, y: 120, radius: 28 },
    scratAcorn:    { x: 1312, y: 118, radius: 24 },
    iceHole:       { x: 1364, y: 122, radius: 32 },
    sailorSnowman: { x: 1426, y: 114, radius: 22 },
    crabLantern:   { x: 1488, y: 120, radius: 30 },
  };

  function clampWalkable(x, y) {
    const cx = Math.max(54, Math.min(WORLD_W - 36, x));
    if (cx >= 1190) return { x: cx, y: Math.max(106, Math.min(134, y)) };
    return { x: cx, y: Math.max(112, Math.min(126, y)) };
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
    pl.x = idx === 0 ? 388 : 404;
    pl.y = 113;
    pl.dir = 1;
    pl.moving = false;
    return true;
  }

  function resetActivities(players) {
    benchSeated[0] = false;
    benchSeated[1] = false;
    if (players) {
      for (const pl of players) { pl.seated = false; pl.onIce = false; }
    }
  }

  function launchWishBottle() {
    floatingBottles.push({ x: 316, y: 98, vx: -6 - Math.random() * 5, age: 0 });
    spawnBurst(316, 98, "#8cf0ff", 12);
  }

  function advanceSnowman() {
    snowmanStage = Math.min(2, snowmanStage + 1);
    spawnBurst(1426, 104, PAL.snowCrisp, 14);
    return snowmanStage;
  }

  function spawnBurst(x, y, col = PAL.gold, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 14 + Math.random() * 34;
      fx.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 12, life: 0.4 + Math.random() * 0.45, col });
    }
  }

  function onSnowballHit(sx, sy, audio) {
    const q = getQuest ? getQuest() : {};
    if (!q.ch6LanternIce && Math.hypot(sx - 1256, sy - 106) < 26) {
      iceCracks = Math.min(3, iceCracks + 1);
      spawnBurst(1256, 106, "#9ce8ff", iceCracks >= 3 ? 22 : 12);
      if (audio) audio.chime(620 + iceCracks * 90, 0.18);
      return { hit: "ice_lantern", cracked: iceCracks };
    }
    if (Math.hypot(sx - 1312, sy - 108) < 18) {
      acornCracks = Math.min(4, acornCracks + 1);
      spawnBurst(1312, 108, "#b8f0ff", 16);
      if (audio) audio.chime(760 + acornCracks * 75, 0.16);
      return { hit: "scrat_acorn", cracked: acornCracks };
    }
    return null;
  }

  function getNearestSpot(pl) {
    const q = getQuest ? getQuest() : {};
    let best = null, bestD = Infinity;
    for (const [k, s] of Object.entries(spots)) {
      if (k === "iceLantern" && q.ch6LanternIce) continue;
      if (k === "crabLantern" && q.ch6LanternCrabs) continue;
      const d = Math.hypot(pl.x - s.x, pl.y - s.y);
      if (d < s.radius && d < bestD) { best = k; bestD = d; }
    }
    return best;
  }

  function update(dt, players) {
    for (const s of snow) {
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < 0) s.x += WORLD_W;
      if (s.y > VIEW_H) { s.y = -2; s.x = Math.random() * WORLD_W; }
    }
    for (const g of skyGulls) {
      g.x += g.vx * dt;
      if (g.x > 960) g.x = -20;
      if (g.x < -30) g.x = 950;
    }
    for (const b of ambientBubbles) {
      b.y += b.vy * dt;
      b.x += Math.sin(b.phase + b.y * 0.08) * 4 * dt;
      if (b.y < 8) { b.y = 92 + Math.random() * 14; b.x = 240 + Math.random() * 1260; }
    }
    for (let i = floatingBottles.length - 1; i >= 0; i--) {
      const fb = floatingBottles[i];
      fb.age += dt;
      fb.x += fb.vx * dt;
      if (fb.age > 14 || fb.x < 210) floatingBottles.splice(i, 1);
    }
    for (let i = fx.length - 1; i >= 0; i--) {
      const p = fx[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 32 * dt; p.life -= dt;
      if (p.life <= 0) fx.splice(i, 1);
    }
    if (players) {
      for (let i = 0; i < players.length; i++) {
        const pl = players[i];
        // Slippery skating ice physics on the frozen bay at pier's end (x >= 1192)!
        pl.onIce = pl.x >= 1192 && !benchSeated[i];
        if (pl.spinT > 0) pl.spinT = Math.max(0, pl.spinT - dt);
        if (benchSeated[i]) {
          pl.seated = true;
          pl.x = i === 0 ? 388 : 404;
          pl.y = 113;
          pl.moving = false;
        }
      }
    }
  }

  // Ornate Wrought-Iron Swan-Neck Nautical Harbor Street Lamp (NOT a square block!)
  function drawHarborStreetLamp(R, wx, baseY, t) {
    const { px } = R;
    // Cast-iron fluted harbor bollard base & post
    px(wx - 2, baseY - 4, 6, 4, PAL.ink);
    px(wx - 1, baseY - 3, 4, 3, "#2b3747");
    px(wx, baseY - 38, 3, 34, PAL.ink);
    px(wx + 1, baseY - 38, 1, 34, "#465870");
    // Decorative gold ring collar
    px(wx - 1, baseY - 26, 5, 2, PAL.gold);
    // Curved swan-neck iron bracket arching right
    px(wx + 1, baseY - 40, 4, 2, PAL.ink);
    px(wx + 4, baseY - 41, 5, 2, PAL.ink);
    px(wx + 8, baseY - 39, 2, 3, PAL.ink);
    px(wx + 2, baseY - 39, 3, 1, "#556a85");
    px(wx + 5, baseY - 40, 3, 1, "#556a85");
    // Snow cap on arch
    px(wx + 3, baseY - 42, 5, 1, PAL.snowCrisp);
    // Hanging brass & glass nautical storm lantern
    drawNauticalLantern(R, wx + 8, baseY - 33, t, { hanging: true });
    // Warm vertical reflection down into the dark harbor water
    px(wx + 7, baseY + 20, 3, 12, "rgba(255, 206, 102, 0.2)");
  }

  // Easter egg: Scrat's Acorn from Ice Age frozen inside a faceted crystal on the icy bay!
  function drawScratAcorn(R, cx, by, t) {
    const { px } = R;
    // Shadow on the frozen bay ice
    px(cx - 10, by + 1, 20, 3, "rgba(21, 37, 71, 0.28)");

    // Translucent faceted ice crystal block
    px(cx - 9, by - 16, 18, 17, PAL.ink);
    px(cx - 8, by - 15, 16, 15, "#74c2e3");
    px(cx - 7, by - 18, 14, 3, PAL.ink);
    px(cx - 6, by - 17, 12, 3, "#a8e6ff");
    px(cx - 7, by - 14, 14, 13, "#99defa");
    px(cx - 6, by - 14, 5, 11, "#c7f2ff");

    // Acorn inside the ice (matching reference: curved stem, textured dark cap, glossy golden-brown nut!)
    px(cx - 1, by - 15, 2, 2, "#3d220e");
    px(cx - 3, by - 16, 3, 1, "#523015");
    // Wide textured dark-brown cap with crosshatch bumps
    px(cx - 6, by - 13, 12, 5, "#42240e");
    px(cx - 5, by - 13, 10, 4, "#693e1d");
    px(cx - 4, by - 12, 2, 2, "#8f5c31");
    px(cx - 1, by - 12, 2, 2, "#8f5c31");
    px(cx + 2, by - 12, 2, 2, "#8f5c31");
    px(cx - 3, by - 10, 2, 1, "#381e0b");
    px(cx + 1, by - 10, 2, 1, "#381e0b");
    // Plump glossy golden-brown acorn nut tapering to a tiny tip
    px(cx - 4, by - 8, 8, 4, "#bd7c2f");
    px(cx - 3, by - 8, 6, 4, "#de9f47");
    px(cx - 3, by - 4, 6, 2, "#bd7c2f");
    px(cx - 2, by - 2, 4, 1, "#8c571d");
    px(cx - 1, by - 1, 2, 1, "#523015");
    // Glossy highlight curve on nut
    px(cx + 1, by - 7, 2, 3, "#f7d47c");
    px(cx + 2, by - 7, 1, 2, "#fff5cc");

    // Ice sheen glint over the acorn
    px(cx - 6, by - 14, 2, 5, "rgba(255, 255, 255, 0.55)");
    px(cx + 5, by - 12, 1, 6, "rgba(255, 255, 255, 0.4)");
    if (Math.sin(t * 3.8) > 0.6) px(cx - 5, by - 16, 2, 2, PAL.snowCrisp);

    // Dynamic ice cracks if hit with snowballs!
    if (acornCracks >= 1) {
      px(cx - 4, by - 14, 2, 2, "#ffffff");
      px(cx - 2, by - 12, 2, 3, "#ffffff");
    }
    if (acornCracks >= 2) {
      px(cx + 1, by - 11, 3, 2, "#ffffff");
      px(cx + 4, by - 9, 3, 3, "#ffffff");
      px(cx + 9, by + 1, 6, 1, "#e8faff");
      px(cx + 14, by + 2, 5, 1, "#c7f2ff");
    }
    if (acornCracks >= 3) {
      px(cx - 14, by + 1, 6, 1, "#e8faff");
      px(cx - 19, by + 2, 6, 1, "#c7f2ff");
    }
  }


  function draw(R, t, players, cam, activeIdx, snowballs, aim, showHint) {
    const { px, spx, drawSoftGlow, drawLushPine } = R;
    const q = getQuest ? getQuest() : {};
    const cx = Math.floor(cam.x);
    const lanternCount = (q.ch6LanternCrabs ? 1 : 0) + (q.ch6LanternIce ? 1 : 0) + (q.ch6LanternCabin ? 1 : 0);
    const shipLit = Boolean(q.ch6ShipLit);

    // ===== 1. SCREEN-SPACE SKY, AURORA, MOON, STARS & DISTANT NORDIC HARBOR =====
    spx(0, 0, VIEW_W, 18, "#060e21");
    spx(0, 18, VIEW_W, 20, "#0b1834");
    spx(0, 38, VIEW_W, 22, "#13264d");
    spx(0, 60, VIEW_W, 20, "#1b3663");
    for (let sx = 0; sx < VIEW_W; sx += 2) {
      const wx = sx + cx * 0.2;
      const y1 = Math.floor(11 + Math.sin(wx * 0.025 + t * 0.6) * 5 + Math.cos(wx * 0.014 - t * 0.35) * 3);
      const h1 = Math.floor(14 + Math.sin(wx * 0.04 - t * 0.8) * 6);
      spx(sx, y1, 2, h1, "rgba(62, 232, 182, 0.18)");
      spx(sx, y1 + 3, 2, Math.max(4, h1 - 4), "rgba(92, 202, 255, 0.13)");
      spx(sx, y1 + 6, 2, Math.max(3, h1 - 7), "rgba(160, 114, 250, 0.11)");
    }
    const moonX = Math.floor(204 - cx * 0.05);
    drawSoftGlow(moonX, 18, 22, "rgba(210, 235, 255, 0.16)", true);
    const moonRows = ["...xxxx...", ".xxxx.....", "xxxx......", "xxx.......", "xxx.......", "xxxx......", ".xxxx.....", "...xxxx..."];
    for (let r = 0; r < moonRows.length; r++) for (let c = 0; c < moonRows[r].length; c++) if (moonRows[r][c] === "x") spx(moonX - 5 + c, 14 + r, 1, 1, PAL.cream);
    for (const st of stars) {
      const sx = Math.floor(((st.x - cx * 0.22) % 320 + 320) % 320 - 32);
      if (sx < -2 || sx > VIEW_W + 2) continue;
      const tw = Math.sin(t * 2.6 + st.phase);
      if (tw < -0.55) continue;
      spx(sx, st.y, 1, 1, st.col);
      if (st.big && tw > 0.3) { spx(sx - 1, st.y, 3, 1, "rgba(255,250,235,0.45)"); spx(sx, st.y - 1, 1, 3, "rgba(255,250,235,0.45)"); }
    }
    for (const g of skyGulls) {
      const gx = Math.floor(g.x - cx * 0.3);
      if (gx < -10 || gx > VIEW_W + 10) continue;
      const fl = Math.sin(t * 5.5 + g.phase) > 0 ? -1 : 1;
      spx(gx - 2, g.y + fl, 2, 1, "#dce9f7"); spx(gx, g.y, 2, 1, PAL.snowCrisp); spx(gx + 2, g.y + fl, 2, 1, "#dce9f7");
    }
    for (let sx = 0; sx < VIEW_W; sx += 2) {
      const wx = sx + cx * 0.35;
      const h = Math.floor(14 + Math.sin(wx * 0.013) * 8 + Math.cos(wx * 0.029) * 5);
      spx(sx, 78 - h, 2, h + 4, "#152542"); spx(sx, 78 - h, 2, 2, "#87add4");
    }
    const lhX = Math.floor(410 - cx * 0.45);
    if (lhX > -40 && lhX < VIEW_W + 40) {
      spx(lhX - 3, 52, 7, 26, "#d9e4f0"); spx(lhX - 3, 58, 7, 3, "#c43d3d"); spx(lhX - 3, 66, 7, 3, "#c43d3d");
      spx(lhX - 4, 48, 9, 4, "#1e2c45"); spx(lhX - 2, 49, 5, 3, PAL.lantern);
      drawSoftGlow(lhX, 50, 14, `rgba(255, 224, 120, ${(0.16 + 0.12 * Math.sin(t * 2.2)).toFixed(2)})`, true);
    }
    for (const ct of farCottages) {
      const fx0 = Math.floor(ct.x - cx * 0.45);
      if (fx0 < -35 || fx0 > VIEW_W + 35) continue;
      const fy = 79 - ct.h;
      spx(fx0, fy, ct.w, ct.h, ct.col); spx(fx0 - 2, fy - 3, ct.w + 4, 4, ct.roof); spx(fx0 - 1, fy - 5, ct.w + 2, 3, PAL.snowCrisp);
      spx(fx0 + ct.w - 5, fy - 8, 3, 4, "#3b2c2a");
      spx(fx0 + ct.w - 4 + Math.floor(Math.sin(t * 2 + ct.x) * 2), fy - 11, 2, 2, "rgba(210, 225, 242, 0.35)");
      for (let w = 0; w < ct.wins; w++) {
        const wx0 = fx0 + 4 + w * 8;
        spx(wx0, fy + 4, 4, 4, PAL.lantern);
        drawSoftGlow(wx0 + 2, fy + 6, 7, "rgba(255, 200, 96, 0.16)", true);
        spx(wx0 + 1, 83, 2, 7, "rgba(255, 204, 102, 0.28)");
      }
    }

    // ===== 2. DARK WINTER HARBOR WATER WITH SMOOTH TRANSITION TO FROZEN BAY ICE! =====
    spx(0, 80, VIEW_W, 64, "#0f223d"); // deep dark Arctic harbor water
    spx(0, 80, VIEW_W, 3, "#6d96bf");
    // Animated gentle dark water ripples on left/harbor side
    for (let y = 86; y < 144; y += 7) {
      const wOff = Math.floor(Math.sin(t * 1.4 + y * 0.3) * 4);
      spx(0, y, VIEW_W, 1, "rgba(115, 185, 235, 0.09)");
      spx((wOff + 40) % VIEW_W, y + 2, 18, 1, "rgba(145, 210, 250, 0.11)");
    }
    // Reflected stars in harbor water
    for (let i = 0; i < stars.length; i += 2) {
      const st = stars[i];
      const sx = Math.floor(((st.x - cx * 0.35) % 320 + 320) % 320 - 32);
      if (sx < 0 || sx > VIEW_W) continue;
      const ry = Math.min(141, 84 + Math.floor((48 - st.y) * 1.1));
      if (Math.sin(t * 2.2 + st.phase) > -0.2) spx(sx, ry, 1, 1, "rgba(205, 235, 255, 0.38)");
    }

    // SMOOTH ORGANIC WATER-TO-ICE GRADIENT & FLOATING ICE FLOES (world x=920..1560)!
    // 1) Floating drifting ice floes approaching the solid ice shelf (x=900..1185)
    for (const [fx0, fy0, fw, fh] of [[910, 102, 22, 6], [965, 132, 28, 7], [1025, 96, 30, 8], [1075, 134, 34, 8], [1120, 94, 42, 10], [1142, 130, 38, 11]]) {
      const bob = Math.sin(t * 1.6 + fx0) > 0 ? 1 : 0;
      px(fx0, fy0 + bob, fw, fh, "#295280");
      px(fx0 + 2, fy0 + bob, fw - 4, fh - 2, "#467bb0");
      px(fx0 + 3, fy0 + bob, fw - 6, 2, "rgba(210, 240, 255, 0.65)");
    }
    // 2) Smooth curved organic shoreline edge transitioning from dark water into solid glassy ice (x=1148..1560)!
    for (let y = 84; y < 144; y++) {
      const curve = Math.floor(Math.sin(y * 0.11) * 14 + Math.cos(y * 0.23) * 6);
      const edgeX = 1172 + curve;
      px(edgeX - 10, y, 12, 1, "rgba(42, 92, 145, 0.55)"); // translucent thin ice shelf
      px(edgeX, y, 6, 1, "#8cc4e8");                       // frosted crystalline ice rim
      px(edgeX + 5, y, 1560 - (edgeX + 5), 1, y < 100 ? "#244e7d" : (y < 126 ? "#32669e" : "#28578a"));
    }
    // Translucent ice crystal streaks & snowdrifts on the skating ice
    for (const ix of [1215, 1280, 1345, 1425, 1495]) {
      px(ix, 108, 24, 2, "rgba(215, 244, 255, 0.38)");
      px(ix + 10, 127, 26, 2, "rgba(185, 234, 255, 0.3)");
      px(ix + 4, 116, 12, 1, "rgba(255, 255, 255, 0.32)");
    }
    px(1495, 96, 65, 10, PAL.snowMist);
    px(1503, 94, 54, 6, PAL.snowCrisp);

    // ===== 3. ICONIC SNOW EXPRESS TRAIN & STATION PLATFORM (x=0..226, matching Ch1-Ch5!) =====
    drawLushPine(154, 106, 4, { pineDark: "#15303b", tierH: 9, stepW: 3 });
    drawLushPine(200, 106, 3, { pineDark: "#183845", tierH: 8, stepW: 3 });
    // Snowy stone station embankment + rails
    px(0, 106, 226, 38, "#283852"); px(0, 106, 226, 5, PAL.snowCrisp); px(0, 111, 226, 3, PAL.snowMist);
    px(0, 104, 134, 3, "#3c465c"); px(0, 105, 134, 1, "#8ca0bd");
    // Rear carriage snippet (x=0..34)
    px(0, 58, 34, 46, PAL.ink); px(0, 59, 33, 28, PAL.navyCoat1); px(0, 87, 33, 16, PAL.berry1); px(0, 86, 33, 2, PAL.gold);
    px(0, 56, 35, 4, PAL.snowCrisp);
    px(8, 66, 18, 15, PAL.ink); px(9, 67, 16, 13, PAL.gold); px(16, 67, 2, 13, PAL.wood2);
    // Main Snow Express carriage right behind Timofey (x=38..124)
    const vx = 38;
    px(vx, 54, 84, 50, PAL.ink); px(vx + 1, 55, 82, 30, PAL.navyCoat1); px(vx + 1, 85, 82, 18, PAL.berry1); px(vx + 1, 84, 82, 2, PAL.gold);
    px(vx - 1, 52, 86, 4, PAL.snowCrisp);
    // Chimney with cozy rising steam puffs
    px(vx + 64, 45, 7, 9, PAL.ink); px(vx + 65, 46, 5, 7, "#3a3e54"); px(vx + 63, 44, 9, 2, PAL.snowCrisp);
    const puff = Math.floor((t * 10) % 14);
    px(vx + 66 + Math.floor(Math.sin(t * 2) * 2), 40 - puff, 4, 3, "rgba(225, 238, 252, 0.45)");
    px(vx + 69, 34 - ((puff + 7) % 14), 3, 2, "rgba(225, 238, 252, 0.3)");
    // Glowing curtained train windows
    for (let i = 0; i < 3; i++) {
      const wx = vx + 8 + i * 24;
      px(wx, 63, 17, 16, PAL.ink); px(wx + 1, 64, 15, 14, PAL.gold); px(wx + 2, 65, 13, 12, PAL.cream);
      px(wx + 1, 64, 4, 10, PAL.berry1); px(wx + 12, 64, 4, 10, PAL.berry1); px(wx + 8, 64, 1, 14, PAL.wood2);
      drawSoftGlow(wx + 8, 71, 14, "rgba(255, 214, 115, 0.16)");
    }
    // Golden spoked train wheels
    for (const wx of [10, 26, vx + 12, vx + 38, vx + 64]) {
      px(wx - 3, 102, 7, 7, PAL.ink); px(wx - 2, 103, 5, 5, "#33384a"); px(wx - 1, 104, 3, 3, PAL.gold);
    }
    // Warm front train lantern
    drawSoftGlow(vx + 83, 76, 14, "rgba(255, 217, 120, 0.2)");
    px(vx + 82, 73, 4, 6, PAL.ink); px(vx + 83, 74, 2, 4, PAL.gold);
    px(184, 64, 4, 40, PAL.ink); px(185, 64, 2, 40, PAL.wood2);
    px(222, 64, 4, 40, PAL.ink); px(223, 64, 2, 40, PAL.wood2);
    px(180, 62, 50, 13, PAL.ink); px(181, 63, 48, 11, "#1c385c");
    px(183, 65, 44, 1, PAL.gold); px(185, 68, 40, 2, PAL.cream); px(180, 61, 50, 2, PAL.snowCrisp);

    // ===== 4. MOORED ROWBOAT + WISH-BOTTLE LAUNCH SPOT (x=296..340) =====
    px(296, 94, 44, 11, PAL.ink); px(298, 96, 40, 8, "#6e4429"); px(300, 98, 36, 4, "#8a5837"); px(298, 95, 40, 2, PAL.snowCrisp);
    px(312, 92, 14, 2, "#593520");
    drawNauticalLantern(R, 302, 91, t);
    // Floating wish bottles bobbing away in the dark harbor water!
    for (const fb of floatingBottles) {
      const by = Math.floor(fb.y + Math.sin(t * 4 + fb.age) * 1.5);
      drawSoftGlow(fb.x, by, 6, "rgba(120, 238, 255, 0.3)");
      px(fb.x - 2, by - 1, 5, 3, "#8cf0ff");
      px(fb.x - 1, by, 2, 1, PAL.cream);
      px(fb.x + 3, by, 1, 1, "#8a5a36");
    }

    // ===== 5. GRAND GALLEON «ПОЛЯРНАЯ ЗВЁЗДОЧКА» WITH ROPE LADDER (world x=670..1110) =====
    const shX = 670;
    px(shX + 10, 100, 402, 8, PAL.snowMist);
    px(shX + 22, 98, 378, 4, PAL.snowCrisp);
    for (const mx of [135, 265]) {
      for (let r = 0; r < 24; r++) {
        const lx = shX + mx - 20 + Math.floor(r * 0.8), rx = shX + mx + 24 - Math.floor(r * 0.8), ry = 68 - r * 2;
        px(lx, ry, 1, 2, "rgba(180, 200, 224, 0.42)"); px(rx, ry, 1, 2, "rgba(180, 200, 224, 0.42)");
        if (r % 3 === 0) px(lx, ry, rx - lx, 1, "rgba(180, 200, 224, 0.22)");
      }
      px(shX + mx, 6, 6, 78, PAL.ink); px(shX + mx + 1, 6, 4, 78, "#5c3b24"); px(shX + mx + 2, 6, 1, 78, "#8c5d3b");
      px(shX + mx - 38, 22, 82, 4, PAL.ink); px(shX + mx - 37, 23, 80, 2, "#6e472b");
      px(shX + mx - 32, 20, 70, 5, PAL.cream); px(shX + mx - 30, 19, 66, 2, PAL.snowCrisp);
      px(shX + mx - 46, 44, 98, 5, PAL.ink); px(shX + mx - 45, 45, 96, 3, "#6e472b");
      px(shX + mx - 40, 42, 86, 6, "#ede0c5"); px(shX + mx - 38, 41, 82, 2, PAL.snowCrisp);
      px(shX + mx - 8, 13, 22, 8, PAL.ink); px(shX + mx - 7, 14, 20, 6, "#4d301d"); px(shX + mx - 8, 12, 22, 2, PAL.snowCrisp);
      const fw = Math.sin(t * 5 + mx) > 0 ? 1 : 0;
      px(shX + mx + 5, 6 + fw, 16, 5, "#c93b3b"); px(shX + mx + 8, 7 + fw, 5, 3, PAL.gold);
    }
    for (let i = 0; i < 24; i++) {
      const frac = i / 23, gx = Math.floor(shX + 58 + frac * 284), gy = 28 + Math.floor(Math.sin(frac * Math.PI) * 14);
      px(gx, gy, 2, 1, "rgba(195, 215, 238, 0.4)");
      if (i % 2 === 0 && (shipLit || lanternCount > 0)) {
        if (shipLit || (i / 24) < (lanternCount / 3)) {
          const cols = [PAL.gold, "#6ce6ff", "#ff758f", PAL.lantern];
          px(gx, gy + 1, 2, 2, cols[(i + Math.floor(t * 2)) % cols.length]);
          drawSoftGlow(gx + 1, gy + 2, 8, "rgba(255, 224, 130, 0.24)");
        }
      }
    }
    px(shX + 26, 61, 282, 8, PAL.ink); px(shX + 28, 62, 278, 2, "#875938"); px(shX + 28, 61, 278, 1, PAL.snowCrisp);
    for (let rx = 32; rx < 304; rx += 8) px(shX + rx, 64, 2, 5, "#6e4429");
    // Lush draped pine garland + warm fairy lights along the ship exterior railing!
    for (let gx = 30; gx < 300; gx += 4) {
      const swag = Math.floor(Math.sin((gx % 32) / 32 * Math.PI) * 3);
      px(shX + gx, 64 + swag, 4, 2, "#1e5940");
      if (gx % 12 === 4) {
        const col = (gx / 12) % 2 === 0 ? PAL.gold : "#ff6b81";
        px(shX + gx + 1, 65 + swag, 2, 2, col);
      }
    }
    // Exterior deck barrels, coiled rope & brass anchor chain plunging into ice!
    px(shX + 46, 54, 10, 8, PAL.ink); px(shX + 47, 55, 8, 6, "#784c30");
    px(shX + 24, 72, 2, 28, "#8c7442"); // hanging anchor chain
    px(shX + 22, 96, 6, 4, "#4a5769");  // iron anchor fluke in ice
    // Ornate golden carved ship nameboard plaque on hull
    px(shX + 94, 70, 44, 5, PAL.ink); px(shX + 95, 71, 42, 3, "#1a3357"); px(shX + 97, 72, 38, 1, PAL.gold);
    px(shX + 12, 66, 18, 20, PAL.ink); px(shX + 14, 68, 16, 16, "#57341f");
    px(shX + 26, 68, 366, 36, PAL.ink); px(shX + 28, 70, 362, 32, "#452817");
    px(shX + 30, 74, 358, 24, "#633c24"); px(shX + 30, 79, 358, 12, "#75482c");
    px(shX + 28, 75, 362, 2, PAL.gold); px(shX + 28, 93, 362, 1, PAL.amber);
    for (let py = 81; py < 100; py += 4) px(shX + 30, py, 358, 1, "#3d2314");
    px(shX - 24, 58, 56, 5, PAL.ink); px(shX - 22, 59, 52, 3, "#7d4f32"); px(shX - 22, 58, 46, 1, PAL.snowCrisp);
    drawSoftGlow(shX - 22, 60, 8, "rgba(255, 224, 115, 0.34)");
    px(shX - 25, 58, 5, 5, PAL.gold); px(shX - 23, 56, 1, 9, PAL.cream); px(shX - 27, 60, 9, 1, PAL.cream);
    for (const px0 of [66, 154, 198, 242, 286]) {
      px(shX + px0, 81, 11, 11, PAL.ink); px(shX + px0 + 1, 82, 9, 9, PAL.gold);
      px(shX + px0 + 2, 83, 7, 7, shipLit ? PAL.lantern : "#c7853a"); px(shX + px0 + 3, 84, 2, 2, PAL.cream);
      drawSoftGlow(shX + px0 + 5, 86, 11, "rgba(255, 198, 92, 0.22)");
    }
    // Raised Stern Cabin House + Stern Nautical Lantern
    px(shX + 306, 48, 92, 54, PAL.ink); px(shX + 308, 50, 88, 50, "#52321e"); px(shX + 308, 56, 88, 2, PAL.gold); px(shX + 304, 45, 96, 6, PAL.snowCrisp);
    px(shX + 332, 66, 36, 16, PAL.ink); px(shX + 334, 68, 32, 12, PAL.lantern);
    px(shX + 344, 68, 2, 12, "#52321e"); px(shX + 354, 68, 2, 12, "#52321e");
    drawSoftGlow(shX + 350, 74, 16, "rgba(255, 212, 112, 0.26)");
    drawNauticalLantern(R, shX + 402, 58, t, { hanging: true });
    // Shkiper visible up on the ship's bow rail calling down!
    drawShkiper(R, shX + 54, 62, t, { flip: true, flapping: false });

    // HANGING WOODEN & HEMP ROPE LADDER DRAPED DOWN ONTO THE PIER (world x=790)!
    const rlX = 790;
    px(rlX - 8, 62, 2, 48, PAL.ink); px(rlX - 7, 62, 1, 48, "#c79e61");
    px(rlX + 6, 62, 2, 48, PAL.ink); px(rlX + 7, 62, 1, 48, "#c79e61");
    for (let ry = 67; ry <= 106; ry += 6) {
      px(rlX - 7, ry, 14, 3, PAL.ink);
      px(rlX - 6, ry + 1, 12, 1, "#9c6b3b");
    }

    // ===== 6. WOODEN HARBOR PIER WITH ORNATE NAUTICAL STREET LAMPS (world x=210..1170) =====
    for (let wx = 225; wx <= 1155; wx += 48) {
      px(wx, 126, 7, 18, PAL.ink); px(wx + 1, 126, 5, 18, "#3e2618"); px(wx + 2, 126, 2, 18, "#573724");
    }
    px(210, 108, 960, 22, PAL.ink); px(210, 110, 960, 18, "#593824"); px(210, 111, 960, 14, "#6e462d");
    for (let wx = 216; wx < 1168; wx += 12) {
      px(wx, 110, 1, 18, "#3e2618");
      if ((wx / 12) % 3 === 0) px(wx + 2, 110, 7, 2, PAL.snowCrisp);
    }
    // Snowy wooden steps stepping smoothly down onto the walkable ice!
    for (let st = 0; st < 4; st++) {
      px(1170 + st * 7, 112 + st * 2, 8, 16 - st, PAL.ink);
      px(1171 + st * 7, 113 + st * 2, 6, 13 - st, "#6e462d");
      px(1171 + st * 7, 112 + st * 2, 6, 2, PAL.snowCrisp);
    }

    // Ornate Wrought-Iron Nautical Street Lamps + Overhead Fairy Lights!
    const lampPosts = [275, 465, 645, 1144];
    for (let pi = 0; pi < lampPosts.length; pi++) {
      drawHarborStreetLamp(R, lampPosts[pi], 110, t);
      if (pi === 0 || pi === 1) {
        const nx = lampPosts[pi + 1], span = nx - lampPosts[pi];
        for (let s = 12; s < span - 12; s += 16) {
          const gy = Math.floor(74 + Math.sin((s / span) * Math.PI) * 9);
          px(lampPosts[pi] + s, gy, 2, 2, (s / 16) % 2 === 0 ? PAL.gold : "#8ce8ff");
          drawSoftGlow(lampPosts[pi] + s + 1, gy + 1, 5, "rgba(255, 220, 130, 0.16)");
        }
      }
    }
    // Red-and-white Lifebuoy + Crates + Wish-Bottle Crate at x=322 + Iron Bollards
    px(463, 94, 8, 8, PAL.ink); px(464, 95, 6, 6, "#d9433b"); px(466, 95, 2, 6, PAL.snowCrisp); px(464, 97, 6, 2, PAL.snowCrisp); px(466, 97, 2, 2, "#4a2e1c");
    px(244, 99, 14, 11, PAL.ink); px(245, 100, 12, 9, "#7a5230"); px(244, 98, 14, 2, PAL.snowCrisp);
    // Tiny glowing basket of glass wish-bottles on the pier edge (x=320)
    px(314, 102, 12, 8, PAL.ink); px(315, 103, 10, 6, "#6e4429");
    px(316, 99, 3, 4, "#8cf0ff"); px(320, 100, 3, 3, "#a8f5ff"); px(323, 99, 2, 4, PAL.gold);
    for (const bx of [356, 580, 1122]) {
      px(bx, 105, 6, 6, PAL.ink); px(bx + 1, 106, 4, 4, "#3b4759"); px(bx, 104, 6, 2, PAL.snowCrisp);
    }
    // Cozy Pier-Edge Bench (x=380..414)
    px(380, 103, 34, 12, PAL.ink); px(381, 104, 32, 3, "#7a4c2d"); px(381, 108, 32, 4, "#613a23");
    px(382, 102, 30, 2, PAL.snowCrisp); px(383, 112, 3, 5, PAL.ink); px(408, 112, 3, 5, PAL.ink);

    // ===== 7. WALKABLE SLIPPERY ICE PROPS (Lantern #2, Ice Fishing Hole, Sailor Snowman, Crabs) =====
    drawHarborStreetLamp(R, 1318, 114, t);
    if (!q.ch6LanternIce) {
      const ilX = 1256;
      drawSoftGlow(ilX, 108, 18, "rgba(130, 235, 255, 0.36)");
      px(ilX - 9, 98, 18, 18, PAL.ink); px(ilX - 8, 99, 16, 16, "#78ccf0"); px(ilX - 6, 101, 12, 12, "#a8e6ff");
      drawNauticalLantern(R, ilX, 107, t);
      px(ilX - 6, 100, 4, 2, PAL.snowCrisp);
      if (iceCracks >= 1) { px(ilX - 6, 103, 5, 1, PAL.ink); px(ilX - 2, 104, 1, 3, PAL.ink); }
      if (iceCracks >= 2) { px(ilX + 1, 108, 6, 1, PAL.ink); px(ilX + 2, 101, 1, 5, PAL.ink); px(ilX - 4, 111, 5, 1, PAL.snowCrisp); }
    }
    // Glowing Oval Ice Fishing Hole RIGHT ON THE SLIPPERY ICE (x=1364, y=122)
    const ihX = 1364, ihY = 122;
    drawSoftGlow(ihX, ihY, 26, `rgba(92, 232, 255, ${(0.28 + 0.1 * Math.sin(t * 3.5)).toFixed(2)})`);
    px(ihX - 13, ihY - 7, 26, 14, PAL.snowCrisp); px(ihX - 16, ihY - 6, 32, 12, PAL.snowCrisp); px(ihX - 18, ihY - 4, 36, 8, PAL.snowCrisp);
    px(ihX - 12, ihY - 6, 24, 12, PAL.ink); px(ihX - 15, ihY - 5, 30, 10, PAL.ink); px(ihX - 16, ihY - 3, 32, 6, PAL.ink);
    px(ihX - 11, ihY - 5, 22, 10, "#14486b"); px(ihX - 14, ihY - 4, 28, 8, "#14486b");
    px(ihX - 10, ihY - 4, 20, 8, "#2782ad"); px(ihX - 12, ihY - 3, 24, 6, "#2782ad");
    px(ihX - 6 + Math.floor(Math.sin(t * 3) * 2), ihY - 1, 12, 2, "#8cf0ff");
    const bobY = Math.sin(t * 4.5) > 0.5 ? 1 : 0;
    px(ihX, ihY - 2 + bobY, 2, 2, "#e0483e"); px(ihX, ihY + bobY, 2, 1, PAL.snowCrisp);
    px(ihX - 28, ihY - 4, 10, 7, PAL.ink); px(ihX - 27, ihY - 3, 8, 5, "#6e4429");
    px(ihX + 20, ihY - 6, 13, 10, PAL.ink); px(ihX + 21, ihY - 5, 11, 8, "#9c6d3b"); px(ihX + 22, ihY - 2, 9, 1, "#6e4822");
    if (q.ch6LogbookFound) { px(ihX + 23, ihY - 8, 7, 4, "#29548f"); px(ihX + 24, ihY - 7, 5, 1, PAL.gold); }

    // Cozy Optional Sailor Snowman on Ice Edge (x=1426, y=108)!
    const smX = 1426, smY = 109;
    px(smX - 5, smY - 6, 10, 8, PAL.ink); px(smX - 4, smY - 5, 8, 6, PAL.snowCrisp);
    if (snowmanStage >= 1) {
      px(smX - 4, smY - 12, 8, 7, PAL.ink); px(smX - 3, smY - 11, 6, 5, PAL.snowCrisp);
      px(smX - 2, smY - 10, 1, 1, PAL.ink); px(smX + 1, smY - 10, 1, 1, PAL.ink);
      px(smX, smY - 9, 3, 1, "#f28322"); // carrot nose
    }
    if (snowmanStage >= 2) {
      // Cute sailor cap & striped scarf!
      px(smX - 4, smY - 6, 8, 2, "#1f477d");
      px(smX - 3, smY - 15, 6, 3, PAL.ink); px(smX - 2, smY - 14, 4, 1, PAL.snowCrisp); px(smX - 2, smY - 13, 4, 1, "#1f477d");
    }

    // Playful Harbor Crabs with Lantern #1 (x=1488)
    drawHarborCrab(R, 1476, 118, t, false);
    drawHarborCrab(R, 1488, 117, t + 1.3, !q.ch6LanternCrabs);
    drawHarborCrab(R, 1500, 119, t + 2.7, false);

    // Easter egg: Scrat's Acorn frozen in the bay ice (x=1312)
    drawScratAcorn(R, 1312, 118, t);

    // ===== 8. NPCS & PLAYERS =====
    drawTimofey(R, 146, 94, t, true);
    drawBarnabas(R, 522, 118, t, { flip: false, blowingBubble: true });

    const sorted = [...players].sort((a, b) => a.y - b.y);
    for (const pl of sorted) drawPlayer(R, pl, t, 0);

    // ===== 9. SNOWBALLS, AIM DOTS, BUBBLES & SNOW =====
    if (aim && aim.show) {
      const me = players[activeIdx];
      for (let i = 1; i <= 5; i++) px(me.x + aim.vx * (i * 0.045), me.y - 16 + aim.vy * (i * 0.045), 2, 2, "rgba(255,255,255,0.65)");
    }
    if (snowballs) {
      for (const sb of snowballs) { px(sb.x - 2, sb.y - 2, 4, 4, PAL.ink); px(sb.x - 1, sb.y - 1, 2, 2, PAL.snowCrisp); }
    }
    for (const b of ambientBubbles) {
      const bx = Math.floor(b.x), by = Math.floor(b.y);
      px(bx - b.r + 1, by - b.r, b.r * 2 - 2, 1, "rgba(165, 238, 255, 0.7)");
      px(bx - b.r + 1, by + b.r - 1, b.r * 2 - 2, 1, "rgba(225, 180, 255, 0.6)");
      px(bx - b.r, by - b.r + 1, 1, b.r * 2 - 2, "rgba(180, 244, 255, 0.65)");
      px(bx + b.r - 1, by - b.r + 1, 1, b.r * 2 - 2, "rgba(255, 200, 240, 0.6)");
      px(bx - 1, by - 1, 1, 1, PAL.snowCrisp);
    }
    for (const p of fx) px(p.x, p.y, 2, 2, p.col);
    for (const s of snow) px(s.x, s.y, s.big ? 2 : 1, s.big ? 2 : 1, PAL.snowCrisp);

    // ===== 10. RAISED [E] HINT ABOVE NEAREST SPOT =====
    const near = showHint ? getNearestSpot(players[activeIdx]) : null;
    if (near && spots[near]) {
      const sp = spots[near];
      const hy = (near === "pierBench" ? 54 : 70) + Math.floor(Math.sin(t * 5) * 2);
      px(sp.x - 6, hy, 12, 10, PAL.ink);
      px(sp.x - 5, hy + 1, 10, 8, PAL.gold);
      px(sp.x - 2, hy + 3, 4, 1, PAL.ink);
      px(sp.x - 2, hy + 5, 3, 1, PAL.ink);
      px(sp.x - 2, hy + 7, 4, 1, PAL.ink);
      px(sp.x - 2, hy + 3, 1, 5, PAL.ink);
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
    launchWishBottle,
    advanceSnowman,
    getSnowmanStage: () => snowmanStage,
    spawnBurst,
    onSnowballHit, getNpcHitboxes: () => [{ key: 'timofey', x: 104, y: 112, r: 14 }],
    update,
    draw,
  };
}
