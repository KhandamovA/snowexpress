import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";
import { drawPotapArmchair } from "../entities/npcs.js";

// Detailed pixel-art interior prop matrices for the Snow Lighthouse!
const SPYGLASS_MAT = [
  "..............kkkk.",
  "............kkGGGGk",
  "..........kkGGgGWGk",
  "........kkwwGGGGGGk",
  "......kkwwwwGGkkkk.",
  "....kkGGwwwwkk.....",
  "..kkibGGGGkk.......",
  ".kiIbbGGkk.........",
  ".kibbbkk..kk.......",
  "..kkkk...kddk......",
  "........kddddk.....",
  ".......kddkkddk....",
  "......kddk..kddk...",
  ".....kddk.kk.kddk..",
  "....kddk..kk..kddk.",
  "....kkk...kk...kkk.",
];

const TEAPOT_MAT = [
  "....kkkk....",
  "...kGGGGk...",
  "..kkddddkk..",
  ".kddGddGddkk",
  "kddGGddGGddk",
  "kddGGdddddkk",
  "kddddddddk..",
  ".kddddddk...",
  "..kkkkkk....",
];

const ALARM_CLOCK_MAT = [
  ".kkk..kkk.",
  "kGGk..kGGk",
  ".kkGkkGkk.",
  ".kGWWWWGk.",
  "kGWWkWWWGk",
  "kGWWkkWWGk",
  "kGWWWWWWGk",
  ".kGGGGGGk.",
  ".kk....kk.",
];

