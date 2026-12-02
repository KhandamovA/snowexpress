import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";
import { drawTimofey, drawParych, drawYuzu, drawBabyCapy } from "../entities/npcs.js";

export const CH5_WORLD_W = 1540;

const CH5_WHEEL_MAT = [
  "..kkkk..",
  ".kddddk.",
  "kdggggdk",
  "kdgkkggk",
  "kdggggdk",
  ".kddddk.",
  "..kkkk..",
];

// Rounded Japanese Paper Lantern (Chochin) matrices inspired by pixel-art chochin reference (NO squares!)

// 3 handcrafted detailed pixel-art winter spruce/fir bough matrices (inspired by pixel spruce sprite sheets!)
const CH5_BOUGH_WIDE = [
  "............kkkkkk..kkkkkk............",
  "..........kkSSSSSSkkSSSSSSkk..........",
  "........kkSSssSSssSSssSSssSSkk........",
  "......kkSssEEEEssSSSSssEEEEssSkk......",
  "....kkSssEEeeeeEEssssEEeeeeEEssSkk....",
  "..kkssEEeeeddddeeEEEEeeddddeeeEEsskk..",
  ".kSSsEEeeddddddddeeeeddddddddeeEEsSSk.",
  "kSsEEeeddddd000dddddddd000dddddeeEEsSk",
  "kEEeeddd0000k0000dddd0000k0000dddeeEEk",
  ".kkdd000kk..k000kkddkk000k..kk000ddkk.",
  "...kkkkk.....kkkk.kk.kkkk.....kkkkk...",
];

const CH5_BOUGH_FLUFFY = [
  ".........kkkkk....kkkkk.........",
  ".......kkSSSSSkkkkSSSSSkk.......",
  ".....kkSSssSSSSSSssSSSSSSkk.....",
  "....kSSsEEEEssSSssEEEEssSSk.....",
  "..kkSsEEeeeeEEssEEeeeeEEsSkk....",
  ".kSSsEEeeddddeeeeEeeddddeEEsSk..",
  "kSssEEeddd000dddd000dddddeEEssSk",
  "kEEeedd0000dd0000dd0000dddeeEEEk",
  ".kdd000kk00kk0000kk00kk000ddkk..",
  "..kkkk...kk..kkkk..kk...kkkk....",
];

const CH5_BOUGH_NARROW = [
  "......kkkk..kkkk......",
  "....kkSSSSkkSSSSkk....",
  "...kSSssSSssSSssSSk...",
  "..kSsEEeeSssSeeEEsSk..",
  ".kSsEeeddeeeeddeeEsSk.",
  "kEEedd000dddd000dddeEk",
  "kdd000k00dddd00k000ddk",
  ".kkkk..kkddddkk..kkkk.",
];

const CH5_LANTERN_MID_MAT = [
  "..kkk..",
  ".krrrk.",
  "krooork",
  "koYYYok",
  "koYwyok",
  "krooork",
  ".krrrk.",
  "..kkk..",
  "...g...",
];

const CH5_LANTERN_BIG_MAT = [
  "...kkkk...",
  "..kddddk..",
  ".krrrrrrk.",
  "krroooorrk",
  "kooYYYYook",
  "koYYwwYYok",
  "koYYYYYYok",
  "krooYYoork",
  ".krrrrrrk.",
  "..kddddk..",
  "...kkkk...",
  "....gg....",
  "....gg....",
];

