import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";
import { drawTimofey } from "../entities/npcs.js";

export const CH3_WORLD_W = 1240;

const CH3_WHEEL_MAT = [
  "..kkkkk..",
  ".kgggggk.",
  "kgdkgkdgk",
  "kggkGkggk",
  "kgkGGGkgk",
  "kggkGkggk",
  "kgdkgkdgk",
  ".kgggggk.",
  "..kkkkk..",
];

const SNOW_BELL_MAT = [
  "...kkk...",
  "..ksssk..",
  ".ksGGGsk.",
  ".kgGWGgk.",
  "kgGGWGggk",
  "kgGGGGggk",
  "kgggggggk",
  ".kkkgkkk.",
  "...kkk...",
];

export function createCh3PassScene(getQuest) {
  const WORLD_W = CH3_WORLD_W;

  // Dramatic, scenic alpine climb: flat station platform (0..230, y=128) -> long winding mountain ascent (230..1030, y=128->84) -> summit plateau (1030..1240, y=84)!
  function getGroundY(x) {
    if (x <= 230) return 128;
    if (x >= 1030) return 84;
    const f = (x - 230) / (1030 - 230);
    // Smooth natural S-curve with gentle alpine terrace shelves
    const smooth = f * f * (3 - 2 * f);
    const terrace = Math.sin(f * Math.PI * 3) * 1.4;
    return 128 - smooth * 44 + terrace;
  }

  const stars = Array.from({ length: 240 }, (_, i) => ({
    x: 3 + (((i * 211 + i * i * 17 + 43) >>> 0) % (WORLD_W - 6)),
    y: 2 + (((i * 89 + i * i * 11 + 19) >>> 0) % 62),
    phase: i * 0.59,
    tier: i % 11 === 0 ? 2 : (i % 4 === 0 ? 1 : 0),
  }));

  // Heavy atmospheric 3-layer alpine snowfall (420 flakes!)
  const snow = Array.from({ length: 420 }, (_, i) => ({
    x: Math.random() * WORLD_W,
    y: Math.random() * VIEW_H,
    vx: -11 - Math.random() * 18,
    vy: 17 + Math.random() * 22,
    size: i % 3 === 0 ? 2 : 1,
    bright: i % 2 === 0,
    phase: Math.random() * 6.28,
  }));

  // Floating golden & turquoise fireflies along the long alpine trail
  const fireflies = Array.from({ length: 44 }, (_, i) => {
    const fx = 220 + ((i * 23) % 980);
    return {
      baseX: fx,
      baseY: getGroundY(fx) - 10 - (i % 5) * 6,
      phase: i * 0.9,
      teal: i % 3 === 0,
    };
  });

  // 3 ornate wooden-framed snow bells spaced along the climb
  const bells = [
    { x: 370, swing: 0, ringWave: 0 },
    { x: 640, swing: 0, ringWave: 0 },
    { x: 900, swing: 0, ringWave: 0 },
  ];

  // Warm wooden trail lantern posts along the mountain climb
  const trailLamps = [285, 455, 730, 965];

  const particles = [];
  const footprints = [];
  const lastStepPos = [null, null];

  const benchSeated = [false, false];
  let auroraBoost = 0;
  let vaneSpin = 0;
  let stoneLanternBoost = 0;
  let fogAlpha = 1.0;

  const spots = {
    timofey:      { x: 132,  radius: 30 },
    bell_0:       { x: 370,  radius: 26 },
    weathervane:  { x: 515,  radius: 26 },
    cableCar:     { x: 578,  radius: 28 },
    bell_1:       { x: 640,  radius: 26 },
    bench:        { x: 785,  radius: 28 },
    bell_2:       { x: 900,  radius: 26 },
    stoneLantern: { x: 1010, radius: 26 },
    doorLight:    { x: 1138, radius: 32 },
  };

  function clampWalkable(x, y) {
    const cx = Math.max(24, Math.min(WORLD_W - 26, x));
    const gy = getGroundY(cx);
    return { x: cx, y: Math.max(gy - 4, Math.min(gy + 5, y)) };
  }

  function getNearestSpot(p) {
    let best = null, bestD = Infinity;
    for (const [k, s] of Object.entries(spots)) {
      const sy = getGroundY(s.x);
      const d = Math.hypot(p.x - s.x, p.y - sy);
      if (d <= s.radius && d < bestD) { best = k; bestD = d; }
    }
    return best;
  }

  function spawnBurst(x, y, col, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 12 + Math.random() * 28;
      particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 14,
        col, life: 0.5 + Math.random() * 0.4,
      });
    }
  }

  function ringBell(idx, audio) {
    const b = bells[idx];
    if (!b) return;
    b.swing = 1.6;
    b.ringWave = 1.0;
    auroraBoost = Math.min(1.0, auroraBoost + 0.7);
    const by = getGroundY(b.x) - 18;
    spawnBurst(b.x, by, PAL.gold, 14);
    spawnBurst(b.x, by, PAL.auroraGreen, 8);
    if (audio) audio.mountainEcho(idx);
  }

  function spinWeathervane(audio) {
    vaneSpin = 2.4;
    const vy = getGroundY(515) - 24;
    spawnBurst(515, vy, PAL.ice2, 14);
    if (audio) audio.crystalBell();
  }

  function warmStoneLantern(audio) {
    stoneLanternBoost = 3.5;
    const ly = getGroundY(1010) - 14;
    spawnBurst(1010, ly, PAL.gold, 16);
    if (audio) audio.auroraChime();
  }

  function toggleBenchSit(pIdx, players) {
    benchSeated[pIdx] = !benchSeated[pIdx];
    const pl = players[pIdx];
    if (pl) {
      if (benchSeated[pIdx]) {
        pl.x = 779 + pIdx * 13;
        pl.y = getGroundY(785) - 2;
        pl.dir = 1;
        pl.moving = false;
      } else {
        pl.y = getGroundY(785) + 2;
      }
    }
    return benchSeated[pIdx];
  }

  function isSeated(pIdx) { return Boolean(benchSeated[pIdx]); }
  function resetSit() { benchSeated[0] = false; benchSeated[1] = false; }

  function onSnowballHit(sx, sy, audio) {
    for (let i = 0; i < bells.length; i++) {
      const b = bells[i];
      const by = getGroundY(b.x) - 16;
      if (Math.hypot(sx - b.x, sy - by) < 18) {
        ringBell(i, audio);
        return { hit: "bell", idx: i };
      }
    }
    if (Math.hypot(sx - 515, sy - (getGroundY(515) - 24)) < 16) {
      spinWeathervane(audio);
      return { hit: "vane" };
    }
    return null;
  }

  function update(dt, players) {
    const q = getQuest();
    const targetFog = q.ch3LighthouseLit ? 0.0 : 1.0;
    fogAlpha += (targetFog - fogAlpha) * Math.min(1, dt * 1.4);

    if (auroraBoost > 0) auroraBoost = Math.max(0, auroraBoost - dt * 0.42);
    if (vaneSpin > 0) vaneSpin = Math.max(0, vaneSpin - dt);
    if (stoneLanternBoost > 0) stoneLanternBoost = Math.max(0, stoneLanternBoost - dt);

    for (const b of bells) {
      if (b.swing > 0) b.swing = Math.max(0, b.swing - dt);
      if (b.ringWave > 0) b.ringWave = Math.max(0, b.ringWave - dt * 0.9);
    }

    for (const s of snow) {
      s.x += (s.vx + Math.sin(s.phase + performance.now() * 0.0014) * 4) * dt;
      s.y += s.vy * dt;
      if (s.y > VIEW_H) { s.y = -2; s.x = Math.random() * WORLD_W; }
      if (s.x < 0) s.x += WORLD_W;
      if (s.x >= WORLD_W) s.x -= WORLD_W;
    }

    if (players) {
      players.forEach((p, idx) => {
        if (p.hidden || benchSeated[idx]) return;
        const prev = lastStepPos[idx];
        const dist = prev ? Math.hypot(p.x - prev.x, p.y - prev.y) : 99;
        if (p.moving && dist >= 7) {
          lastStepPos[idx] = { x: p.x, y: p.y };
          footprints.push({ x: p.x, y: p.y, life: 5.5 });
          if (footprints.length > 95) footprints.shift();
        }
      });
    }

    for (let i = footprints.length - 1; i >= 0; i--) {
      footprints[i].life -= dt;
      if (footprints[i].life <= 0) footprints.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 38 * dt; pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
  }

  // ===== MESMERIZING SILKY MULTI-LAYER AURORA BOREALIS (2px fine shimmering curtains!) =====
  function drawSilkyAurora(R, t, camX) {
    const { px } = R;
    const boost = 1 + auroraBoost * 0.45;
    const xStart = Math.max(0, Math.floor(camX) - 8);
    const xEnd = Math.min(WORLD_W, Math.floor(camX) + VIEW_W + 8);

    // 3 vivid, luminous overlapping silk curtains (neon-mint -> emerald-teal -> electric orchid-violet!)
    for (let layer = 0; layer < 3; layer++) {
      const spd = layer === 0 ? 0.62 : (layer === 1 ? -0.44 : 0.35);
      const freq = layer === 0 ? 0.017 : (layer === 1 ? 0.025 : 0.013);
      const baseOff = layer === 0 ? 18 : (layer === 1 ? 26 : 12);
      for (let x = xStart; x < xEnd; x += 2) {
        const w1 = Math.sin(x * freq + t * spd) * 11 + Math.sin(x * freq * 2.1 - t * spd * 1.4) * 5;
        const shimmer = 0.62 + 0.38 * Math.sin(x * 0.075 + t * (2.0 + layer * 0.7));
        const bottomY = Math.floor(baseOff + 28 + w1);
        const curtainH = Math.floor(26 + Math.sin(x * 0.032 + t * 1.0 + layer) * 9);
        const baseA = layer === 0 ? 0.50 : (layer === 1 ? 0.38 : 0.28);
        const alpha = Math.min(0.82, baseA * shimmer * boost);
        if (alpha < 0.06) continue;

        // Radiant glowing mint-emerald lower ribbon
        px(x, bottomY - 3, 2, 3, `rgba(128, 255, 206, ${Math.min(0.92, alpha * 1.25).toFixed(3)})`);
        // Vivid emerald-turquoise core
        px(x, bottomY - Math.floor(curtainH * 0.48), 2, Math.floor(curtainH * 0.48), `rgba(46, 238, 190, ${(alpha * 0.85).toFixed(3)})`);
        // Shimmering cyan-blue mid transition
        px(x, bottomY - Math.floor(curtainH * 0.78), 2, Math.floor(curtainH * 0.34), `rgba(86, 178, 255, ${(alpha * 0.58).toFixed(3)})`);
        // Rich luminous violet-magenta upper veil
        px(x, bottomY - curtainH, 2, Math.floor(curtainH * 0.32), `rgba(196, 110, 255, ${(alpha * 0.48).toFixed(3)})`);
      }
    }
  }

  function drawSnowExpress(R, t) {
    const { px, drawMatrix, drawSoftGlow } = R;
    const wMap = { k: PAL.ink, g: PAL.rac0, d: PAL.rac1, G: PAL.gold };
    px(0, 66, 34, 46, PAL.ink);
    px(1, 67, 32, 44, PAL.navyCoat1);
    px(0, 64, 35, 4, PAL.snowCrisp);
    px(1, 94, 32, 2, PAL.gold);
    px(1, 97, 32, 12, PAL.berry1);
    px(7, 75, 20, 14, PAL.ink);
    px(8, 76, 18, 12, PAL.amber);
    px(9, 77, 16, 10, PAL.gold);
    px(8, 76, 3, 10, PAL.berry0);
    px(23, 76, 3, 10, PAL.berry0);
    px(16, 76, 2, 12, PAL.wood1);
    px(34, 96, 6, 4, PAL.ink);

    px(40, 60, 78, 52, PAL.ink);
    px(41, 61, 76, 50, PAL.navyCoat1);
    px(41, 61, 76, 6, PAL.navyCoat0);
    px(38, 56, 82, 6, PAL.ink);
    px(39, 57, 80, 4, PAL.snowCrisp);
    px(41, 56, 76, 2, "#ffffff");
    px(100, 48, 8, 9, PAL.ink);
    px(101, 49, 6, 7, PAL.rac0);
    px(99, 47, 10, 3, PAL.ink);
    px(100, 48, 8, 1, PAL.gold);
    px(41, 94, 76, 2, PAL.gold);
    px(41, 97, 76, 12, PAL.berry1);
    [47, 69, 91].forEach((wx) => {
      px(wx, 71, 17, 17, PAL.ink);
      px(wx + 1, 72, 15, 15, PAL.amber);
      px(wx + 2, 73, 13, 12, PAL.gold);
      px(wx + 1, 72, 3, 11, PAL.berry0);
      px(wx + 13, 72, 3, 11, PAL.berry0);
      px(wx + 8, 72, 1, 15, PAL.wood1);
      drawSoftGlow(wx + 8, 80, 13, "rgba(255, 217, 120, 0.10)");
    });
    px(116, 79, 6, 8, PAL.ink);
    px(117, 80, 4, 6, PAL.gold);
    px(118, 81, 3, 4, PAL.cream);
    drawSoftGlow(124, 83, 18, "rgba(255, 232, 160, 0.22)");
    [9, 25, 49, 73, 97].forEach((wx) => drawMatrix(CH3_WHEEL_MAT, wx, 109, wMap));
    px(0, 117, 146, 4, PAL.wood0);
    px(0, 118, 146, 2, PAL.wood2);
    for (let i = 0; i < 4; i++) {
      const ph = (t * 0.5 + i * 0.25) % 1;
      drawSoftGlow(104 - ph * 16, 45 - ph * 18, 2 + Math.floor(ph * 3), `rgba(220, 233, 247, ${(0.34 * (1 - ph)).toFixed(2)})`);
    }
  }

  function drawSnowBellFrame(R, b, t) {
    const { px, drawMatrix, drawSoftGlow } = R;
    const bx = b.x;
    const by = Math.floor(getGroundY(bx));
    px(bx - 10, by - 25, 3, 25, PAL.ink);
    px(bx - 9,  by - 24, 1, 23, PAL.wood3);
    px(bx + 7,  by - 25, 3, 25, PAL.ink);
    px(bx + 8,  by - 24, 1, 23, PAL.wood3);
    for (let r = 0; r < 6; r++) {
      const half = 4 + r * 2;
      px(bx - half, by - 31 + r, half * 2, 1, r < 3 ? PAL.snowCrisp : PAL.wood2);
    }
    px(bx - 4, by - 46, 8, 2, "#ffffff");
    const sw = b.swing > 0 ? Math.round(Math.sin(t * 24) * 2.5) : 0;
    drawMatrix(SNOW_BELL_MAT, bx - 4 + sw, by - 23, {
      k: PAL.ink, s: PAL.snowCrisp, g: PAL.amber, G: PAL.gold, W: PAL.cream,
    });
    if (b.ringWave > 0) {
      const rad = Math.floor((1 - b.ringWave) * 28) + 6;
      drawSoftGlow(bx, by - 18, rad, `rgba(255, 224, 130, ${(b.ringWave * 0.25).toFixed(2)})`);
    }
  }

  // ===== GRAND ORNATE STONE SNOW LIGHTHOUSE (Richly detailed cupola, gallery, spiral windows & light beam!) =====
  function drawLighthouseExterior(R, t, lit) {
    const { px, drawSoftGlow } = R;
    const cx = 1138;
    const baseY = Math.floor(getGroundY(cx));

    // Sweeping soft volumetric golden lighthouse beam once lit!
    if (lit) {
      const beamY = baseY - 62;
      const sweep = Math.sin(t * 1.1);
      for (let i = 0; i < 42; i++) {
        const f = i / 41;
        const dx = Math.round((sweep >= 0 ? 1 : -1) * (10 + f * 155));
        const spread = Math.max(3, Math.floor(4 + f * 26));
        const alpha = (1 - f) * 0.19;
        px(cx + dx, beamY - Math.floor(spread / 2), 5, spread, `rgba(255, 234, 155, ${alpha.toFixed(3)})`);
      }
      drawSoftGlow(cx, beamY, 26, "rgba(255, 232, 150, 0.28)");
    }

    // Flared rocky stone foundation plinth
    px(cx - 28, baseY - 5, 56, 8, PAL.ink);
    px(cx - 27, baseY - 4, 54, 6, PAL.stone0);
    px(cx - 25, baseY - 4, 50, 2, PAL.snowCrisp);

    // Tall tapered antique stone masonry tower (52px tall) with rounded stone highlights
    for (let r = 0; r < 52; r++) {
      const f = r / 51;
      const half = Math.round(13 + f * 10);
      const ry = baseY - 52 + r;
      px(cx - half - 1, ry, (half + 1) * 2, 1, PAL.ink);
      px(cx - half, ry, half * 2, 1, r % 6 === 0 ? PAL.stone0 : PAL.stone1);
      if (r % 6 !== 0) {
        // Soft curved cylindrical shading: lighter on left, deeper shadow on right
        px(cx - half + 2, ry, Math.max(3, Math.floor(half * 0.65)), 1, PAL.stone2);
        px(cx + Math.floor(half * 0.45), ry, Math.max(2, Math.floor(half * 0.5)), 1, PAL.stone0);
      }
      if (r % 6 === 3) {
        for (let bx = cx - half + 5; bx < cx + half - 4; bx += 7) px(bx, ry, 1, 3, PAL.stone0);
      }
    }

    // Two glowing round brass-trimmed porthole windows on tower
    [baseY - 39, baseY - 24].forEach((wy) => {
      px(cx - 5, wy - 4, 10, 9, PAL.ink);
      px(cx - 4, wy - 3, 8, 7, PAL.wood2);
      px(cx - 3, wy - 2, 6, 5, PAL.gold);
      px(cx - 2, wy - 1, 2, 2, PAL.cream);
      px(cx, wy - 2, 1, 5, PAL.wood1);
      px(cx - 3, wy, 6, 1, PAL.wood1);
      drawSoftGlow(cx, wy, 12, "rgba(255, 217, 120, 0.14)");
    });

    // Cozy arched stone-and-timber entrance vestibule + snow roof + warm porch lamp
    px(cx - 11, baseY - 17, 22, 18, PAL.ink);
    px(cx - 10, baseY - 16, 20, 16, PAL.wood2);
    px(cx - 6, baseY - 14, 12, 14, PAL.ink);
    px(cx - 5, baseY - 13, 10, 13, PAL.wood1);
    px(cx - 3, baseY - 11, 6, 5, PAL.gold);
    px(cx + 2, baseY - 6, 2, 2, PAL.gold);
    for (let r = 0; r < 6; r++) {
      const hw = 4 + r * 2.2;
      px(cx - hw, baseY - 22 + r, hw * 2, 1, r < 3 ? PAL.snowCrisp : PAL.wood3);
    }

    // Ornate corbeled observation gallery deck & iron balustrade
    px(cx - 17, baseY - 54, 34, 3, PAL.ink);
    px(cx - 16, baseY - 53, 32, 2, PAL.stone2);
    px(cx - 19, baseY - 57, 38, 3, PAL.ink);
    px(cx - 18, baseY - 56, 36, 2, PAL.wood3);
    px(cx - 19, baseY - 62, 38, 2, PAL.ink);
    for (let rx = cx - 18; rx <= cx + 18; rx += 4) px(rx, baseY - 61, 1, 5, PAL.ink);

    // Grand panoramic glass lantern dome with visible faceted Fresnel crystal inside!
    px(cx - 13, baseY - 74, 26, 17, PAL.ink);
    px(cx - 12, baseY - 73, 24, 15, lit ? PAL.amber : PAL.skyLow);
    px(cx - 9,  baseY - 72, 18, 13, lit ? PAL.gold : PAL.skyMid);
    // Faceted central Fresnel lens silhouette
    px(cx - 5, baseY - 71, 10, 11, lit ? PAL.cream : PAL.gold);
    if (lit) px(cx - 3, baseY - 69, 6, 7, "#ffffff");
    // Curved iron glass mullions
    px(cx - 6, baseY - 73, 1, 15, PAL.ink);
    px(cx + 5, baseY - 73, 1, 15, PAL.ink);

    // Ornate rounded copper-and-snow cupola dome + lightning finial spire
    for (let r = 0; r < 9; r++) {
      const f = r / 8;
      const hw = Math.max(2, Math.round(Math.sin(f * Math.PI * 0.5) * 14));
      px(cx - hw - 1, baseY - 82 + r, (hw + 1) * 2, 1, PAL.ink);
      px(cx - hw, baseY - 82 + r, hw * 2, 1, r < 4 ? PAL.snowCrisp : (r < 6 ? PAL.navyCoat1 : PAL.emerald1));
    }
    px(cx - 2, baseY - 85, 4, 3, PAL.gold);
    px(cx - 1, baseY - 88, 2, 4, PAL.gold);
    if (lit) px(cx - 1, baseY - 89, 2, 2, "#ffffff");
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

  function draw(R, t, players, cam, activeIdx, snowballs, snowAim, showHints = true) {
    const { px, drawLushPine, drawSoftGlow } = R;
    const q = getQuest();

    // 1. Deep starry alpine sky + mesmerizing multi-layer silky Aurora Borealis!
    px(0, 0, WORLD_W, 44, PAL.skyTop);
    px(0, 44, WORLD_W, 32, PAL.skyMid);
    px(0, 76, WORLD_W, 42, PAL.skyLow);

    for (const st of stars) {
      const tw = Math.sin(t * 2.2 + st.phase);
      if (st.tier === 2 && tw > 0.35) {
        px(st.x, st.y, 1, 1, "#ffffff");
        px(st.x - 1, st.y, 3, 1, "rgba(220, 233, 247, 0.55)");
        px(st.x, st.y - 1, 1, 3, "rgba(220, 233, 247, 0.55)");
      } else if (tw > -0.2) {
        px(st.x, st.y, 1, 1, st.tier === 1 ? PAL.gold : PAL.snowCrisp);
      }
    }

    drawSilkyAurora(R, t, cam ? cam.x : 0);

    // Distant misty alpine peaks & valley pines
    for (let x = 0; x < WORLD_W; x += 4) {
      const mH = 22 + Math.round(Math.sin(x * 0.013) * 14 + Math.cos(x * 0.031) * 8);
      px(x, 108 - mH, 4, mH + 38, PAL.pineMid);
      if (mH > 28) px(x, 108 - mH, 4, 3, PAL.snowMist);
    }
    for (let px0 = 16; px0 < WORLD_W; px0 += 32) {
      drawLushPine(px0, Math.floor(getGroundY(px0)) - 10, 4 + (px0 % 2), { darkOnly: true, baseHalf: 3, stepW: 3, tierH: 7 });
    }

    // Distant towering snow-capped destination mountain peak (behind the snowy trail & pines!)
    {
      const pkX = 708, pkTopY = 14, pkBaseY = 114;
      const pkH = pkBaseY - pkTopY;
      for (let r = 0; r < pkH; r++) {
        const f = r / Math.max(1, pkH - 1);
        const jag = Math.round(Math.sin(r * 0.42) * 2.2);
        const hw = Math.max(2, Math.round(2 + f * 52) + jag);
        const ry = pkTopY + r;
        px(pkX - hw, ry, hw * 2, 1, "#132242");
        if (f < 0.45) px(pkX - hw, ry, Math.max(2, Math.floor(hw * 0.72)), 1, "#5c7ca8");
        if (f < 0.24) px(pkX - hw, ry, Math.max(2, Math.floor(hw * 0.46)), 1, "#d8ecfc");
      }
      drawSoftGlow(pkX - 4, pkTopY + 12, 8, "rgba(255, 214, 120, 0.28)");
      px(pkX - 7, pkTopY + 10, 6, 4, PAL.wood2);
      px(pkX - 6, pkTopY + 11, 2, 2, PAL.gold);
      if (Math.sin(t * 4) > -0.2) px(pkX + 3, pkTopY + 9, 2, 2, "#ff3b4e");
    }

    // 2. Sculpted Steep Ascending Snowy Mountain Trail + Rocky Cliffside!
    for (let x = 0; x < WORLD_W; x += 2) {
      const gy = Math.floor(getGroundY(x));
      px(x, gy - 7, 2, 7, PAL.snowMist);
      px(x, gy, 2, VIEW_H - gy, PAL.snowCrisp);
      // Stone trail steps carved into the slope every ~38px on the ascent!
      if (x > 250 && x < 1020 && (x % 38) < 10) {
        px(x, gy + 1, 2, 2, PAL.stone2);
      }
      if (x > 250) {
        px(x, gy + 17, 2, VIEW_H - (gy + 17), PAL.snowMist);
        if (x > 360) px(x, gy + 26, 2, VIEW_H - (gy + 26), PAL.stone0);
        if (x > 580) px(x, gy + 36, 2, VIEW_H - (gy + 36), "#252c3d");
      }
    }
    for (const np of [20, 210, 315, 480, 690, 845, 1065, 1218]) {
      drawLushPine(np, Math.floor(getGroundY(np)) - 3, 5, { baseHalf: 4, stepW: 3, tierH: 8 });
    }

    // Warm wooden trail lantern posts along the climb!
    for (const lx of trailLamps) {
      const ly = Math.floor(getGroundY(lx));
      px(lx - 1, ly - 24, 3, 24, PAL.ink);
      px(lx,     ly - 23, 1, 22, PAL.wood2);
      px(lx - 1, ly - 24, 7, 2, PAL.ink);
      px(lx + 3, ly - 22, 5, 6, PAL.ink);
      px(lx + 4, ly - 21, 3, 4, PAL.gold);
      px(lx + 5, ly - 20, 1, 2, PAL.cream);
      const fl = 0.14 + Math.sin(t * 4.2 + lx) * 0.03;
      drawSoftGlow(lx + 5, ly - 19, 14, `rgba(255, 205, 110, ${fl.toFixed(3)})`);
    }

    // 3. Snow Express on platform + Grand Lighthouse on summit
    drawSnowExpress(R, t);
    drawLighthouseExterior(R, t, Boolean(q.ch3LighthouseLit));

    if (q.ch3LighthouseLit) {
      drawSoftGlow(222, 92, 12, "rgba(255, 224, 130, 0.22)");
      px(221, 91, 2, 2, PAL.gold);
      drawSoftGlow(192, 74, 6, "rgba(166, 110, 240, 0.25)");
      px(191, 73, 2, 2, "#ffffff");
    }

    // Vintage Alpine Cable-Car Station (x = 578) with taut catenary cable soaring straight up into a distant snow-capped mountain peak!
    {
      const cx0 = 578;
      const gy0 = Math.floor(getGroundY(cx0));
      const pkX = 708, pkTopY = 14;

      // Smooth sagging catenary steel cable stretching from pulley (578, gy0-46) straight into the distant mountain peak (704, 26)!
      const xA = cx0, yA = gy0 - 46;
      const xB = pkX - 4, yB = pkTopY + 12;
      const cMx = (xA + xB) / 2, cMy = (yA + yB) / 2 + 12;
      for (let i = 0; i <= 56; i++) {
        const u = i / 56, inv = 1 - u;
        const lx = Math.round(inv * inv * xA + 2 * inv * u * cMx + u * u * xB);
        const ly = Math.round(inv * inv * yA + 2 * inv * u * cMy + u * u * yB);
        px(lx, ly, 2, 1, "#2a3347");
        px(lx, ly + 1, 2, 1, "#627394");
      }

      // Sloped A-frame timber pulley gantry + arched snowy cap
      for (let r = 0; r < 48; r++) {
        const spread = Math.floor((r / 47) * 5);
        px(cx0 - 11 - spread, gy0 - 48 + r, 3, 1, PAL.ink);
        px(cx0 - 10 - spread, gy0 - 48 + r, 2, 1, PAL.wood2);
        px(cx0 + 8 + spread, gy0 - 48 + r, 3, 1, PAL.ink);
        px(cx0 + 9 + spread, gy0 - 48 + r, 2, 1, PAL.wood2);
      }
      px(cx0 - 16, gy0 - 52, 32, 4, PAL.ink);
      px(cx0 - 15, gy0 - 51, 30, 2, PAL.wood1);
      px(cx0 - 17, gy0 - 54, 34, 3, PAL.snowCrisp);
      px(cx0 - 14, gy0 - 55, 28, 1, "#ffffff");
      // Circular iron pulley wheel
      for (let dy = -3; dy <= 3; dy++) {
        const hw = Math.floor(Math.sqrt(Math.max(0, 9 - dy * dy)));
        px(cx0 - hw, gy0 - 46 + dy, hw * 2 + 1, 1, PAL.ink);
      }
      for (let dy = -2; dy <= 2; dy++) {
        const hw = Math.floor(Math.sqrt(Math.max(0, 4 - dy * dy)));
        px(cx0 - hw, gy0 - 46 + dy, hw * 2 + 1, 1, "#627394");
      }
      px(cx0 - 1, gy0 - 47, 2, 2, PAL.gold);

      // Warm hanging station lantern on the gantry beam
      drawSoftGlow(cx0 + 15, gy0 - 46, 10, "rgba(255, 214, 120, 0.28)");
      px(cx0 + 14, gy0 - 50, 4, 5, PAL.ink);
      px(cx0 + 15, gy0 - 49, 2, 3, PAL.gold);
      // Large, richly detailed swaying vintage gondola cabin (34x30px, 3 arched glowing windows + crest + icicles!)
      const sw = Math.round(Math.sin(t * 1.9) * 1.2);
      const gx = cx0 - 17 + sw, gy = gy0 - 37;
      px(gx + 16, gy0 - 44, 2, 8, PAL.ink);
      px(gx + 17, gy0 - 44, 1, 8, "#8596b3");
      px(gx + 12, gy - 5, 10, 3, PAL.ink);
      px(gx + 13, gy - 4, 8, 1, "#627394");
      // Arched snow-capped roof & tiny icicles
      px(gx + 3, gy - 4, 28, 2, "#ffffff");
      px(gx - 2, gy - 2, 38, 4, PAL.ink);
      px(gx - 1, gy - 1, 36, 2, PAL.snowCrisp);
      px(gx, gy + 2, 2, 3, PAL.ice1);
      px(gx + 32, gy + 2, 2, 3, PAL.ice1);
      // Oak upper cabin + crimson lower skirt + brass belt & gold crest
      px(gx, gy + 2, 34, 28, PAL.ink);
      px(gx + 2, gy + 30, 30, 2, PAL.ink);
      px(gx + 1, gy + 3, 32, 14, PAL.wood2);
      px(gx + 1, gy + 17, 32, 12, PAL.berry1);
      px(gx + 2, gy + 29, 30, 2, PAL.berry0);
      px(gx + 1, gy + 16, 32, 2, PAL.gold);
      px(gx + 14, gy + 20, 6, 5, PAL.ink);
      px(gx + 15, gy + 21, 4, 3, PAL.gold);
      // 3 glowing arched windows with burgundy curtains
      for (let wi = 0; wi < 3; wi++) {
        const wx0 = gx + 3 + wi * 10;
        px(wx0 + 1, gy + 4, 6, 1, PAL.ink);
        px(wx0, gy + 5, 8, 10, PAL.ink);
        px(wx0 + 1, gy + 5, 6, 9, "#ffce66");
        px(wx0 + 2, gy + 6, 4, 4, "#fff4c2");
        px(wx0 + 1, gy + 5, 1, 5, PAL.berry1);
        px(wx0 + 6, gy + 5, 1, 5, PAL.berry1);
      }
      drawSoftGlow(gx + 17, gy + 11, 16, "rgba(255, 214, 120, 0.25)");
    }

    // 4. Trail props: 3 Snow Bells, Weathervane, Scenic Bench, Stone Lantern
    for (const b of bells) drawSnowBellFrame(R, b, t);

    const vy = Math.floor(getGroundY(515));
    px(514, vy - 26, 3, 26, PAL.ink);
    px(515, vy - 25, 1, 24, PAL.wood3);
    const vSp = vaneSpin > 0 ? Math.sin(t * 26) : Math.sin(t * 1.4) * 0.3;
    const vw = Math.max(2, Math.round(Math.abs(vSp) * 10));
    px(515 - Math.floor(vw / 2), vy - 26, vw, 2, PAL.gold);
    px(514, vy - 29, 3, 7, PAL.ice2);
    if (vaneSpin > 0) drawSoftGlow(515, vy - 26, 9, "rgba(199, 233, 255, 0.28)");

    // Scenic lookout bench overlooking the aurora valley (x = 785)
    const bny = Math.floor(getGroundY(785));
    px(769, bny - 12, 32, 4, PAL.ink);
    px(770, bny - 11, 30, 2, PAL.wood3);
    px(772, bny - 13, 12, 2, PAL.snowCrisp);
    px(769, bny - 7, 32, 4, PAL.ink);
    px(770, bny - 6, 30, 2, PAL.wood2);
    px(772, bny - 3, 3, 5, PAL.ink);
    px(795, bny - 3, 3, 5, PAL.ink);

    // Carved stone trail lantern near summit (x = 1010)
    const sly = Math.floor(getGroundY(1010));
    px(1005, sly - 16, 11, 16, PAL.ink);
    px(1006, sly - 15, 9, 14, PAL.stone1);
    px(1004, sly - 19, 13, 3, PAL.snowCrisp);
    px(1007, sly - 13, 7, 6, PAL.ink);
    px(1008, sly - 12, 5, 4, stoneLanternBoost > 0 ? "#ffffff" : PAL.gold);
    const lRad = stoneLanternBoost > 0 ? 22 : 13;
    drawSoftGlow(1010, sly - 10, lRad, `rgba(255, 217, 120, ${(stoneLanternBoost > 0 ? 0.30 : 0.16).toFixed(2)})`);

    for (const fp of footprints) {
      const a = Math.min(0.55, fp.life / 4.2);
      px(fp.x - 1, fp.y, 3, 2, `rgba(110, 142, 180, ${a.toFixed(2)})`);
    }

    const drawables = [{ y: 126, fn: () => drawTimofey(R, 124, 99, t, false) }];
    players.forEach((pl) => {
      if (!pl.hidden) drawables.push({ y: pl.y, fn: () => drawPlayer(R, pl, t, 0) });
    });
    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) d.fn();

    if (fogAlpha > 0.03) {
      for (let i = 0; i < 6; i++) {
        const fx = 152 + i * 24 + Math.sin(t * 0.8 + i) * 6;
        const fy = 98 + (i % 2) * 14;
        drawSoftGlow(fx, fy, 26, `rgba(232, 242, 255, ${(0.28 * fogAlpha).toFixed(3)})`);
        drawSoftGlow(fx + 6, fy + 4, 16, `rgba(255, 255, 255, ${(0.24 * fogAlpha).toFixed(3)})`);
      }
    }

    for (const ff of fireflies) {
      const fx = ff.baseX + Math.sin(t * 1.4 + ff.phase) * 7;
      const fy = ff.baseY + Math.cos(t * 1.9 + ff.phase) * 4;
      const col = ff.teal ? PAL.auroraTeal : PAL.gold;
      const glow = ff.teal ? "rgba(56, 200, 216, 0.22)" : "rgba(255, 217, 120, 0.22)";
      drawSoftGlow(fx, fy, 4, glow);
      px(fx, fy, 2, 2, col);
    }

    if (snowAim && snowAim.holding) {
      const p = players[activeIdx];
      if (p && !p.hidden) {
        const ox = p.x + (snowAim.vx >= 0 ? 7 : -7);
        const oy = p.y - 17;
        for (let i = 1; i <= 7; i++) {
          const st = i * 0.085;
          const ax = ox + snowAim.vx * st;
          const ay = oy + snowAim.vy * st + 0.5 * 95 * st * st;
          px(ax - 1, ay - 1, 2, 2, i % 2 === 0 ? PAL.gold : "#ffffff");
        }
      }
    }
    if (snowballs) {
      for (const sb of snowballs) {
        px(sb.x - 2, sb.y - 2, 4, 4, PAL.ink);
        px(sb.x - 1, sb.y - 1, 2, 2, "#ffffff");
      }
    }

    for (const pt of particles) px(pt.x, pt.y, 2, 2, pt.col);
    for (const s of snow) px(s.x, s.y, s.size, s.size, s.bright ? "#ffffff" : PAL.snowCrisp);

    if (showHints && players[activeIdx] && !players[activeIdx].hidden) {
      const near = getNearestSpot(players[activeIdx]);
      if (near && spots[near]) {
        const sx = spots[near].x;
        const sy = Math.floor(getGroundY(sx)) - (near === "bench" ? 54 : (near === "cableCar" ? 70 : 38));
        drawInteractHint(R, sx, sy, t);
      }
    }
  }

  return {
    worldWidth: WORLD_W,
    getGroundY,
    clampWalkable,
    getNearestSpot,
    spawnBurst,
    ringBell,
    spinWeathervane,
    warmStoneLantern,
    toggleBenchSit,
    isSeated,
    resetSit,
    onSnowballHit, getNpcHitboxes: () => [{ key: 'timofey', x: 92, y: 112, r: 14 }],
    update,
    draw,
  };
}