export function createCh3LighthouseScene(getQuest) {
  const WORLD_W = VIEW_W;
  const particles = [];
  let alarmNotesT = 0;

  const spots = {
    doorExit: { x: 18,  y: 128, radius: 20 },
    teaTable: { x: 84,  y: 128, radius: 22 },
    alarm:    { x: 112, y: 128, radius: 18 },
    potap:    { x: 146, y: 128, radius: 28 },
    spyglass: { x: 188, y: 128, radius: 22 },
    stairs:   { x: 226, y: 128, radius: 26 },
  };

  function clampWalkable(x, y) {
  
  // Breathtaking, super-detailed circular brass-rimmed telescope eyepiece view of the starry aurora sky!
  const skyStars = Array.from({ length: 130 }, (_, i) => ({
    x: 56 + ((i * 37) % 144),
    y: 4 + ((i * 29) % 136),
    ph: i * 0.83,
    col: i % 5 === 0 ? "#ffe28a" : (i % 4 === 0 ? "#a8e6ff" : (i % 7 === 0 ? "#f5b8ff" : "#ffffff")),
    big: i % 11 === 0,
  }));

  function renderSpyglassView(R, ctx, t) {
    const { spx, drawSoftGlow } = R;
    const cx = 128, cy = 72, rad = 64;

    // Deep cosmic space background inside viewport
    spx(0, 0, VIEW_W, VIEW_H, "#050712");
    spx(60, 4, 136, 136, "#080d22");
    spx(60, 36, 136, 44, "#0d1636");
    spx(60, 80, 136, 60, "#12214a");

    // Diagonal glowing Milky Way nebula band across the stars!
    for (let i = 0; i < 24; i++) {
      const mx = 74 + i * 5;
      const my = 112 - i * 4;
      drawSoftGlow(mx, my, 12 + (i % 4) * 3, "rgba(130, 165, 245, 0.08)");
      if (i % 3 === 0) drawSoftGlow(mx + 6, my - 4, 9, "rgba(198, 128, 255, 0.07)");
    }

    // 4-LAYER SILKY SHIMMERING AURORA BOREALIS CURTAINS!
    for (let x = 62; x <= 194; x += 2) {
      const w1 = Math.sin(x * 0.045 + t * 0.9) * 8 + Math.cos(x * 0.09 - t * 0.6) * 4;
      const w2 = Math.cos(x * 0.055 - t * 1.1) * 7 + Math.sin(x * 0.03 + t * 0.7) * 5;
      const y1 = Math.floor(46 + w1);
      const y2 = Math.floor(62 + w2);
      // Upper violet-magenta crown
      spx(x, y1 - 12, 2, 12, "rgba(196, 98, 255, 0.32)");
      // Vibrant emerald-cyan curtains
      spx(x, y1, 2, 16, "rgba(56, 245, 188, 0.58)");
      spx(x, y1 + 4, 2, 8, "rgba(155, 255, 224, 0.45)");
      // Second weaving teal-gold ribbon
      spx(x, y2 - 6, 2, 10, "rgba(86, 212, 255, 0.42)");
      spx(x, y2 + 2, 2, 12, "rgba(72, 245, 168, 0.48)");
    }

    // Super-detailed shimmering stars, constellations & diamond cross-sparkles!
    for (const st of skyStars) {
      if (Math.hypot(st.x - cx, st.y - cy) > rad - 4) continue;
      const tw = Math.sin(t * 2.8 + st.ph);
      if (tw > -0.35) {
        spx(st.x, st.y, 1, 1, st.col);
        if (st.big && tw > 0.25) {
          spx(st.x - 2, st.y, 5, 1, "rgba(255, 250, 225, 0.55)");
          spx(st.x, st.y - 2, 1, 5, "rgba(255, 250, 225, 0.55)");
          spx(st.x - 1, st.y, 3, 1, "#ffffff");
          spx(st.x, st.y - 1, 1, 3, "#ffffff");
        }
      }
    }

    // Glowing silver-tailed winter comet streaking smoothly across the eyepiece!
    const cometPhase = (t * 0.22) % 1;
    const cmX = Math.floor(82 + cometPhase * 92);
    const cmY = Math.floor(26 + cometPhase * 34);
    if (Math.hypot(cmX - cx, cmY - cy) < rad - 6) {
      for (let k = 1; k <= 12; k++) {
        const a = Math.max(0, 0.7 - k * 0.055);
        spx(cmX - k * 2, cmY - Math.floor(k * 0.75), 2, 2, `rgba(215, 244, 255, ${a.toFixed(2)})`);
      }
      drawSoftGlow(cmX, cmY, 7, "rgba(255, 248, 210, 0.45)");
      spx(cmX - 1, cmY - 1, 3, 3, "#ffffff");
    }

    // Distant moonlit snow-capped alpine peaks silhouette along bottom of lens
    for (let x = 64; x <= 192; x += 2) {
      const mh = Math.floor(110 - Math.abs(Math.sin(x * 0.045) * 14) - Math.cos(x * 0.11) * 5);
      spx(x, mh, 2, 140 - mh, "#0b1429");
      if (mh < 103) spx(x, mh, 2, 2, "#8db8e0");
    }

    // Subtle brass crosshair & circular telescope vignette mask!
    for (let y = 0; y < VIEW_H; y += 2) {
      for (let x = 0; x < VIEW_W; x += 2) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > rad + 4) spx(x, y, 2, 2, "#07060d");
        else if (d > rad) spx(x, y, 2, 2, "#b5843c"); // ornate brass lens rim!
        else if (d > rad - 2) spx(x, y, 2, 2, PAL.gold);
      }
    }
    // Delicate brass tick marks on lens edges
    spx(cx - rad + 2, cy, 8, 1, "rgba(255, 217, 120, 0.45)");
    spx(cx + rad - 10, cy, 8, 1, "rgba(255, 217, 120, 0.45)");
    spx(cx, cy - rad + 2, 1, 8, "rgba(255, 217, 120, 0.45)");
    spx(cx, cy + rad - 10, 1, 8, "rgba(255, 217, 120, 0.45)");

    ctx.save();
    ctx.font = "8px 'Tiny5', monospace";
    ctx.fillStyle = PAL.gold;
    ctx.fillText("СЕВЕРНОЕ СИЯНИЕ • E / ESC — ЗАКРЫТЬ", 54, 140);
    ctx.restore();
  }

  return { x: Math.max(16, Math.min(WORLD_W - 18, x)), y: Math.max(122, Math.min(136, y)) };
  }

  function getNearestSpot(p) {
    let best = null, bestD = Infinity;
    for (const [k, s] of Object.entries(spots)) {
      const d = Math.hypot(p.x - s.x, p.y - s.y);
      if (d <= s.radius && d < bestD) { best = k; bestD = d; }
    }
    return best;
  }

  function triggerAlarmChime() {
    alarmNotesT = 2.6;
    for (let i = 0; i < 8; i++) {
      particles.push({
        x: 112 + (Math.random() * 6 - 3), y: 90,
        vx: (Math.random() - 0.5) * 14, vy: -14 - Math.random() * 10,
        col: i % 2 === 0 ? PAL.gold : PAL.cream, life: 0.9,
      });
    }
  }

  function spawnSparkles(x, y, col = PAL.gold) {
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * Math.PI * 2;
      particles.push({ x, y, vx: Math.cos(a) * 18, vy: Math.sin(a) * 18 - 10, col, life: 0.55 });
    }
  }

  function update(dt) {
    if (alarmNotesT > 0) alarmNotesT = Math.max(0, alarmNotesT - dt);
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
  }

  function drawInteractHint(R, x, y, t) {
    const { px } = R;
    const bob = Math.round(Math.sin(t * 5) * 1.2);
    const rx = Math.floor(x) - 6, ry = Math.floor(y) + bob;
    px(rx, ry, 12, 10, PAL.ink);
    px(rx + 1, ry + 1, 10, 8, PAL.gold);
    px(rx + 2, ry + 2, 8, 6, PAL.wood0);
    px(rx + 4, ry + 3, 4, 1, PAL.gold);
    px(rx + 4, ry + 5, 3, 1, PAL.gold);
    px(rx + 4, ry + 7, 4, 1, PAL.gold);
    px(rx + 4, ry + 3, 1, 5, PAL.gold);
  }

  function drawArchedStoneFireplace(R, t) {
    const { px, drawSoftGlow } = R;
    const hFlk = Math.sin(t * 5.2) * 0.5 + Math.sin(t * 9.3) * 0.5;
    drawSoftGlow(51, 90, 32 + hFlk * 2.5, `rgba(240, 150, 62, ${(0.18 + hFlk * 0.035).toFixed(3)})`);
    drawSoftGlow(51, 118, 24 + hFlk * 1.5, `rgba(255, 217, 120, ${(0.13 + hFlk * 0.025).toFixed(3)})`);

    // Stone chimney breast
    px(36, 15, 30, 56, PAL.ink);
    px(37, 16, 28, 54, PAL.stone1);
    for (let y = 22; y < 70; y += 7) {
      px(37, y, 28, 1, PAL.stone0);
      const off = (y % 14 === 0) ? 0 : 7;
      for (let x = 40 + off; x < 63; x += 14) px(x, y, 1, 7, PAL.stone0);
    }
    // Carved oak mantel shelf with pine bough, flickering brass candlestick & snow globe!
    px(30, 69, 42, 5, PAL.ink);
    px(31, 70, 40, 3, PAL.wood3);
    px(31, 70, 40, 1, PAL.wood4);
    // Pine swag along mantel front
    for (let gx = 33; gx < 68; gx += 5) {
      px(gx, 73, 4, 2, PAL.emerald1);
      if (gx % 10 === 3) px(gx + 1, 74, 2, 1, PAL.berry2);
    }
    // Brass candlestick + animated candle flame
    px(36, 67, 5, 2, PAL.gold);
    px(37, 62, 3, 5, PAL.cream);
    px(38, 59 + (Math.sin(t * 10) > 0 ? 0 : 1), 1, 3, PAL.gold);
    drawSoftGlow(38, 60, 7, "rgba(255, 224, 130, 0.22)");
    // Mini snow globe with tiny pine inside!
    px(57, 62, 7, 7, PAL.ink);
    px(58, 63, 5, 5, PAL.ice2);
    px(60, 64, 1, 3, PAL.emerald1);
    px(57, 68, 7, 1, PAL.wood2);

    // Lower stone hearth surround + stacked firewood logs beside hearth!
    px(32, 74, 38, 37, PAL.ink);
    px(33, 75, 36, 35, PAL.stone1);
    // Neat pile of split firewood logs tucked at left foot of fireplace (x=27..35)
    for (const [lx, ly] of [[27, 105], [30, 105], [28, 102]]) {
      px(lx, ly, 4, 4, PAL.ink);
      px(lx + 1, ly + 1, 2, 2, PAL.wood3);
    }

    // True rounded stone arch hearth (just like Chapter 1 bakery!)
    for (let dy = 0; dy < 32; dy++) {
      const archInset = dy < 10 ? Math.round((1 - Math.sqrt(Math.max(0, 1 - Math.pow((10 - dy) / 10, 2)))) * 10) : 0;
      const x1 = 37 + archInset;
      const w = 28 - archInset * 2;
      px(x1 - 2, 78 + dy, w + 4, 1, dy % 3 === 0 ? PAL.ink : PAL.stone2);
      px(x1, 78 + dy, w, 1, PAL.wood0);
      if (dy > 3) px(x1 + 2, 78 + dy, Math.max(2, w - 4), 1, "#261015");
    }

    px(40, 105, 22, 5, PAL.ink);
    px(42, 106, 11, 3, PAL.wood2);
    px(50, 105, 11, 3, PAL.wood1);
    for (let ex = 42; ex < 60; ex += 4) {
      px(ex, 108, 2, 1, Math.sin(t * 6 + ex) > 0 ? PAL.gold : PAL.berry2);
    }

    const tongues = [
      { cx: 44, baseH: 12, spd: 8.2, ph: 0.0 },
      { cx: 49, baseH: 18, spd: 6.7, ph: 1.4 },
      { cx: 54, baseH: 16, spd: 7.5, ph: 2.8 },
      { cx: 58, baseH: 10, spd: 9.1, ph: 4.1 },
    ];
    for (const f of tongues) {
      const h = Math.max(5, Math.round(f.baseH + Math.sin(t * f.spd + f.ph) * 2.8));
      const sway = Math.round(Math.sin(t * (f.spd * 0.7) + f.ph) * 1.3);
      for (let r = 0; r < h; r++) {
        const frac = r / h;
        const hw = Math.max(1, Math.round((1 - frac) * 3.8));
        const fx = f.cx + Math.round(sway * frac);
        const fy = 105 - r;
        px(fx - hw, fy, hw * 2, 1, PAL.tangerine);
        if (hw >= 2 && r < h - 2) px(fx - hw + 1, fy, (hw - 1) * 2, 1, PAL.gold);
        if (r < h * 0.48 && hw >= 2) px(fx - 1, fy, 2, 1, PAL.cream);
      }
    }
    for (let i = 0; i < 4; i++) {
      const spT = (t * 0.9 + i * 0.27) % 1;
      const sx = 44 + i * 4 + Math.round(Math.sin(t * 5 + i * 2) * 2);
      const sy = Math.floor(100 - spT * 18);
      if (sy > 80) px(sx, sy, 1, 1, spT < 0.5 ? PAL.cream : PAL.gold);
    }
  }

  function drawCurvedSpiralStairs(R, t) {
    const { px, drawSoftGlow } = R;
    px(230, 18, 22, 32, PAL.ink);
    px(232, 20, 18, 28, PAL.skyTop);
    px(234, 24, 14, 7, "rgba(72, 240, 182, 0.58)");
    px(234, 21, 14, 3, "rgba(186, 110, 255, 0.42)");
    px(235, 32, 12, 14, PAL.skyMid);
    px(222, 46, 5, 7, PAL.ink);
    px(223, 47, 3, 5, PAL.gold);
    drawSoftGlow(224, 49, 13, "rgba(255, 217, 120, 0.16)");

    const steps = 10;
    for (let s = 0; s < steps; s++) {
      const f = s / (steps - 1);
      const sx = Math.floor(204 + Math.sin(f * Math.PI * 0.5) * 28);
      const sy = Math.floor(107 - s * 6.4);
      const sw = Math.max(22, 256 - sx);
      px(sx + 1, sy + 4, sw - 1, 4, PAL.wood0);
      px(sx, sy, sw, 5, PAL.ink);
      px(sx + 1, sy + 1, sw - 2, 3, PAL.wood2);
      px(sx + 1, sy + 1, sw - 2, 1, PAL.wood4);
      px(sx + 2, sy - 11, 2, 12, PAL.ink);
      px(sx + 2, sy - 10, 1, 10, PAL.wood3);
      px(sx, sy - 13, 6, 3, PAL.ink);
      px(sx + 1, sy - 12, 4, 1, PAL.wood4);
    }
    px(201, 92, 6, 20, PAL.ink);
    px(202, 93, 4, 18, PAL.wood2);
    px(202, 93, 2, 18, PAL.wood3);
    px(200, 89, 8, 4, PAL.ink);
    px(201, 90, 6, 2, PAL.gold);
  }

  function render(R, t, players, soloMode, activeIdx, showHints) {
    const { px, drawMatrix, drawSoftGlow } = R;
    const q = getQuest();

    // 1. Curved antique stone masonry walls + oak beams + fairy lights
    px(0, 0, WORLD_W, 111, "#32394b");
    for (let y = 16; y < 86; y += 7) {
      px(0, y, WORLD_W, 1, "#262c3b");
      const off = (y % 14 === 0) ? 0 : 8;
      for (let x = off; x < WORLD_W; x += 16) {
        px(x, y, 1, 7, "#262c3b");
        if ((x * 3 + y) % 5 === 0) px(x + 2, y + 2, 11, 4, PAL.stone1);
        else if ((x + y) % 4 === 0) px(x + 3, y + 2, 9, 3, "#434c61");
      }
    }
    px(0, 0, WORLD_W, 15, PAL.wood0);
    px(0, 15, WORLD_W, 2, PAL.wood2);
    for (let x = 24; x < WORLD_W; x += 52) px(x, 0, 5, 16, PAL.wood1);
    for (let lx = 26; lx < 220; lx += 16) {
      const sag = Math.round(Math.sin(((lx - 26) / 194) * Math.PI) * 3);
      px(lx, 17 + sag, 2, 2, Math.sin(t * 3.5 + lx) > -0.3 ? PAL.gold : PAL.amber);
    }

    // Wainscoting & flagstone floor
    px(0, 84, WORLD_W, 27, PAL.wood1);
    px(0, 84, WORLD_W, 2, PAL.wood3);
    for (let x = 8; x < WORLD_W; x += 12) px(x, 86, 1, 24, PAL.wood0);
    px(0, 111, WORLD_W, 33, PAL.stone0);
    px(0, 111, WORLD_W, 2, PAL.ink);
    for (let x = 0; x < WORLD_W; x += 22) px(x, 113, 1, 31, "#282f40");

    // Braided oval rug under armchair
    for (let r = 0; r < 16; r++) {
      const ny = (r - 8) / 8;
      const hw = Math.floor(46 * Math.sqrt(Math.max(0, 1 - ny * ny)));
      px(145 - hw, 114 + r, hw * 2, 1, r % 3 === 0 ? PAL.berry1 : (r % 3 === 1 ? PAL.wood3 : PAL.amber));
    }

    // 2. Arched exit door
    px(6, 58, 22, 53, PAL.ink);
    px(8, 60, 18, 49, PAL.wood2);
    px(11, 65, 12, 14, PAL.ink);
    px(12, 66, 10, 12, PAL.skyMid);
    px(13, 68, 8, 4, PAL.auroraGreen);
    px(22, 86, 2, 2, PAL.gold);

    // 3. Arched stone fireplace
    drawArchedStoneFireplace(R, t);

    // 4. STRICTLY CIRCULAR Riveted Brass Porthole Window (aurora, stars & falling snow clipped 100% INSIDE the glass!)
    const pcx = 96, pcy = 45, pR = 14;
    for (let dy = -18; dy <= 18; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 18 * 18) continue;
        const x0 = pcx + dx, y0 = pcy + dy;
        if (d2 > 16 * 16) px(x0, y0, 1, 1, PAL.ink);
        else if (d2 > pR * pR) px(x0, y0, 1, 1, (dx + dy < 0) ? "#b88a36" : "#6e4b1c"); // gleaming brass bezel
        else {
          // Inside circular glass: deep starry sky + curved aurora + snowy sill!
          if (dy >= 9) px(x0, y0, 1, 1, dy === 9 ? "#ffffff" : PAL.snowCrisp);
          else {
            px(x0, y0, 1, 1, dy < 0 ? "#08122b" : "#12244a");
            const ay = -5 + Math.round(Math.sin(dx * 0.22 + t * 1.1) * 2.5);
            if (dy >= ay && dy <= ay + 4) px(x0, y0, 1, 1, "rgba(72, 245, 192, 0.78)");
            else if (dy >= ay - 3 && dy < ay) px(x0, y0, 1, 1, "rgba(186, 110, 255, 0.52)");
          }
        }
      }
    }
    // Twinkling stars & falling snow strictly clipped inside the circular porthole glass!
    for (let i = 0; i < 9; i++) {
      const sdx = (((i * 7 - Math.floor(t * 9)) % 24) + 24) % 24 - 12;
      const sdy = (((i * 5 + Math.floor(t * 11)) % 20) + 20) % 20 - 11;
      if (sdx * sdx + sdy * sdy <= (pR - 2) * (pR - 2) && sdy < 8) px(pcx + sdx, pcy + sdy, 1, 1, "#ffffff");
    }
    // Curved glass glare + inner wooden crossbars clipped to glass
    px(pcx - 1, pcy - 13, 2, 26, "#4a2c18");
    px(pcx - 13, pcy - 1, 26, 2, "#4a2c18");
    px(pcx - 7, pcy - 8, 3, 1, "rgba(255,255,255,0.45)"); px(pcx - 8, pcy - 7, 2, 1, "rgba(255,255,255,0.35)");
    // 8 golden rivets around the circular brass porthole bezel!
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      px(Math.round(pcx + Math.cos(ang) * 15.5), Math.round(pcy + Math.sin(ang) * 15.5), 1, 1, PAL.gold);
    }

    // 4b. Carved Wooden Ship's Wheel & Brass Barometer mounted on the stone wall!
    const wcx = 144, wcy = 34;
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      for (let r = 2; r <= 9; r++) px(Math.round(wcx + Math.cos(ang) * r), Math.round(wcy + Math.sin(ang) * r), 1, 1, r > 7 ? PAL.gold : "#7a4424");
    }
    for (let a = 0; a < 24; a++) {
      const ang = (a / 24) * Math.PI * 2;
      px(Math.round(wcx + Math.cos(ang) * 6.5), Math.round(wcy + Math.sin(ang) * 6.5), 1, 1, "#5c3318");
    }
    px(wcx - 1, wcy - 1, 3, 3, PAL.gold);


    // 5b. Cute arched brass-framed Observatory Window right in front of the Spyglass (x=192..216, y=54..82)!
    px(191, 56, 26, 26, PAL.ink);
    px(193, 53, 22, 4, PAL.ink);
    px(196, 51, 16, 3, PAL.ink);
    px(192, 57, 24, 24, PAL.skyTop);
    px(194, 54, 20, 4, PAL.skyTop);
    // Shimmering aurora & stars visible through the telescope's own window!
    for (let ax = 193; ax <= 214; ax += 2) {
      const ay = 62 + Math.round(Math.sin(ax * 0.25 + t * 1.4) * 2.5);
      px(ax, ay, 2, 7, "rgba(72, 245, 192, 0.82)");
      px(ax, ay - 3, 2, 3, "rgba(186, 112, 255, 0.62)");
    }
    px(197, 56, 1, 1, PAL.gold); px(208, 58, 1, 1, PAL.cream); px(211, 67, 1, 1, PAL.ice1);
    px(192, 78, 24, 3, PAL.snowCrisp);
    // Brass arched mullion & warm window sill
    px(203, 53, 2, 28, PAL.wood2);
    px(192, 67, 24, 2, PAL.wood2);
    px(190, 81, 28, 3, PAL.ink);
    px(191, 82, 26, 1, PAL.gold);

    // 5. Cozy wooden wall shelf with glowing firefly jars & lighthouse logbooks (x=117..142, y=56)
    px(116, 58, 28, 3, PAL.ink);
    px(117, 59, 26, 1, PAL.wood3);
    // Leather logbooks
    px(118, 50, 4, 8, PAL.berry1);
    px(122, 51, 4, 7, PAL.emerald1);
    px(126, 52, 3, 6, PAL.winter1);
    // Glowing firefly glass jar!
    px(133, 51, 7, 7, PAL.ink);
    px(134, 52, 5, 5, PAL.skyMid);
    px(136, 54 + (Math.sin(t * 5) > 0 ? 0 : -1), 2, 2, PAL.gold);
    drawSoftGlow(136, 54, 7, "rgba(255, 224, 130, 0.20)");

    // 6. Embroidered Tea Table with Detailed Copper Teapot & Pine-Needle Tea Mugs!
    px(71, 95, 28, 4, PAL.ink);
    px(72, 96, 26, 2, PAL.wood3);
    // Berry-and-gold embroidered tablecloth runner
    px(75, 96, 20, 5, PAL.berry1);
    px(76, 100, 18, 1, PAL.gold);
    px(74, 99, 2, 12, PAL.wood1);
    px(94, 99, 2, 12, PAL.wood1);
    drawMatrix(TEAPOT_MAT, 79, 86, { k: PAL.ink, d: PAL.fox1, G: PAL.gold });
    const stY = Math.floor((t * 8) % 6);
    px(85, 83 - stY, 1, 2, "rgba(255, 245, 220, 0.6)");
    px(73, 91, 4, 4, PAL.cream);
    px(75, 89, 2, 2, PAL.emerald2);
    px(93, 91, 4, 4, PAL.cream);
    px(95, 89, 2, 2, PAL.emerald2);

    // 7. Nightstand with Detailed Twin-Bell Musical Alarm Clock!
    px(102, 94, 17, 17, PAL.ink);
    px(103, 95, 15, 15, PAL.wood2);
    px(104, 96, 13, 2, PAL.wood3);
    px(109, 102, 3, 2, PAL.gold); // drawer handle
    const clkShake = alarmNotesT > 0 ? Math.round(Math.sin(t * 28) * 1) : 0;
    drawMatrix(ALARM_CLOCK_MAT, 106 + clkShake, 85, { k: PAL.ink, G: PAL.gold, W: PAL.cream });

    // 8. Ornate Parchment Nautical Star Chart (with scroll rods, compass rose & red route pin!)
    px(156, 30, 46, 3, PAL.wood1);
    px(156, 57, 46, 3, PAL.wood1);
    px(158, 33, 42, 24, PAL.ink);
    px(159, 34, 40, 22, PAL.cream);
    px(160, 35, 38, 20, "#f2e2be");
    // Compass rose on left of map
    px(169, 38, 1, 13, PAL.wood1);
    px(163, 44, 13, 1, PAL.wood1);
    px(166, 41, 7, 7, PAL.wood3);
    px(168, 43, 3, 3, PAL.gold);
    // Dotted mountain pass route & red lighthouse pin on right!
    for (let i = 0; i < 6; i++) px(178 + i * 3, 49 - i * 2, 2, 1, PAL.wood2);
    px(192, 38, 3, 3, PAL.berry2);
    // Wall lantern beside map
    px(145, 32, 6, 9, PAL.ink);
    px(146, 33, 4, 7, PAL.gold);
    drawSoftGlow(148, 36, 14, "rgba(255, 217, 120, 0.18)");

    // 9. Detailed Angled Brass Spyglass Telescope on 3-Legged Wooden Tripod!
    px(178, 86, 22, 4, PAL.ink);
    px(179, 87, 20, 2, PAL.wood3);
    drawMatrix(SPYGLASS_MAT, 179, 71, {
      k: PAL.ink, G: PAL.gold, g: PAL.amber, W: "#ffffff",
      w: PAL.wood2, d: PAL.wood1, i: PAL.ice0, I: PAL.ice2, b: PAL.ice1,
    });

    // 10. Curved Wooden Spiral Staircase
    drawCurvedSpiralStairs(R, t);

    // 11. Big Cute Polar Bear Potap in Plush Crimson Wingback Armchair
    drawPotapArmchair(R, 146, 72, t, Boolean(q.ch3TalkedPotap || q.ch3LighthouseLit));

    // 12. Players
    const list = soloMode ? [players[0]] : [players[0], players[1]].sort((a, b) => a.y - b.y);
    for (const pl of list) drawPlayer(R, pl, t, 0);

    for (const pt of particles) px(pt.x, pt.y, 2, 2, pt.col);

    if (showHints && players[activeIdx]) {
      const near = getNearestSpot(players[activeIdx]);
      if (near && spots[near]) {
        const hy = near === "potap" ? 58 : (near === "stairs" ? 56 : 74);
        drawInteractHint(R, spots[near].x, hy, t);
      }
    }
  }


  // Breathtaking, super-detailed circular brass-rimmed telescope eyepiece view of the starry aurora sky!
  const skyStars = Array.from({ length: 130 }, (_, i) => ({
    x: 56 + ((i * 37) % 144),
    y: 4 + ((i * 29) % 136),
    ph: i * 0.83,
    col: i % 5 === 0 ? "#ffe28a" : (i % 4 === 0 ? "#a8e6ff" : (i % 7 === 0 ? "#f5b8ff" : "#ffffff")),
    big: i % 11 === 0,
  }));

  function renderSpyglassView(R, ctx, t) {
    const { spx, drawSoftGlow } = R;
    const cx = 128, cy = 72, rad = 64;

    // Deep cosmic space background inside viewport
    spx(0, 0, VIEW_W, VIEW_H, "#050712");
    spx(60, 4, 136, 136, "#080d22");
    spx(60, 36, 136, 44, "#0d1636");
    spx(60, 80, 136, 60, "#12214a");

    // Diagonal glowing Milky Way nebula band across the stars!
    for (let i = 0; i < 24; i++) {
      const mx = 74 + i * 5;
      const my = 112 - i * 4;
      drawSoftGlow(mx, my, 12 + (i % 4) * 3, "rgba(130, 165, 245, 0.08)");
      if (i % 3 === 0) drawSoftGlow(mx + 6, my - 4, 9, "rgba(198, 128, 255, 0.07)");
    }

    // 4-LAYER SILKY SHIMMERING AURORA BOREALIS CURTAINS!
    for (let x = 62; x <= 194; x += 2) {
      const w1 = Math.sin(x * 0.045 + t * 0.9) * 8 + Math.cos(x * 0.09 - t * 0.6) * 4;
      const w2 = Math.cos(x * 0.055 - t * 1.1) * 7 + Math.sin(x * 0.03 + t * 0.7) * 5;
      const y1 = Math.floor(46 + w1);
      const y2 = Math.floor(62 + w2);
      // Upper violet-magenta crown
      spx(x, y1 - 12, 2, 12, "rgba(196, 98, 255, 0.32)");
      // Vibrant emerald-cyan curtains
      spx(x, y1, 2, 16, "rgba(56, 245, 188, 0.58)");
      spx(x, y1 + 4, 2, 8, "rgba(155, 255, 224, 0.45)");
      // Second weaving teal-gold ribbon
      spx(x, y2 - 6, 2, 10, "rgba(86, 212, 255, 0.42)");
      spx(x, y2 + 2, 2, 12, "rgba(72, 245, 168, 0.48)");
    }

    // Super-detailed shimmering stars, constellations & diamond cross-sparkles!
    for (const st of skyStars) {
      if (Math.hypot(st.x - cx, st.y - cy) > rad - 4) continue;
      const tw = Math.sin(t * 2.8 + st.ph);
      if (tw > -0.35) {
        spx(st.x, st.y, 1, 1, st.col);
        if (st.big && tw > 0.25) {
          spx(st.x - 2, st.y, 5, 1, "rgba(255, 250, 225, 0.55)");
          spx(st.x, st.y - 2, 1, 5, "rgba(255, 250, 225, 0.55)");
          spx(st.x - 1, st.y, 3, 1, "#ffffff");
          spx(st.x, st.y - 1, 1, 3, "#ffffff");
        }
      }
    }

    // Glowing silver-tailed winter comet streaking smoothly across the eyepiece!
    const cometPhase = (t * 0.22) % 1;
    const cmX = Math.floor(82 + cometPhase * 92);
    const cmY = Math.floor(26 + cometPhase * 34);
    if (Math.hypot(cmX - cx, cmY - cy) < rad - 6) {
      for (let k = 1; k <= 12; k++) {
        const a = Math.max(0, 0.7 - k * 0.055);
        spx(cmX - k * 2, cmY - Math.floor(k * 0.75), 2, 2, `rgba(215, 244, 255, ${a.toFixed(2)})`);
      }
      drawSoftGlow(cmX, cmY, 7, "rgba(255, 248, 210, 0.45)");
      spx(cmX - 1, cmY - 1, 3, 3, "#ffffff");
    }

    // Distant moonlit snow-capped alpine peaks silhouette along bottom of lens
    for (let x = 64; x <= 192; x += 2) {
      const mh = Math.floor(110 - Math.abs(Math.sin(x * 0.045) * 14) - Math.cos(x * 0.11) * 5);
      spx(x, mh, 2, 140 - mh, "#0b1429");
      if (mh < 103) spx(x, mh, 2, 2, "#8db8e0");
    }

    // Subtle brass crosshair & circular telescope vignette mask!
    for (let y = 0; y < VIEW_H; y += 2) {
      for (let x = 0; x < VIEW_W; x += 2) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > rad + 4) spx(x, y, 2, 2, "#07060d");
        else if (d > rad) spx(x, y, 2, 2, "#b5843c"); // ornate brass lens rim!
        else if (d > rad - 2) spx(x, y, 2, 2, PAL.gold);
      }
    }
    // Delicate brass tick marks on lens edges
    spx(cx - rad + 2, cy, 8, 1, "rgba(255, 217, 120, 0.45)");
    spx(cx + rad - 10, cy, 8, 1, "rgba(255, 217, 120, 0.45)");
    spx(cx, cy - rad + 2, 1, 8, "rgba(255, 217, 120, 0.45)");
    spx(cx, cy + rad - 10, 1, 8, "rgba(255, 217, 120, 0.45)");

    ctx.save();
    ctx.font = "8px 'Tiny5', monospace";
    ctx.fillStyle = PAL.gold;
    ctx.fillText("СЕВЕРНОЕ СИЯНИЕ • E / ESC — ЗАКРЫТЬ", 54, 140);
    ctx.restore();
  }

  return {
    name: "ch3_lighthouse",
    worldWidth: WORLD_W,
    clampWalkable,
    getNearestSpot,
    triggerAlarmChime,
    spawnSparkles,
    update,
    render,
    renderSpyglassView,
  };
}