export function createCh5SpringsScene(getQuest) {
  const WORLD_W = CH5_WORLD_W;

  const stars = Array.from({ length: 96 }, (_, i) => ({
    x: (i * 53 + 17) % WORLD_W,
    y: 3 + ((i * 23) % 34),
    tw: (i * 1.3) % 6.28,
    col: i % 5 === 0 ? PAL.gold : (i % 3 === 0 ? PAL.ice1 : PAL.cream),
  }));

  // 3-PLANE FLOATING ROUNDED PAPER LANTERNS!
  const backLanterns = Array.from({ length: 24 }, (_, i) => ({
    x: (i * 62 + 18) % WORLD_W,
    y: 12 + ((i * 19) % 48),
    vy: -2.0 - (i % 3) * 0.7,
    vx: 1.4 + (i % 3) * 0.5,
    ph: i * 0.9,
  }));
  const midLanterns = Array.from({ length: 18 }, (_, i) => ({
    x: (i * 84 + 28) % WORLD_W,
    y: 16 + ((i * 25) % 64),
    vy: -3.6 - (i % 4) * 0.7,
    vx: 1.9 - (i % 2) * 1.1,
    ph: i * 1.4,
  }));
  const frontLanterns = Array.from({ length: 9 }, (_, i) => ({
    x: (i * 164 + 42) % WORLD_W,
    y: 14 + ((i * 29) % 72),
    vy: -5.0 - (i % 3) * 0.9,
    vx: -2.1 + (i % 3) * 1.4,
    ph: i * 1.9,
  }));

  const snow = Array.from({ length: 210 }, (_, i) => ({
    x: (i * 67) % WORLD_W,
    y: (i * 39) % VIEW_H,
    vx: -6 - (i % 4) * 2.2,
    vy: 12 + (i % 4) * 4.5,
    sz: i % 8 === 0 ? 2 : 1,
    ph: (i * 0.7) % 6.28,
  }));

  const steamPuffs = Array.from({ length: 58 }, (_, i) => ({
    x: 520 + ((i * 37) % 660),
    y: 94 + ((i * 17) % 22),
    vy: -7 - (i % 4) * 2.2,
    life: (i * 0.37) % 2.4,
    maxLife: 2.4,
  }));

  const footprints = [];
  const particles = [];
  const smoke = [];
  let smokeAcc = 0;
  let clackT = 0;
  let bellPulseT = 0;
  let emaSwayT = 0;
  let snowCapyBuilt = false;

  const bathSeated = [false, false];
  const benchSeated = [false, false];

  const spots = {
    timofey:         { x: 128,  y: 124, radius: 30 },
    skyLanternStand: { x: 292,  y: 124, radius: 26 },
    parych:          { x: 405,  y: 124, radius: 32 },
    mandarinBowl:    { x: 468,  y: 124, radius: 22 },
    emaBoard:        { x: 500,  y: 124, radius: 22 },
    pineMandarin:    { x: 656,  y: 124, radius: 30 },
    fountain:        { x: 758,  y: 124, radius: 28 },
    chuteMandarin:   { x: 878,  y: 124, radius: 28 },
    spaBell:         { x: 972,  y: 124, radius: 26 },
    bathSpot:        { x: 1032, y: 124, radius: 28 },
    yuzu:            { x: 1105, y: 124, radius: 34 },
    bench:           { x: 1218, y: 124, radius: 24 },
    snowCapy:        { x: 1274, y: 124, radius: 24 },
    babyCapy:        { x: 1354, y: 124, radius: 32 },
    noFace:          { x: 1468, y: 124, radius: 30 },
  };

  // Exact bridge deck elevation so players walk smoothly OVER the red arched bridge, NEVER through water!
  function getGroundY(x) {
    if (x >= 522 && x <= 628) {
      const f = (x - 522) / 106;
      return 124 - Math.round(Math.sin(f * Math.PI) * 9);
    }
    return 124;
  }

  function clampWalkable(x, y) {
    const cx = Math.max(22, Math.min(WORLD_W - 22, x));
    if (cx >= 522 && cx <= 628) {
      const gy = getGroundY(cx);
      return { x: cx, y: Math.max(gy - 4, Math.min(gy + 2, y)) };
    }
    return { x: cx, y: Math.max(118, Math.min(129, y)) };
  }

  function getNearestSpot(p) {
    if (!p) return null;
    let best = null, bestD = Infinity;
    for (const [k, s] of Object.entries(spots)) {
      const d = Math.hypot(p.x - s.x, p.y - s.y);
      if (d < s.radius && d < bestD) { best = k; bestD = d; }
    }
    return best;
  }

  function spawnBurst(x, y, col = PAL.gold, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 14 + Math.random() * 26;
      particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 12,
        life: 0.45 + Math.random() * 0.35, col,
      });
    }
  }

  function launchSkyLantern(x, y) {
    frontLanterns.push({
      x, y: y - 16,
      vy: -7.5, vx: 1.8 - Math.random() * 3.6,
      ph: Math.random() * 6.28,
    });
    if (frontLanterns.length > 18) frontLanterns.shift();
    spawnBurst(x, y - 14, PAL.gold, 14);
  }

  function triggerEmaSway() {
    emaSwayT = 1.4;
    spawnBurst(500, 96, PAL.gold, 10);
  }

  function triggerFountain() {
    clackT = 1.5;
    spawnBurst(758, 104, "#9be8e8", 14);
  }

  function triggerSpaBell() {
    bellPulseT = 2.2;
    spawnBurst(972, 86, PAL.gold, 18);
  }

  function buildSnowCapy() {
    snowCapyBuilt = true;
    spawnBurst(1274, 108, PAL.snowCrisp, 16);
  }

  function isInBath(pIdx) { return Boolean(bathSeated[pIdx]); }
  function isBenchSeated(pIdx) { return Boolean(benchSeated[pIdx]); }
  function isLocked(pIdx) { return Boolean(bathSeated[pIdx] || benchSeated[pIdx]); }

  function setBathState(pIdx, val, players) {
    if (val && benchSeated[pIdx]) benchSeated[pIdx] = false;
    bathSeated[pIdx] = Boolean(val);
    const pl = players[pIdx];
    if (pl) {
      if (bathSeated[pIdx]) {
        pl.x = pIdx === 0 ? 1048 : 1074;
        pl.y = 118;
        pl.inBath = true;
        pl.seated = false;
        pl.moving = false;
        spawnBurst(pl.x, 112, "#b8f2f2", 10);
      } else {
        pl.inBath = false;
        pl.y = 124;
        pl.x = pIdx === 0 ? 1024 : 1034;
      }
    }
    return bathSeated[pIdx];
  }

  function toggleBath(pIdx, players, alsoOther = false) {
    const next = !bathSeated[pIdx];
    setBathState(pIdx, next, players);
    if (alsoOther) setBathState(1 - pIdx, next, players);
    return next;
  }

  function toggleBench(pIdx, players) {
    if (bathSeated[pIdx]) setBathState(pIdx, false, players);
    benchSeated[pIdx] = !benchSeated[pIdx];
    const pl = players[pIdx];
    if (pl) {
      if (benchSeated[pIdx]) {
        pl.x = pIdx === 0 ? 1212 : 1224;
        pl.y = 110;
        pl.seated = true;
        pl.moving = false;
      } else {
        pl.seated = false;
        pl.y = 124;
      }
    }
    return benchSeated[pIdx];
  }

  function resetActivities(players) {
    bathSeated[0] = false; bathSeated[1] = false;
    benchSeated[0] = false; benchSeated[1] = false;
    if (players) {
      for (const pl of players) { pl.inBath = false; pl.seated = false; }
    }
  }

  function onSnowballHit(sx, sy, audio) {
    const q = getQuest();
    if (Math.hypot(sx - 656, sy - 68) < 25) {
      spawnBurst(656, 68, "#ffb84d", 16);
      if (audio) audio.targetDing(true);
      if (!q.ch5Mandarin1) return { hit: "pine_mandarin" };
      return { hit: "pine" };
    }
    return null;
  }

  function update(dt, players) {
    if (clackT > 0) clackT = Math.max(0, clackT - dt);
    if (bellPulseT > 0) bellPulseT = Math.max(0, bellPulseT - dt);
    if (emaSwayT > 0) emaSwayT = Math.max(0, emaSwayT - dt);

    for (const arr of [backLanterns, midLanterns, frontLanterns]) {
      for (const l of arr) {
        l.ph += dt * 1.7;
        l.x += (l.vx + Math.sin(l.ph) * 2.5) * dt;
        l.y += l.vy * dt;
        if (l.y < -16) { l.y = 104 + Math.random() * 14; l.x = (l.x + 180) % WORLD_W; }
        if (l.x < 0) l.x += WORLD_W;
        if (l.x > WORLD_W) l.x -= WORLD_W;
      }
    }

    for (const s of snow) {
      s.ph += dt * 1.3;
      s.x += (s.vx + Math.sin(s.ph) * 3) * dt;
      s.y += s.vy * dt;
      if (s.x < 0) s.x += WORLD_W;
      if (s.y > VIEW_H) { s.y = -2; s.x = Math.random() * WORLD_W; }
    }

    for (const st of steamPuffs) {
      st.life += dt;
      st.y += st.vy * dt;
      st.x += Math.sin(st.life * 2.5) * 4 * dt;
      if (st.life >= st.maxLife) {
        st.life = 0;
        st.y = 108 + Math.random() * 8;
        st.x = 530 + Math.random() * 640;
      }
    }

    smokeAcc += dt;
    if (smokeAcc > 0.42) {
      smokeAcc = 0;
      smoke.push({ x: 104, y: 51, vx: -5, vy: -10, life: 1.7 });
      smoke.push({ x: 438, y: 56, vx: -3, vy: -9, life: 1.6 });
    }
    for (let i = smoke.length - 1; i >= 0; i--) {
      const sm = smoke[i];
      sm.x += sm.vx * dt; sm.y += sm.vy * dt; sm.life -= dt;
      if (sm.life <= 0) smoke.splice(i, 1);
    }

    for (let i = 0; i < players.length; i++) {
      const pl = players[i];
      if (!pl) continue;
      pl.inBath = Boolean(bathSeated[i]);
      if (pl.inBath && Math.random() < dt * 2.6) {
        particles.push({ x: pl.x + (Math.random() - 0.5) * 8, y: pl.y - 24, vx: (Math.random() - 0.5) * 6, vy: -10, life: 0.9, col: PAL.berry2 });
      }
      if (pl.moving && !pl.inBath && Math.random() < dt * 7) {
        footprints.push({ x: Math.floor(pl.x), y: Math.floor(pl.y) + 1, life: 8 });
      }
    }
    for (let i = footprints.length - 1; i >= 0; i--) {
      footprints[i].life -= dt;
      if (footprints[i].life <= 0) footprints.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
  }

  function drawInteractHint(R, x, y, t) {
    const { px } = R;
    const bob = Math.round(Math.sin(t * 5) * 1.4);
    const rx = Math.floor(x) - 6, ry = Math.floor(y) + bob;
    px(rx, ry, 12, 10, PAL.ink);
    px(rx + 1, ry + 1, 10, 8, PAL.gold);
    px(rx + 2, ry + 2, 8, 6, PAL.wood0);
    px(rx + 4, ry + 3, 4, 1, PAL.gold);
    px(rx + 4, ry + 5, 3, 1, PAL.gold);
    px(rx + 4, ry + 7, 4, 1, PAL.gold);
    px(rx + 4, ry + 3, 1, 5, PAL.gold);
  }

  // MASSIVE HANDCRAFTED VARIED ANCIENT SNOW-COVERED FIRS (3 distinct styles & palettes, tops past y=0!)
  function drawAncientFir(R, cx, style = 0) {
    const { px, drawMatrix } = R;
    const isFar = style === 2;
    const trunkW = style === 0 ? 16 : (style === 1 ? 12 : 8);
    const bark0 = isFar ? "#17141d" : "#241715";
    const bark1 = isFar ? "#241e2b" : "#3d2720";
    const barkHi = isFar ? "#31293a" : "#593b2f";

    // Flared gnarly ancient trunk roots & textured bark rising straight past y=0!
    const tx = cx - Math.floor(trunkW / 2);
    px(tx, -14, trunkW, 126, bark0);
    px(tx + 2, -14, Math.max(3, trunkW - 5), 126, bark1);
    px(tx + 3, -14, Math.max(2, Math.floor(trunkW / 4)), 126, barkHi);
    // Flared snowy roots gripping the ground
    px(tx - 3, 105, trunkW + 6, 7, bark0);
    px(tx - 1, 106, trunkW + 2, 5, bark1);
    px(tx - 4, 109, 5, 3, PAL.snowMist);
    px(tx + trunkW - 1, 109, 5, 3, PAL.snowMist);
    // Vertical bark ridges
    for (let ry = 2; ry < 104; ry += 12) {
      px(tx + 2 + ((cx + ry) % Math.max(2, trunkW - 4)), ry, 1, 6, bark0);
    }

    const pal = style === 0 ? {
      k: "#0a1721", 0: "#0c242b", d: "#13363a", e: "#1d4f49", E: "#2b6b5c",
      s: "#bfd8f0", S: "#f2f8ff",
    } : (style === 1 ? {
      k: "#0b1a26", 0: "#0f2b36", d: "#17424a", e: "#235c5c", E: "#33786e",
      s: "#b5d0eb", S: "#eaf4ff",
    } : {
      k: "#0c1829", 0: "#102438", d: "#16334a", e: "#1f445c", E: "#2a5770",
      s: "#8ca8c7", S: "#b8d2eb",
    });

    // Stack varied handcrafted pixel-art bough matrices asymmetrically from y=-10 down to y=84!
    const step = style === 0 ? 15 : (style === 1 ? 13 : 12);
    let tier = 0;
    for (let by = -10 + style * 3; by <= 82; by += step) {
      const flip = ((cx + tier) % 2) === 1;
      const jitterX = (((cx * 3 + tier * 7) % 5) - 2);
      const mat = style === 0
        ? (tier % 2 === 0 ? CH5_BOUGH_WIDE : CH5_BOUGH_FLUFFY)
        : (style === 1 ? (tier % 3 === 0 ? CH5_BOUGH_WIDE : CH5_BOUGH_FLUFFY) : CH5_BOUGH_NARROW);
      const halfW = Math.floor(mat[0].length / 2);
      drawMatrix(mat, cx - halfW + jitterX, by, pal, flip);
      // Extra wide overhanging lower boughs on colossal style-0 firs!
      if (style === 0 && by >= 20 && by <= 72 && tier % 2 === 0) {
        drawMatrix(CH5_BOUGH_NARROW, cx - halfW - 9, by + 3, pal, false);
        drawMatrix(CH5_BOUGH_NARROW, cx + halfW - 13, by + 4, pal, true);
      }
      tier++;
    }
  }

  function drawTrainOnLeft(R) {
    const { px, drawMatrix, drawSoftGlow } = R;
    px(0, 113, 165, 3, "#4c3932");
    for (let x = 4; x < 162; x += 12) px(x, 115, 5, 2, PAL.wood0);
    px(0, 62, 34, 46, PAL.ink);
    px(0, 63, 33, 28, PAL.navyCoat1);
    px(0, 91, 33, 16, PAL.berry1);
    px(0, 90, 33, 2, PAL.gold);
    px(0, 60, 35, 4, PAL.snowCrisp);
    px(8, 70, 18, 15, PAL.ink); px(9, 71, 16, 13, PAL.gold); px(16, 71, 2, 13, PAL.wood2);

    const vx = 38;
    px(vx, 58, 82, 50, PAL.ink);
    px(vx + 1, 59, 80, 30, PAL.navyCoat1);
    px(vx + 1, 89, 80, 18, PAL.berry1);
    px(vx + 1, 88, 80, 2, PAL.gold);
    px(vx - 1, 56, 84, 4, PAL.snowCrisp);
    px(vx + 64, 49, 7, 9, PAL.ink); px(vx + 65, 50, 5, 7, "#3a3e54"); px(vx + 63, 48, 9, 2, PAL.snowCrisp);
    for (let i = 0; i < 3; i++) {
      const wx = vx + 8 + i * 23;
      px(wx, 67, 17, 16, PAL.ink); px(wx + 1, 68, 15, 14, PAL.gold); px(wx + 2, 69, 13, 12, PAL.cream);
      px(wx + 1, 68, 4, 10, PAL.berry1); px(wx + 12, 68, 4, 10, PAL.berry1); px(wx + 8, 68, 1, 14, PAL.wood2);
    }
    const wheelPal = { k: PAL.ink, d: "#33384a", g: PAL.gold };
    for (const wx of [8, 25, vx + 11, vx + 36, vx + 60]) drawMatrix(CH5_WHEEL_MAT, wx, 107, wheelPal);
    drawSoftGlow(vx + 81, 80, 14, "rgba(255, 217, 120, 0.16)");
    px(vx + 80, 77, 4, 6, PAL.ink); px(vx + 81, 78, 2, 4, PAL.gold);
  }

  function drawGinzanRyokan(R, x, y, w, h, t) {
    const { px, drawSoftGlow } = R;
    px(x - 2, y + h - 8, w + 4, 10, "#3a4559");
    for (let sx = x; sx < x + w; sx += 8) {
      px(sx, y + h - 7, 6, 4, "#54637a");
      px(sx + 3, y + h - 3, 6, 3, "#47556b");
    }
    px(x, y, w, h - 7, PAL.ink);
    px(x + 1, y + 1, w - 2, h - 9, "#3d251e");
    px(x + 2, y + 3, w - 4, 14, "#59382a");
    for (let tx = x + 6; tx < x + w - 4; tx += 14) px(tx, y + 1, 2, h - 9, "#261613");
    px(x - 3, y + 17, w + 6, 4, PAL.ink);
    px(x - 2, y + 18, w + 4, 2, PAL.wood2);
    for (let rx = x; rx < x + w; rx += 5) px(rx, y + 14, 1, 4, PAL.wood3);
    px(x - 2, y + 14, w + 4, 1, PAL.wood3);

    for (let i = 0; i < 11; i++) {
      const rw = w + 16 - i * 4;
      const rx = x - 8 + i * 2;
      px(rx, y - i, rw, 2, i < 2 ? "#252938" : (i === 2 ? "#b4cde6" : PAL.snowCrisp));
    }
    for (const wy of [y + 4, y + 22]) {
      for (let wx = x + 7; wx < x + w - 13; wx += 18) {
        px(wx, wy, 12, 10, PAL.ink);
        px(wx + 1, wy + 1, 10, 8, "#ffcb6b");
        px(wx + 2, wy + 2, 8, 6, "#fff0c2");
        px(wx + 5, wy + 1, 1, 8, "#523222");
        px(wx + 1, wy + 4, 10, 1, "#523222");
        drawSoftGlow(wx + 6, wy + 5, 11, "rgba(255, 207, 112, 0.13)");
      }
    }
    for (const lx of [x + 4, x + w - 8]) {
      const sway = Math.sin(t * 2.5 + lx) > 0.3 ? 1 : 0;
      px(lx + sway, y + 2, 4, 6, PAL.ink);
      px(lx + 1 + sway, y + 3, 2, 4, PAL.berry2);
      px(lx + 1 + sway, y + 4, 2, 2, PAL.gold);
      drawSoftGlow(lx + 2 + sway, y + 5, 8, "rgba(255, 148, 86, 0.16)");
    }
  }

  // FIXED Curved Red-Lacquer Arched Bridge seamlessly spanning BOTH banks (x=518..632)!
  function drawArchedOnsenBridge(R, x0, w) {
    const { px } = R;
    // Steaming turquoise river channel strictly under the bridge arch (x=532..618)
    px(x0 + 12, 116, w - 24, 28, "#298594");
    px(x0 + 14, 118, w - 28, 22, "#46b8c7");
    px(x0 + 18, 120, w - 36, 8, "#7ae2eb");
    // Stone bank abutments connecting cleanly to boardwalk on BOTH ends!
    px(x0 - 4, 113, 18, 22, "#4d5e73"); px(x0 - 2, 113, 14, 3, PAL.snowCrisp);
    px(x0 + w - 14, 113, 18, 22, "#4d5e73"); px(x0 + w - 12, 113, 14, 3, PAL.snowCrisp);

    // Smooth curved deck & red railings spanning the full width from bank to bank!
    for (let i = 0; i <= w; i += 2) {
      const f = i / w;
      const arch = Math.round(Math.sin(f * Math.PI) * 9);
      const deckY = 115 - arch;
      px(x0 + i, deckY, 3, 14, "#6b3e28");
      px(x0 + i, deckY, 3, 2, PAL.wood4);
      px(x0 + i, deckY + 13, 3, 2, PAL.ink);
      // Crimson lacquer railing bar
      px(x0 + i, deckY - 9, 3, 2, PAL.berry1);
      px(x0 + i, deckY - 9, 3, 1, PAL.berry2);
      if (i % 18 === 0 || i === w) {
        px(x0 + i, deckY - 11, 3, 13, PAL.berry0);
        px(x0 + i, deckY - 12, 3, 2, PAL.gold); // brass giboshi finial!
      }
    }
  }

  function drawParychPavilion(R, t) {
    const { px, drawSoftGlow } = R;
    const bx = 356, by = 58;
    px(bx + 4, by + 6, 5, 52, PAL.ink); px(bx + 5, by + 7, 3, 50, PAL.wood2);
    px(bx + 122, by + 6, 5, 52, PAL.ink); px(bx + 123, by + 7, 3, 50, PAL.wood2);
    for (let i = 0; i < 13; i++) {
      const rw = 144 - i * 4;
      const rx = bx - 7 + i * 2;
      px(rx, by + 6 - i, rw, 2, i < 2 ? "#252938" : (i === 2 ? "#b4cde6" : PAL.snowCrisp));
    }
    for (let i = 0; i < 5; i++) {
      const nx = bx + 12 + i * 22;
      px(nx, by + 8, 18, 13, PAL.ink);
      px(nx + 1, by + 9, 16, 11, "#24486e");
      px(nx + 1, by + 9, 16, 2, "#356699");
      px(nx + 7, by + 13, 4, 4, PAL.cream);
    }
    px(bx + 12, by + 36, 108, 20, PAL.ink);
    px(bx + 13, by + 37, 106, 3, PAL.wood4);
    px(bx + 13, by + 40, 106, 15, "#5c3422");
    for (let lx = bx + 18; lx < bx + 114; lx += 16) {
      px(lx, by + 43, 12, 9, "#442518");
      px(lx + 1, by + 44, 10, 7, "#693e28");
    }
    px(bx + 62, by + 29, 12, 8, PAL.ink);
    px(bx + 63, by + 30, 10, 6, "#3a3846");
    px(bx + 65, by + 27, 6, 3, PAL.gold);
    px(bx + 80, by + 29, 11, 7, PAL.ink);
    px(bx + 81, by + 30, 9, 2, "#ffffff");
    px(bx + 81, by + 33, 9, 2, "#dce6f2");
    px(bx + 98, by + 29, 18, 8, PAL.ink);
    px(bx + 99, by + 30, 16, 6, PAL.wood3);
    for (const [mx, my] of [[101, 27], [106, 26], [111, 27], [104, 29], [109, 29]]) {
      px(bx + mx, by + my, 4, 4, "#f28322");
      px(bx + mx + 1, by + my, 2, 1, "#ffb84d");
    }
    drawSoftGlow(bx + 16, by + 25, 16, "rgba(255, 214, 126, 0.16)");
    drawSoftGlow(bx + 114, by + 25, 16, "rgba(255, 214, 126, 0.16)");
    // Rounded chochin lanterns hanging inside pavilion!
    R.drawMatrix(CH5_LANTERN_MID_MAT, bx + 13, by + 21, { k: PAL.ink, r: "#c43838", o: "#f28322", Y: "#ffd978", w: "#fff8d6", g: PAL.gold });
    R.drawMatrix(CH5_LANTERN_MID_MAT, bx + 111, by + 21, { k: PAL.ink, r: "#c43838", o: "#f28322", Y: "#ffd978", w: "#fff8d6", g: PAL.gold });

    // Bigger detailed Badger Parych standing right behind/beside his counter!
    drawParych(R, 405, 83, t, false);
  }

  // Detailed Japanese Stone Tsukubai Fountain (inspired by tsukubai stone bamboo water feature reference!)
  function drawStoneFountain(R, x, t, flowing) {
    const { px, drawSoftGlow } = R;
    // Pebble bed around fountain base
    px(x - 16, 111, 32, 6, "#3a4559");
    for (let px0 = x - 14; px0 < x + 14; px0 += 5) {
      px(px0, 112 + (px0 % 2), 3, 2, "#6c7e96");
    }
    // Tall bamboo water spout pipe on left
    px(x - 12, 86, 4, 27, PAL.ink);
    px(x - 11, 87, 2, 25, "#4e8052");
    px(x - 11, 88, 12, 3, PAL.ink);
    px(x - 10, 89, 10, 1, "#79b872");
    // Natural carved mossy stone basin
    px(x - 6, 98, 18, 14, PAL.ink);
    px(x - 5, 99, 16, 12, "#5c6f85");
    px(x - 3, 99, 12, 3, "#3db2be"); // turquoise steaming water inside basin!
    px(x - 2, 99, 10, 1, "#9df2f7");
    px(x - 6, 97, 5, 3, PAL.snowCrisp);
    px(x + 8, 97, 5, 3, PAL.snowCrisp);
    // Sparkling arching water stream when flowing (or when clacked!)
    if (flowing || clackT > 0) {
      const f = Math.sin(t * 16) > 0 ? 1 : 0;
      px(x, 90, 2, 10, "#7ae2eb");
      px(x + f, 92, 1, 8, "#ffffff");
      drawSoftGlow(x + 2, 100, 10, "rgba(130, 236, 245, 0.2)");
    }
  }

  function drawHotSpringsProps(R, t, q) {
    const { px, drawSoftGlow } = R;

    // 1. Sky Lantern Launch Stand (x=292) — players can launch their own rounded sky lanterns!
    px(280, 96, 24, 18, PAL.ink);
    px(281, 97, 22, 3, PAL.wood4);
    px(282, 100, 4, 14, PAL.wood2); px(298, 100, 4, 14, PAL.wood2);
    R.drawMatrix(CH5_LANTERN_MID_MAT, 288, 87, { k: PAL.ink, r: "#c43838", o: "#f28322", Y: "#ffd978", w: "#fff8d6", g: PAL.gold });
    drawSoftGlow(292, 92, 14, "rgba(255, 200, 110, 0.2)");

    // 2. Wooden Ema Wish Plaque Board (x=500) — jingle golden wooden wish plaques!
    px(490, 86, 22, 28, PAL.ink);
    px(491, 87, 20, 26, "#4f2e1f");
    px(488, 84, 26, 3, PAL.snowCrisp);
    const sway = emaSwayT > 0 ? Math.round(Math.sin(t * 20) * 1.5) : 0;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        px(493 + c * 6 + sway, 90 + r * 8, 4, 5, PAL.gold);
        px(494 + c * 6 + sway, 91 + r * 8, 2, 2, PAL.cream);
      }
    }

    // 3. Mandarin #1 hanging on an ancient fir bough overhanging the right side of the bridge (x=656, y=68)!
    if (!q.ch5Mandarin1) {
      const sw = Math.sin(t * 3.5) > 0 ? 1 : 0;
      drawSoftGlow(656, 68 + sw, 11, "rgba(255, 182, 74, 0.24)");
      px(653, 65 + sw, 7, 7, PAL.ink);
      px(654, 66 + sw, 5, 5, "#f28322");
      px(655, 66 + sw, 2, 2, "#ffb84d");
      px(656, 63 + sw, 2, 2, PAL.emerald2);
    }

    // 4. Japanese Stone Tsukubai Fountain (x=758) — activates hot water flow to unfreeze Mandarin #2!
    drawStoneFountain(R, 758, t, Boolean(q.ch5FountainOn));

    // 5. Small stone bath + bamboo mandarin chute (Mandarin #2 at x=878!)
    px(856, 105, 74, 13, "#49596e");
    px(860, 103, 66, 15, "#596c82");
    px(862, 106, 62, 10, "#3db2be");
    px(866, 107, 54, 4, "#6ad7e0");
    // Bamboo connecting pipe from fountain + sloped chute
    px(770, 104, 88, 3, "#4e8052");
    if (q.ch5FountainOn) px(772, 104, 84, 1, "#8ceef5");
    for (let i = 0; i < 16; i++) px(864 + i, 90 + Math.floor(i * 0.8), 6, 3, PAL.wood3);
    if (!q.ch5Mandarin2) {
      drawSoftGlow(868, 88, 10, "rgba(255, 182, 74, 0.24)");
      px(865, 85, 6, 6, PAL.ink);
      px(866, 86, 4, 4, "#f28322");
      if (!q.ch5FountainOn) px(864, 90, 8, 3, PAL.snowCrisp); // snow plug until fountain is turned on!
    } else {
      const bob = Math.sin(t * 3) > 0 ? 1 : 0;
      px(896, 107 + bob, 5, 5, "#f28322");
      px(897, 107 + bob, 2, 1, "#ffb84d");
    }

    // 6. Hanging Curved Bronze Zen Spa Bell (x=972) under curved timber eaves!
    px(962, 76, 3, 38, PAL.wood1); px(980, 76, 3, 38, PAL.wood1);
    px(958, 74, 29, 3, PAL.wood2); px(960, 71, 25, 3, "#3b2319"); px(960, 70, 25, 2, PAL.snowCrisp);
    const bSwing = bellPulseT > 0 ? Math.round(Math.sin(t * 18) * 2) : 0;
    const MAT_ZEN_BELL = [
      "....kkk....",
      "...kgggk...",
      "..kgyggdk..",
      "..kgyggdk..",
      "..kgyggdk..",
      ".kgyygggdk.",
      ".kgyggggdk.",
      "kgyggggggdk",
      "kkkkkkkkkkk",
      "....kgk....",
    ];
    R.drawMatrix(MAT_ZEN_BELL, 967 + bSwing, 78, { k: PAL.ink, g: PAL.gold, y: "#fff4b8", d: "#9e6b1d" });
    if (bellPulseT > 0) drawSoftGlow(972, 86, 22, "rgba(255, 224, 128, 0.32)");

    // 7. GRAND ORGANIC BOULDER-RIMMED HOT SPRING POOL (x=1004..1186) with sculpted rock cliff, Toro lanterns, cedar towel deck & steam!
    drawSoftGlow(1092, 108, 62, "rgba(96, 224, 232, 0.14)");
    // Sculpted layered granite waterfall cliff (rounded organic rock tiers, ZERO boxy rectangles!)
    for (let dy = 0; dy < 34; dy++) {
      const f = dy / 33;
      const rw = Math.round(14 + Math.pow(f, 0.72) * 24 + Math.sin(dy * 0.45) * 2);
      px(1160 - Math.floor(rw / 2), 72 + dy, rw, 1, dy < 5 ? "#e6f2fc" : (dy % 5 < 2 ? "#5e728c" : "#445469"));
    }
    const wf = Math.sin(t * 14) > 0 ? 1 : 0;
    px(1147, 84, 6, 22, "#5ad1dc");
    px(1148 + wf, 84, 3, 22, "#c2fafc");
    px(1144, 104, 12, 3, "rgba(225, 252, 255, 0.65)"); // waterfall splash foam!
    // Organic elliptical hot-spring water basin
    px(1012, 102, 158, 20, "#3c4b5e");
    px(1016, 100, 150, 22, "#56687d");
    px(1020, 103, 142, 15, "#2f9eab");
    px(1024, 104, 134, 11, "#4bc4d1");
    px(1030, 105, 122, 5, "#7be3eb");
    // Rounded sculpted snow-capped granite boulders around pool rim!
    for (const [bx, rx, ry] of [[1016, 8, 5], [1031, 6, 4], [1134, 7, 4], [1164, 9, 5]]) {
      for (let dy = -ry; dy <= ry; dy++) {
        const span = Math.max(1, Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry)))));
        px(bx - span, 101 + dy, span * 2, 1, dy < -1 ? "#e6f2fc" : (dy < 2 ? "#657a94" : "#435369"));
      }
    }
    // Cozy warm Japanese Stone Toro Lanterns flanking the hot spring!
    for (const tx of [998, 1184]) {
      px(tx - 3, 104, 7, 6, "#54657a"); px(tx - 2, 95, 5, 9, "#6a7d94");
      px(tx - 4, 89, 9, 6, "#465569"); px(tx - 2, 90, 5, 4, "#ffd870"); px(tx - 1, 91, 3, 2, "#fff8d6");
      px(tx - 6, 87, 13, 3, "#54657a"); px(tx - 4, 85, 9, 2, "#eef7ff");
      drawSoftGlow(tx, 92, 14, "rgba(255, 214, 120, 0.30)");
    }
    // Cedar towel stool & wooden onsen bucket beside left pool entry
    px(1002, 108, 10, 5, "#59341d"); px(1003, 106, 8, 2, "#c93448"); px(1004, 105, 6, 1, "#fff2dc");
    // Lazy rising thermal steam curls over the hot spring!
    for (let s = 0; s < 6; s++) {
      const sp = ((t * 0.35 + s * 0.17) % 1);
      const sx = 1036 + s * 22 + Math.round(Math.sin(t * 1.4 + s * 2) * 3);
      const sy = Math.round(104 - sp * 18);
      const sa = Math.max(0.05, 0.32 * Math.sin(sp * Math.PI));
      px(sx, sy, 4, 2, `rgba(235, 250, 255, ${sa.toFixed(2)})`);
    }
    const bobPositions = [[1036, 110], [1084, 112], [1128, 109], [1140, 113]];
    bobPositions.forEach(([mx, my], idx) => {
      const b = Math.sin(t * 2.6 + idx * 1.4) > 0 ? 1 : 0;
      px(mx, my + b, 5, 4, "#f28322");
      px(mx + 1, my + b, 2, 1, "#ffb84d");
    });
    const db = Math.sin(t * 3.1) > 0 ? 1 : 0;
    px(1122, 111 + db, 5, 4, PAL.gold);
    px(1125, 109 + db, 3, 3, PAL.gold);
    px(1128, 110 + db, 2, 1, "#f28322");

    drawYuzu(R, 1105, 96, t, { inBath: true, hasMandarin: Boolean(q.ch5Completed), flip: false });

    // 8. Scenic snowy bench (x=1218) + Optional Snow-Capybara sculpting spot (x=1274)!
    px(1206, 104, 24, 4, PAL.ink); px(1207, 105, 22, 2, PAL.wood3);
    px(1207, 103, 22, 2, PAL.snowCrisp);
    px(1209, 108, 3, 6, PAL.wood1); px(1224, 108, 3, 6, PAL.wood1);

    if (snowCapyBuilt) {
      // Cute rounded sculpted snow capybara with peaceful zen eyes & mandarin on head!
      const MAT_SNOW_CAPY = [
        "........gg........",
        ".......koook......",
        "......koyooook....",
        ".......koook......",
        "....kk..kkk..kk...",
        "...kwwkkkkkkkwwk..",
        "..kwwwwwwwwwwwwwk.",
        ".kwwwkwwwwwwwkwwwk",
        ".kwwwwwwkwwwwwwwwk",
        "kwwwwwwwwwwwwwwwsk",
        "kwwwwwwwwwwwwwwssk",
        ".kwwwwwwwwwwwwsssk",
        "..ksssssssssssssk.",
        "...kkkkkkkkkkkkk..",
      ];
      R.drawMatrix(MAT_SNOW_CAPY, 1264, 99, {
        k: PAL.ink, w: "#f2f8ff", s: "#b3cde6", o: "#f28322", y: "#ffb84d", g: PAL.emerald2,
      });
    } else {
      // Fluffy snow pile waiting to be sculpted into a snow capybara!
      px(1266, 110, 16, 6, PAL.snowMist);
      px(1268, 108, 12, 5, PAL.snowCrisp);
    }

    // 9. Warm boulder & Sleepy Baby Capybara (Mandarin #3 at x=1354!)
    px(1336, 102, 38, 16, "#4c5d73");
    px(1339, 100, 32, 14, "#677b94");
    px(1342, 99, 26, 3, PAL.snowCrisp);
    drawBabyCapy(R, 1354, 96, t, !q.ch5Mandarin3);

    // 10. Quiet crimson-slatted garden alcove with camellias & No-Face (Каонаси) at x=1468!
    drawNoFace(R, 1468, 115, t);
  }

  // ROUNDED JAPANESE PAPER LANTERNS (NO SQUARES!) with gentle pulsing glow
  function drawFloatingLanterns(R, list, scale, t) {
    const { px, drawSoftGlow, drawMatrix } = R;
    const bellBoost = bellPulseT > 0 ? 1.45 : 1.0;
    const lanPal = { k: "#26161c", d: "#1a1423", r: "#c93b3b", o: "#f28322", Y: "#ffd978", w: "#fffbe0", g: PAL.gold };

    for (const l of list) {
      const lx = Math.floor(l.x), ly = Math.floor(l.y);
      const flick = (0.76 + 0.24 * Math.sin(t * 4.2 + l.ph)) * bellBoost;
      if (scale === 1) {
        drawSoftGlow(lx, ly, 6, `rgba(255, 198, 104, ${(0.14 * flick).toFixed(2)})`);
        px(lx - 1, ly - 2, 3, 5, "#e06d34");
        px(lx - 2, ly - 1, 5, 3, "#ffad42");
        px(lx, ly, 1, 1, "#fff6d6");
      } else if (scale === 2) {
        drawSoftGlow(lx, ly, 12, `rgba(255, 186, 92, ${(0.16 * flick).toFixed(2)})`);
        drawMatrix(CH5_LANTERN_MID_MAT, lx - 3, ly - 4, lanPal);
      } else {
        drawSoftGlow(lx, ly, 18, `rgba(255, 196, 102, ${(0.18 * flick).toFixed(2)})`);
        drawMatrix(CH5_LANTERN_BIG_MAT, lx - 5, ly - 6, lanPal);
      }
    }
  }

  // Easter egg: No-Face (Каонаси) in an organic, Ghibli-detailed curved bathhouse alcove with camellias (x=1468)
  function drawNoFace(R, cx, by, t) {
    const { px, drawSoftGlow } = R;

    // Helper: organic rounded blob (no boxy rectangles!)
    const blob = (bx, by0, rx, ry, col) => {
      for (let dy = -ry; dy <= ry; dy++) {
        const frac = 1 - (dy * dy) / ((ry + 0.4) * (ry + 0.4));
        if (frac <= 0) continue;
        const hw = Math.round(rx * Math.sqrt(frac));
        if (hw > 0) px(bx - hw, by0 + dy, hw * 2, 1, col);
      }
    };

    // 1. Curved Japanese bathhouse pavilion backdrop (softly receding into night mist, zero harsh boxes)
    // Soft warm glow from inside the bathhouse behind the crimson lattice
    drawSoftGlow(cx - 2, by - 36, 22, "rgba(255, 165, 92, 0.14)");

    // Lower weathered indigo-violet bathhouse wall with subtle vertical wood grain & stone plinth
    px(cx - 22, by - 32, 42, 32, "#1c182b");
    px(cx - 21, by - 32, 40, 31, "#2a243d");
    for (let wx = -20; wx <= 18; wx += 4) {
      px(cx + wx, by - 31, 1, 30, "#201b30");
      if ((wx + 20) % 8 === 0) px(cx + wx + 1, by - 28, 1, 24, "#352e4d");
    }
    // Warm crimson horizontal dado beam separating slats from lower wall
    px(cx - 23, by - 34, 44, 3, PAL.ink);
    px(cx - 22, by - 33, 42, 2, "#751e2d");
    px(cx - 22, by - 33, 42, 1, "#9e2d3f");

    // Upper crimson wooden lattice slats (matching Spirited Away bathhouse balcony!)
    px(cx - 22, by - 49, 42, 16, "#3b1019");
    for (let sx = -21; sx <= 18; sx += 3) {
      px(cx + sx, by - 48, 2, 15, "#872030");
      px(cx + sx, by - 48, 1, 15, "#b33447");
    }
    // Delicate wooden support pillars framing the alcove
    px(cx - 23, by - 48, 3, 47, PAL.ink);
    px(cx - 22, by - 48, 2, 46, "#5c1b27");
    px(cx - 22, by - 48, 1, 46, "#852838");
    px(cx + 18, by - 48, 3, 47, PAL.ink);
    px(cx + 19, by - 48, 2, 46, "#5c1b27");

    // 2. Gracefully upturned curved Japanese tiled roof eaves + organic snow blanket!
    for (let dx = -29; dx <= 28; dx++) {
      // Gentle upward pagoda curve at both ends
      const norm = dx / 28;
      const curve = Math.round(norm * norm * 5);
      const ry = by - 51 - curve;
      // Dark ceramic tile overhang
      px(cx + dx, ry, 1, 5, PAL.ink);
      px(cx + dx, ry + 1, 1, 3, (dx & 3) === 0 ? "#4e3952" : "#35263b");
      // Scalloped snow drift resting organically along the curved roof
      const snowH = Math.abs(dx) < 25 ? (2 + ((Math.abs(dx) * 3) % 2)) : 1;
      px(cx + dx, ry - snowH + 1, 1, snowH, PAL.snowCrisp);
      if (Math.abs(dx) < 23) px(cx + dx, ry + 1, 1, 1, PAL.snowMid);
    }
    // Tiny glistening icicles along the curved eaves
    for (const ix of [-23, -15, -6, 5, 16, 23]) {
      px(cx + ix, by - 47 - Math.round((ix / 28) * (ix / 28) * 5), 1, (Math.abs(ix) % 2) + 2, "#b8ebff");
    }

    // Small warm swaying paper lantern hanging from the left upturned eave
    const lSway = Math.round(Math.sin(t * 1.8) * 1);
    const lx = cx - 25 + lSway, ly = by - 47;
    px(lx, ly - 5, 1, 4, PAL.ink);
    drawSoftGlow(lx, ly + 1, 9, "rgba(255, 175, 84, 0.25)");
    px(lx - 1, ly - 2, 3, 1, PAL.ink);
    px(lx - 2, ly - 1, 5, 4, "#d9453b");
    px(lx - 1, ly - 1, 3, 4, "#ff9e4a");
    px(lx, ly, 1, 2, "#fff5cc");
    px(lx - 1, ly + 3, 3, 1, PAL.ink);

    // 3. Organic, lush climbing winter camellia foliage & multi-petal crimson blossoms (right & bottom-left)
    const bushClusters = [
      [18, -42, 7, 6], [23, -35, 8, 7], [17, -28, 7, 7], [24, -22, 9, 8],
      [18, -14, 9, 7], [25, -10, 9, 7], [14, -5, 10, 6], [23, -3, 11, 5],
      [-23, -5, 7, 5], [-18, -2, 6, 4],
    ];
    for (const [bx, byo, rx, ry] of bushClusters) {
      blob(cx + bx, by + byo, rx + 1, ry + 1, "#11241a");
      blob(cx + bx, by + byo, rx, ry, "#1f422e");
      blob(cx + bx - 1, by + byo - 1, Math.max(2, rx - 2), Math.max(2, ry - 2), "#2f6342");
      // Delicate snow dusting on upper foliage tips
      if (byo < -10) px(cx + bx - 2, by + byo - ry + 1, Math.max(3, rx - 2), 1, PAL.snowMid);
    }
    // Multi-petal rounded crimson camellias with warm golden centers (matching reference!)
    const camellias = [
      [17, -41], [23, -35], [16, -27], [24, -23], [19, -16], [26, -11], [15, -7], [22, -4], [-22, -5],
    ];
    for (const [fx, fy] of camellias) {
      px(cx + fx - 2, by + fy - 1, 5, 3, "#a81d2b");
      px(cx + fx - 1, by + fy - 2, 3, 5, "#a81d2b");
      px(cx + fx - 1, by + fy - 1, 3, 3, "#e33443");
      px(cx + fx - 1, by + fy - 1, 2, 2, "#ff636e");
      px(cx + fx, by + fy, 1, 1, PAL.gold);
    }

    // 4. Organic rounded snowdrifts blending the base into the valley floor (no straight bottom line!)
    blob(cx - 19, by + 1, 11, 3, PAL.snowMid);
    blob(cx - 19, by, 9, 2, PAL.snowCrisp);
    blob(cx + 15, by + 1, 14, 3, PAL.snowMid);
    blob(cx + 16, by, 11, 2, PAL.snowCrisp);

    // 5. No-Face (Каонаси) — smooth tapered bell-curve silhouette & detailed oval mask!
    const sway = Math.round(Math.sin(t * 1.35) * 1);
    const bob = Math.sin(t * 2.0) > 0.35 ? -1 : 0;
    const x = cx - 3 + sway;
    const y = by + bob;

    // Soft shadowy aura behind No-Face (like the rainy shadow in the reference)
    blob(x - 1, y - 16, 11, 15, "rgba(12, 10, 22, 0.32)");

    // Smooth row-by-row curved dark robe silhouette (34px tall, zero boxy steps!)
    for (let dy = -34; dy <= 0; dy++) {
      const f = (dy + 34) / 34; // 0 at crown, 1 at hem
      let hw;
      if (f < 0.14) hw = Math.round(3 + (f / 0.14) * 3);        // rounded hood crown
      else if (f < 0.38) hw = Math.round(6 + ((f - 0.14) / 0.24) * 1.6); // shoulders
      else hw = Math.round(7.6 + ((f - 0.38) / 0.62) * 1.6);   // gently flaring cloak
      const col = dy > -3 ? "rgba(14, 12, 22, 0.72)" : "#100e18";
      px(x - hw, y + dy, hw * 2, 1, col);
      // Subtle vertical silk-shadow fold on the cloak
      if (dy > -18 && dy < -3) {
        px(x - Math.floor(hw * 0.55), y + dy, 1, 1, "#1e1a2e");
        px(x + Math.floor(hw * 0.45), y + dy, 1, 1, "#1a1629");
      }
    }

    // Smooth rounded pale oval mask (10x13px, matching reference!)
    const maskProfile = [
      [-31, 2], [-30, 4], [-29, 4], [-28, 5], [-27, 5], [-26, 5],
      [-25, 5], [-24, 5], [-23, 4], [-22, 4], [-21, 3], [-20, 2],
    ];
    for (const [my, hw] of maskProfile) {
      px(x - hw, y + my, hw * 2, 1, "#e6e4f2");
      if (hw >= 4) px(x - hw + 1, y + my, hw * 2 - 2, 1, "#f2f0fa");
    }
    // Subtle vertical center shading seam on mask (signature detail from reference!)
    px(x, y - 30, 1, 10, "#dcd9eb");
    // Tapered purple-indigo forehead markings above eyes
    px(x - 3, y - 29, 1, 2, "#6c639c"); px(x - 2, y - 28, 1, 1, "#6c639c");
    px(x + 2, y - 29, 1, 2, "#6c639c"); px(x + 1, y - 28, 1, 1, "#6c639c");
    // Dark sleepy oval eyes + tiny under-eye crease lines
    px(x - 4, y - 26, 3, 1, "#14101c"); px(x - 3, y - 25, 2, 1, "#5c5678");
    px(x + 1, y - 26, 3, 1, "#14101c"); px(x + 1, y - 25, 2, 1, "#5c5678");
    // Tapered purple-indigo cheek stripes below eyes
    px(x - 3, y - 24, 1, 3, "#6c639c"); px(x - 2, y - 23, 1, 2, "#8077b3");
    px(x + 2, y - 24, 1, 3, "#6c639c"); px(x + 1, y - 23, 1, 2, "#8077b3");
    // Gently curved dark mouth
    px(x - 2, y - 21, 4, 1, "#14101c");
    px(x - 1, y - 20, 2, 1, "#332c42");

    // Outstretched shadowy hand gently offering a glowing golden mandarin!
    const offerBob = Math.sin(t * 2.6) > 0 ? 0 : 1;
    px(x - 11, y - 14 + offerBob, 4, 2, "#191526");
    px(x - 12, y - 13 + offerBob, 3, 1, "#262038");
    drawSoftGlow(x - 12, y - 15 + offerBob, 8, "rgba(255, 214, 82, 0.36)");
    px(x - 13, y - 17 + offerBob, 4, 3, "#f29d22");
    px(x - 13, y - 17 + offerBob, 3, 2, PAL.gold);
    px(x - 12, y - 17 + offerBob, 1, 1, "#fff8d6");
    px(x - 11, y - 18 + offerBob, 1, 1, "#3d7a47"); // tiny green leaf on mandarin!
    if (Math.sin(t * 4.8) > 0.45) px(x - 14, y - 19 + offerBob, 1, 1, "#fff8d6");

    // Soft curling thermal mist wisps drifting smoothly across his hem
    const mShift = Math.round(Math.sin(t * 1.1) * 3);
    blob(x - 5 + mShift, by + 1, 9, 2, "rgba(218, 234, 252, 0.28)");
    blob(x + 6 - mShift, by, 8, 2, "rgba(218, 234, 252, 0.22)");
  }

  function draw(R, t, players, cam, activeIdx, snowballs, snowAim, showHints = true) {
    const { px, drawSoftGlow } = R;
    const q = getQuest();

    // 1. Deep starry winter mountain sky
    px(0, 0, WORLD_W, 28, PAL.skyTop);
    px(0, 28, WORLD_W, 24, "#13213e");
    px(0, 52, WORLD_W, 26, "#1a2f54");
    px(0, 78, WORLD_W, 28, "#233f68");
    for (const st of stars) {
      if (Math.sin(t * 2.5 + st.tw) > -0.35) px(st.x, st.y, 1, 1, st.col);
    }

    // PLANE 1 (Far): Distant floating rounded lanterns!
    drawFloatingLanterns(R, backLanterns, 1, t);

    // Distant snow-capped mountain peaks
    for (let x = 0; x < WORLD_W; x += 10) {
      const mh = Math.round(Math.sin(x * 0.008) * 14 + Math.cos(x * 0.019) * 7);
      px(x, 66 + mh, 11, 40 - mh, "#172b4d");
      if (mh < -4) px(x + 2, 66 + mh, 6, 3, "#a8c4e0");
    }

    // Deep background colossal firs
    for (const fx of [240, 440, 610, 845, 1080, 1295, 1445]) {
      drawAncientFir(R, fx, 2);
    }
    // Mid/foreground MASSIVE varied ancient firs (tops unseen above y=0!)
    const bigFirs = [
      [172, 0], [326, 1], [504, 0], [656, 1], [730, 0],
      [918, 0], [990, 1], [1196, 0], [1398, 0], [1464, 1],
    ];
    for (const [fx, st] of bigFirs) {
      drawAncientFir(R, fx, st);
    }

    // Multi-story Ginzan Onsen timber ryokans glowing warmly among the ancient firs!
    drawGinzanRyokan(R, 206, 66, 86, 42, t);
    drawGinzanRyokan(R, 774, 64, 92, 44, t);
    drawGinzanRyokan(R, 1236, 68, 82, 40, t);

    // PLANE 2 (Mid): Rounded shimmering chochin lanterns floating above the roofs & steam!
    drawFloatingLanterns(R, midLanterns, 2, t);

    // 2. Snowy valley ground + wooden boardwalk seamlessly meeting the curved arched bridge!
    px(0, 106, WORLD_W, 38, PAL.snowMist);
    px(0, 113, WORLD_W, 26, PAL.snowCrisp);
    // Left boardwalk (x=200..524)
    px(200, 115, 324, 16, "#5c3927");
    px(200, 115, 324, 2, "#87573c");
    for (let bx = 206; bx < 520; bx += 10) px(bx, 116, 1, 14, "#3e2418");

    // Fixed curved arched bridge seamlessly connecting x=518 to x=632!
    drawArchedOnsenBridge(R, 518, 114);

    // Right boardwalk (x=626..1010)
    px(626, 115, 384, 16, "#5c3927");
    px(626, 115, 384, 2, "#87573c");
    for (let bx = 632; bx < 1006; bx += 10) px(bx, 116, 1, 14, "#3e2418");

    // 3. Key landmarks & rich interactive props
    drawTrainOnLeft(R);
    drawParychPavilion(R, t);
    drawHotSpringsProps(R, t, q);

    // Traditional carved Japanese stone lanterns (Toro) lining the snowy path!
    for (const lx of [205, 336, 695, 835, 1188, 1304, 1434]) {
      px(lx - 3, 109, 7, 6, "#506075");
      px(lx - 2, 95, 5, 15, "#677a91");
      px(lx - 4, 86, 9, 9, PAL.ink);
      px(lx - 3, 87, 7, 7, PAL.gold);
      px(lx - 2, 88, 5, 5, PAL.cream);
      // Flared stone roof cap with snow
      px(lx - 6, 84, 13, 3, "#506075");
      px(lx - 5, 82, 11, 2, PAL.snowCrisp);
      px(lx - 1, 80, 3, 2, "#677a91");
      drawSoftGlow(lx, 90, 16, "rgba(255, 214, 126, 0.16)");
    }

    // 4. Footprints, Timofey & Players
    for (const fp of footprints) px(fp.x, fp.y, 3, 1, "rgba(130, 158, 194, 0.5)");
    drawTimofey(R, 128, 102, t, false);

    const visiblePlayers = players.filter((p) => !p.hidden);
    // 1) Draw players soaking INSIDE the hot spring first
    for (const pl of visiblePlayers.filter((p) => p.inBath)) {
      drawPlayer(R, pl, t, 0);
      px(pl.x - 9, 109, 18, 7, "#4bc4d1");
      px(pl.x - 8, 109, 16, 2, "#9df2f7");
      px(pl.x - 6, 113, 12, 1, "#7be3eb");
    }
    // 2) Draw the front stone rim of the bath OVER soaking players ONLY
    px(1012, 116, 158, 6, "#3c4b5e");
    px(1016, 116, 150, 4, "#56687d");
    px(1020, 116, 142, 1, "#7a8fa6");
    // 3) Draw standing/walking players AFTER the rim so they ALWAYS appear in front of the bath!
    for (const pl of visiblePlayers.filter((p) => !p.inBath).sort((a, b) => a.y - b.y)) {
      drawPlayer(R, pl, t, 0);
    }

    // 5. Rising fluffy hot-spring steam clouds!
    for (const st of steamPuffs) {
      const f = st.life / st.maxLife;
      const a = Math.sin(f * Math.PI) * (bellPulseT > 0 ? 0.34 : 0.24);
      if (a > 0.02) {
        drawSoftGlow(st.x, st.y, 6 + Math.floor(f * 5), bellPulseT > 0 ? `rgba(255, 240, 205, ${a.toFixed(2)})` : `rgba(235, 248, 255, ${a.toFixed(2)})`);
      }
    }

    // 6. Snowball aim arc & snowballs
    if (snowAim && snowAim.holding) {
      for (let i = 1; i <= 7; i++) {
        const dtA = i * 0.085;
        const ax = snowAim.x + snowAim.vx * dtA;
        const ay = snowAim.y + snowAim.vy * dtA + 0.5 * 170 * dtA * dtA;
        px(ax, ay, 2, 2, "rgba(255, 240, 190, 0.85)");
      }
    }
    for (const sb of snowballs) {
      px(sb.x - 2, sb.y - 2, 5, 5, PAL.ink);
      px(sb.x - 1, sb.y - 1, 3, 3, PAL.snowCrisp);
    }

    // 7. Smoke, particles, snow & PLANE 3 (Foreground) large rounded glowing chochin lanterns!
    for (const sm of smoke) {
      const a = Math.max(0, Math.min(0.4, sm.life * 0.22));
      px(sm.x, sm.y, 4, 4, `rgba(225, 236, 248, ${a.toFixed(2)})`);
    }
    for (const pt of particles) px(pt.x, pt.y, 2, 2, pt.col);
    for (const s of snow) px(s.x, s.y, s.sz, s.sz, s.sz > 1 ? PAL.snowCrisp : PAL.snowMist);
    drawFloatingLanterns(R, frontLanterns, 3, t);

    // 8. Crisp [E] interaction hints!
    if (showHints && players[activeIdx] && !players[activeIdx].hidden) {
      const near = getNearestSpot(players[activeIdx]);
      if (near && spots[near]) {
        const hy = {
          timofey: 82,
          skyLanternStand: 72,
          parych: 64,
          mandarinBowl: 74,
          emaBoard: 70,
          pineMandarin: 46,
          fountain: 74,
          chuteMandarin: 68,
          spaBell: 60,
          bathSpot: 78,
          yuzu: 74,
          noFace: 64,
          bench: 54,
          snowCapy: 84,
          babyCapy: 78,
        }[near] || 76;
        drawInteractHint(R, spots[near].x, hy, t);
      }
    }
  }

  return {
    name: "ch5_springs",
    worldWidth: WORLD_W,
    getGroundY,
    clampWalkable,
    getNearestSpot,
    spawnBurst,
    launchSkyLantern,
    triggerEmaSway,
    triggerFountain,
    triggerSpaBell,
    buildSnowCapy,
    isInBath,
    isBenchSeated,
    isLocked,
    setBathState,
    toggleBath,
    toggleBench,
    resetActivities,
    onSnowballHit, getNpcHitboxes: () => [{ key: 'timofey', x: 102, y: 110, r: 14 }, { key: 'yuzu', x: 642, y: 112, r: 15 }],
    update,
    draw,
  };
}
