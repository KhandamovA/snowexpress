import { drawPixelText } from "../core/pixel_font.js";
import { PAL, VIEW_W, VIEW_H, COAT_OPTIONS, SCARF_OPTIONS } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";
import {
  drawTimofey, drawPlyukhStuck, drawPlyukh, drawAglaya,
  drawSparrow, drawSkyLantern,
} from "../entities/npcs.js";

export const CH2_WORLD_W = 1360;
export const RINK_X1 = 538;
export const RINK_X2 = 824;

// ===== HANDCRAFTED PIXEL-ART MATRICES (ZERO BOXY PLACEHOLDERS!) =====
const WHEEL_MAT = [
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

const SAMOVAR_MAT = [
  "...kkkk...",
  "..kwwwwk..",
  "...kggk...",
  ".kkGGGGkk.",
  "kGggGGggGk",
  "kGgGGGGgGk",
  "kGgGGGGgGk",
  "kGggGGggGk",
  ".kGGGGGGk.",
  "..kggggk..",
  "...kggk...",
  "..kGGGGk..",
  ".kkkkkkkk.",
];

const BELL_MAT = [
  "...kkk...",
  "..kgggk..",
  ".kgGGGgk.",
  ".kgGWGgk.",
  "kgGGWGggk",
  "kgGGGGggk",
  "kgggggggk",
  ".kkkgkkk.",
  "...kkk...",
];

const HORSE_MAT = [
  "...........kkkk..",
  "..........kwwwkk.",
  ".........kwwkwwwk",
  "........kwwwgwwwk",
  "...kkkkkkkkwwwkk.",
  "..kmmwwssswwwwk..",
  ".kmmwwwsGswwwwk..",
  ".kmwwwwssswwwwk..",
  "..kwwwwwwwwwwwk..",
  "...kkwwkkkwwkk...",
  "..kwwk.....kwwk..",
  ".kddk.......kddk.",
  ".kkk.........kkk.",
];

const DEER_CAROUSEL_MAT = [
  "..........a..a...",
  "..........aa.aa..",
  ".........kddddkk.",
  "........kddkddddk",
  "...kkkkkkkkdddkk.",
  "..kddDDeeeDDDDk..",
  ".kddDDDeGeDDDDk..",
  "..kDDDDeeeDDDDk..",
  "...kDDDDDDDDDk...",
  "...kkddkkkddkk...",
  "..kddk.....kddk..",
  ".k00k.......k00k.",
  ".kkk.........kkk.",
];

// 6-frame realistic Snowy Owl (Bubo scandiacus) flight cycle based on real side-view flight references
const OWL_FRAMES = [
  // Frame 0: High upstroke — tall fanned white wings with dark-tipped primaries
  [
    ".........k.k.k............",
    "........kWkWkWk...........",
    ".......kWWsWWWsWk.........",
    ".......kWWWWWWWWWk........",
    "......kWWsWWWWWWsWk.......",
    "......kWWWWWWWWWWWk.......",
    "......kWWWWsWWWWWWk.......",
    ".......kWWWWWWWWWWk.......",
    "........kWWWWWWWWWk.kkkk..",
    "........kWWWsWWWWWWkWWWWk.",
    "kkkkk....kWWWWWWWWWWWGkWWk",
    "kssWWkkkkkWWWWWWWWWWWWWkWk",
    ".kssssWWWWsWsWsWWWWWWWWWWk",
    "..kkkkkkkkssssssssWWWWWWk.",
    "..........kkkkkkkkkkkkkk..",
  ],
  // Frame 1: Upper mid-downstroke — broad wings sweeping forward-outward
  [
    "............k.k...........",
    "..........kkWkWk..........",
    "........kkWWsWWsWk........",
    ".......kWWWWWWWWWWk.......",
    "......kWWsWWWWWWWWk.......",
    "......kWWWWWWsWWWWk.......",
    ".......kWWWWWWWWWWk.......",
    "........kWWWWWWWWWk.kkkk..",
    "........kWWWsWWWWWWkWWWWk.",
    "kkkkk....kWWWWWWWWWWWGkWWk",
    "kssWWkkkkkWWWWWWWWWWWWWkWk",
    ".kssssWWWWsWsWsWWWWWWWWWWk",
    "..kkkkkkkkssssssssWWWWWWk.",
    "..........kkkkkkkkkkkkkk..",
    "..........................",
  ],
  // Frame 2: Sleek horizontal glide — wide level wings
  [
    "..........................",
    "..........................",
    "..........................",
    "..........................",
    "......kkkkk...............",
    "....kkWWWWWkkk............",
    "...kWWsWWWWWWWkk..........",
    "..kWWWsWWWWWWWWWkkk.kkkk..",
    "kkkkkWWWWWWWWWWWWWWkWWWWk.",
    "kssWWkkkkkWWWWWWWWWWWGkWWk",
    ".kssssWWWWsWsWsWWWWWWWWkWk",
    "..kkkkkkkkssssssssWWWWWWk.",
    "..........kkkkkkkkkkkkkk..",
    "..........................",
    "..........................",
  ],
  // Frame 3: Lower downstroke — powerful downward wing sweep beneath belly
  [
    "..........................",
    "..........................",
    "..........................",
    "..........................",
    "..........................",
    "..........................",
    "....................kkkk..",
    "kkkkk.....kkkkkkkkkkWWWWk.",
    "kssWWkkkkkWWWWWWWWWWWGkWWk",
    ".kssssWWWWWWWWWWWWWWWWWkWk",
    "..kkkkkkkkWWsWsWWWWWWWWWWk",
    ".........kWWWWWWWWWWWWWWk.",
    "........kWWsWWWWWWkkkkkk..",
    ".......kWWsWWWsWWk........",
    ".......kWkWkWkWkk.........",
  ],
  // Frame 4: Deepest downstroke — wingtips swept low & back
  [
    "..........................",
    "..........................",
    "..........................",
    "..........................",
    "..........................",
    "..........................",
    "....................kkkk..",
    "kkkkk.....kkkkkkkkkkWWWWk.",
    "kssWWkkkkkWWWWWWWWWWWGkWWk",
    ".kssssWWWWWWWWWWWWWWWWWkWk",
    "..kkkkkkkkWWWsWWWWWWWWWWWk",
    "........kWWWWWWWWWkkkkkk..",
    ".......kWWsWWWWWWk........",
    "......kWWsWWWsWWk.........",
    "......kWkWkWkkk...........",
  ],
  // Frame 5: Recovery lift — wings folding & lifting back up
  [
    "..........................",
    "..........................",
    "..........................",
    "..........................",
    "........kkkk..............",
    "......kkWWWWkk............",
    ".....kWWsWWWsWk...........",
    "......kWWWWWWWWkkk..kkkk..",
    "kkkkk..kWWWWWWWWWWkkWWWWk.",
    "kssWWkkkWWWWWWWWWWWWWGkWWk",
    ".kssssWWWWsWsWsWWWWWWWWkWk",
    "..kkkkkkkkssssssssWWWWWWk.",
    "..........kkkkkkkkkkkkkk..",
    "..........................",
    "..........................",
  ],
];
const OWL_BOB = [1, 0, 0, -1, -1, 0];

const BASKET_MAT = [
  "..kOOk..kggk..",
  ".kOggOkkgCCgk.",
  "kkkkkkkkkkkkkk",
  "kwwwwwwwwwwwwk",
  "kwWdWdWdWdWdwk",
  "kwdWdWdWdWdWwk",
  "kwWdWdWdWdWdwk",
  ".kwdWdWdWdWwk.",
  ".kkkkkkkkkkkk.",
];

export function createCh2FairScene(getQuest) {
  const WORLD_W = CH2_WORLD_W;

  // Starry night sky (180 3-tier twinkling stars)
  const stars = Array.from({ length: 180 }, (_, i) => ({
    x: 3 + ((i * 59) % (WORLD_W - 6)),
    y: 2 + ((i * 23) % 54),
    phase: i * 0.57,
    tier: i % 11 === 0 ? 2 : (i % 4 === 0 ? 1 : 0),
  }));

  const farPines = Array.from({ length: 38 }, (_, i) => ({
    x: 6 + i * 28 + (i % 3) * 4,
    tiers: 5 + (i % 2),
  }));
  const nearPines = [
    { x: 18, tiers: 5 }, { x: 170, tiers: 5 }, { x: 314, tiers: 5 },
    { x: 454, tiers: 5 }, { x: 840, tiers: 5 }, { x: 1044, tiers: 6 },
  ];

  // Rich 3-layer snowfall (~240 flakes)
  const snow = Array.from({ length: 240 }, (_, i) => ({
    x: Math.random() * WORLD_W,
    y: Math.random() * VIEW_H,
    vx: -9 - Math.random() * 16,
    vy: 15 + Math.random() * 21,
    size: i % 4 === 0 ? 2 : 1,
    bright: i % 3 === 0,
    phase: Math.random() * 6.28,
  }));

  // 5 ornate Victorian fairground lamps (can be swayed by snowballs!)
  const lamps = [
    { x: 178, sway: 0, swayV: 0 },
    { x: 318, sway: 0, swayV: 0 },
    { x: 456, sway: 0, swayV: 0 },
    { x: 530, sway: 0, swayV: 0 },
    { x: 842, sway: 0, swayV: 0 },
  ];

  const particles = [];
  const footprints = [];
  const skateTrails = [];
  const lanterns = [];
  const lastStepPos = [null, null];

  // Rare Snowy Owl flying across the starry sky
  const owl = { active: false, x: -30, y: 18, vx: 22, timer: 24 + Math.random() * 25 };

  // Interactive states
  let bellSwing = 0;
  let chikStartle = 0;
  let carouselAngle = 0;
  let ferrisAngle = 0;
  let ferrisRideActive = false;
  let ferrisRideT = 0;
  const FERRIS_RIDE_DUR = 52.0;
  const benchSeated = [false, false];
  let finaleMode = false;
  const riderHorse = [-1, -1]; // horse index 0..3 per player slot, or -1

  const spots = {
    timofey:    { x: 128, y: 124, radius: 30 },
    shooting:   { x: 246, y: 124, radius: 34 },
    sweets:     { x: 386, y: 124, radius: 34 },
    plyukh:     { x: 488, y: 124, radius: 32 },
    boss:       { x: 680, y: 120, radius: 36 },
    lanterns:   { x: 858, y: 124, radius: 26 },
    carousel:   { x: 928, y: 124, radius: 36 },
    fairBench:  { x: 1106, y: 124, radius: 24 },
    ferrisWheel:{ x: 1255, y: 124, radius: 42 },
    aglaya:     { x: 1010, y: 124, radius: 34 },
  };

  function isOnIce(x, y) {
    return x >= RINK_X1 && x <= RINK_X2 && y >= 107 && y <= 135;
  }

  function clampWalkable(x, y) {
    const cx = Math.max(22, Math.min(WORLD_W - 22, x));
    if (cx >= RINK_X1 - 4 && cx <= RINK_X2 + 4) {
      return { x: cx, y: Math.max(110, Math.min(133, y)) };
    }
    return { x: cx, y: Math.max(118, Math.min(128, y)) };
  }

  function getPlyukhX(q) {
    if (!q.ch2PlyukhFreed) return 488;
    return (q.ch2Completed || finaleMode) ? 968 : 492;
  }

  function getNearestSpot(p) {
    const q = getQuest();
    let best = null, bestD = Infinity;
    for (const [k, s] of Object.entries(spots)) {
      if (k === "boss" && (q.ch2Sheet2 || q.ch2Completed || finaleMode)) continue;
      if (k === "carousel" && !q.ch2Completed) continue;
      const sx = k === "plyukh" ? getPlyukhX(q) : s.x;
      const d = Math.hypot(p.x - sx, p.y - s.y);
      if (d <= s.radius && d < bestD) { best = k; bestD = d; }
    }
    return best;
  }

  function spawnBurst(x, y, col, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 14 + Math.random() * 32;
      particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 16,
        col, life: 0.45 + Math.random() * 0.45,
      });
    }
  }

  function launchLantern(x, y) {
    lanterns.push({
      x: x + (Math.random() * 8 - 4),
      y: y - 16,
      vx: -3 + Math.random() * 6,
      vy: -9 - Math.random() * 4,
      phase: Math.random() * 6.28,
      life: 16,
    });
    spawnBurst(x, y - 14, PAL.gold, 8);
  }

  function triggerOwl() {
    if (owl.active) return;
    owl.active = true;
    owl.x = -24;
    owl.y = 14 + Math.random() * 18;
    owl.vx = 24 + Math.random() * 8;
  }

  function toggleCarouselRide(pIdx, players) {
    if (riderHorse[pIdx] >= 0) {
      riderHorse[pIdx] = -1;
      if (players && players[pIdx]) {
        players[pIdx].hidden = false;
        players[pIdx].x = 916 + pIdx * 24;
        players[pIdx].y = 124;
      }
      return { riding: false, horse: -1 };
    }
    // Pick first unoccupied horse (P1 prefers 0, P2 prefers opposite side 2 -> prevents simultaneous collision!)
    const pref = pIdx === 0 ? [0, 2, 1, 3] : [2, 0, 3, 1];
    const freeHorse = pref.find((hi) => !riderHorse.includes(hi));
    if (freeHorse === undefined) return { riding: false, horse: -1 };
    riderHorse[pIdx] = freeHorse;
    if (players && players[pIdx]) {
      players[pIdx].hidden = true;
      players[pIdx].x = 928;
      players[pIdx].y = 124;
    }
    return { riding: true, horse: freeHorse };
  }

  function setPlayerHorse(pIdx, horseIdx, players) {
    if (pIdx < 0 || pIdx > 1) return;
    let h = typeof horseIdx === "number" ? horseIdx : -1;
    // Prevent two players ever occupying the same horse on simultaneous clicks!
    if (h >= 0 && riderHorse[1 - pIdx] === h) {
      const alt = [0, 2, 1, 3].find((cand) => cand !== riderHorse[1 - pIdx]);
      h = alt !== undefined ? alt : -1;
    }
    riderHorse[pIdx] = h;
    if (players && players[pIdx]) {
      players[pIdx].hidden = riderHorse[pIdx] >= 0;
      if (riderHorse[pIdx] < 0) {
        players[pIdx].x = 916 + pIdx * 24;
        players[pIdx].y = 124;
      }
    }
  }

  function isPlayerRiding(pIdx) {
    return riderHorse[pIdx] >= 0;
  }

  function toggleBench(pIdx, players) {
    const pl = players[pIdx];
    if (!pl) return false;
    if (benchSeated[pIdx]) {
      benchSeated[pIdx] = false;
      pl.seated = false;
      pl.y = 125;
      return false;
    }
    benchSeated[pIdx] = true;
    pl.seated = true;
    pl.x = pIdx === 0 ? 1098 : 1114;
    pl.y = 117;
    pl.dir = 1;
    pl.moving = false;
    return true;
  }

  function startFerrisRide() {
    ferrisRideActive = true;
    ferrisRideT = 0;
  }

  function stopFerrisRide() {
    ferrisRideActive = false;
    ferrisRideT = 0;
  }

  function isFerrisRiding() {
    return ferrisRideActive;
  }

  function isBenchSeated(pIdx) {
    return Boolean(benchSeated[pIdx]);
  }

  function resetRide(players) {
    for (let i = 0; i < riderHorse.length; i++) {
      if (riderHorse[i] >= 0 && players && players[i]) players[i].hidden = false;
      riderHorse[i] = -1;
    }
    benchSeated[0] = false;
    benchSeated[1] = false;
    ferrisRideActive = false;
    ferrisRideT = 0;
    if (players) players.forEach((p) => { p.seated = false; });
  }

  function setFinaleMode(val) {
    finaleMode = Boolean(val);
  }

  function onSnowballHit(sx, sy, audio) {
    const q = getQuest();
    // 1. Brass bell on shooting gallery crest sign (x = 246, y = 45)
    if (Math.hypot(sx - 246, sy - 46) < 20) {
      bellSwing = 1.6;
      chikStartle = 1.4;
      spawnBurst(246, 46, PAL.gold, 18);
      if (audio) audio.targetDing(true);
      if (q.ch2TalkedAglaya && !q.ch2Sheet1) return { hit: "bell_sheet" };
      return { hit: "bell" };
    }
    // 2. Fairground streetlamps
    for (const lp of lamps) {
      if (Math.abs(sx - lp.x) < 13 && sy >= 54 && sy <= 82) {
        lp.swayV = sx < lp.x ? 9 : -9;
        spawnBurst(lp.x, 65, PAL.snowCrisp, 14);
        if (audio) audio.chime(740, 0.12);
        return { hit: "lamp" };
      }
    }
    return null;
  }

  function update(dt, players, audio) {
    const q = getQuest();
    for (const s of snow) {
      s.x += (s.vx + Math.sin(s.phase + performance.now() * 0.0014) * 5) * dt;
      s.y += s.vy * dt;
      if (s.y > VIEW_H) { s.y = -2; s.x = Math.random() * WORLD_W; }
      if (s.x < 0) s.x += WORLD_W;
      if (s.x >= WORLD_W) s.x -= WORLD_W;
    }

    if (bellSwing > 0) bellSwing = Math.max(0, bellSwing - dt);
    if (chikStartle > 0) chikStartle = Math.max(0, chikStartle - dt);

    if (q.ch2Completed || finaleMode) {
      carouselAngle += dt * (finaleMode ? 1.85 : 1.15);
    }
    ferrisAngle += dt * 0.19;
    if (ferrisRideActive) {
      ferrisRideT += dt;
      if (ferrisRideT >= FERRIS_RIDE_DUR) {
        ferrisRideActive = false;
        ferrisRideT = 0;
      }
    }
    for (let ri = 0; ri < riderHorse.length; ri++) {
      if (riderHorse[ri] >= 0 && players && players[ri]) {
        players[ri].hidden = true;
        players[ri].x = 928;
        players[ri].y = 124;
      }
    }

    for (const lp of lamps) {
      lp.swayV += (-lp.sway * 28 - lp.swayV * 4.5) * dt;
      lp.sway += lp.swayV * dt;
    }

    if (owl.active) {
      owl.x += owl.vx * dt;
      if (owl.x > WORLD_W + 30) {
        owl.active = false;
        owl.timer = 45 + Math.random() * 35;
      }
    } else {
      owl.timer -= dt;
      if (owl.timer <= 0) triggerOwl();
    }

    for (let i = lanterns.length - 1; i >= 0; i--) {
      const l = lanterns[i];
      l.x += (l.vx + Math.sin(l.phase + l.life * 1.4) * 3) * dt;
      l.y += l.vy * dt;
      l.life -= dt;
      if (l.life <= 0 || l.y < -16) lanterns.splice(i, 1);
    }

    if (players) {
      players.forEach((p, idx) => {
        if (p.hidden) return;
        p.onIce = isOnIce(p.x, p.y);
        if (p.spinT > 0) {
          p.spinT = Math.max(0, p.spinT - dt);
          if (Math.random() < 0.45) {
            particles.push({
              x: p.x + (Math.random() * 10 - 5), y: p.y - 2,
              vx: (Math.random() - 0.5) * 18, vy: -8 - Math.random() * 10,
              col: PAL.ice2, life: 0.35,
            });
          }
        }
        const prev = lastStepPos[idx];
        const dist = prev ? Math.hypot(p.x - prev.x, p.y - prev.y) : 99;
        if (p.onIce) {
          if (dist >= 3.5) {
            lastStepPos[idx] = { x: p.x, y: p.y };
            skateTrails.push({ x: p.x, y: p.y, life: 6.5 });
            if (skateTrails.length > 140) skateTrails.shift();
          }
        } else if (p.moving && dist >= 7) {
          lastStepPos[idx] = { x: p.x, y: p.y };
          footprints.push({ x: p.x + (idx === 0 ? -1 : 1), y: p.y, life: 5.2 });
          if (footprints.length > 75) footprints.shift();
        }
      });

      if (players.length >= 2 && players[0].onIce && players[1].onIce && !players[0].hidden && !players[1].hidden) {
        const dx = players[1].x - players[0].x;
        const dy = players[1].y - players[0].y;
        const d = Math.hypot(dx, dy);
        if (d > 0.1 && d < 12) {
          const speed = Math.hypot((players[0].vx || 0) - (players[1].vx || 0), (players[0].vy || 0) - (players[1].vy || 0));
          if (speed > 26) {
            const nx = dx / d, ny = dy / d;
            players[0].vx = -nx * 55; players[0].vy = -ny * 22;
            players[1].vx = nx * 55;  players[1].vy = ny * 22;
            spawnBurst((players[0].x + players[1].x) / 2, (players[0].y + players[1].y) / 2 - 12, PAL.gold, 8);
            if (audio) audio.chime(659.25, 0.1);
          }
        }
      }
    }

    for (let i = footprints.length - 1; i >= 0; i--) {
      footprints[i].life -= dt;
      if (footprints[i].life <= 0) footprints.splice(i, 1);
    }
    for (let i = skateTrails.length - 1; i >= 0; i--) {
      skateTrails[i].life -= dt;
      if (skateTrails[i].life <= 0) skateTrails.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 48 * dt; pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
  }

  // ===== DETAILED PIXEL-ART ARCHITECTURAL HELPERS =====

  function drawSnowExpress(R, t) {
    const { px, drawMatrix, drawSoftGlow } = R;
    // Trailing passenger carriage (x = 0..34)
    px(0, 62, 34, 46, PAL.ink);
    px(1, 63, 32, 44, PAL.navyCoat1);
    px(0, 60, 35, 4, PAL.snowCrisp);
    px(1, 90, 32, 2, PAL.gold);
    px(1, 93, 32, 12, PAL.berry1);
    // Glowing mullioned window with curtains
    px(7, 71, 20, 14, PAL.ink);
    px(8, 72, 18, 12, PAL.amber);
    px(9, 73, 16, 10, PAL.gold);
    px(8, 72, 3, 10, PAL.berry0);
    px(23, 72, 3, 10, PAL.berry0);
    px(16, 72, 2, 12, PAL.wood1);
    drawSoftGlow(17, 78, 16, "rgba(255, 217, 120, 0.11)");

    // Iron coupling
    px(34, 92, 6, 4, PAL.ink);
    px(35, 93, 4, 2, PAL.rac1);

    // Main front coach (x = 40..118)
    px(40, 56, 78, 52, PAL.ink);
    px(41, 57, 76, 50, PAL.navyCoat1);
    px(41, 57, 76, 6, PAL.navyCoat0);
    // Curved snow-capped roof cornice
    px(38, 52, 82, 6, PAL.ink);
    px(39, 53, 80, 4, PAL.snowCrisp);
    px(41, 52, 76, 2, "#ffffff");
    px(39, 56, 80, 1, PAL.snowMist);
    // Brass smokestack / vent on roof
    px(100, 44, 8, 9, PAL.ink);
    px(101, 45, 6, 7, PAL.rac0);
    px(99, 43, 10, 3, PAL.ink);
    px(100, 44, 8, 1, PAL.gold);
    // Gold molding + rich berry lower paneling
    px(41, 90, 76, 2, PAL.gold);
    px(41, 93, 76, 12, PAL.berry0);
    px(41, 94, 76, 10, PAL.berry1);
    // Glowing windows with tiny red curtains
    [47, 69, 91].forEach((wx) => {
      px(wx, 67, 17, 17, PAL.ink);
      px(wx + 1, 68, 15, 15, PAL.amber);
      px(wx + 2, 69, 13, 12, PAL.gold);
      px(wx + 1, 68, 3, 11, PAL.berry0);
      px(wx + 13, 68, 3, 11, PAL.berry0);
      px(wx + 4, 70, 3, 4, PAL.cream);
      px(wx + 8, 68, 1, 15, PAL.wood1);
      drawSoftGlow(wx + 8, 76, 14, "rgba(255, 217, 120, 0.10)");
    });
    // Festive pine wreath on front panel
    px(110, 94, 6, 6, PAL.emerald0);
    px(111, 95, 4, 4, PAL.emerald2);
    px(112, 96, 2, 2, PAL.berry2);
    // Warm brass headlamp + iron buffer
    px(116, 75, 6, 8, PAL.ink);
    px(117, 76, 4, 6, PAL.gold);
    px(118, 77, 3, 4, PAL.cream);
    drawSoftGlow(124, 79, 18, "rgba(255, 232, 160, 0.22)");
    px(118, 99, 6, 5, PAL.ink);
    px(119, 100, 4, 3, PAL.rac1);

    // Rounded spoked iron wheels!
    const wMap = { k: PAL.ink, g: PAL.rac0, d: PAL.rac1, G: PAL.gold };
    [9, 25, 49, 73, 97].forEach((wx) => {
      drawMatrix(WHEEL_MAT, wx, 105, wMap);
    });
    // Wooden station platform + snowy rails
    px(0, 113, 140, 4, PAL.wood0);
    px(0, 114, 140, 2, PAL.wood2);
    px(0, 113, 140, 1, PAL.wood3);

    // Gentle rising locomotive steam puffs
    for (let i = 0; i < 4; i++) {
      const ph = (t * 0.52 + i * 0.25) % 1;
      const sx = 104 - ph * 16;
      const sy = 41 - ph * 18;
      const r = 2 + Math.floor(ph * 3);
      drawSoftGlow(sx, sy, r, `rgba(220, 233, 247, ${(0.34 * (1 - ph)).toFixed(2)})`);
    }

    // Cute snowy wooden station signpost at x = 148
    px(148, 86, 4, 30, PAL.ink);
    px(149, 87, 2, 28, PAL.wood2);
    px(141, 88, 19, 10, PAL.ink);
    px(142, 89, 17, 8, PAL.wood3);
    px(143, 90, 15, 6, PAL.cream);
    px(145, 92, 11, 1, PAL.berry1);
    px(146, 94, 9, 1, PAL.wood1);
    px(141, 86, 19, 2, PAL.snowCrisp);
  }

  function drawShootingBooth(R, t, q) {
    const { px, drawMatrix, drawSoftGlow } = R;
    const bx = 198, by = 52;
    // Wooden booth body
    px(bx, by + 16, 96, 48, PAL.ink);
    px(bx + 2, by + 18, 92, 44, PAL.wood1);
    for (let x = bx + 8; x < bx + 92; x += 8) px(x, by + 18, 1, 44, PAL.wood0);

    // Recessed theater-style booth window
    px(bx + 8, by + 22, 80, 24, PAL.ink);
    px(bx + 10, by + 24, 76, 20, "#171c36");
    // Draped red velvet curtains at window sides
    px(bx + 10, by + 24, 7, 20, PAL.berry0);
    px(bx + 15, by + 24, 2, 18, PAL.berry1);
    px(bx + 79, by + 24, 7, 20, PAL.berry0);
    px(bx + 79, by + 24, 2, 18, PAL.berry1);

    // Moving cute rounded mini-targets inside booth!
    const shift = Math.floor(Math.sin(t * 2.1) * 7);
    [bx + 26 + shift, bx + 48 + shift, bx + 68 - shift].forEach((tx, idx) => {
      if (tx > bx + 18 && tx < bx + 76) {
        if (idx === 1) {
          // Gleaming mini star
          px(tx + 2, by + 27, 1, 7, PAL.cream);
          px(tx, by + 29, 5, 3, PAL.gold);
          px(tx + 1, by + 28, 3, 5, PAL.gold);
        } else {
          // Cute rounded mini snowman
          px(tx, by + 35, 6, 5, PAL.snowCrisp);
          px(tx + 1, by + 34, 4, 1, PAL.berry2);
          px(tx + 1, by + 30, 4, 4, "#ffffff");
          px(tx + 3, by + 32, 2, 1, PAL.tangerine);
          px(tx + 1, by + 28, 4, 2, PAL.winter1);
        }
      }
    });

    // Target rail & snow-dusted wood counter
    px(bx + 10, by + 41, 76, 3, PAL.wood2);
    px(bx + 4, by + 46, 88, 5, PAL.ink);
    px(bx + 5, by + 47, 86, 3, PAL.wood3);
    // Rounded snowball pyramid on counter
    for (const [ox, oy] of [[13, 44], [17, 44], [21, 44], [15, 41], [19, 41], [17, 38]]) {
      px(bx + ox, by + oy, 3, 3, PAL.snowCrisp);
      px(bx + ox, by + oy, 2, 1, "#ffffff");
    }
    // Pine garland along counter front
    for (let gx = bx + 10; gx < bx + 84; gx += 6) {
      const sag = Math.round(Math.sin(((gx - bx) / 80) * Math.PI) * 3);
      px(gx, by + 51 + sag, 6, 3, PAL.emerald0);
      px(gx + 1, by + 51 + sag, 4, 2, PAL.emerald1);
      px(gx + 2, by + 52 + sag, 2, 1, (gx % 12 === 0) ? PAL.berry2 : PAL.gold);
    }

    // Striped red & cream pitched awning roof
    for (let row = 0; row < 16; row++) {
      const w = 80 + row * 1.4;
      const rx = bx + 48 - w / 2;
      px(rx - 1, by + row, w + 2, 1, PAL.ink);
      for (let sx = 0; sx < w; sx += 8) {
        const col = Math.floor(sx / 8) % 2 === 0 ? PAL.berry1 : PAL.cream;
        px(rx + sx, by + row, Math.min(8, w - sx), 1, col);
      }
    }
    // Scalloped awning valance + warm bulbs
    for (let sx = bx - 4; sx < bx + 98; sx += 8) {
      const isRed = Math.floor((sx - bx) / 8) % 2 === 0;
      px(sx, by + 16, 8, 4, PAL.ink);
      px(sx + 1, by + 16, 6, 3, isRed ? PAL.berry2 : PAL.cream);
      if (Math.sin(t * 4 + sx * 0.2) > -0.3) {
        px(sx + 3, by + 19, 2, 2, PAL.gold);
        drawSoftGlow(sx + 4, by + 20, 6, "rgba(255, 217, 120, 0.14)");
      }
    }
    px(bx + 8, by - 2, 80, 3, PAL.snowCrisp);
    px(bx + 12, by - 3, 72, 2, "#ffffff");

    // Ornate wooden crest sign + Detailed Brass Bell Matrix!
    px(bx + 30, by - 16, 36, 14, PAL.ink);
    px(bx + 31, by - 15, 34, 12, PAL.wood2);
    px(bx + 32, by - 14, 32, 10, PAL.wood1);
    px(bx + 32, by - 14, 32, 1, PAL.gold);
    const bOff = bellSwing > 0 ? Math.round(Math.sin(t * 28) * 3) : 0;
    const bellX = bx + 44 + bOff, bellY = by - 12;
    drawMatrix(BELL_MAT, bellX, bellY, { k: PAL.ink, g: PAL.amber, G: PAL.gold, W: PAL.cream });
    if (bellSwing > 0) drawSoftGlow(bellX + 4, bellY + 4, 12, "rgba(255, 232, 130, 0.35)");

    // Chik sparrow perched beside the sign (flies to carousel roof once repaired!)
    if (!q.ch2Completed && !finaleMode) {
      const hopOff = chikStartle > 0 ? -Math.abs(Math.sin(t * 22)) * 6 : 0;
      drawSparrow(R, bx + 62, by - 25 + hopOff, t, "chik", !q.ch2Sheet1, true);
    }
  }

  function drawSweetsStall(R, t, q) {
    const { px, drawMatrix, drawSoftGlow } = R;
    const sx = 338, sy = 56;

    // Warm timber stall back & side posts
    px(sx, sy + 14, 96, 46, PAL.ink);
    px(sx + 2, sy + 16, 92, 42, PAL.wood1);
    px(sx + 6, sy + 18, 84, 24, "#291618");
    // Interior shelves with gift boxes & spice jars
    px(sx + 8, sy + 28, 80, 2, PAL.wood2);
    px(sx + 13, sy + 22, 9, 6, PAL.berry1);
    px(sx + 16, sy + 22, 2, 6, PAL.gold);
    px(sx + 25, sy + 23, 8, 5, PAL.emerald1);
    px(sx + 28, sy + 23, 2, 5, PAL.cream);
    px(sx + 37, sy + 21, 6, 7, PAL.amber);
    px(sx + 38, sy + 20, 4, 1, PAL.wood3);

    // 3 warm hanging lanterns inside stall
    [sx + 18, sx + 48, sx + 78].forEach((lx, i) => {
      px(lx, sy + 16, 1, 4, PAL.ink);
      px(lx - 2, sy + 20, 5, 5, PAL.ink);
      px(lx - 1, sy + 21, 3, 3, PAL.gold);
      const fl = 0.16 + Math.sin(t * 5 + i * 2) * 0.04;
      drawSoftGlow(lx, sy + 22, 13, `rgba(255, 200, 100, ${fl.toFixed(2)})`);
    });

    // Countertop with rounded candied apples, curved candy canes & Detailed Brass Samovar!
    px(sx - 2, sy + 40, 100, 5, PAL.ink);
    px(sx - 1, sy + 41, 98, 3, PAL.wood3);
    // Shiny round candied apples on wooden sticks
    [sx + 12, sx + 19, sx + 26, sx + 33].forEach((ax) => {
      px(ax + 2, sy + 30, 1, 5, PAL.wood4);
      px(ax + 1, sy + 34, 3, 1, PAL.ink);
      px(ax, sy + 35, 5, 4, PAL.ink);
      px(ax + 1, sy + 35, 3, 4, PAL.berry2);
      px(ax + 1, sy + 35, 1, 2, PAL.cream);
      px(ax + 3, sy + 38, 1, 1, PAL.berry0);
    });
    // Glass jar with curved striped candy canes
    px(sx + 42, sy + 34, 8, 7, PAL.ink);
    px(sx + 43, sy + 35, 6, 5, PAL.snowCrisp);
    px(sx + 44, sy + 31, 1, 5, PAL.berry2);
    px(sx + 45, sy + 30, 2, 1, PAL.cream);
    px(sx + 47, sy + 31, 1, 5, PAL.berry2);
    px(sx + 48, sy + 30, 1, 1, PAL.cream);

    // Detailed brass samovar matrix + steaming sbiten mugs!
    drawMatrix(SAMOVAR_MAT, sx + 64, sy + 27, {
      k: PAL.ink, w: PAL.cream, g: PAL.amber, G: PAL.gold,
    });
    const stY = Math.floor((t * 8) % 6);
    px(sx + 68, sy + 23 - stY, 1, 2, "rgba(255, 245, 220, 0.6)");
    px(sx + 57, sy + 36, 4, 4, PAL.berry1);
    px(sx + 58, sy + 35, 2, 1, PAL.amber);
    px(sx + 78, sy + 36, 4, 4, PAL.berry1);
    px(sx + 79, sy + 35, 2, 1, PAL.amber);

    // Lower wooden paneling + pine swag & red bow
    for (let x = sx + 6; x < sx + 92; x += 6) px(x, sy + 45, 1, 13, PAL.wood0);
    for (let gx = sx + 8; gx < sx + 88; gx += 6) {
      const sag = Math.round(Math.sin(((gx - sx) / 84) * Math.PI) * 3);
      px(gx, sy + 46 + sag, 6, 3, PAL.emerald0);
      px(gx + 1, sy + 46 + sag, 4, 2, PAL.emerald1);
      if (gx % 12 === 0) px(gx + 2, sy + 47 + sag, 2, 1, PAL.gold);
    }
    px(sx + 45, sy + 48, 6, 4, PAL.berry2);
    px(sx + 47, sy + 49, 2, 2, PAL.gold);

    // Pitched snowy roof with icicles
    for (let r = 0; r < 16; r++) {
      const half = 12 + r * 2.7;
      px(sx + 48 - half, sy + r, half * 2, 1, r < 7 ? PAL.snowCrisp : (r < 11 ? PAL.snowMist : PAL.wood2));
    }
    px(sx + 40, sy - 1, 16, 2, "#ffffff");
    for (let ix = sx; ix < sx + 96; ix += 9) {
      px(ix, sy + 16, 2, 2 + (ix % 3), PAL.ice2);
    }

    if (!q.ch2Completed && !finaleMode) {
      drawSparrow(R, sx + 74, sy - 6, t, "chirik", !q.ch2Sheet3, true);
    }
  }

  function drawIceRink(R, t) {
    const { px, drawSoftGlow } = R;
    // Large spacious oval ice rink (x = 534..828, 34px tall) with snow banks!
    for (let row = 0; row < 34; row++) {
      const ny = (row - 17) / 17;
      const halfW = Math.floor(148 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.62)));
      const cx = 681;
      const ry = 104 + row;
      px(cx - halfW - 4, ry, (halfW + 4) * 2, 1, PAL.snowCrisp);
      px(cx - halfW, ry, halfW * 2, 1, row < 5 ? PAL.ice2 : (row > 27 ? PAL.ice0 : PAL.ice1));
    }
    // Glossy crystalline reflections across the wide rink
    for (let i = 0; i < 6; i++) {
      const gx = 564 + i * 44;
      px(gx, 111, 22, 2, "rgba(255, 255, 255, 0.36)");
      px(gx - 7, 116, 16, 2, "rgba(255, 255, 255, 0.24)");
      px(gx - 12, 124, 14, 1, "rgba(255, 255, 255, 0.20)");
    }

    // Persistent etched skate trails
    for (const tr of skateTrails) {
      const a = Math.min(0.65, tr.life / 4.5);
      px(tr.x - 1, tr.y, 3, 1, `rgba(230, 248, 255, ${a.toFixed(2)})`);
    }

    // Low wooden rink fence along back edge with warm string lights
    px(538, 99, 286, 2, PAL.wood2);
    px(538, 103, 286, 2, PAL.wood1);
    for (let fx = 538; fx <= 824; fx += 22) {
      px(fx, 94, 4, 12, PAL.ink);
      px(fx + 1, 95, 2, 10, PAL.wood3);
      px(fx, 93, 4, 2, PAL.snowCrisp);
      if (fx < 824) {
        const mx = fx + 11;
        const glow = Math.sin(t * 3.5 + fx) > -0.2;
        px(mx, 101, 2, 2, glow ? PAL.gold : PAL.amber);
        if (glow) drawSoftGlow(mx + 1, 102, 5, "rgba(255, 217, 120, 0.16)");
      }
    }

    // Cozy wooden skate-lacing bench beside the rink (x = 514..534)
    px(514, 112, 20, 4, PAL.ink);
    px(515, 113, 18, 2, PAL.wood3);
    px(516, 116, 2, 4, PAL.wood1);
    px(530, 116, 2, 4, PAL.wood1);
    // Tiny pair of resting ice skates on the bench!
    px(520, 109, 3, 3, PAL.snowCrisp);
    px(520, 112, 4, 1, PAL.ice2);
    px(525, 109, 3, 3, PAL.snowCrisp);
    px(525, 112, 4, 1, PAL.ice2);
  }

  function drawSeatedCarouselRider(R, rp, hx, hy, faceLeft, t) {
    // Render the ACTUAL full-detail player character riding naturally on the horse!
    const rider = {
      ...rp,
      hidden: false,
      x: Math.floor(hx),
      y: Math.floor(hy) + 9,
      dir: faceLeft ? -1 : 1,
      moving: false,
      onIce: false,
      spinT: 0,
      sipT: 0,
      eatT: 0,
      drink: null,
      sipsLeft: 0,
    };
    drawPlayer(R, rider, t, 0);
  }

  function drawCarousel(R, t, q, players) {
    const { px, drawMatrix, drawSoftGlow } = R;
    const cx = 928, baseY = 114;
    const lit = q.ch2Completed || finaleMode;

    // Circular wooden deck platform
    px(cx - 46, baseY - 2, 92, 10, PAL.ink);
    px(cx - 45, baseY - 1, 90, 8, PAL.berry1);
    px(cx - 44, baseY - 1, 88, 2, PAL.gold);
    for (let bx = cx - 40; bx <= cx + 40; bx += 8) {
      const on = lit && (Math.floor(t * 6 + bx) % 2 === 0);
      px(bx, baseY + 2, 2, 2, on ? PAL.cream : (lit ? PAL.gold : PAL.wood2));
    }

    const horses = [0, 1, 2, 3].map((i) => {
      const a = carouselAngle + i * (Math.PI / 2);
      return {
        i, a,
        x: cx + Math.round(Math.cos(a) * 30),
        z: Math.sin(a),
        bob: Math.round(Math.sin(a * 2 + t * 3) * 3),
        isDeer: i % 2 === 1,
      };
    });

    const drawHorse = (h) => {
      const hx = h.x, hy = baseY - 22 + h.bob;
      const faceLeft = h.z < 0;
      // Brass pole
      px(hx, baseY - 46, 2, 44, PAL.gold);
      px(hx, baseY - 46, 1, 44, PAL.amber);
      // Handcrafted pixel-art horse or reindeer!
      if (h.isDeer) {
        drawMatrix(DEER_CAROUSEL_MAT, hx - 8, hy, {
          k: PAL.ink, a: PAL.antler, d: PAL.deer0, D: PAL.deer1,
          e: PAL.emerald1, G: PAL.gold, "0": PAL.wood0,
        }, faceLeft);
      } else {
        drawMatrix(HORSE_MAT, hx - 8, hy, {
          k: PAL.ink, w: PAL.snowCrisp, d: PAL.snowMist,
          m: PAL.gold, g: PAL.amber, s: PAL.berry1, G: PAL.gold,
        }, faceLeft);
      }
      // Detailed seated rider for whichever player is riding this horse!
      const rIdx = riderHorse.indexOf(h.i);
      if (rIdx >= 0 && players[rIdx]) {
        drawSeatedCarouselRider(R, players[rIdx], hx, hy + 2, faceLeft, t);
      }
    };

    horses.filter((h) => h.z < 0).forEach(drawHorse);

    // Ornate central fluted wooden column
    px(cx - 10, baseY - 48, 20, 47, PAL.ink);
    px(cx - 9, baseY - 47, 18, 45, PAL.wood2);
    px(cx - 7, baseY - 45, 4, 41, PAL.wood3);
    px(cx + 3, baseY - 45, 4, 41, PAL.wood3);
    px(cx - 5, baseY - 38, 10, 24, PAL.ink);
    px(cx - 4, baseY - 37, 8, 22, lit ? PAL.gold : PAL.wood1);
    if (lit) px(cx - 3, baseY - 36, 6, 20, PAL.amber);

    horses.filter((h) => h.z >= 0).forEach(drawHorse);

    // Ornate scalloped cornice with chasing bulbs
    px(cx - 47, baseY - 56, 94, 11, PAL.ink);
    px(cx - 46, baseY - 55, 92, 9, PAL.wood2);
    px(cx - 45, baseY - 54, 90, 7, PAL.berry1);
    px(cx - 45, baseY - 55, 90, 2, PAL.gold);
    for (let lx = cx - 42; lx <= cx + 42; lx += 7) {
      const chase = lit && ((Math.floor(t * 7) + Math.floor(lx / 7)) % 2 === 0);
      px(lx, baseY - 51, 2, 2, chase ? PAL.cream : (lit ? PAL.gold : PAL.wood1));
      if (lit && chase) drawSoftGlow(lx + 1, baseY - 50, 7, "rgba(255, 222, 130, 0.18)");
    }

    // Striped conical snow-dusted roof
    for (let r = 0; r < 24; r++) {
      const half = Math.max(2, Math.round(4 + (r / 23) * 44));
      px(cx - half - 1, baseY - 80 + r, (half + 1) * 2, 1, PAL.ink);
      const stripes = 6;
      const sw = (half * 2) / stripes;
      for (let s = 0; s < stripes; s++) {
        px(cx - half + s * sw, baseY - 80 + r, Math.ceil(sw), 1, s % 2 === 0 ? PAL.berry1 : PAL.cream);
      }
      if (r < 6) px(cx - half, baseY - 80 + r, half * 2, 1, PAL.snowCrisp);
    }
    px(cx - 2, baseY - 87, 4, 7, PAL.ink);
    px(cx - 1, baseY - 86, 2, 5, PAL.gold);
    px(cx - 1, baseY - 88, 2, 2, lit ? PAL.cream : PAL.amber);
    if (lit) drawSoftGlow(cx, baseY - 86, 12, "rgba(255, 230, 150, 0.25)");

    // 3 Sparrows conducting from the roof once repaired!
    if (lit) {
      drawSparrow(R, cx - 18, baseY - 78, t, "chik", false, false);
      drawSparrow(R, cx,      baseY - 86, t, "boss", false, false);
      drawSparrow(R, cx + 18, baseY - 78, t, "chirik", false, true);
    }
  }

  // Cozy Carved Park Bench with Plaid Blanket & Warm Lamp between Carousel and Giant Ferris Wheel (x = 1106)
  function drawFerrisBench(R, t) {
    const { px, drawSoftGlow } = R;
    const bx = 1088, by = 105;
    for (const px0 of [1062, 1148]) {
      for (let r = 0; r < 24; r++) {
        const w = 2 + Math.floor((r / 24) * 16);
        px(px0 - Math.floor(w / 2), 84 + r, w, 1, r % 6 === 0 ? "#e4f2ff" : "#134736");
      }
    }
    px(1134, 70, 2, 42, PAL.ink);
    px(1131, 65, 8, 6, PAL.ink);
    px(1132, 66, 6, 4, PAL.gold);
    px(1131, 63, 8, 2, "#eef7ff");
    drawSoftGlow(1135, 68, 16, "rgba(255, 214, 120, 0.30)");
    px(bx - 2, by + 13, 40, 3, "rgba(28, 46, 80, 0.24)");
    px(bx, by, 36, 5, "#593322"); px(bx + 1, by + 1, 34, 3, "#78462e");
    px(bx, by + 6, 36, 4, "#6e402b");
    px(bx + 2, by + 10, 3, 5, "#24171d"); px(bx + 31, by + 10, 3, 5, "#24171d");
    px(bx + 6, by, 14, 10, "#a6243a");
    for (let dx = 8; dx < 19; dx += 4) px(bx + dx, by, 1, 10, PAL.gold);
    px(bx + 6, by + 4, 14, 1, PAL.gold);
  }

  // ORNATE GIANT VICTORIAN FERRIS WHEEL ON THE NIGHT FAIRGROUND (center x = 1255, y = -18, R = 112px!)
  // Features: Double-ring latticed steel truss rim, twinkling fairy bulbs, rounded vintage domed gondolas,
  // ornate riveted A-frame legs with arched bracing, festive evergreen boarding deck & striped ticket kiosk!
  const MAT_GONDOLA = [
    "....gg....",
    "..kkwwkk..",
    ".kggggggk.",
    "krrrrrrrrk",
    "krwyywyywk",
    "krwyywyywk",
    "kggggggggk",
    ".krrrrrrk.",
    "..kkkkkk..",
  ];

  function drawGiantFerrisWheel(R, t) {
    const { px, drawMatrix, drawSoftGlow } = R;
    const cx = 1255;
    const cy = -18;
    const rad = 112;
    const innerRad = 90;

    // 1. Ornate Riveted Steel A-Frame Support Legs with Arched Cross-Bracing
    for (let y = 0; y <= 112; y++) {
      const f = (y - cy) / (112 - cy);
      const spread = Math.round(f * 60);
      px(cx - spread - 4, y, 5, 1, "#162038");
      px(cx - spread - 3, y, 2, 1, "#384e7a");
      px(cx + spread - 1, y, 5, 1, "#162038");
      px(cx + spread, y, 2, 1, "#384e7a");
      if (y % 10 === 0) {
        px(cx - spread - 2, y, 1, 1, PAL.gold);
        px(cx + spread + 1, y, 1, 1, PAL.gold);
      }
      if (y === 38 || y === 72) {
        px(cx - spread, y, spread * 2, 3, "#1c2a47");
        px(cx - spread, y + 1, spread * 2, 1, PAL.gold);
      }
    }

    // 2. Massive Rotating Radial Steel Spokes + Decorative Inner Star-Braces
    const numCabins = 12;
    for (let i = 0; i < numCabins; i++) {
      const ang = ferrisAngle + (i / numCabins) * Math.PI * 2;
      const gx = cx + Math.cos(ang) * rad;
      const gy = cy + Math.sin(ang) * rad;
      if (gy < -20) continue;
      const steps = 46;
      for (let s = 8; s <= steps; s++) {
        const f = s / steps;
        const sx = Math.round(cx + (gx - cx) * f);
        const sy = Math.round(cy + (gy - cy) * f);
        if (sy < -4 || sy > 114) continue;
        px(sx, sy, 2, 1, "#2a3e66");
        if (s % 6 === 0) px(sx, sy, 1, 1, PAL.gold);
      }
    }

    // 3. Double-Ring Latticed Steel Rim with Zigzag Truss Struts & Twinkling Festive Fairy Bulbs!
    const rimSteps = 120;
    const bulbCols = [PAL.gold, "#ff637d", "#7ee3ff", "#fff3b8"];
    for (let i = 0; i < rimSteps; i++) {
      const ang = ferrisAngle + (i / rimSteps) * Math.PI * 2;
      const rx = Math.round(cx + Math.cos(ang) * rad);
      const ry = Math.round(cy + Math.sin(ang) * rad);
      const ix = Math.round(cx + Math.cos(ang) * innerRad);
      const iy = Math.round(cy + Math.sin(ang) * innerRad);
      if (ry >= -4 && ry <= 115) {
        px(rx - 1, ry - 1, 3, 3, "#141d33");
        px(rx, ry, 2, 2, "#5873a6");
        if (i % 3 === 0) {
          const bc = bulbCols[(i + Math.floor(t * 2.4)) % bulbCols.length];
          px(rx, ry, 2, 2, bc);
          if (i % 12 === 0) drawSoftGlow(rx, ry, 9, "rgba(255, 224, 130, 0.16)");
        }
      }
      if (iy >= -4 && iy <= 114) {
        px(ix, iy, 2, 2, i % 4 === 0 ? PAL.gold : "#354b75");
        // Delicate radial truss strut linking inner and outer rim every 5 steps!
        if (i % 5 === 0 && ry >= 0 && ry <= 114) {
          const mx = Math.round((rx + ix) / 2), my = Math.round((ry + iy) / 2);
          px(mx, my, 1, 1, "#4d6796");
          px(Math.round((mx + rx) / 2), Math.round((my + ry) / 2), 1, 1, "#354b75");
          px(Math.round((mx + ix) / 2), Math.round((my + iy) / 2), 1, 1, "#354b75");
        }
      }
    }

    // 4. Twelve Rounded Vintage Domed Gondola Cabins (hanging upright via gravity!)
    const cabPals = [
      { r: "#b82840", g: PAL.gold, w: "#eef7ff", y: "#ffe48a", k: PAL.ink },
      { r: "#1e6e58", g: "#ffe58a", w: "#eef7ff", y: "#ffe48a", k: PAL.ink },
      { r: "#2a5ca8", g: PAL.gold, w: "#eef7ff", y: "#ffe48a", k: PAL.ink },
      { r: "#8c3568", g: "#fff2c2", w: "#eef7ff", y: "#ffe48a", k: PAL.ink },
    ];
    for (let i = 0; i < numCabins; i++) {
      const ang = ferrisAngle + (i / numCabins) * Math.PI * 2;
      const gx = Math.round(cx + Math.cos(ang) * rad);
      const gy = Math.round(cy + Math.sin(ang) * rad);
      if (gy < -16 || gy > 108) continue;
      px(gx, gy - 2, 2, 3, PAL.gold);
      drawMatrix(MAT_GONDOLA, gx - 5, gy, cabPals[i % cabPals.length]);
      drawSoftGlow(gx, gy + 5, 9, "rgba(255, 224, 130, 0.18)");
    }

    // 5. Ornate Wooden Boarding Platform, Festive Evergreen Garlands, Striped Ticket Booth & Warm Lanterns!
    px(cx - 56, 108, 112, 10, "#26130e");
    px(cx - 54, 109, 108, 8, "#6e3f24");
    px(cx - 54, 109, 108, 2, "#9c5e38");
    // Evergreen garland with crimson bows draped along platform front edge
    for (let gx = cx - 50; gx <= cx + 48; gx += 6) {
      px(gx, 110, 5, 3, "#14543e");
      if (gx % 12 === 0) px(gx + 1, 111, 2, 2, "#d92b44");
      else px(gx + 2, 111, 1, 1, PAL.gold);
    }
    // Wide inviting wooden stairs
    px(cx - 18, 115, 36, 4, "#59321c"); px(cx - 16, 116, 32, 2, "#8a5230");
    // Cute striped crimson-and-cream Ticket Booth on the left of the platform (cx - 54 .. cx - 34)
    px(cx - 55, 90, 20, 19, "#26130e"); px(cx - 54, 91, 18, 17, "#6e3f24");
    px(cx - 52, 93, 14, 7, "#ffd970"); px(cx - 50, 95, 10, 4, "#fff6cc");
    for (let ax = 0; ax < 22; ax += 4) px(cx - 56 + ax, 86, 4, 5, (ax / 4) % 2 === 0 ? "#c92b46" : "#fff2dc");
    px(cx - 56, 85, 22, 2, "#eef7ff");
    // Brass entry posts with warm lantern globes & crimson velvet ropes
    for (const px0 of [cx - 24, cx + 24, cx + 48]) {
      px(px0 - 1, 90, 3, 20, "#241924");
      px(px0 - 2, 86, 5, 5, PAL.gold);
      px(px0 - 1, 87, 3, 3, "#fff8d6");
      drawSoftGlow(px0, 88, 10, "rgba(255, 220, 128, 0.24)");
    }
    px(cx + 26, 102, 22, 2, "#c9243d");
    // Ornate gilded boarding arch with glowing star finials
    px(cx - 26, 80, 52, 10, "#1c1218");
    px(cx - 25, 81, 50, 8, "#8c1d30");
    px(cx - 25, 81, 50, 1, PAL.gold); px(cx - 25, 88, 50, 1, PAL.gold);
    px(cx - 26, 78, 3, 3, PAL.gold); px(cx + 23, 78, 3, 3, PAL.gold);
    drawPixelText(px, "КОЛЕСО", cx, 82, PAL.cream, { scale: 1 });
  }

  // CLEAN, HIGH-CRAFT FIRST-PERSON POV (30s) FROM INSIDE THE FERRIS WHEEL CABIN AT NIGHT!
  // Zero muddy glow discs — crisp pixel-art aerial perspective, faceted snow mountains, calm mirror lake with
  // shimmering city/fairground reflections, glowing distant town & Snow Express on the far shore, and authentic
  // angled steel-and-glass cabin frame with illuminated Ferris wheel spokes visible through the left side pane!
  function drawFacetedPeak(spx, cx, baseY, halfW, h) {
    // Natural jagged alpine peak inspired by classic pixel-art mountain ridges!
    for (let r = 0; r < h; r++) {
      const f = r / Math.max(1, h - 1);
      const y = baseY - h + r;
      if (y < 0 || y >= VIEW_H) continue;
      const jagL = Math.round(Math.sin(r * 0.55 + cx) * 1.5);
      const jagR = Math.round(Math.cos(r * 0.48 + cx) * 1.5);
      const wL = Math.max(1, Math.round(Math.pow(f, 0.92) * halfW) + jagL);
      const wR = Math.max(1, Math.round(Math.pow(f, 0.95) * halfW * 1.12) + jagR);
      const spine = cx + Math.round(Math.sin(f * 2.8 + cx * 0.1) * (f * 2));
      // Deep alpine indigo base + right shadowed face with subtle moonlit rib
      spx(spine - wL, y, wL + wR, 1, "#13264d");
      if (r < h * 0.65 && wR > 3) spx(spine + 1, y, Math.max(1, Math.floor(wR * 0.32)), 1, "#1f3c6e");
      if (r < h * 0.25 && wR > 1) spx(spine, y, Math.max(1, Math.floor(wR * 0.22)), 1, "#6f98c7");
      // Left moonlit snow slope tapering organically down the ridge
      spx(spine - wL, y, wL, 1, "#446a9c");
      if (r < h * 0.78) {
        const snowW = Math.max(1, Math.floor(wL * (0.88 - f * 0.42)));
        spx(spine - snowW, y, snowW, 1, "#94bce3");
      }
      if (r < h * 0.48) {
        const hiW = Math.max(1, Math.floor(wL * (0.48 - f * 0.25)));
        spx(spine - hiW, y, hiW, 1, "#e2f2ff");
      }
    }
  }

  function drawCleanCrescentMoon(spx, cx, cy, rad) {
    for (let dy = -rad - 2; dy <= rad + 2; dy++) {
      for (let dx = -rad - 2; dx <= rad + 2; dx++) {
        const d2 = dx * dx + dy * dy;
        // Subtle 1-2px crisp pixel halo (NO muddy giant circle!)
        if (d2 <= (rad + 2) * (rad + 2) && d2 > rad * rad) {
          if ((dx + dy) % 2 === 0) spx(cx + dx, cy + dy, 1, 1, "rgba(255, 240, 190, 0.18)");
          continue;
        }
        if (d2 <= rad * rad) {
          // Smooth circular crescent cutout offset to upper-right
          const cdx = dx - 3, cdy = dy + 1;
          if (cdx * cdx + cdy * cdy <= (rad - 1) * (rad - 1)) continue;
          const col = (dx < 0 && dy < 1) ? "#fffbe6" : "#ffe9a8";
          spx(cx + dx, cy + dy, 1, 1, col);
        }
      }
    }
  }

  function drawFerrisRideCutscene(R, t) {
    const { spx } = R;
    const rt = ferrisRideT;
    const p = Math.min(1, rt / FERRIS_RIDE_DUR);
    // Slow majestic 52s ride: 21s steady climb -> 10s peaceful linger at summit -> 21s slow descent!
    let alt = 0;
    if (rt < 21.0) {
      const u = rt / 21.0;
      alt = 0.5 - 0.5 * Math.cos(u * Math.PI); // smooth ease-in-out 0 -> 1
    } else if (rt < 31.0) {
      alt = 1.0; // serene pause at the very summit!
    } else {
      const u = Math.min(1, (rt - 31.0) / 21.0);
      alt = 0.5 + 0.5 * Math.cos(u * Math.PI); // smooth ease-in-out 1 -> 0
    }
    const swayY = 0; // Rock-solid cabin frame so vertical altitude glide is 100% buttery-smooth!

    // DRAMATIC 4x HIGHER VERTICAL ELEVATION: horizon sweeps smoothly from y=38 (ground) all the way down to y=104 (summit)!
    const horY = Math.floor(38 + alt * 66);

    // ===== 1. CLEAN DEEP MIDNIGHT SKY, CRISP STARS, AURORA & REAL CRESCENT MOON =====
    const skyBands = ["#030612", "#060d24", "#0a1636", "#10214a", "#162d5e"];
    const bandH = Math.ceil((horY + 8) / skyBands.length);
    for (let i = 0; i < skyBands.length; i++) {
      spx(0, i * bandH, VIEW_W, bandH + 1, skyBands[i]);
    }

    // Crisp 1px twinkling stars + a few delicate 3x3 cross stars
    for (let i = 0; i < 90; i++) {
      const sx = (i * 43 + (i % 7) * 19) % VIEW_W;
      const sy = 6 + ((i * 17) % Math.max(16, horY - 10));
      const tw = Math.sin(t * 2.4 + i * 0.85);
      if (tw > -0.25) {
        const col = i % 7 === 0 ? "#ffe79e" : (tw > 0.55 ? "#ffffff" : "#9ebae0");
        spx(sx, sy, 1, 1, col);
        if (i % 15 === 0 && tw > 0.4) {
          spx(sx - 1, sy, 3, 1, "rgba(255, 250, 225, 0.45)");
          spx(sx, sy - 1, 1, 3, "rgba(255, 250, 225, 0.45)");
        }
      }
    }

    // Towering Vertical-Curtain Pixel-Art Aurora Borealis sweeping across the open summit sky!
    const auroraBaseY = Math.floor(22 + alt * 34); // drops smoothly into full majestic view as we climb high!
    for (let x = 74; x < VIEW_W - 10; x += 2) {
      const u = (x - 74) / (VIEW_W - 84);
      const ribbonY = Math.floor(auroraBaseY - Math.sin(u * Math.PI * 1.35 + t * 0.35) * 14 + Math.cos(x * 0.045 - t * 0.5) * 4);
      const curtainH = Math.floor((14 + alt * 26) * (0.65 + 0.35 * Math.sin(x * 0.06 + t * 0.8)));
      const aMul = 0.45 + alt * 0.55;
      // Bright glowing mint-emerald lower edge fading vertically upward into teal & faint violet!
      for (let dy = 0; dy < curtainH; dy += 2) {
        const py = ribbonY - dy;
        if (py < 10 || py >= horY - 4) continue;
        const f = dy / Math.max(1, curtainH);
        let col;
        if (f < 0.22) col = `rgba(128, 255, 214, ${(0.42 * aMul).toFixed(2)})`;
        else if (f < 0.55) col = `rgba(54, 224, 174, ${(0.28 * aMul * (1 - f * 0.5)).toFixed(2)})`;
        else if (f < 0.80) col = `rgba(38, 172, 184, ${(0.18 * aMul * (1 - f * 0.6)).toFixed(2)})`;
        else col = `rgba(154, 112, 245, ${(0.14 * aMul * (1 - f * 0.7)).toFixed(2)})`;
        spx(x, py, 2, 2, col);
      }
    }

    // Sculpted Clean Crescent Moon in upper-right sky (rises smoothly into full prominence at the summit!)
    const moonX = 216, moonY = Math.floor(22 + (1 - alt) * 6);
    drawCleanCrescentMoon(spx, moonX, moonY, 6);

    // Occasional clean golden shooting star when near top
    if (alt > 0.55) {
      const sc = (t * 0.25) % 1;
      if (sc < 0.55) {
        const u = sc / 0.55;
        const sx = Math.floor(96 + u * 96);
        const sy = Math.floor(16 + u * 18);
        for (let k = 1; k <= 10; k++) {
          spx(sx - k * 2, sy - Math.floor(k * 0.4), 2, 1, `rgba(255, 244, 196, ${(0.68 - k * 0.06).toFixed(2)})`);
        }
        spx(sx, sy, 2, 1, "#ffffff");
      }
    }

    // Crisp delicate distant fireworks blooming over the distant town near the summit!
    if (alt > 0.68) {
      const ft = (t * 0.48) % 1;
      if (ft < 0.70) {
        const fwx = 148 + (Math.floor(t * 0.48) % 2) * 34;
        const fwy = horY - 26;
        const fr = ft * 14;
        const col = Math.floor(t * 0.48) % 2 === 0 ? "#ffd966" : "#ff7b98";
        for (let k = 0; k < 12; k++) {
          const ang = (k / 12) * Math.PI * 2;
          const fx = Math.round(fwx + Math.cos(ang) * fr);
          const fy = Math.round(fwy + Math.sin(ang) * fr + ft * ft * 3);
          spx(fx, fy, 1, 1, col);
        }
      }
    }

    // ===== 2. FACETED PIXEL-ART ALPINE MOUNTAINS ON THE HORIZON =====
    drawFacetedPeak(spx, 86,  horY, 34, 24);
    drawFacetedPeak(spx, 134, horY, 42, 30);
    drawFacetedPeak(spx, 182, horY, 38, 26);
    drawFacetedPeak(spx, 232, horY, 34, 28);

    // ===== 3. LUSH CONICAL PINE FOREST + DISTANT GLOWING TOWN & MINIATURE SNOW EXPRESS ON FAR SHORE =====
    spx(0, horY - 1, VIEW_W, 6, "#091e2b");
    for (let i = 0; i < 62; i++) {
      const tx = (i * 5 + ((i * 13) % 4)) % (VIEW_W + 4);
      const th = 4 + ((i * 7) % 6);
      for (let r = 0; r < th; r++) {
        const hw = Math.max(1, Math.floor((r / th) * 3));
        spx(tx - hw, horY - th + r, hw * 2 + 1, 1, i % 3 === 0 ? "#0d2e38" : "#0a242e");
        if (r === 1 && i % 4 === 0) spx(tx, horY - th + r, 1, 1, "#7ca8cc");
      }
    }
    // Snowy far shoreline + crisp 1px-2px warm village & station lights!
    spx(0, horY + 4, VIEW_W, 4, "#a6c5e6");
    spx(0, horY + 4, VIEW_W, 1, "#e2f2ff");
    const townLights = [
      82, 88, 95, 102, 114, 120, 126, 131, 138, 145, 152, 158, 165, 174, 182, 188, 196, 206, 214, 224, 234,
    ];
    for (let i = 0; i < townLights.length; i++) {
      const lx = townLights[i];
      const ly = horY + 2 + (i % 2);
      const lc = i % 4 === 0 ? "#ffd970" : (i % 4 === 1 ? "#ff9e4a" : (i % 4 === 2 ? "#fff4cc" : "#7ee3ff"));
      spx(lx, ly, 2, 2, lc);
    }
    // Crisp miniature «Снежный экспресс» gliding smoothly along the far shore!
    const trX = Math.floor(76 + ((t * 9) % 165));
    const trY = horY + 1;
    spx(trX, trY, 16, 3, "#8f1d32");
    spx(trX + 16, trY - 1, 5, 4, "#1b3363");
    spx(trX + 2, trY + 1, 2, 1, "#ffe58a"); spx(trX + 6, trY + 1, 2, 1, "#ffe58a"); spx(trX + 10, trY + 1, 2, 1, "#ffe58a");
    spx(trX + 21, trY, 2, 1, "#fffbe0"); // tiny headlight
    spx(trX + 16 - (Math.floor(t * 5) % 4), trY - 3, 2, 1, "rgba(220, 240, 255, 0.55)");

    // ===== 4. CALM DARK-BLUE MIRROR LAKE WITH CRISP HORIZONTAL LIGHT REFLECTIONS =====
    const lakeY = horY + 8;
    const fairY = Math.floor(58 + alt * 126); // Near-shore fairground recedes completely below as we soar high!
    spx(0, lakeY, VIEW_W, Math.max(0, VIEW_H - lakeY), "#081736");
    const lakeStart = lakeY + (lakeY % 2);
    for (let y = lakeStart; y < Math.min(fairY + 4, VIEW_H); y += 2) {
      const depth = (y - lakeY) / Math.max(1, fairY - lakeY);
      spx(0, y, VIEW_W, 1, depth < 0.45 ? "#0b1e45" : "#0e2654");
      // Shimmering broken horizontal moon reflection path on the right side of the lake
      const mrw = Math.max(2, Math.round((10 - depth * 5) + Math.sin(t * 2.4 + y * 0.7) * 2.5));
      const mox = Math.round(Math.sin(t * 1.6 + y * 0.5) * 2);
      if ((y + Math.floor(t * 3)) % 4 !== 0) {
        spx(moonX - Math.floor(mrw / 2) + mox, y, mrw, 1, depth < 0.5 ? "rgba(255, 242, 190, 0.34)" : "rgba(255, 242, 190, 0.18)");
      }
      // Subtle shimmering emerald aurora reflection on the dark mirror lake!
      if (y % 4 === 0 && depth < 0.78) {
        const aw = Math.max(8, Math.round(34 * (1 - depth * 0.5)));
        const ax = Math.floor(144 + Math.sin(t * 1.1 + y * 0.25) * 10);
        spx(ax - Math.floor(aw / 2), y, aw, 1, `rgba(74, 232, 186, ${(0.20 * (1 - depth * 0.6)).toFixed(2)})`);
      }
      // Natural broken horizontal ripples reflecting the distant town lights (fading organically with depth!)
      for (let i = 0; i < townLights.length; i++) {
        const maxD = 0.28 + ((i * 19) % 5) * 0.12;
        if (depth > maxD) continue;
        if ((y + i * 3 + Math.floor(t * 2)) % 6 === 0) continue;
        const dashW = depth < 0.3 ? 2 : 3;
        const ox = Math.round(Math.sin(t * 2.0 + y * 0.45 + i) * 1.5);
        const a = Math.max(0.08, 0.38 * (1 - depth / maxD));
        const rc = i % 3 === 0 ? `rgba(255, 216, 118, ${a.toFixed(2)})` : `rgba(255, 152, 82, ${a.toFixed(2)})`;
        spx(townLights[i] + ox, y, dashW, 1, rc);
      }
    }

    // ===== 5. MOONLIT SHADED SNOWY HILLSIDE & DETAILED ROUND SNOWMAN BELOW (NO HOUSES!) =====
    if (fairY < VIEW_H - 10) {
      // Gently rolling moonlit snowbank in cool night shadow (layered blue-silver snowdrifts!)
      for (let x = 0; x < VIEW_W; x++) {
        const ridge = Math.round(Math.sin(x * 0.024 + 0.6) * 3 + Math.cos(x * 0.055) * 1.5);
        const sy = fairY + ridge;
        // Deep winter snow shadow body
        spx(x, sy, 1, VIEW_H - sy, "#334f78");
        // Mid shaded snow slope
        spx(x, sy, 1, Math.min(9, VIEW_H - sy), "#5679a8");
        // Soft moonlit crest along the top of the snowbank
        spx(x, sy, 1, Math.min(3, VIEW_H - sy), "#96bce3");
        if (x % 3 !== 0) spx(x, sy, 1, 1, "#cde6fc");
        // Secondary rolling shadow snowdrift lower down
        const sy2 = fairY + 14 + Math.round(Math.cos(x * 0.032) * 3);
        if (sy2 < VIEW_H) {
          spx(x, sy2, 1, VIEW_H - sy2, "#243b5e");
          spx(x, sy2, 1, 2, "#466896");
        }
      }

      // Organic snow-dusted evergreen spruce trees framing the snowy hillside
      for (const [px0, ph, dy0] of [[86, 15, 2], [98, 11, 5], [206, 13, 3], [220, 17, 1]]) {
        for (let r = 0; r < ph; r++) {
          const hw = Math.max(1, Math.round((r / ph) * (ph * 0.36) + (r % 4 === 3 ? 1 : 0)));
          const py = fairY + dy0 - ph + r;
          spx(px0 - hw, py, hw * 2 + 1, 1, "#0d2936");
          if (r % 4 === 1 && r < ph - 2) spx(px0 - hw + 1, py, Math.max(1, hw), 1, "#8bb4db");
        }
      }

      // DETAILED, ROUND, NON-SQUARE SNOWMAN standing on the shaded snowbank with cozy knit beanie & fluttering red scarf!
      const smX = 148, smY = fairY - 5;
      // Soft blue ground shadow under the snowman
      spx(smX - 5, smY + 17, 15, 3, "#203657");
      const MAT_SNOWMAN_POV = [
        ".....ppp......",
        "....pRRRp.....",
        "...pRRRRRp....",
        "...kwwwwwk....",
        "...kskwksk....",
        "...kwwook.....",
        "....ksssk.....",
        "..b.krrrk..b..",
        ".b.kwwwwwkb...",
        "..kwwkwwwk....",
        "..kwwwwwwk.r..",
        "..kwwkwwwk..r.",
        ".kwwwwwwwwk...",
        ".kwwwwwsswk...",
        ".kwwwwssssk...",
        "..kssssssk....",
        "...kkkkkk.....",
      ];
      const smPal = {
        k: "#16243d", w: "#dceeff", s: "#7da2cc", o: "#ff8820",
        r: "#d92b44", R: "#c9243d", p: "#fff2dc", b: "#59331e",
      };
      for (let r = 0; r < MAT_SNOWMAN_POV.length; r++) {
        const row = MAT_SNOWMAN_POV[r];
        for (let c = 0; c < row.length; c++) {
          const ch = row[c];
          if (ch !== "." && smPal[ch]) spx(smX - 4 + c, smY + r, 1, 1, smPal[ch]);
        }
      }
      // Delicate abundant 1px moonlit snow sparkles across the shaded hillside!
      for (let i = 0; i < 42; i++) {
        const sx = 76 + ((i * 23 + (i % 5) * 7) % 156);
        const sy = fairY + 3 + ((i * 11 + (i % 7) * 3) % 26);
        if (sy >= VIEW_H - 18) continue;
        const tw = Math.sin(t * (1.7 + (i % 4) * 0.4) + i * 2.3);
        if (tw > 0.45) {
          spx(sx, sy, 1, 1, tw > 0.82 ? "#ffffff" : (tw > 0.64 ? "#e2f2ff" : "rgba(205, 232, 255, 0.72)"));
        }
      }
    }

    // Gentle crisp snowflakes drifting past the window
    for (let i = 0; i < 24; i++) {
      const sx = Math.floor((i * 31 + Math.sin(t + i) * 6 + VIEW_W) % VIEW_W);
      const sy = Math.floor((i * 19 + t * 11) % (VIEW_H - 18));
      spx(sx, sy, 1, 1, "rgba(235, 246, 255, 0.72)");
    }

    // ===== 6. AUTHENTIC LEFT SIDE PANE: ILLUMINATED FERRIS WHEEL TRUSS SPOKES & RIM ARC! =====
    // Drawn strictly in the left window bay (x < 68) — angled giant Ferris wheel structure with bright golden/rose LEDs!
    const wheelShift = (alt * 196) % 28;
    // Outer sweeping steel rim arc rising diagonally on the left
    for (let y = 0; y < VIEW_H - 16; y++) {
      const rx = Math.floor(54 - y * 0.22 + Math.sin(y * 0.03) * 2);
      spx(rx - 2, y, 4, 1, "#162038");
      spx(rx - 1, y, 2, 1, "#3d5585");
      if ((y + Math.floor(wheelShift)) % 6 === 0) {
        spx(rx, y, 2, 2, (y % 12 < 6) ? "#ff5c7c" : "#6be0ff");
      }
    }
    // Two radial steel spokes connecting to the rim on the left side pane
    for (let s = 0; s < 3; s++) {
      const yStart = Math.floor(-10 + s * 42 + wheelShift);
      for (let k = 0; k < 56; k++) {
        const sx = 6 + k;
        const sy = yStart + Math.floor(k * 0.35);
        if (sx < 64 && sy >= 0 && sy < VIEW_H - 18) {
          spx(sx, sy, 1, 1, "#2a3c61");
          if (k % 8 === 0) spx(sx, sy, 1, 1, PAL.gold);
        }
      }
    }

    // ===== 7. FIRST-PERSON CABIN WINDOW FRAME (ANGLED DARK PILLARS + WARM RECESSED LED STRIP + GLASS SHINE!) =====
    // Subtle 1px diagonal window glass reflections
    for (let g = 0; g < 22; g++) {
      spx(90 + g, 18 + g, 1, 1, "rgba(210, 238, 255, 0.11)");
      spx(95 + g, 16 + g, 1, 1, "rgba(210, 238, 255, 0.07)");
      spx(226 - g, 24 + g, 1, 1, "rgba(210, 238, 255, 0.09)");
    }
    // Delicate frosted corner lace on the upper right & left glass corners
    for (let r = 0; r < 14; r++) {
      const fl = Math.max(0, 14 - r);
      if (r % 2 === 0) {
        spx(VIEW_W - 11 - fl, 11 + r, fl, 1, "rgba(205, 236, 255, 0.22)");
        spx(74, 11 + r, Math.floor(fl * 0.7), 1, "rgba(205, 236, 255, 0.18)");
      }
    }

    // Dark cabin top header, bottom sill, left outer edge, right outer edge & angled center-left pillar (x = 64..74)!
    spx(0, 0, VIEW_W, 11 + swayY, "#120c14");
    spx(0, 10 + swayY, VIEW_W, 1, "#4a3324");
    spx(0, 0, 10, VIEW_H, "#120c14");
    spx(VIEW_W - 10, 0, 10, VIEW_H, "#120c14");
    // Angled center-left structural window pillar separating the wheel-side pane from the panoramic vista!
    for (let y = 10 + swayY; y < VIEW_H - 18; y++) {
      const px0 = Math.floor(62 + (y - 10) * 0.08);
      spx(px0, y, 10, 1, "#160f18");
      spx(px0 + 1, y, 2, 1, "#33222b");
      // Warm glowing dotted LED light strip recessed along the cabin pillar (just like the reference photo!)
      if (y % 5 === 0) {
        spx(px0 + 8, y, 1, 2, "#ffd978");
        spx(VIEW_W - 11, y, 1, 2, "#ffd978");
      }
    }

    // Sleek Bottom Sill, Polished Brass Safety Handrail & One Cozy Steaming Cocoa Mug on the Far Right!
    const sillY = VIEW_H - 18 + swayY;
    spx(0, sillY, VIEW_W, VIEW_H - sillY + 4, "#120c14");
    spx(10, sillY, VIEW_W - 20, 2, "#4a3020");
    spx(10, sillY - 5, VIEW_W - 20, 2, "#7a531d");
    spx(10, sillY - 5, VIEW_W - 20, 1, PAL.gold);
    for (const bx of [76, 156, 232]) spx(bx, sillY - 4, 2, 4, "#4a3214");

    // Properly Scaled, Super-Detailed FIRST-PERSON FOREGROUND COCOA MUG (18x19px) resting on the right window sill!
    const mx = 216, my = sillY - 16;
    const MAT_FP_MUG = [
      ".....kkkkkkkkkk.....",
      "...kkwwwwwwwwwwkk...",
      "..kwccmmccmmccccwk..",
      "..kwccccccccccccwk..",
      "...kkwwwwwwwwwwkk...",
      ".kkkkrrrrrrrrrrrk...",
      "krrrkrrRrrrrrrddk...",
      "kr.krrrRrrwwrrddk...",
      "kr.krrrRrwwwwrddk...",
      "kr.krrrRrrwwrrddk...",
      "krrrkrrRrrrrrrddk...",
      ".kkkkgggggggggggk...",
      "...krrrRrrrrrrddk...",
      "...krrrRrrrrrrddk...",
      "...krrrRrrrrrrddk...",
      "....krrrrrrrrddk....",
      ".....kkkkkkkkkk.....",
    ];
    const mugPal = {
      k: "#140b12", w: "#fff4e2", c: "#4a2316", m: "#ffffff",
      r: "#b82238", R: "#e3465d", d: "#751223", g: PAL.gold,
    };
    // Soft mug shadow on wooden sill
    spx(mx + 3, sillY, 15, 2, "#24130d");
    for (let r = 0; r < MAT_FP_MUG.length; r++) {
      const row = MAT_FP_MUG[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch !== "." && mugPal[ch]) spx(mx + c, my + r, 1, 1, mugPal[ch]);
      }
    }
    // Gentle curling warm steam wisps rising softly from the first-person cocoa mug!
    for (let s = 0; s < 3; s++) {
      const stP = ((t * 0.55 + s * 0.33) % 1);
      const stX = mx + 7 + s * 3 + Math.round(Math.sin(t * 2.2 + s * 2) * 1.5);
      const stY = Math.round(my - 2 - stP * 12);
      const stA = Math.max(0.06, 0.36 * Math.sin(stP * Math.PI));
      spx(stX, stY, 2, 2, `rgba(240, 248, 255, ${stA.toFixed(2)})`);
    }

    // Crisp unobtrusive caption on the bottom dark bar
    const caption = rt >= 19.0 && rt <= 33.0
      ? "НА САМОЙ ВЕРШИНЕ ПОД СИЯНИЕМ • [E] — СОЙТИ"
      : (rt > 33.0 ? "МЕДЛЕННО СПУСКАЕМСЯ К ЯРМАРКЕ... • [E]" : "МЕДЛЕННО ПОДНИМАЕМСЯ ВСЁ ВЫШЕ... • [E]");
    drawPixelText(spx, caption, VIEW_W / 2, VIEW_H - 9 + swayY, PAL.gold, { scale: 1 });

    // Smooth entry & exit fade
    let fade = 0;
    if (rt < 0.85) fade = 1 - rt / 0.85;
    else if (rt > FERRIS_RIDE_DUR - 1.0) fade = (rt - (FERRIS_RIDE_DUR - 1.0)) / 1.0;
    if (fade > 0.01) spx(0, 0, VIEW_W, VIEW_H, `rgba(3, 6, 14, ${Math.min(1, fade).toFixed(2)})`);
  }

  function drawFairLamp(R, lp, t) {
    const { px, drawSoftGlow } = R;
    const x = lp.x;
    const sw = Math.round(lp.sway);
    // Ornate Victorian cast-iron pedestal base + decorative scroll
    px(x - 3, 115, 7, 3, PAL.ink);
    px(x - 2, 111, 5, 4, PAL.ink);
    px(x - 1, 112, 3, 3, PAL.rac0);
    px(x - 1, 67, 3, 45, PAL.ink);
    px(x, 68, 1, 43, PAL.rac1);
    // Decorative iron scroll bracket
    px(x - 4 + sw, 68, 3, 1, PAL.ink);
    px(x + 2 + sw, 68, 3, 1, PAL.ink);
    // Hexagonal lantern cage with pointed snow-tufted finial
    px(x - 4 + sw, 65, 9, 2, PAL.ink);
    px(x - 3 + sw, 63, 7, 2, PAL.ink);
    px(x - 2 + sw, 62, 5, 1, PAL.snowCrisp);
    px(x - 1 + sw, 61, 3, 1, "#ffffff");
    px(x - 3 + sw, 67, 7, 8, PAL.ink);
    px(x - 2 + sw, 68, 5, 6, PAL.amber);
    px(x - 1 + sw, 69, 3, 4, PAL.gold);
    px(x + sw, 70, 1, 2, PAL.cream);
    // Organic flickering circular halo
    const flick = 0.16 + Math.sin(t * 4.3 + x * 0.1) * 0.035 + Math.sin(t * 9.7 + x) * 0.015;
    drawSoftGlow(x + sw, 71, 20, `rgba(255, 205, 110, ${flick.toFixed(3)})`);
    drawSoftGlow(x + sw, 71, 10, "rgba(255, 232, 155, 0.22)");
  }

  function drawCatenaryGarland(R, x1, y1, x2, y2, sag, t, withPennants = false) {
    const { px, drawSoftGlow } = R;
    const steps = Math.max(12, Math.floor(Math.abs(x2 - x1) / 3));
    const cols = [PAL.gold, PAL.berry2, PAL.emerald2, PAL.ice2];
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = Math.round(x1 + (x2 - x1) * f);
      const y = Math.round(y1 + (y2 - y1) * f + Math.sin(f * Math.PI) * sag);
      px(x, y, 2, 1, PAL.ink);
      if (withPennants && i > 0 && i < steps && i % 4 === 0) {
        const pCol = cols[(i / 4) % cols.length];
        px(x - 2, y + 1, 5, 2, pCol);
        px(x - 1, y + 3, 3, 2, pCol);
        px(x,     y + 5, 1, 1, pCol);
      } else if (i % 5 === 2) {
        const bCol = cols[Math.floor(i / 5) % cols.length];
        const on = Math.sin(t * 3.4 + i) > -0.45;
        px(x, y + 1, 2, 2, on ? bCol : PAL.wood1);
        if (on) drawSoftGlow(x + 1, y + 2, 4, "rgba(255, 224, 140, 0.12)");
      }
    }
  }

  function drawPolarOwl(R, t) {
    if (!owl.active) return;
    const { drawMatrix } = R;
    const frame = Math.floor(t * 7.5) % OWL_FRAMES.length;
    const ox = Math.floor(owl.x);
    const oy = Math.floor(owl.y + OWL_BOB[frame] + Math.sin(t * 2.2) * 1.5);
    drawMatrix(OWL_FRAMES[frame], ox, oy, {
      k: "#2a354d", W: "#ffffff", w: PAL.snowCrisp, s: PAL.snowMist, G: PAL.gold,
    });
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
    const { px, drawMatrix, drawLushPine, drawSoftGlow } = R;
    const q = getQuest();

    // 1. Deep starry night sky gradient
    px(0, 0, WORLD_W, 38, PAL.skyTop);
    px(0, 38, WORLD_W, 28, PAL.skyMid);
    px(0, 66, WORLD_W, 34, PAL.skyLow);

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

    // Glowing crescent moon
    drawSoftGlow(680, 22, 20, "rgba(220, 233, 247, 0.10)");
    drawSoftGlow(680, 22, 11, "rgba(255, 245, 220, 0.22)");
    drawSoftGlow(680, 22, 7, PAL.cream);
    drawSoftGlow(683, 20, 6, PAL.skyTop);

    drawPolarOwl(R, t);

    for (const l of lanterns) drawSkyLantern(R, l.x, l.y, t);

    for (const fp of farPines) {
      drawLushPine(fp.x, 102, fp.tiers, { darkOnly: true, baseHalf: 3, stepW: 3, tierH: 8 });
    }
    for (const np of nearPines) {
      drawLushPine(np.x, 108, np.tiers, { baseHalf: 4, stepW: 3, tierH: 9 });
    }

    // Snowy fairground ground with organic snow mounds
    px(0, 98, WORLD_W, 12, PAL.snowMist);
    px(0, 108, WORLD_W, 36, PAL.snowCrisp);
    for (let gx = 14; gx < WORLD_W; gx += 64) {
      const oy = (gx * 7) % 5;
      px(gx, 111 + oy, 18, 2, "#ffffff");
      px(gx + 3, 110 + oy, 12, 1, "#ffffff");
      px(gx + 22, 136, 26, 4, PAL.snowMist);
      px(gx + 26, 135, 18, 2, PAL.snowMist);
      px(gx + 30, 138, 10, 2, "#7698be");
    }

    // 2. Fairground Architecture & Zones
    drawSnowExpress(R, t);
    drawShootingBooth(R, t, q);
    drawSweetsStall(R, t, q);
    drawIceRink(R, t);

    drawCatenaryGarland(R, 118, 56, 198, 54, 10, t, true);
    drawCatenaryGarland(R, 292, 54, 342, 58, 8, t, false);
    drawCatenaryGarland(R, 434, 58, 530, 64, 12, t, true);
    drawCatenaryGarland(R, 530, 64, 682, 58, 14, t, false);
    drawCatenaryGarland(R, 682, 58, 842, 64, 14, t, false);
    drawCatenaryGarland(R, 842, 64, 892, 58, 7, t, true);

    for (const lp of lamps) drawFairLamp(R, lp, t);

    // Detailed woven wicker Sky Lantern Basket + hanging sample lantern post!
    px(847, 97, 2, 24, PAL.ink);
    px(848, 97, 8, 2, PAL.ink);
    drawSkyLantern(R, 854, 100 + Math.round(Math.sin(t * 3) * 1), t);
    drawMatrix(BASKET_MAT, 850, 112, {
      k: PAL.ink, w: PAL.wood3, W: PAL.wood4, d: PAL.wood1,
      O: PAL.amber, g: PAL.gold, C: PAL.cream,
    });

    drawCatenaryGarland(R, 962, 58, 1135, 66, 12, t, true);
    drawCatenaryGarland(R, 1135, 66, 1212, 86, 8, t, false);
    drawCarousel(R, t, q, players);
    drawFerrisBench(R, t);
    drawGiantFerrisWheel(R, t);

    for (const fp of footprints) {
      const a = Math.min(0.55, fp.life / 4.2);
      px(fp.x - 1, fp.y, 3, 2, `rgba(110, 142, 180, ${a.toFixed(2)})`);
    }

    // 3. Depth-sorted characters
    const drawables = [];
    drawables.push({ y: 122, fn: () => drawTimofey(R, 118, 95, t, false) });
    if (!q.ch2PlyukhFreed) {
      drawables.push({ y: 120, fn: () => drawPlyukhStuck(R, 488, 109, t) });
    } else {
      drawables.push({ y: 122, fn: () => drawPlyukh(R, getPlyukhX(q), 101, t, false) });
    }
    if (!q.ch2Sheet2 && !q.ch2Completed && !finaleMode) {
      drawables.push({ y: 120, fn: () => drawSparrow(R, 680, 107, t, "boss", true, false) });
    }
    drawables.push({
      y: 123,
      fn: () => drawAglaya(R, 1010, 96, t, { withOrgan: true, playing: q.ch2Completed || finaleMode, flip: false }),
    });

    players.forEach((pl) => {
      if (!pl.hidden) drawables.push({ y: pl.y, fn: () => drawPlayer(R, pl, t, 0) });
    });
    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) d.fn();

    // 4. Snowballs & Exact-Gravity (g=95) Dotted Aim Trajectory!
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

    // 5. Particles, Falling Snow & Floating [E] Hint
    for (const pt of particles) px(pt.x, pt.y, 2, 2, pt.col);
    for (const s of snow) px(s.x, s.y, s.size, s.size, s.bright ? "#ffffff" : PAL.snowCrisp);

    if (showHints && players[activeIdx] && !players[activeIdx].hidden) {
      const near = getNearestSpot(players[activeIdx]);
      if (near && spots[near]) {
        const sp = spots[near];
        const hx = near === "plyukh" ? getPlyukhX(q) : sp.x;
        const hy = near === "shooting" || near === "sweets" ? 42 : (near === "carousel" ? 50 : (near === "bench" ? 56 : (near === "ferrisWheel" ? 68 : 82)));
        drawInteractHint(R, hx, hy, t);
      }
    }

    if (ferrisRideActive) drawFerrisRideCutscene(R, t);
  }

  return {
    worldWidth: WORLD_W,
    clampWalkable,
    isOnIce,
    getNearestSpot,
    spawnBurst,
    launchLantern,
    triggerOwl,
    toggleCarouselRide,
    setPlayerHorse,
    isPlayerRiding,
    resetRide,
    isRiding: () => riderHorse[0] >= 0 || riderHorse[1] >= 0 || ferrisRideActive,
    toggleBench,
    isBenchSeated,
    startFerrisRide,
    stopFerrisRide,
    isFerrisRiding,
    setFinaleMode,
    onSnowballHit, getNpcHitboxes: () => [{ key: 'timofey', x: 86, y: 108, r: 14 }, { key: 'plyukh', x: 488, y: 112, r: 13 }, { key: 'aglaya', x: 1010, y: 108, r: 14 }],
    update,
    draw,
  };
}
