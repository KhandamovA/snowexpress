import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";

// Chapter 8 Secret Easter Egg Location: «Платформа 9¾ и станция Хогсмид» (580×320 Large 2D Isometric World!)
// Full 2D free-roam (up/down/left/right like Festive Square!) in cozy 3/4 pseudo-isometric perspective:
// - TOP PANORAMA (y=0..150): Grand Animated Winter Hogwarts Castle on snowy crags across the Frozen Black Lake
//   (Great Hall, massive conical Grand Staircase Tower, Stone Viaduct & stairs down to Boathouse, Clock Tower,
//   Astronomy Tower, 35+ flickering candlelit windows, 3 chimney smoke plumes, soaring owl, shimmering lake reflections!)
// - LEFT WING (x=18..214): Movie-inspired King's Cross 9¾ Victorian Iron-and-Glass Vault in 3/4 perspective
//   (3 receding cast-iron lattice roof arches, warm ochre brick bays, burgundy gold-trimmed signs, glowing round station clock,
//   and the brick portal arch "9 ¾" leading back to Station 00:00!)
// - RIGHT WING (x=396..556): Movie-inspired Hogsmeade Station House in 3/4 pseudo-isometry
//   (steep snow-laden slate roof with visible side gable, smoking stone chimney, warm glowing ticket window,
//   wrought-iron canopy, departure schedule board & vintage station lanterns!)
// - WIDE COBBLED PLATFORM (y=164..286): Free 2D stroll down to snow-dusted railway tracks & up to the lakeside parapet!
//   Interactive spots: Brick Arch 9¾ (exit), Station Clock, Luggage Trunk (4 striped House Scarves), Pettable Snowy Owl,
//   Lakeside Bench for 2 facing Hogwarts, Hogsmeade Schedule Board, and Deluminator Magic Lamp!
export function createCh8Platform934Scene(getQuest) {
  const WORLD_W = 580;
  const WORLD_H = 320;

  const stars = Array.from({ length: 120 }, (_, i) => ({
    x: (i * 47 + (i % 7) * 19) % 640,
    y: 2 + ((i * 13) % 52),
    bright: i % 5 === 0,
    phase: i * 0.63,
  }));

  const snow = Array.from({ length: 92 }, (_, i) => ({
    x: (i * 23) % VIEW_W,
    y: (i * 17) % VIEW_H,
    spd: 9 + (i % 3) * 6,
    layer: i % 3,
    phase: i * 0.42,
  }));

  const footprints = [];
  const lastStepPos = [{ x: -999, y: -999 }, { x: -999, y: -999 }];
  const fx = [];
  const benchSeats = [false, false];

  let owlHappyT = 0;
  const LAMPS = [
    { x: 196, y: 212 },
    { x: 226, y: 174 },
    { x: 374, y: 182 },
    { x: 406, y: 232 },
    { x: 526, y: 236 },
  ];
  const lampTimers = LAMPS.map(() => 0);
  let scopeOpen = false;

  const spots = {
    exitArch:      { x: 96,  y: 218, radius: 28 },
    stationClock:  { x: 186, y: 216, radius: 26 },
    houseTrunk:    { x: 244, y: 242, radius: 28 },
    snowyOwl:      { x: 316, y: 228, radius: 26 },
    hogwartsScope: { x: 244, y: 178, radius: 26 },
    castleBench:   { x: 294, y: 178, radius: 26 },
    magicLamp0:    { x: 196, y: 216, radius: 22 },
    magicLamp1:    { x: 226, y: 180, radius: 20 },
    magicLamp2:    { x: 374, y: 186, radius: 24 },
    magicLamp3:    { x: 406, y: 236, radius: 22 },
    magicLamp4:    { x: 526, y: 240, radius: 24 },
    scheduleBoard: { x: 454, y: 236, radius: 28 },
  };

  // --- Handcrafted Reference-Accurate Curved Pixel-Art Sprites ---
  // Snowy Owl (Hedwig) perched with round snowy head, big golden eyes, spotted wing & crimson wax-sealed letter! (16x17)
  const OWL_IDLE = [
    "....kkkkkkkk....",
    "..kkWWWWWWWWkk..",
    ".kWWkkWWWWkkWWk.",
    ".kWkyKWwwWKykWk.",
    ".kWkyyWkkWyykWk.",
    ".kWWyyWkkWyyWWk.",
    ".kWWWkkkkkkWWWk.",
    "kWWWkeeeeeekWWWk",
    "kWkWkeerrekeWWsk",
    "kWWkkeeeeeekWWsk",
    "kWkWWkkkkkkWWWsk",
    "kWWkWWWWWWWWsssk",
    ".kWksWWWWWssssk.",
    ".kkWWssssssWWkk.",
    "...kkWWssWWkk...",
    "....kYYkkYYk....",
    "....kkkkkkkk....",
  ];

  // Snowy Owl (Hedwig) happy petted wing-flap with ^ ^ smiling eyes & speckled wings! (20x17)
  const OWL_HAPPY = [
    "......kkkkkkkk......",
    "....kkWWWWWWWWkk....",
    "...kWWWWWWWWWWWWk...",
    "...kWWkkWWWWkkWWk...",
    "..kWWkWWkWWkWWkWWk..",
    "..kWWWWWWkkWWWWWWk..",
    ".kkWWWWWWkkWWWWWWkk.",
    "kWWkWWWWWWWWWWWWkWWk",
    "kWkWWWWWssssWWWWWkWk",
    "kWWkWWWssWWssWWWkWWk",
    ".kkWWWWWssssWWWWWkk.",
    "...kWWWWssssWWWWk...",
    "....kkWWssssWWkk....",
    ".....kkWWWWWWkk.....",
    "......kYYkkYYk......",
    "......kkkkkkkk......",
  ];

  // Ornate Victorian Luggage Trolley with Hogwarts crest leather trunk, side satchel, spoked wheels & draped scarves! (34x24)
  const TROLLEY_MAT = [
    "....................kkkkkkkk......",
    "...................keeeeeeeeeek...",
    ".kkkk..............keeerreeeeek...",
    "kGGggk...kkkkkk....keeeeeeeeeek...",
    ".kkGgk..krrYYrrk...kkkkkkkkkkkk...",
    "..kGgk.krrYggYrrkkkkkkkkkk........",
    "..kGgk.kgggggggggggggggggk........",
    "..kGgkkbbGGbbbbbbbbbbGGbbk........",
    "..kGgkkbbGGbbbGGGGbbbGGbbk........",
    "..kGgkkbbGGbbGggggGbbGGbbkkkkkkkk.",
    "..kGgkkbbGGbbGgGGgGbbGGbbkBBGGbBBk",
    "..kGgkkddGGbbbGGGGbbbGGddkBBGGbBBk",
    "..kGgkkddGGddddddddddGGddkddGGdddK",
    "..kGgkkddGGddddddddddGGddkddGGdddk",
    "..kGgkkGGGGGGGGGGGGGGGGGGkGGGGGGgk",
    "..kGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGk",
    "..kggggggggggggggggggggggggggggggk",
    "...kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.",
    "....kksskk................kksskk..",
    "...ksGkkGsk..............ksGkkGsk.",
    "...kskGGksk..............kskGGksk.",
    "...ksGkkGsk..............ksGkkGsk.",
    "....kksskk................kksskk..",
    ".....kkkk..................kkkk...",
  ];

  // Sleek Curved Brass Hogwarts Telescope on turned oak tripod! (18x19)
  const TELESCOPE_MAT = [
    ".............kkk..",
    "..........kkkGGgk.",
    ".......kkkGGGggBkk",
    "....kkkGGGgggGGBBk",
    "..kkGGGgggggGGgBBk",
    ".kGGggggggggGGgBkk",
    ".kggkkkkkkkkGGgkk.",
    "..kk......kkGGkk..",
    "..........kGGk....",
    ".........kwwwwk...",
    "........kwwkkwwk..",
    ".......kwwk..kwwk.",
    "......kwwk.kk.kwwk",
    ".....kwwk..kw..kww",
    "....kwwk...kw...kw",
    "...kwwk....kw....k",
    "..kGGk....kGGk...k",
    "..kkk......kk....k",
  ];

  // Organic Plump Round 2-Ball Wizard Snowman in pointed star hat & house scarf! (15x22)
  const WIZARD_SNOWMAN_MAT = [
    ".......kk......",
    "......khhk.....",
    ".....khhHk.....",
    "....khhhhHk....",
    "....khhYhhk....",
    "...khhhhhhhk...",
    "..kGGGGGGGGGk..",
    ".khhhhhhhhhhhk.",
    "..kkkWWWWWWkkk.",
    "....kWWkWWkWk..",
    "....kWpoooWWk..",
    "....kssWWWWsk..",
    "...krrYYrrYYrk.",
    "..t.kWWWWWWk.t.",
    ".t.kWWkWWrrYk.t",
    "...kWWWWWWrrk..",
    "..kssWWWWWWssk.",
    "..kssWkWWWWssk.",
    "..kssWWWWWWssk.",
    "...kssssssssk..",
    "....kkkkkkkk...",
  ];

  const CAGE_MAT = [
    "....kk....",
    "...kGGk...",
    "..kG..Gk..",
    ".kG.g..Gk.",
    "kG.g.g..Gk",
    "kGGGGGGGGk",
    "kG.g.g..Gk",
    "kG.g.g..Gk",
    "kG.g.g..Gk",
    "kGGGGGGGGk",
    "kddddddddk",
    ".kkkkkkkk.",
  ];

  // Round glowing Victorian station clock (15x15)
  const CLOCK_MAT = [
    "....kkkkkkk....",
    "..kkGGGGGGGkk..",
    ".kGGcccccccGGk.",
    ".kGccckckcccGk.",
    "kGcccckckccccGk",
    "kGcccccHcccccGk",
    "kGcccccHcccccGk",
    "kGcckkkHrrrrkGk",
    "kGcccccccccccGk",
    "kGcccccccccccGk",
    ".kGcccccccccGk.",
    ".kGGcccccccGGk.",
    "..kkGGGGGGGkk..",
    "....kkkkkkk....",
  ];

  // 36 animated candlelit windows across Hogwarts Castle (world panorama coordinates)
  const castleWindows = [
    // Great Hall tall arched stained-glass windows (x=218..274)
    { x: 222, y: 66, w: 3, h: 11, ph: 0.2, warm: true },
    { x: 229, y: 66, w: 3, h: 11, ph: 1.3, warm: true },
    { x: 236, y: 66, w: 3, h: 11, ph: 2.5, warm: true },
    { x: 243, y: 66, w: 3, h: 11, ph: 3.7, warm: true },
    { x: 250, y: 66, w: 3, h: 11, ph: 4.9, warm: true },
    { x: 257, y: 66, w: 3, h: 11, ph: 0.8, warm: true },
    { x: 264, y: 66, w: 3, h: 11, ph: 2.1, warm: true },
    // West Wing & Great Hall gable
    { x: 206, y: 62, w: 4, h: 6, ph: 1.6, warm: true },
    { x: 196, y: 72, w: 2, h: 5, ph: 3.2, warm: true },
    { x: 208, y: 76, w: 2, h: 4, ph: 4.4, warm: false },
    // Grand Staircase Tower (huge conical roof tower x=278..312)
    { x: 286, y: 44, w: 3, h: 5, ph: 0.9, warm: true },
    { x: 295, y: 44, w: 3, h: 5, ph: 2.3, warm: true },
    { x: 290, y: 54, w: 4, h: 6, ph: 3.9, warm: true },
    { x: 284, y: 64, w: 2, h: 5, ph: 1.1, warm: false },
    { x: 298, y: 64, w: 2, h: 5, ph: 5.0, warm: true },
    { x: 291, y: 74, w: 3, h: 5, ph: 2.7, warm: true },
    // Central Viaduct Courtyard & Bridge Lanterns
    { x: 320, y: 74, w: 2, h: 4, ph: 0.4, warm: true },
    { x: 332, y: 74, w: 2, h: 4, ph: 1.8, warm: true },
    { x: 344, y: 74, w: 2, h: 4, ph: 3.1, warm: true },
    { x: 356, y: 74, w: 2, h: 4, ph: 4.6, warm: true },
    // Clock Tower & Astronomy Tower (right citadel x=366..446)
    { x: 376, y: 52, w: 5, h: 5, ph: 1.5, warm: true }, // glowing round clock face!
    { x: 377, y: 62, w: 3, h: 5, ph: 2.9, warm: true },
    { x: 392, y: 46, w: 2, h: 4, ph: 0.6, warm: true },
    { x: 398, y: 46, w: 2, h: 4, ph: 4.1, warm: false },
    { x: 394, y: 56, w: 3, h: 6, ph: 2.2, warm: true },
    { x: 394, y: 67, w: 3, h: 5, ph: 3.5, warm: true },
    { x: 410, y: 40, w: 3, h: 5, ph: 1.2, warm: true }, // Astronomy Tower high window
    { x: 410, y: 52, w: 3, h: 5, ph: 4.8, warm: true },
    { x: 410, y: 64, w: 3, h: 5, ph: 2.4, warm: true },
    { x: 424, y: 58, w: 2, h: 5, ph: 0.7, warm: true },
    { x: 432, y: 62, w: 2, h: 4, ph: 3.3, warm: false },
    { x: 440, y: 68, w: 2, h: 4, ph: 1.9, warm: true },
    // Boathouse warm glowing window down at the frozen lake edge!
    { x: 332, y: 108, w: 4, h: 3, ph: 0.5, warm: true },
    { x: 338, y: 108, w: 2, h: 3, ph: 2.1, warm: true },
  ];

  function clampWalkable(x, y) {
    let cx = Math.max(38, Math.min(WORLD_W - 38, x));
    let cy = Math.max(170, Math.min(282, y));
    // Keep players from walking inside the solid left brick wall (x < 208, y < 208)
    if (cx < 206 && cy < 208) {
      if (206 - cx < 208 - cy) cx = 206;
      else cy = 208;
    }
    // Keep players from walking inside the Hogsmeade station house footprint (x > 400, y < 224)
    if (cx > 400 && cy < 224) {
      if (cx - 400 < 224 - cy) cx = 400;
      else cy = 224;
    }
    return { x: cx, y: cy };
  }

  function getNearestSpot(pl) {
    if (!pl) return null;
    let best = null, bestD = 999;
    for (const [key, sp] of Object.entries(spots)) {
      const d = Math.hypot(pl.x - sp.x, pl.y - sp.y);
      if (d <= sp.radius && d < bestD) { best = key; bestD = d; }
    }
    return best;
  }

  function spawnBurst(x, y, col = PAL.gold, count = 16) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const sp = 14 + Math.random() * 26;
      fx.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 12, col, life: 0.65 + Math.random() * 0.55 });
    }
  }

  function triggerOwlPet() {
    owlHappyT = 2.8;
    spawnBurst(316, 204, PAL.gold, 14);
    spawnBurst(316, 200, "#ff8ca8", 6);
  }

  function triggerMagicLamp(idx = 2) {
    const i = Math.max(0, Math.min(LAMPS.length - 1, idx | 0));
    lampTimers[i] = 4.2;
    spawnBurst(LAMPS[i].x, LAMPS[i].y - 40, PAL.gold, 18);
  }

  function toggleBenchSeat(idx, players) {
    const pl = players[idx];
    if (!pl) return false;
    if (benchSeats[idx]) {
      benchSeats[idx] = false;
      pl.seated = false;
      pl.y = 184;
      return false;
    }
    benchSeats[idx] = true;
    pl.seated = true;
    pl.x = idx === 0 ? 286 : 302;
    pl.y = 171;
    pl.dir = 1;
    return true;
  }

  function isBenchSeated(idx) { return Boolean(benchSeats[idx]); }
  function isScopeOpen() { return scopeOpen; }
  function toggleScope(force) { scopeOpen = typeof force === "boolean" ? force : !scopeOpen; return scopeOpen; }
  function isLocked(idx) { return Boolean(benchSeats[idx]) || scopeOpen; }

  function resetActivities(players) {
    benchSeats[0] = false;
    benchSeats[1] = false;
    scopeOpen = false;
    if (players) {
      for (const pl of players) if (pl) pl.seated = false;
    }
  }

  function update(dt, t, players) {
    if (owlHappyT > 0) owlHappyT = Math.max(0, owlHappyT - dt);
    for (let i = 0; i < lampTimers.length; i++) if (lampTimers[i] > 0) lampTimers[i] = Math.max(0, lampTimers[i] - dt);
    for (const s of snow) {
      s.y += s.spd * dt;
      s.x = (s.x + Math.sin(t * 1.3 + s.phase) * 7 * dt + VIEW_W) % VIEW_W;
      if (s.y > VIEW_H) s.y = -2;
    }
    if (players) {
      for (let i = 0; i < players.length; i++) {
        const pl = players[i];
        if (!pl || pl.seated || pl.hidden) continue;
        const d = Math.hypot(pl.x - lastStepPos[i].x, pl.y - lastStepPos[i].y);
        if (d >= 7) {
          lastStepPos[i].x = pl.x; lastStepPos[i].y = pl.y;
          footprints.push({ x: Math.floor(pl.x), y: Math.floor(pl.y) + (footprints.length % 2), life: 5.5, maxLife: 5.5 });
          if (footprints.length > 90) footprints.shift();
        }
      }
    }
    for (let i = footprints.length - 1; i >= 0; i--) {
      footprints[i].life -= dt;
      if (footprints[i].life <= 0) footprints.splice(i, 1);
    }
    for (let i = fx.length - 1; i >= 0; i--) {
      const p = fx[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 24 * dt; p.life -= dt;
      if (p.life <= 0) fx.splice(i, 1);
    }
  }

  // Helper: pointed snow-dusted Gothic turret spire
  function drawSpire(fn, cx, baseY, baseW, h, colBody, colSnow) {
    for (let row = 0; row < h; row++) {
      const rw = Math.max(1, Math.round(((h - row) / h) * baseW));
      const rx = cx - Math.floor(rw / 2);
      fn(rx, baseY - row, rw, 1, colBody);
      if (rw >= 3 && row > 1) fn(rx, baseY - row, Math.max(1, Math.floor(rw * 0.38)), 1, colSnow);
    }
    fn(cx, baseY - h - 3, 1, 4, "#a6c3e6");
  }

  function drawVictorianLamp(wpx, drawSoftGlow, x, y, t, magT = 0) {
    // Grounded curved wrought-iron lamp post with glowing lantern head & holiday wreath
    wpx(x - 3, y - 2, 7, 3, "#161d2e");
    wpx(x - 2, y - 4, 5, 2, "#24314d");
    wpx(x - 1, y - 36, 3, 33, "#1a2338");
    wpx(x, y - 36, 1, 33, "#3c4f73");
    // Curved iron brackets
    wpx(x - 4, y - 38, 9, 2, "#1a2338");
    wpx(x - 3, y - 45, 7, 7, "#1a2338");
    const dim = magT > 0.8 && magT < 3.4;
    wpx(x - 2, y - 44, 5, 5, dim ? "#3c4b66" : "#ffd570");
    if (!dim) wpx(x - 1, y - 44, 3, 3, "#fff8db");
    wpx(x - 4, y - 47, 9, 2, "#2a3b5c");
    wpx(x - 3, y - 48, 7, 2, "#eef6ff");
    wpx(x - 2, y - 25, 5, 4, "#175740"); wpx(x - 1, y - 23, 3, 2, "#b5222e");
    if (!dim) {
      drawSoftGlow(x, y - 41, 15 + Math.sin(t * 3 + x) * 1.5, "rgba(255, 214, 120, 0.28)");
      // Warm light pool on snowy flagstones below!
      wpx(x - 10, y - 1, 21, 5, "rgba(255, 214, 120, 0.14)");
    }
  }

  function draw(R, t, players, cam, activeIdx, showHint) {
    const { spx, drawMatrix, drawSoftGlow, drawLushPine } = R;
    const q = getQuest ? getQuest() : {};
    const camX = Math.floor(cam.x || 0);
    const camY = Math.floor(cam.y || 0);

    // World-space 2D drawing helpers (supporting BOTH camX & camY!)
    const wpx = (x, y, w, h, col) => spx(Math.floor(x) - camX, Math.floor(y) - camY, w, h, col);
    const wGlow = (x, y, rad, col) => drawSoftGlow(Math.floor(x) - camX, Math.floor(y) - camY, rad, col, true);
    const wMat = (mat, x, y, map, flip = false) => {
      for (let r = 0; r < mat.length; r++) {
        const row = mat[r];
        for (let c = 0; c < row.length; c++) {
          const ch = row[flip ? row.length - 1 - c : c];
          if (ch !== "." && ch !== " " && map[ch]) wpx(x + c, y + r, 1, 1, map[ch]);
        }
      }
    };

    // ===== 1. ENCHANTED WINTER SKY, AURORA & HIGHLAND PEAKS (y = 0..118) =====
    const skyCols = ["#040918", "#081126", "#0d1b3b", "#142952", "#1c3666", "#234278"];
    for (let i = 0; i < skyCols.length; i++) wpx(0, i * 20, WORLD_W, 22, skyCols[i]);
    // Swirling Emerald/Violet Northern Lights in upper sky
    for (let x = 0; x < VIEW_W; x += 2) {
      const wx = x + camX * 0.2;
      const ay = Math.floor(10 + Math.sin(wx * 0.022 + t * 0.55) * 6) - Math.floor(camY * 0.35);
      const ah = 11 + Math.floor(Math.cos(wx * 0.038 - t * 0.7) * 4);
      spx(x, ay, 2, ah, "rgba(68, 224, 178, 0.14)");
      spx(x, ay + 3, 2, Math.max(3, ah - 4), "rgba(135, 195, 255, 0.14)");
      spx(x, ay + 5, 2, Math.max(2, ah - 6), "rgba(175, 130, 250, 0.10)");
    }
    for (const st of stars) {
      const sx = ((st.x - Math.floor(camX * 0.25)) % VIEW_W + VIEW_W) % VIEW_W;
      const sy = st.y - Math.floor(camY * 0.4);
      if (sy < 0 || sy > VIEW_H) continue;
      const tw = Math.sin(t * 2.4 + st.phase);
      if (tw > -0.25) spx(sx, sy, 1, 1, st.bright && tw > 0.55 ? PAL.gold : "#eaf4ff");
    }
    // Luminous Full Moon above Hogwarts sky
    const moonX = Math.floor(160 - camX * 0.15);
    const moonY = Math.floor(22 - camY * 0.35);
    drawSoftGlow(moonX + 4, moonY + 4, 22, "rgba(255, 238, 185, 0.22)", true);
    spx(moonX, moonY, 9, 11, "#fff4cf");
    spx(moonX - 1, moonY + 2, 11, 7, "#fff4cf");

    // Distant Scottish Highlands snowy mountains
    for (let x = 0; x < WORLD_W; x += 3) {
      const mh = Math.floor(18 + Math.sin(x * 0.015) * 11 + Math.cos(x * 0.035) * 5);
      wpx(x, 114 - mh, 3, mh + 6, "#101f3b");
      wpx(x, 114 - mh, 3, 2, "#6c8db8");
    }

    // ===== 2. GRAND ANIMATED WINTER HOGWARTS CASTLE ACROSS THE FROZEN BLACK LAKE! (x=176..466, y=14..148) =====
    // Frozen Black Lake stretching across the full valley (y=108..154)
    wpx(0, 108, WORLD_W, 46, "#0e2242");
    wpx(0, 108, WORLD_W, 2, "#244778");
    for (let ly = 114; ly < 148; ly += 5) wpx(0, ly, WORLD_W, 1, "rgba(130, 185, 235, 0.14)");

    // Steep snowy rocky promontory / cliff beneath Hogwarts (x=180..462, y=82..114)
    for (let cx = 180; cx < 462; cx += 2) {
      const edge = Math.min((cx - 180) / 36, (462 - cx) / 36, 1);
      const ch = Math.round(edge * 26 + Math.sin(cx * 0.11) * 4);
      wpx(cx, 114 - ch, 2, ch, "#13213b");
      if (ch > 6) wpx(cx, 114 - ch, 2, 3, "#a8c7e8");
      if (ch > 14 && cx % 8 === 0) wpx(cx, 114 - ch + 6, 4, 2, "#223659");
    }

    // Iconic Hogwarts Stone Viaduct Bridge & Snowy Staircase descending to the Boathouse!
    wpx(306, 84, 70, 16, "#1e2e4f");
    wpx(306, 83, 70, 2, "#d8ecff");
    for (const ax of [312, 326, 340, 354, 366]) {
      wpx(ax, 89, 8, 11, "#0d172c");
      wpx(ax + 1, 87, 6, 3, "#0d172c");
    }
    // Snowy zigzag stone steps & Boathouse down at the water's edge (x=326..346, y=102..114)
    for (let st = 0; st < 7; st++) {
      wpx(332 + (st % 2), 92 + st * 2, 8, 2, "#c9e0f7");
    }
    wpx(327, 105, 18, 9, "#1a2845");
    wpx(325, 103, 22, 3, "#dceeff"); // boathouse snowy roof

    // WEST WING & GREAT HALL (x=194..278, y=50..88)
    wpx(194, 62, 22, 26, "#1f2e4f");
    drawSpire(wpx, 205, 62, 20, 14, "#162440", "#dceeff");
    wpx(214, 58, 64, 30, "#24365c");
    wpx(214, 58, 64, 2, "#3a5382");
    // Steep snow-covered Great Hall gabled roof
    for (let r = 0; r < 11; r++) {
      wpx(212 + r, 58 - r, 68 - r * 2, 2, "#182642");
      wpx(212 + r, 57 - r, 68 - r * 2, 1, "#e2f2ff");
    }
    drawSpire(wpx, 246, 47, 7, 14, "#1c2c4d", "#eff7ff"); // iconic delicate Great Hall spire!
    for (let bx = 219; bx <= 272; bx += 7) wpx(bx, 60, 2, 26, "#16233d");

    // MASSIVE GRAND STAIRCASE TOWER (x=276..312, y=16..88 — signature huge conical snow tower from movie!)
    wpx(278, 40, 32, 48, "#223459");
    wpx(279, 40, 7, 48, "#354d7d");
    wpx(275, 38, 38, 4, "#16233d");
    for (let bx = 276; bx <= 310; bx += 4) wpx(bx, 36, 2, 2, "#354d7d");
    wpx(275, 36, 38, 1, "#eaf5ff");
    drawSpire(wpx, 294, 36, 36, 26, "#182745", "#eef7ff");
    // Attached small turret on the Grand Staircase Tower
    wpx(272, 46, 8, 22, "#1c2c4d");
    drawSpire(wpx, 276, 46, 10, 11, "#15223b", "#dceeff");

    // RIGHT CITADEL: CLOCK TOWER, ASTRONOMY TOWER & OWLERY (x=368..450, y=22..90)
    wpx(370, 48, 18, 40, "#213257");
    drawSpire(wpx, 379, 48, 20, 16, "#172542", "#e2f2ff");
    wpx(388, 42, 18, 46, "#24365c");
    drawSpire(wpx, 397, 42, 18, 15, "#182745", "#e2f2ff");
    // Tall slender Astronomy Tower with waving crimson-gold pennant!
    wpx(406, 34, 14, 54, "#1e2e4f"); wpx(407, 34, 4, 54, "#314875");
    wpx(404, 33, 18, 3, "#15223b"); wpx(404, 32, 18, 1, "#eaf5ff");
    drawSpire(wpx, 413, 32, 16, 18, "#15223b", "#eef7ff");
    const flagW = Math.sin(t * 4.5) > 0 ? 1 : 0;
    wpx(414, 12 + flagW, 5, 2, "#b5222e"); wpx(419, 13 - flagW, 2, 1, PAL.gold);
    // East turrets
    wpx(420, 52, 16, 36, "#223459");
    drawSpire(wpx, 428, 52, 16, 12, "#172542", "#dceeff");
    wpx(436, 60, 12, 28, "#1b2a4a");
    drawSpire(wpx, 442, 60, 14, 11, "#142038", "#d4e8fc");

    // 3 Animated Chimney Smoke Plumes drifting softly over Hogwarts
    for (const [smX, smY] of [[228, 47], [306, 34], [392, 34]]) {
      for (let i = 0; i < 5; i++) {
        const prog = ((t * 0.42 + i * 0.2) % 1);
        const sx = Math.round(smX + prog * 12 + Math.sin(t * 2 + i) * 1.5);
        const sy = Math.round(smY - prog * 15);
        wpx(sx, sy, 2 + (prog > 0.5 ? 1 : 0), 2, `rgba(215, 232, 250, ${((1 - prog) * 0.34).toFixed(2)})`);
      }
    }

    // Animated Candlelit Windows + Warm Castle Aura + Shimmering Black Lake Reflections!
    wGlow(246, 70, 40, "rgba(255, 200, 100, 0.14)");
    wGlow(294, 56, 32, "rgba(255, 210, 115, 0.13)");
    wGlow(398, 56, 34, "rgba(255, 204, 108, 0.13)");
    for (const win of castleWindows) {
      const fl = Math.sin(t * 3.6 + win.ph) * 0.5 + 0.5;
      const isLit = win.warm ? true : Math.sin(t * 0.5 + win.ph * 2.1) > -0.35;
      if (!isLit) {
        wpx(win.x, win.y, win.w, win.h, "#111c33");
        continue;
      }
      const col = fl > 0.65 ? "#fff1b8" : (fl > 0.3 ? "#ffd066" : "#f0a943");
      wpx(win.x, win.y, win.w, win.h, col);
      if (win.h >= 8) wpx(win.x + 1, win.y + 1, 1, win.h - 2, "#fff8d9");
      // Shimmering lake reflection directly below!
      const refY = 114 + Math.floor((win.y - 38) * 0.35);
      const refW = Math.max(1, win.w + (fl > 0.5 ? 1 : 0));
      wpx(win.x + (Math.sin(t * 2.2 + win.ph) > 0 ? 1 : 0), refY, refW, 1, `rgba(255, 214, 115, ${(0.24 + fl * 0.18).toFixed(2)})`);
      wpx(win.x, refY + 4, Math.max(1, refW - 1), 1, `rgba(255, 200, 95, ${(0.12 + fl * 0.12).toFixed(2)})`);
    }

    // Tiny Snowy Owl gliding gracefully across the moonlit sky above Hogwarts!
    const owlProg = (t * 0.055) % 1;
    const flyX = Math.round(188 + owlProg * 260);
    const flyY = Math.round(28 + Math.sin(owlProg * Math.PI * 2) * 6);
    const flap = Math.sin(t * 9) > 0;
    wpx(flyX, flyY, 2, 1, "#f2f8ff");
    wpx(flyX - 2, flyY + (flap ? -1 : 1), 2, 1, "#dceeff");
    wpx(flyX + 2, flyY + (flap ? -1 : 1), 2, 1, "#dceeff");

    // Framing pine groves on far lake shores
    for (const tx of [146, 166, 474, 496, 524]) {
      const py = 112;
      wpx(tx - 1, py - 4, 3, 5, "#3d2316");
      for (let i = 0; i < 4; i++) {
        const w = 14 - i * 2;
        wpx(tx - Math.floor(w / 2), py - 7 - i * 4, w, 4, i % 2 === 0 ? "#0c2e24" : "#144737");
        wpx(tx - Math.floor(w / 2) + 1, py - 7 - i * 4, w - 2, 1, "#e6f2ff");
      }
    }

    // ===== 3. WIDE PSEUDO-ISOMETRIC COBBLED PLATFORM (y = 152..288) & SNOWY RAILWAY TRACKS (y = 288..320) =====
    // Lakeside stone embankment wall dropping into the Black Lake (y=146..158)
    wpx(0, 146, WORLD_W, 12, "#2f3c54");
    wpx(0, 146, WORLD_W, 2, "#8ca7c7");
    for (let sx = 0; sx < WORLD_W; sx += 16) wpx(sx, 148, 1, 10, "#1c2638");

    // Expansive snowy stone platform flagstones (y=156..286)
    wpx(0, 156, WORLD_W, 130, "#c8dcf0");
    wpx(0, 156, WORLD_W, 4, "#f0f7ff");
    wpx(0, 166, WORLD_W, 112, "#dcebfa");
    // Subtle pseudo-isometric diagonal/staggered stone paving grid across the platform!
    for (let py = 172; py < 282; py += 12) {
      wpx(0, py, WORLD_W, 1, "rgba(110, 142, 180, 0.22)");
      const off = ((py / 12) % 2) * 14;
      for (let px0 = off; px0 < WORLD_W; px0 += 28) {
        wpx(px0, py, 1, 12, "rgba(110, 142, 180, 0.18)");
      }
    }
    // Classic British railway yellow safety stripe & beveled stone platform edge (y=278..288)
    wpx(0, 279, WORLD_W, 2, "#e8b93c");
    wpx(0, 283, WORLD_W, 5, "#7f99b8");
    wpx(0, 287, WORLD_W, 4, "#3b4c66");
    // Snow-dusted gravel ballast & steel railway tracks along the south edge (y=291..320) — NO train so view stays open!
    wpx(0, 291, WORLD_W, 29, "#242f42");
    for (let sx = 6; sx < WORLD_W; sx += 12) {
      wpx(sx, 295, 5, 21, "#4a3222"); // wooden sleepers
      wpx(sx, 295, 5, 3, "#d6e6f5");  // snow dusting on sleepers
    }
    wpx(0, 299, WORLD_W, 2, "#8c9eb5"); wpx(0, 299, WORLD_W, 1, "#d9e6f5"); // upper steel rail
    wpx(0, 311, WORLD_W, 2, "#8c9eb5"); wpx(0, 311, WORLD_W, 1, "#d9e6f5"); // lower steel rail

    // Wrought-iron lakeside parapet & pine garlands along the open central viewing deck (x=206..404, y=146..160)
    wpx(206, 148, 198, 3, "#1a2338");
    wpx(206, 146, 198, 2, "#f0f8ff");
    wpx(206, 158, 198, 3, "#273552");
    for (let rx = 212; rx < 402; rx += 10) {
      wpx(rx, 150, 2, 9, "#1c273d");
      if (rx % 20 === 12) wpx(rx - 1, 153, 4, 3, "#304161");
    }
    for (let gx = 210; gx < 398; gx += 4) {
      const sag = Math.round(Math.sin(((gx - 210) % 36) / 36 * Math.PI) * 3.5);
      wpx(gx, 150 + sag, 4, 2, "#17543e");
      if (gx % 12 === 0) wpx(gx + 1, 151 + sag, 2, 2, gx % 24 === 0 ? PAL.gold : "#ff6b81");
    }

    // ===== 4. LEFT WING: MOVIE-INSPIRED KING'S CROSS 9¾ IN 3/4 PSEUDO-ISOMETRY! (x=14..210, y=82..208) =====
    // 3/4 isometric cast-iron vaulted roof & skylights receding diagonally toward the right!
    for (let row = 0; row < 38; row++) {
      const rx = 18 + Math.floor(row * 0.4);
      const rw = 186 - Math.floor(row * 0.35);
      const ry = 128 - row;
      wpx(rx, ry, rw, 1, row % 6 === 0 ? "#2f4163" : "#182338");
      if (row > 6 && row < 30) {
        for (let gx = rx + 14; gx < rx + rw - 14; gx += 26) {
          wpx(gx, ry, 14, 1, "rgba(255, 224, 145, 0.16)"); // glowing Victorian glass roof panels!
        }
      }
    }
    // Snow-laden arched iron eaves along top of King's Cross vault
    wpx(16, 127, 192, 4, "#1e2a42");
    wpx(16, 125, 192, 3, "#e8f2fc");
    // 3/4 isometric side depth wall & sloped snowy eaves on right edge of King's Cross wing!
    for (let i = 0; i < 16; i++) {
      const topY = 126 + Math.floor(i * 0.5);
      const botY = 206 - Math.floor(i * 0.35);
      wpx(202 + i, topY, 2, botY - topY, i % 4 === 0 ? "#573f29" : "#735538");
      wpx(202 + i, topY - 2, 2, 3, "#1e2a42");
      wpx(202 + i, topY - 3, 2, 2, "#e8f2fc");
      wpx(202 + i, botY - 12, 2, 12, "#242a36"); // dark granite base wrap!
    }
    // Rich multi-tone weathered London brick relief on King's Cross facade (x=20..202, y=130..206)
    wpx(20, 130, 182, 76, "#9e774e");
    const kcTones = ["#ad8458", "#8f6942", "#ba9163", "#7d5a37"];
    for (let by = 131; by < 204; by += 4) {
      wpx(20, by + 3, 182, 1, "#5c4026");
      const ro = ((by / 4) % 2) * 4;
      for (let bx = 20 + ro; bx < 200; bx += 8) {
        wpx(bx, by, 7, 3, kcTones[(bx * 3 + by) % kcTones.length]);
        wpx(bx, by, 7, 1, "#c7a073");
        wpx(bx + 7, by, 1, 3, "#5c4026");
      }
    }
    // Ground contact shadow & sculpted snowdrift along King's Cross base
    wpx(18, 206, 188, 3, "rgba(24, 38, 64, 0.26)");
    wpx(26, 204, 32, 3, "#f2f8ff"); wpx(30, 203, 20, 1, "#ffffff");
    // Dark granite wainscoting base & pilasters (3 pilasters framing Bay 1 "9 ¾" and Bay 2 "Clock & Sign")
    wpx(20, 190, 182, 16, "#2c3340"); wpx(20, 190, 182, 2, "#485366");
    for (const pilX of [20, 134, 194]) {
      wpx(pilX, 130, 10, 76, "#2c3340");
      wpx(pilX + 2, 130, 3, 76, "#485366");
      wpx(pilX - 1, 130, 12, 4, "#d4c8b8"); // stone capital corbel!
    }
    // Recessed semicircular brick arches in both bays!
    for (const [acx, rad] of [[82, 34], [164, 22]]) {
      for (let dx = -rad; dx <= rad; dx++) {
        const aY = Math.round(Math.sqrt(Math.max(0, 1 - (dx / rad) ** 2)) * Math.floor(rad * 0.62));
        wpx(acx + dx, 162 - aY, 1, 2, "#593e23");
        wpx(acx + dx, 160 - aY, 1, 2, "#cca778");
      }
      wpx(acx - 3, 160 - Math.floor(rad * 0.62) - 2, 6, 5, "#dbd0c1"); // stone keystone!
    }
    // Iconic Dark Cast-Iron "9 ¾" Plaque centered in Bay 1 (cx=82, y=156) + Portal Glow!
    wpx(67, 155, 30, 11, PAL.ink); wpx(68, 156, 28, 9, "#1c2430"); wpx(68, 156, 28, 1, "#55647a");
    wpx(71, 158, 4, 1, "#fff8e8"); wpx(71, 159, 1, 2, "#fff8e8"); wpx(74, 159, 1, 4, "#fff8e8");
    wpx(71, 160, 4, 1, "#fff8e8"); wpx(71, 162, 4, 1, "#fff8e8");
    wpx(79, 157, 3, 1, PAL.gold); wpx(81, 157, 1, 5, PAL.gold); wpx(79, 159, 3, 1, PAL.gold); wpx(79, 161, 3, 1, PAL.gold);
    wpx(84, 161, 1, 1, PAL.cream); wpx(85, 160, 1, 1, PAL.cream); wpx(86, 159, 1, 1, PAL.cream); wpx(87, 158, 1, 1, PAL.cream);
    wpx(89, 159, 1, 3, PAL.gold); wpx(90, 161, 3, 1, PAL.gold); wpx(91, 159, 1, 4, PAL.gold);
    wGlow(82, 180, 22, `rgba(255, 224, 130, ${(0.15 + 0.08 * Math.sin(t * 3)).toFixed(2)})`);

    // Bay 2 (x=144..194): Burgundy Gold-Trimmed "HOGWARTS EXPRESS" Movie Plaque + Glowing Round Station Clock!
    wpx(148, 174, 34, 11, PAL.ink);
    wpx(149, 175, 32, 9, "#6b1925");
    wpx(150, 176, 30, 7, PAL.gold);
    wpx(151, 177, 28, 5, "#6b1925");
    for (let tx = 153; tx < 177; tx += 3) wpx(tx, 179, 2, 1, "#fff3cc");
    // Hanging Round Station Clock on wrought-iron bracket!
    wpx(172, 146, 2, 12, "#1a2338");
    wMat(CLOCK_MAT, 166, 154, { k: PAL.ink, G: PAL.gold, c: "#fff7de", H: PAL.ink, r: "#b5222e" });
    wGlow(173, 161, 14, "rgba(255, 232, 155, 0.25)");

    // ===== 5. RIGHT WING: MOVIE-INSPIRED HOGSMEADE STATION HOUSE IN 3/4 PSEUDO-ISOMETRY! (x=404..558, y=104..222) =====
    // Smoking stone chimney on left slope of Hogsmeade station roof
    wpx(422, 108, 10, 26, "#343f52"); wpx(423, 108, 3, 26, "#4d5c75");
    wpx(420, 106, 14, 3, "#eef6ff");
    for (let i = 0; i < 4; i++) {
      const pr = ((t * 0.5 + i * 0.25) % 1);
      wpx(Math.round(426 + pr * 10), Math.round(103 - pr * 14), 3, 2, `rgba(225, 238, 252, ${((1 - pr) * 0.36).toFixed(2)})`);
    }
    // Main Scottish stone station building (front face x=408..518 + 3/4 right gable face x=518..552!)
    wpx(408, 154, 110, 68, PAL.ink);
    wpx(410, 156, 106, 64, "#485263"); // highland dressed stone with tactile relief!
    const stTones = ["#525e73", "#404959", "#5c687d", "#3a4352"];
    for (let sy = 156; sy < 218; sy += 6) {
      wpx(410, sy + 5, 106, 1, "#29303b");
      const so = ((sy / 6) % 2) * 6;
      for (let sx = 410 + so; sx < 514; sx += 12) {
        wpx(sx, sy, 11, 5, stTones[(sx + sy * 3) % stTones.length]);
        wpx(sx, sy, 11, 1, "#6d7b94");
        wpx(sx + 11, sy, 1, 5, "#29303b");
      }
    }
    wpx(406, 221, 116, 3, "rgba(24, 38, 64, 0.26)");
    wpx(412, 219, 26, 3, "#f2f8ff"); wpx(416, 218, 16, 1, "#ffffff");
    // 3/4 Right isometric side wall + sloped snowy slate roof overhang + glowing side porthole window!
    for (let i = 0; i < 26; i++) {
      const topY = 156 + Math.floor(i * 0.28);
      const botY = 220 - Math.floor(i * 0.25);
      wpx(518 + i, topY, 2, botY - topY, i % 5 === 0 ? "#2a313d" : "#384152");
      // Sloped side roof eave
      wpx(518 + i, topY - 6, 2, 7, "#182338");
      wpx(518 + i, topY - 7, 2, 2, "#e6f2ff");
    }
    // Cozy warm side window on Hogsmeade station gable
    wpx(526, 178, 10, 14, PAL.ink);
    wpx(527, 179, 8, 12, "#ffd066");
    wpx(530, 179, 2, 12, "#3b2316");
    wGlow(531, 185, 12, "rgba(255, 210, 115, 0.22)");
    // Steep snow-covered slate gabled roof overhanging in 3/4 isometry!
    for (let r = 0; r < 30; r++) {
      const rx = 402 + Math.floor(r * 0.5);
      const rw = 128 - Math.floor(r * 0.6);
      wpx(rx, 155 - r, rw, 2, r % 4 === 0 ? "#22304a" : "#182338");
      if (r < 28) wpx(rx, 154 - r, rw, 1, "#e6f2ff");
    }
    // Carved wooden Victorian bargeboard trim & warm awning over platform front
    wpx(404, 155, 118, 4, "#3b2316");
    for (let dx = 406; dx < 520; dx += 6) wpx(dx, 159, 4, 2, "#593520");
    // Deep-green & gold Hogsmeade Station nameplate!
    wpx(434, 160, 58, 11, PAL.ink);
    wpx(435, 161, 56, 9, "#154734");
    wpx(436, 162, 54, 7, PAL.gold);
    wpx(437, 163, 52, 5, "#154734");
    for (let lx = 440; lx < 486; lx += 3) wpx(lx, 165, 2, 1, "#fff4d1");

    // Warm Glowing Arched Ticket Window (left) & Wooden Station Door (right) + Departure Schedule Board (center)!
    // Arched Ticket Window (x=418..438, y=176..202)
    wpx(418, 178, 20, 24, PAL.ink); wpx(420, 175, 16, 4, PAL.ink);
    wpx(420, 179, 16, 20, "#ffd26b"); wpx(422, 177, 12, 3, "#fff4c9");
    wpx(427, 177, 2, 22, "#4a2a19"); wpx(420, 188, 16, 2, "#4a2a19");
    wGlow(428, 188, 18, "rgba(255, 214, 120, 0.30)");
    // Vintage Departure Schedule Board mounted on station front (x=442..474, y=178..210)
    wpx(442, 178, 32, 26, PAL.ink);
    wpx(443, 179, 30, 24, "#4a2a19");
    wpx(445, 181, 26, 20, "#151c29");
    wpx(447, 183, 22, 2, PAL.gold);
    wpx(447, 188, 13, 1, "#e8f2ff"); wpx(462, 188, 6, 1, PAL.gold);
    wpx(447, 192, 11, 1, "#b8cce0"); wpx(462, 192, 6, 1, "#ff7b8a");
    wpx(447, 196, 14, 1, "#e8f2ff"); wpx(462, 196, 6, 1, PAL.gold);
    // Arched Oak Waiting-Room Door (x=482..506, y=176..220)
    wpx(482, 178, 24, 42, PAL.ink); wpx(485, 175, 18, 4, PAL.ink);
    wpx(484, 179, 20, 40, "#593520"); wpx(486, 177, 16, 3, "#6e4228");
    wpx(487, 182, 14, 12, "#ffcb66"); wpx(493, 182, 2, 12, "#4a2a19");
    wpx(499, 200, 2, 3, PAL.gold);
    wGlow(494, 188, 16, "rgba(255, 214, 120, 0.25)");

    // ===== 6. SNOW FOOTPRINTS & Y-SORTED FOREGROUND PROPS + PLAYERS! =====
    for (const fp of footprints) {
      const a = Math.max(0.1, (fp.life / fp.maxLife) * 0.5);
      wpx(fp.x - 1, fp.y, 3, 2, `rgba(115, 148, 186, ${a.toFixed(2)})`);
    }

    // Build Y-sorted renderables so players can walk seamlessly IN FRONT OF & BEHIND lamps, bench, trunk, and owl!
    const drawables = [];

    // 6a0. Sleek Curved Brass Hogwarts Observation Telescope on turned tripod (x=244, y=170)!
    drawables.push({
      y: 170,
      draw: () => {
        wMat(TELESCOPE_MAT, 236, 153, {
          k: PAL.ink, G: "#ffe382", g: PAL.gold, B: "#8cf0ff", w: "#6e4429",
        });
        wGlow(246, 156, 10, `rgba(255, 224, 120, ${(0.18 + 0.08 * Math.sin(t * 4)).toFixed(2)})`);
      },
    });

    // 6a. Lakeside Bench facing Hogwarts (y=172)
    drawables.push({
      y: 170,
      draw: () => {
        wpx(276, 158, 36, 6, PAL.ink);
        wpx(277, 159, 34, 4, "#593520"); wpx(277, 160, 34, 1, "#825132");
        wpx(276, 165, 36, 4, PAL.ink);
        wpx(277, 166, 34, 2, "#6e4228");
        wpx(278, 169, 3, 5, "#1a2236"); wpx(307, 169, 3, 5, "#1a2236");
        // Crimson-and-gold tartan blanket folded on bench corner
        wpx(301, 159, 7, 9, "#9e1b24"); wpx(303, 159, 2, 9, "#f5c23b"); wpx(301, 162, 7, 2, "#f5c23b");
      },
    });

    // 6b. ALL 5 Interactive Victorian Deluminator Lamps!
    LAMPS.forEach((lp, li) => {
      drawables.push({
        y: lp.y,
        draw: () => drawVictorianLamp(wpx, wGlow, lp.x, lp.y, t, lampTimers[li]),
      });
    });

    // 6c. Ornate Victorian Luggage Trolley with Hogwarts Crest Trunk, Side Satchel & Wax-Sealed Letter (x=244, y=238)!
    drawables.push({
      y: 238,
      draw: () => {
        wpx(228, 237, 32, 2, "rgba(24, 38, 64, 0.25)");
        wMat(TROLLEY_MAT, 226, 215, {
          k: PAL.ink, G: "#ffe07d", g: PAL.gold, s: "#9fb0c7",
          b: "#5c311b", B: "#783f22", d: "#3d2011",
          r: "#b5222e", Y: "#f5c23b", e: "#f7eed6", K: PAL.ink,
        });
        if (!q.ch8HouseScarvesUnlocked) {
          wGlow(250, 218, 12, `rgba(255, 224, 110, ${(0.22 + 0.12 * Math.sin(t * 4.5)).toFixed(2)})`);
        }
      },
    });

    // 6d. Pettable Snowy Owl on Brass Perch + Golden Cage (x=316, y=224)
    drawables.push({
      y: 224,
      draw: () => {
        wMat(CAGE_MAT, 300, 212, { k: PAL.ink, G: PAL.gold, g: PAL.amber, d: "#4f2e19" });
        wpx(315, 210, 3, 15, PAL.ink); wpx(316, 210, 1, 15, PAL.gold);
        wpx(312, 224, 9, 2, PAL.ink); wpx(313, 223, 7, 2, PAL.amber);
        wpx(311, 209, 11, 2, PAL.gold);
        const owlBob = owlHappyT > 0 ? Math.round(Math.sin(t * 16) * 1.5) : (Math.sin(t * 2.2) > 0.7 ? -1 : 0);
        const owlPal = { k: PAL.ink, W: "#ffffff", w: "#eef5fc", s: "#bfd2e8", y: "#f5bd2e", Y: "#d9941e", e: "#f7eed6", r: "#c92a37" };
        if (owlHappyT > 0) {
          wMat(OWL_HAPPY, 306, 194 + owlBob, owlPal);
        } else {
          wMat(OWL_IDLE, 308, 193 + owlBob, owlPal);
        }
      },
    });

    // 6d2. Ornate Stacked Vintage Hogwarts Suitcases with leather handles, brass corners & travel stickers! (x=66, y=258)
    drawables.push({
      y: 258,
      draw: () => {
        const suitcasesMat = [
          "........kkkkkk...................",
          ".......k......k..................",
          ".....kkGGGGGGGGkk................",
          "....kGrrrGrrGrrrGk...............",
          "....krrrrGrrGrrrrk...............",
          "....krrRRGYYGRRrrk...............",
          "....kGrrrGrrGrrrGk...............",
          "..kkGGGGGGGGGGGGGGkk.....kkkk....",
          ".kGbbbGbbbbbbbbGbbbGk...k....k...",
          "kGbbbbGbBBGGbbBGbbbbGk.kGGGGGGk..",
          "kbbbbbGbBGGGGbBGbbbbbkkGggGgggGk.",
          "kbbbbbGbBBGGbbBGbbbbbkggggGgggggk",
          "kbbssbGbbbbbbbbGbbbbbkkggGGGGgggk",
          "kddddbGddddddddGbddddkggGGggGGggk",
          ".kGGGGGGGGGGGGGGGGGGk.kGGGGGGGGk.",
          "..kkkkkkkkkkkkkkkkkk...kkkkkkkk..",
        ];
        wpx(52, 256, 36, 2, "rgba(24, 38, 64, 0.24)");
        wMat(suitcasesMat, 52, 241, {
          k: PAL.ink, G: PAL.gold, Y: "#fff2b3",
          r: "#7d202e", R: "#b53346",
          b: "#5c311b", B: "#824929", d: "#3d2011", s: "#e8d9b5",
          g: "#1b5940",
        });
      },
    });

    // 6d3. Plump Organic Round Wizard Snowman in pointed star hat & house scarf (x=504, y=260)!
    drawables.push({
      y: 260,
      draw: () => {
        wpx(498, 259, 13, 2, "rgba(24, 38, 64, 0.22)");
        wMat(WIZARD_SNOWMAN_MAT, 497, 239, {
          k: PAL.ink, W: "#f5faff", s: "#b8d4f0", p: PAL.blush, o: "#ff7b24",
          r: "#b5222e", Y: "#f5c23b", G: PAL.gold, h: "#212e52", H: "#364a80", t: "#5c3b24",
        });
      },
    });

    // 6e. Players (offset by -camY so drawPlayer renders at exact 2D screen position!)
    for (const pl of players) {
      drawables.push({
        y: pl.y,
        draw: () => drawPlayer(R, pl, t, 0),
      });
    }

    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) d.draw();

    // Deluminator-style Swirling Golden Firefly Orbs above ANY of the 5 triggered lamps!
    for (let li = 0; li < LAMPS.length; li++) {
      if (lampTimers[li] <= 0) continue;
      const lp = LAMPS[li];
      const prog = 1 - lampTimers[li] / 4.2;
      for (let i = 0; i < 10; i++) {
        const ang = t * 4.5 + (i / 10) * Math.PI * 2;
        const spread = Math.sin(prog * Math.PI) * (24 + (i % 3) * 10);
        const ox = Math.round(lp.x + Math.cos(ang) * spread);
        const oy = Math.round(lp.y - 42 + Math.sin(ang * 1.4) * (spread * 0.55) - Math.sin(prog * Math.PI) * 14);
        wGlow(ox, oy, 8, "rgba(255, 224, 120, 0.36)");
        wpx(ox - 1, oy - 1, 2, 2, "#fff5c2");
      }
    }

    // Particles & 3-Layer Snowfall
    for (const p of fx) wpx(p.x, p.y, 2, 2, p.col);
    for (const s of snow) {
      if (s.layer === 0) spx(s.x, s.y, 1, 1, "rgba(215, 235, 255, 0.55)");
      else if (s.layer === 1) spx(s.x, s.y, 1, 1, "#ffffff");
      else spx(s.x, s.y, 2, 2, "#ffffff");
    }

    // ===== FULLSCREEN CINEMATIC WINTER HOGWARTS & SPARKLING BLACK LAKE VIEW (NO CIRCLE VIGNETTE!) =====
    // Inspired by the iconic Philosopher's Stone first-years lake scene:
    // grand snowy Hogwarts on crags, glowing Great Hall & towers, moonlit mist, shimmering Black Lake ripples,
    // long golden window reflections & 3 tiny glowing first-year boats gliding across the sparkling water!
    if (scopeOpen) {
      // 1. Deep starry Scottish Highland night sky + luminous moon + silvery clouds + subtle aurora
      const vSky = ["#030714", "#071024", "#0c1936", "#12244a", "#18305e", "#1e3b6e"];
      for (let i = 0; i < vSky.length; i++) spx(0, i * 14, VIEW_W, 15, vSky[i]);
      // Soft emerald-teal aurora curtain high over the castle
      for (let x = 0; x < VIEW_W; x += 2) {
        const ay = Math.floor(8 + Math.sin(x * 0.03 + t * 0.5) * 4);
        const ah = 9 + Math.floor(Math.cos(x * 0.045 - t * 0.6) * 3);
        spx(x, ay, 2, ah, "rgba(72, 224, 180, 0.11)");
        spx(x, ay + 3, 2, Math.max(2, ah - 4), "rgba(130, 190, 255, 0.10)");
      }
      // Twinkling stars
      for (let i = 0; i < 65; i++) {
        const sx = (i * 37 + (i % 5) * 11) % VIEW_W;
        const sy = 2 + ((i * 13) % 48);
        const tw = Math.sin(t * 2.2 + i * 0.7);
        if (tw > -0.2) spx(sx, sy, 1, 1, i % 6 === 0 && tw > 0.5 ? PAL.gold : "#e8f3ff");
      }
      // Bright Moon in upper-left sky with silvery cloud wisps (just like Philosopher's Stone!)
      drawSoftGlow(42, 22, 26, "rgba(220, 238, 255, 0.26)", true);
      spx(37, 17, 10, 10, "#fff8e0"); spx(38, 16, 8, 12, "#fff8e0"); spx(36, 18, 12, 8, "#fff8e0");
      for (const [clx, cly, clw] of [[12, 26, 44], [52, 22, 34], [198, 28, 42]]) {
        const drift = Math.floor(Math.sin(t * 0.25 + clx) * 3);
        spx(clx + drift, cly, clw, 3, "rgba(145, 178, 215, 0.18)");
        spx(clx + drift + 6, cly - 2, clw - 12, 2, "rgba(180, 208, 240, 0.14)");
      }
      // Distant Highland mountain silhouettes framing left & right
      for (let x = 0; x < VIEW_W; x += 2) {
        const mh = Math.floor(14 + Math.sin(x * 0.024 + 0.8) * 9 + Math.cos(x * 0.055) * 4);
        spx(x, 86 - mh, 2, mh + 2, "#0d1a33");
        spx(x, 86 - mh, 2, 2, "#46638f");
      }

      // 2. MONUMENTAL WINTER HOGWARTS CASTLE CENTERED ON CRAGGY SNOWY CLIFF (x=54..228, y=10..86)!
      // Steep rocky cliff with snow shelves
      for (let cx = 56; cx < 226; cx += 2) {
        const edge = Math.min((cx - 56) / 28, (226 - cx) / 28, 1);
        const ch = Math.round(edge * 22 + Math.sin(cx * 0.13) * 3);
        spx(cx, 87 - ch, 2, ch, "#101b30");
        if (ch > 5) spx(cx, 87 - ch, 2, 2, "#9bbce0");
      }
      // Stone Viaduct Bridge & lit zigzag torchlit path descending to the Boathouse!
      spx(130, 62, 46, 13, "#1b2b4a");
      spx(130, 61, 46, 2, "#d8ecff");
      for (const ax of [134, 144, 154, 164]) { spx(ax, 66, 6, 9, "#0b1426"); spx(ax + 1, 64, 4, 3, "#0b1426"); }
      // Torchlit stairway winding down to Boathouse at water's edge!
      for (let st = 0; st < 7; st++) {
        const stx = 128 + st * 4, sty = 66 + st * 3;
        spx(stx, sty, 5, 2, "#c4dcf5");
        if (st % 2 === 0) spx(stx + 2, sty - 1, 1, 1, "#ffd266");
      }
      // Boathouse at water edge (x=152..170, y=79..87)
      spx(153, 80, 15, 7, "#162440"); spx(151, 78, 19, 3, "#dceeff");
      spx(157, 83, 3, 3, "#ffdf80"); spx(162, 83, 2, 3, "#ffd066");

      // GREAT HALL (x=64..112, y=38..66) + stone masonry relief, buttresses, rose window & steep snowy roof!
      spx(66, 42, 46, 24, "#1e2e4f");
      for (let my = 45; my < 65; my += 4) spx(66, my, 46, 1, "#16233d");
      // Battlement parapet & carved stone buttresses with snowy caps
      for (let bx = 68; bx <= 108; bx += 6) {
        spx(bx, 43, 2, 22, "#142038");
        spx(bx, 42, 2, 2, "#a3c2e6");
      }
      for (let r = 0; r < 9; r++) {
        spx(64 + r, 42 - r, 50 - r * 2, 2, "#162440");
        spx(64 + r, 41 - r, 50 - r * 2, 1, "#e2f2ff");
      }
      // Delicate central Great Hall spirelet + flanking mini pinnacles!
      drawSpire(spx, 89, 33, 6, 13, "#1a2a4a", "#eff7ff");
      drawSpire(spx, 72, 40, 5, 8, "#182642", "#dceeff");
      drawSpire(spx, 106, 40, 5, 8, "#182642", "#dceeff");
      // Glowing Gothic Rose Window on Great Hall left gable!
      spx(60, 48, 8, 18, "#223459");
      spx(62, 50, 4, 4, "#ffe28a"); spx(63, 49, 2, 6, "#fff5cc"); spx(61, 51, 6, 2, "#fff5cc");

      // MASSIVE GRAND STAIRCASE TOWER (x=108..136, y=6..66) with stone bands, side oriel turret & battlements!
      spx(110, 26, 23, 40, "#213357"); spx(111, 26, 6, 40, "#385285");
      for (let ty = 32; ty < 64; ty += 6) spx(110, ty, 23, 1, "#16233d");
      spx(108, 25, 27, 3, "#14213b");
      for (let bx = 108; bx <= 132; bx += 4) spx(bx, 23, 2, 2, "#3c588c");
      spx(108, 23, 27, 1, "#eaf5ff");
      drawSpire(spx, 121, 23, 27, 20, "#162440", "#f0f8ff");
      // Delicate hanging oriel turret attached to Grand Staircase Tower (signature Hogwarts detail!)
      spx(131, 31, 6, 15, "#1d2d4d"); drawSpire(spx, 134, 31, 8, 9, "#142038", "#e2f2ff");
      spx(133, 35, 2, 3, "#ffd978");
      // West Turrets & Lower Courtyard Wall
      spx(50, 52, 11, 20, "#192845"); drawSpire(spx, 55, 52, 13, 11, "#121d33", "#dceeff");
      spx(54, 56, 2, 3, "#ffd266"); spx(54, 62, 2, 3, "#ffd266");

      // RIGHT CITADEL: CLOCK TOWER, ASTRONOMY TOWER & EAST SPIRES (x=172..222)
      spx(172, 36, 15, 32, "#1f3052"); drawSpire(spx, 179, 36, 16, 13, "#15223b", "#e2f2ff");
      spx(186, 24, 13, 44, "#223459"); spx(187, 24, 4, 44, "#354d7d");
      spx(184, 23, 17, 2, "#14213b"); spx(184, 22, 17, 1, "#eaf5ff");
      drawSpire(spx, 192, 22, 16, 16, "#14213b", "#eef7ff");
      const vFlag = Math.sin(t * 4.5) > 0 ? 1 : 0;
      spx(193, 4 + vFlag, 4, 2, "#b5222e"); spx(197, 5 - vFlag, 2, 1, PAL.gold);
      spx(199, 40, 12, 28, "#1e2e4f"); drawSpire(spx, 205, 40, 14, 11, "#142038", "#dceeff");
      spx(211, 48, 10, 22, "#1a2845"); drawSpire(spx, 216, 48, 12, 9, "#121d33", "#d4e8fc");

      // Chimney smoke plumes rising above Hogwarts
      for (const [smX, smY] of [[80, 32], [130, 22], [182, 24]]) {
        for (let i = 0; i < 5; i++) {
          const pr = (t * 0.4 + i * 0.2) % 1;
          spx(Math.round(smX + pr * 10), Math.round(smY - pr * 12), 2, 2, `rgba(215, 232, 250, ${((1 - pr) * 0.30).toFixed(2)})`);
        }
      }

      // Warm Castle Glow + 30+ Flickering Candlelit Windows!
      drawSoftGlow(90, 52, 32, "rgba(255, 198, 98, 0.18)", true);
      drawSoftGlow(121, 42, 28, "rgba(255, 208, 110, 0.16)", true);
      drawSoftGlow(190, 44, 26, "rgba(255, 200, 105, 0.15)", true);
      const viewWins = [
        [72,47,3,9],[78,47,3,9],[84,47,3,9],[90,47,3,9],[96,47,3,9],[102,47,3,9],
        [60,54,2,4],[60,61,2,3],
        [115,31,3,5],[123,31,3,5],[119,40,3,5],[114,49,2,4],[124,49,2,4],[119,57,3,4],
        [177,42,4,4],[178,50,2,4],[190,30,3,4],[190,39,3,5],[190,49,3,4],[190,57,2,4],
        [203,46,2,4],[203,54,2,4],[214,54,2,4],
      ];
      for (let wi = 0; wi < viewWins.length; wi++) {
        const [wx, wy, ww, wh] = viewWins[wi];
        const fl = Math.sin(t * 3.8 + wi * 1.1) * 0.5 + 0.5;
        spx(wx, wy, ww, wh, fl > 0.65 ? "#fff3bd" : (fl > 0.3 ? "#ffd166" : "#eba63d"));
        if (wh >= 8) spx(wx + 1, wy + 1, 1, wh - 2, "#fff9de");
      }

      // Soaring Snowy Owl in moonlit sky
      const op = (t * 0.08) % 1;
      const ox = Math.round(48 + op * 168), oy = Math.round(18 + Math.sin(op * Math.PI * 2) * 5);
      const ofl = Math.sin(t * 10) > 0 ? -1 : 1;
      spx(ox, oy, 2, 1, "#ffffff"); spx(ox - 2, oy + ofl, 2, 1, "#dceeff"); spx(ox + 2, oy + ofl, 2, 1, "#dceeff");

      // 3. SHIMMERING, SPARKLING BLACK LAKE WATER (y = 86..144) + MOONLIT MIST + TINY LANTERN BOATS!
      const lakeCols = ["#0a1a36", "#0d2142", "#10284f", "#132e59", "#0e2447", "#091833"];
      for (let i = 0; i < lakeCols.length; i++) spx(0, 86 + i * 10, VIEW_W, 11, lakeCols[i]);
      // Soft silver mist hovering right over the water at the base of the cliff
      for (let mx = 0; mx < VIEW_W; mx += 4) {
        const mh = 3 + Math.floor(Math.sin(mx * 0.05 + t * 0.7) * 2);
        spx(mx, 85 - mh, 4, mh + 3, "rgba(185, 212, 240, 0.14)");
      }
      // Sparkling moonlit water path on the left (hundreds of shimmering horizontal silver ripples!)
      for (let ry = 89; ry < 142; ry += 2) {
        const spread = 14 + Math.floor((ry - 89) * 0.65);
        const wave = Math.round(Math.sin(t * 2.6 + ry * 0.45) * 4);
        const w1 = 4 + ((ry * 7) % 9);
        const a1 = 0.18 + 0.24 * (Math.sin(t * 3.4 + ry * 0.7) * 0.5 + 0.5);
        spx(42 + wave - Math.floor(w1 / 2), ry, w1, 1, `rgba(225, 242, 255, ${a1.toFixed(2)})`);
        const ox2 = 42 + Math.round(Math.cos(ry * 1.3 + t * 1.9) * spread);
        if (Math.sin(t * 4.5 + ry * 1.7) > 0.1) {
          spx(ox2, ry, 2 + (ry % 3), 1, "rgba(245, 252, 255, 0.48)");
        }
      }
      // Warm shimmering golden reflections of Hogwarts Great Hall, towers & Boathouse rippling across the water!
      for (let wi = 0; wi < viewWins.length; wi++) {
        const [wx, wy, ww] = viewWins[wi];
        const fl = Math.sin(t * 3.2 + wi * 1.3) * 0.5 + 0.5;
        for (let k = 0; k < 5; k++) {
          const ry = 90 + k * 7 + (wi % 3) * 2;
          if (ry >= VIEW_H - 12) continue;
          const sh = Math.round(Math.sin(t * 2.4 + ry * 0.5 + wi) * 2);
          const rw = Math.max(1, ww + (k % 2));
          const alpha = (0.34 - k * 0.05) * (0.65 + fl * 0.35);
          spx(wx + sh, ry, rw, 1, `rgba(255, 212, 112, ${Math.max(0.06, alpha).toFixed(2)})`);
        }
      }
      // Subtle ambient sparkling water glints across the whole lake
      for (let gi = 0; gi < 26; gi++) {
        const gx = (gi * 29 + Math.floor(t * 3) * (gi % 2 === 0 ? 1 : -1) + VIEW_W) % VIEW_W;
        const gy = 92 + ((gi * 11) % 42);
        const tw = Math.sin(t * 4.2 + gi * 1.9);
        if (tw > 0.55) spx(gx, gy, 2, 1, gi % 3 === 0 ? "#ffe699" : "#e3f2ff");
      }
      // 3 Tiny First-Year Wooden Boats with warm glowing bow lanterns gliding softly across the Black Lake!
      for (const [bx0, by0, bspd] of [[68, 118, 2.2], [124, 112, 1.8], [182, 122, 2.0]]) {
        const bx = Math.round(bx0 + Math.sin(t * 0.35 + bx0) * 6);
        const by = Math.round(by0 + Math.sin(t * 1.8 + bx0) * 1);
        spx(bx - 6, by, 13, 3, "#090f1d");
        spx(bx - 5, by - 1, 11, 2, "#1a2233");
        // Tiny warm lantern on bow + shimmering golden reflection below boat!
        spx(bx + 4, by - 4, 1, 3, "#593520");
        spx(bx + 4, by - 5, 2, 2, "#fff2b3");
        drawSoftGlow(bx + 5, by - 4, 9, "rgba(255, 214, 110, 0.32)", true);
        for (let r = 1; r <= 4; r++) {
          const rw = 6 - r;
          const sh = Math.round(Math.sin(t * 3 + r + bx0) * 1.5);
          spx(bx + 4 - Math.floor(rw / 2) + sh, by + 2 + r * 2, rw, 1, `rgba(255, 218, 125, ${(0.42 - r * 0.08).toFixed(2)})`);
        }
      }
      // Soft falling snowflakes over the lake panorama
      for (const s of snow) spx(s.x, s.y, s.layer === 2 ? 2 : 1, 1, "rgba(240, 248, 255, 0.72)");
      // Clean subtle exit hint at bottom right
      spx(0, VIEW_H - 12, VIEW_W, 12, "rgba(5, 10, 24, 0.55)");
      if (R.ctx && R.ctx.fillText) {
        R.ctx.save();
        R.ctx.fillStyle = "#ffe699";
        R.ctx.textAlign = "center";
        R.ctx.textBaseline = "top";
        R.ctx.fillText("Зимний Хогвартс  •  [E / ESC] отойти", VIEW_W / 2, VIEW_H - 10);
        R.ctx.restore();
      }
      return;
    }

    // Floating [E] Hint above nearest interactive spot
    const near = showHint && !benchSeats[activeIdx] ? getNearestSpot(players[activeIdx]) : null;
    if (near && spots[near]) {
      const sp = spots[near];
      const hy = sp.y - (near === "castleBench" ? 56 : 46) + Math.floor(Math.sin(t * 5) * 2);
      wpx(sp.x - 6, hy, 12, 10, PAL.ink); wpx(sp.x - 5, hy + 1, 10, 8, PAL.gold);
      wpx(sp.x - 2, hy + 3, 4, 1, PAL.ink); wpx(sp.x - 2, hy + 5, 3, 1, PAL.ink);
      wpx(sp.x - 2, hy + 7, 4, 1, PAL.ink); wpx(sp.x - 2, hy + 3, 1, 5, PAL.ink);
    }
  }

  return {
    WORLD_W,
    WORLD_H,
    worldWidth: WORLD_W,
    worldHeight: WORLD_H,
    clampWalkable,
    getNearestSpot,
    triggerOwlPet,
    triggerMagicLamp,
    toggleBenchSeat,
    isBenchSeated,
    isScopeOpen,
    toggleScope,
    isLocked,
    resetActivities,
    spawnBurst, getNpcHitboxes: () => [{ key: 'snowyOwl', x: 316, y: 204, r: 15 }, { key: 'wizardSnowman', x: 162, y: 212, r: 16 }],
    update,
    draw,
  };
}
