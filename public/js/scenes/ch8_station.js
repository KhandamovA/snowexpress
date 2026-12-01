import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";
import { drawTimofey } from "../entities/npcs.js";

// Chapter 8 Arrival Platform: «Перрон Станции 00:00» (920px richly decorated arrival hub!)
// - Station Canopy with wreaths & icicles + Snow Express + Brass Luggage Trolley + Conductor Timofey
// - TALL, SLENDER, DETAILED GOTHIC CLOCK TOWER with REAL SWINGING GOLDEN PENDULUM!
// - Organic round drawMatrix Snowmen Хруст и Сугроб + Platform Benches + Candy-Cane Posts!
// - 3 Grand Entrances UP: Hall of Memories (x=396), HUGE 820x480 Square (x=648), Overlook Tower (x=824)!
export function createCh8StationScene(getQuest) {
  const WORLD_W = 920;

  const stars = Array.from({ length: 130 }, (_, i) => ({
    x: (i * 43 + (i % 7) * 19) % 1024,
    y: 2 + ((i * 17) % 48),
    bright: i % 5 === 0,
    phase: i * 0.65,
  }));

  const snow = Array.from({ length: 82 }, (_, i) => ({
    x: (i * 23) % VIEW_W,
    y: (i * 17) % VIEW_H,
    spd: 10 + (i % 3) * 7,
    layer: i % 3,
    phase: i * 0.45,
  }));

  const footprints = [];
  const lastStepPos = [{ x: -999, y: -999 }, { x: -999, y: -999 }];
  const fx = [];

  const spots = {
    timofey:       { x: 146, y: 118, radius: 28 },
    platform934:   { x: 206, y: 118, radius: 24 },
    clockTower:    { x: 270, y: 118, radius: 32 },
    enterHall:     { x: 396, y: 116, radius: 28 },
    letterBox:     { x: 504, y: 118, radius: 26 },
    enterSquare:   { x: 648, y: 116, radius: 36 },
    stationBench:  { x: 751, y: 114, radius: 26 },
    enterOverlook: { x: 824, y: 116, radius: 32 },
  };

  // Organic plump round 3-ball Snowman drawMatrix (ZERO boxy squares!)
  const MAT_SNOWMAN = [
    ".....hhhhhh.....",
    "....hggggggh....",
    "....hhhhhhhh....",
    "...hhhhhhhhhh...",
    ".....kwwwwk.....",
    "....kwkwwkwk....",
    "....kwpoopwk....",
    "....ksswwssk....",
    "....kssssssk....",
    "...kccsssscck...",
    "..t.kwwwwwwk.t..",
    ".t.kwwkwwwcck.t.",
    "...kwwwwwwcck...",
    "..ksswwwwwwssk..",
    "..ksswkwwwwssk..",
    "..ksswwwwwwssk..",
    "...kssssssssk...",
    "....kkkkkkkk....",
  ];

  function clampWalkable(x, y) {
    return {
      x: Math.max(54, Math.min(WORLD_W - 44, x)),
      y: Math.max(108, Math.min(130, y)),
    };
  }

  function spawnBurst(x, y, col = PAL.gold, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const sp = 14 + Math.random() * 28;
      fx.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 10, col, life: 0.7 + Math.random() * 0.5 });
    }
  }

  function getNearestSpot(pl) {
    if (!pl) return null;
    let best = null, bestD = 999;
    for (const [key, sp] of Object.entries(spots)) {
      const d = Math.hypot(pl.x - sp.x, (pl.y - sp.y) * 1.4);
      if (d <= sp.radius && d < bestD) { best = key; bestD = d; }
    }
    return best;
  }

  function update(dt, t, players) {
    for (const s of snow) {
      s.y += s.spd * dt;
      s.x = (s.x + Math.sin(t * 1.4 + s.phase) * 7 * dt + VIEW_W) % VIEW_W;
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
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 26 * dt; p.life -= dt;
      if (p.life <= 0) fx.splice(i, 1);
    }
  }

  function drawGarland(px, x1, y1, x2, y2, sag, t) {
    const steps = Math.max(8, Math.floor(Math.abs(x2 - x1) / 5));
    const cols = [PAL.gold, "#ff6b81", "#7ee3ff", "#ffd466", "#9ef09e"];
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const gx = Math.round(x1 + (x2 - x1) * f);
      const gy = Math.round(y1 + (y2 - y1) * f + Math.sin(f * Math.PI) * sag);
      px(gx, gy, 4, 1, "#2a2033");
      if (i > 0 && i < steps) {
        const col = cols[(i + Math.floor(t * 2)) % cols.length];
        if (i % 2 === 0) px(gx, gy + 1, 2, 2, col);
        else { px(gx, gy + 1, 3, 2, col); px(gx + 1, gy + 3, 1, 1, col); }
      }
    }
  }

  function drawStreetLamp(px, drawSoftGlow, x, y, t) {
    px(x - 1, y - 34, 3, 34, "#1e273d"); px(x, y - 34, 1, 34, "#3b4c70");
    px(x - 3, y - 2, 7, 3, "#1e273d");
    px(x - 4, y - 36, 9, 2, "#1e273d"); px(x - 3, y - 42, 7, 6, "#1e273d");
    px(x - 2, y - 41, 5, 4, "#ffd570"); px(x - 1, y - 41, 3, 2, "#fff5cc");
    px(x - 4, y - 44, 9, 2, "#293959"); px(x - 3, y - 45, 7, 2, "#e8f2fc");
    // Tiny holiday wreath + red bow tied to each lamppost!
    px(x - 2, y - 24, 5, 4, "#185943"); px(x - 1, y - 22, 3, 2, "#d92b44");
    drawSoftGlow(x, y - 39, 12 + Math.sin(t * 3 + x) * 1.5, "rgba(255, 214, 120, 0.28)");
  }

  function draw(R, t, players, cam, activeIdx, snowballs, aim, showHint) {
    const { px, spx, drawMatrix, drawSoftGlow, drawLushPine } = R;
    const q = getQuest ? getQuest() : {};
    const treeLit = Boolean(q.ch8TreeLit);
    const midnightStruck = Boolean(q.ch8MidnightStruck);

    // 1. Midnight Sky, Aurora, Stars, Moon & Alpine Peaks
    const skyCols = ["#060b1c", "#0a132c", "#101e40", "#172b54", "#1f3764", "#284575"];
    for (let i = 0; i < skyCols.length; i++) spx(0, i * 16, VIEW_W, 18, skyCols[i]);
    for (let x = 0; x < VIEW_W; x += 2) {
      const wx = x + cam.x * 0.12;
      const ay = Math.floor(14 + Math.sin(wx * 0.028 + t * 0.65) * 6);
      const ah = 10 + Math.floor(Math.sin(wx * 0.045 + t) * 4);
      spx(x, ay, 2, ah, "rgba(72, 224, 176, 0.14)");
      spx(x, ay + 2, 2, Math.max(3, ah - 4), "rgba(130, 248, 206, 0.18)");
    }
    for (const st of stars) {
      const sx = ((st.x - Math.floor(cam.x * 0.14)) % VIEW_W + VIEW_W) % VIEW_W;
      const tw = Math.sin(t * 2.5 + st.phase);
      if (tw > -0.2) spx(sx, st.y, 1, 1, st.bright && tw > 0.55 ? PAL.gold : "#e8f2ff");
    }
    const moonX = ((216 - Math.floor(cam.x * 0.06)) % (VIEW_W + 40) + (VIEW_W + 40)) % (VIEW_W + 40) - 20;
    drawSoftGlow(moonX + 4, 21, 18, "rgba(255, 232, 165, 0.20)", true);
    spx(moonX, 16, 8, 10, "#fff2c6"); spx(moonX - 1, 18, 10, 6, "#fff2c6");

    const mShift = Math.floor(cam.x * 0.18);
    for (let i = 0; i < 10; i++) {
      const pkx = ((i * 58 - mShift) % 580 + 580) % 580 - 40;
      const pkh = 28 + (i % 3) * 10;
      for (let row = 0; row < pkh; row++) {
        const rw = Math.max(2, Math.round((row / pkh) * 62));
        spx(pkx - Math.floor(rw / 2), 96 - pkh + row, rw, 1, "#162747");
        if (row < pkh * 0.42) spx(pkx - Math.floor(rw / 2), 96 - pkh + row, Math.max(1, Math.floor(rw * 0.42)), 1, "#6c8cb5");
        if (row < pkh * 0.22) spx(pkx - Math.floor(rw / 2), 96 - pkh + row, Math.max(1, Math.floor(rw * 0.28)), 1, "#c7ddf5");
      }
    }

    // 2. Snowy Platform Ground & Decorative Stone Border
    spx(0, 96, VIEW_W, 48, "#d4e6f8");
    spx(0, 96, VIEW_W, 3, "#ffffff");
    spx(0, 106, VIEW_W, 24, "#e6f2fc");
    spx(0, 130, VIEW_W, 14, "#b2cde8");
    spx(0, 136, VIEW_W, 8, "#8fb2d6");

    for (const tx of [205, 326, 466, 580, 742, 886]) {
      drawLushPine(tx, 98, 4, { pineDark: "#0c3327", pineMid: "#144d3b", pineFar: "#1c664e", snowCrisp: "#e8f4ff" });
    }

    for (const lx of [168, 318, 468, 578, 728, 778]) drawStreetLamp(px, drawSoftGlow, lx, 102, t);
    drawGarland(px, 168, 62, 248, 56, 7, t);
    drawGarland(px, 292, 56, 352, 60, 6, t);
    drawGarland(px, 442, 60, 468, 62, 4, t);
    drawGarland(px, 468, 62, 578, 62, 9, t);
    drawGarland(px, 728, 62, 778, 62, 5, t);

    // 3. Victorian King's Cross Arched Glass-and-Brick Station Hall (x = 4..234) & Snow Express + Secret Platform 9¾ Arch!
    // Arched Victorian glass-and-iron train shed vault over left platform (x=6..166)
    for (let dx = -80; dx <= 80; dx++) {
      const archH = Math.round(Math.sqrt(Math.max(0, 1 - (dx / 80) ** 2)) * 22);
      const vx = 86 + dx;
      px(vx, 48 - archH, 1, 48 + archH, "#1a253d");
      if (Math.abs(dx) % 16 === 0) px(vx, 48 - archH, 2, 48 + archH, "#344669");
      // Curved snow-topped iron roof rim + warm skylights
      px(vx, 45 - archH, 1, 3, "#e8f2fc");
      px(vx, 48 - archH, 1, 2, "#3d4f73");
      if (archH > 6 && Math.abs(dx) % 16 > 3 && Math.abs(dx) % 16 < 13) {
        px(vx, 51 - archH, 1, Math.min(8, archH - 4), "rgba(255, 226, 152, 0.22)");
      }
    }
    // Warm ochre Victorian brick back wall under King's Cross vault with recessed arches
    px(10, 50, 154, 48, "#6e4e35");
    for (let by = 52; by < 96; by += 4) {
      px(10, by, 154, 1, "#573c27");
      for (let bx = 12 + ((by / 4) % 2) * 5; bx < 162; bx += 10) px(bx, by, 1, 4, "#573c27");
    }
    // Dark granite wainscoting base along station wall
    px(10, 84, 154, 14, "#2c3342"); px(10, 84, 154, 2, "#465166");
    // Station name plaque + festive wreaths & Victorian hanging lamps under vault
    px(42, 42, 68, 9, "#3d1e25"); px(43, 43, 66, 7, PAL.gold); px(44, 44, 64, 5, "#59222d");
    for (const wx of [22, 142]) { px(wx, 45, 6, 6, "#185943"); px(wx + 2, 47, 2, 2, "#d92b44"); }
    for (const lx of [38, 118]) {
      px(lx, 46, 2, 6, "#1e273d");
      px(lx - 2, 52, 6, 5, "#ffd570"); px(lx - 1, 53, 4, 3, "#fff7d6");
      drawSoftGlow(lx + 1, 54, 13, "rgba(255, 214, 120, 0.24)");
    }

    // Snow Express waiting on Track 9 (left side)
    px(-10, 54, 134, 4, "#e8f2fc"); px(-10, 58, 134, 4, "#22365c");
    px(-10, 62, 134, 24, "#1e3254"); px(-10, 82, 134, 12, "#962438"); px(-10, 80, 134, 2, PAL.gold);
    for (let wx = 4; wx <= 96; wx += 28) {
      px(wx, 65, 20, 13, PAL.ink); px(wx + 1, 66, 18, 11, "#ffd26b"); px(wx + 1, 66, 18, 4, "#fff4c9");
      px(wx + 1, 66, 3, 11, "#a8293d"); px(wx + 16, 66, 3, 11, "#a8293d");
      drawSoftGlow(wx + 10, 72, 14, "rgba(255, 214, 120, 0.24)");
    }
    // True circular spoked train wheels + steel bogie frames resting on snow-dusted rail!
    px(-10, 99, 134, 2, "#63758f"); px(-10, 99, 134, 1, "#b5c8e0");
    px(10, 93, 30, 3, "#1a2233"); px(82, 93, 30, 3, "#1a2233");
    const wheelMat = [
      "..kkkkkk..",
      ".kssggssk.",
      "ksgkkkkGsk",
      "kgkkGGkkgk",
      "kgkGGGGkgk",
      "kgkkGGkkgk",
      "ksgkkkkGsk",
      ".kssggssk.",
      "..kkkkkk..",
    ];
    for (const wx of [11, 29, 83, 101]) {
      drawMatrix(wheelMat, wx, 91, { k: PAL.ink, s: "#5a6b85", g: PAL.amber, G: PAL.gold });
    }

    // ===== MOVIE-ACCURATE KING'S CROSS BRICK ARCHWAY & PLATFORM 9¾ PILLAR (x = 174..238, center = 206)! =====
    // Multi-tone weathered London brick relief, deep recessed archway shadow, stone voussoirs & keystone,
    // dark granite pilasters with beveled plinths, iconic white-on-black "9 ¾" enamel plaque,
    // hanging round station clock, and detailed luggage trolley vanishing halfway into the brickwork!
    px(174, 42, 64, 60, PAL.ink);
    // Heavy beveled stone cornice & sculpted snow drift on top
    px(172, 39, 68, 5, PAL.ink);
    px(173, 40, 66, 3, "#cfc3b2"); px(173, 42, 66, 1, "#8c7f6e");
    px(173, 38, 66, 2, "#eef6ff"); px(176, 37, 26, 1, "#ffffff"); px(210, 37, 22, 1, "#ffffff");

    // Multi-tone textured London brick wall (4 brick hues for rich tactile relief!)
    px(176, 44, 60, 56, "#9e774e");
    const brickTones = ["#ad8458", "#8f6942", "#b89062", "#7d5a37"];
    for (let by = 45; by < 98; by += 4) {
      px(176, by + 3, 60, 1, "#5c4026"); // deep mortar horizontal groove
      const rowOff = ((by / 4) % 2) * 4;
      for (let bx = 176 + rowOff; bx < 234; bx += 8) {
        const tone = brickTones[(bx * 3 + by) % brickTones.length];
        px(bx, by, 7, 3, tone);
        px(bx, by, 7, 1, "#c49d70"); // top sunlit brick bevel highlight
        px(bx + 7, by, 1, 3, "#5c4026"); // vertical mortar joint
      }
    }
    // Deeply recessed semicircular King's Cross brick arch with alternating carved stone voussoirs (cx = 206)!
    for (let dx = -20; dx <= 20; dx++) {
      const aY = Math.round(Math.sqrt(Math.max(0, 1 - (dx / 20) ** 2)) * 18);
      const topY = 66 - aY;
      // Recessed inner shadow depth under arch
      px(206 + dx, topY + 2, 1, 3, "rgba(26, 16, 12, 0.55)");
      // Outer carved stone voussoir ring
      px(206 + dx, topY - 2, 1, 4, Math.abs(dx) % 4 === 0 ? "#8f8373" : "#d6cab8");
      px(206 + dx, topY - 2, 1, 1, "#ede4d5");
    }
    // Protruding sculpted stone keystone at crown of arch with drop shadow
    px(203, 45, 7, 7, PAL.ink);
    px(204, 46, 5, 5, "#e0d5c5");
    px(204, 46, 5, 1, "#ffffff");
    px(204, 50, 5, 1, "#9c8f7e");

    // Heavy Dark Charcoal Granite Pilasters with beveled capitals & lower plinth (just like King's Cross!)
    for (const pilX of [176, 226]) {
      px(pilX, 54, 10, 46, "#242a33");
      px(pilX + 1, 54, 3, 46, "#455061"); // left highlight edge
      px(pilX + 8, 54, 2, 46, "#161a21"); // right shadow edge
      for (let gy = 58; gy < 98; gy += 6) px(pilX, gy, 10, 1, "#161a21"); // stone block seams!
      px(pilX - 1, 51, 12, 4, "#c9bda9"); px(pilX - 1, 51, 12, 1, "#ebe2d3"); // stone capital
    }
    // Granite lower dado wall + shadow on snow
    px(176, 86, 60, 14, "#242a33");
    px(176, 86, 60, 2, "#4f5b6e");
    px(176, 90, 60, 1, "#171c24");
    px(176, 95, 60, 1, "#171c24");
    px(174, 100, 64, 3, "rgba(24, 38, 64, 0.28)"); // cast shadow onto snow!

    // Classic Platform Number Plaques "9" (left pilaster) & "10" (right pilaster)
    px(178, 60, 6, 7, PAL.ink); px(180, 62, 2, 3, "#ffffff");
    px(228, 60, 7, 7, PAL.ink); px(229, 62, 1, 3, "#ffffff"); px(231, 62, 2, 3, "#ffffff");

    // Iconic Movie Black-and-White Cast-Iron "9 ¾" Plaque centered on the ochre brick arch!
    px(189, 59, 34, 12, PAL.ink);
    px(190, 60, 32, 10, "#141921");
    px(190, 60, 32, 1, "#62728a");
    px(190, 69, 32, 1, "#0a0d12");
    // Crisp white "9"
    px(194, 62, 4, 1, "#ffffff"); px(194, 63, 1, 2, "#ffffff"); px(197, 63, 1, 4, "#ffffff");
    px(194, 64, 4, 1, "#ffffff"); px(194, 66, 4, 1, "#ffffff");
    // Crisp gold "3/4"
    px(203, 61, 3, 1, PAL.gold); px(205, 61, 1, 5, PAL.gold); px(203, 63, 3, 1, PAL.gold); px(203, 65, 3, 1, PAL.gold);
    px(208, 66, 1, 1, "#ffffff"); px(209, 65, 1, 1, "#ffffff"); px(210, 64, 1, 1, "#ffffff"); px(211, 63, 1, 1, "#ffffff");
    px(213, 63, 1, 3, PAL.gold); px(214, 65, 3, 1, PAL.gold); px(215, 63, 1, 4, PAL.gold);

    // Movie-Accurate Half-Vanished Luggage Trolley pushed straight into the brick wall! (x=196..216, y=79..101)
    px(196, 95, 20, 2, "#9aa9bf"); // steel platform base
    px(197, 97, 4, 4, PAL.ink); px(198, 98, 2, 2, "#cfd9e8"); // left wheel
    px(211, 97, 4, 4, PAL.ink); px(212, 98, 2, 2, "#cfd9e8"); // right wheel
    px(196, 82, 2, 14, "#b8c7db"); px(214, 82, 2, 14, "#b8c7db"); // upright steel push bars
    px(196, 81, 20, 2, "#e3ecf7"); // handle crossbar
    // Richly detailed curved leather Hogwarts trunks with brass corners, crest & owl cage!
    px(199, 89, 14, 6, PAL.ink); px(200, 90, 12, 4, "#5c311a"); px(200, 90, 12, 1, "#824929");
    px(202, 90, 2, 4, PAL.gold); px(208, 90, 2, 4, PAL.gold); px(205, 91, 2, 2, "#ffe699"); // crest!
    px(200, 84, 12, 5, PAL.ink); px(201, 85, 10, 3, "#872330"); px(201, 85, 10, 1, "#b53646");
    px(203, 85, 1, 3, PAL.gold); px(208, 85, 1, 3, PAL.gold); px(205, 84, 2, 1, "#3d1e12"); // handle
    // Domed brass owl cage with snowy owl inside!
    px(203, 76, 6, 2, PAL.gold); px(202, 77, 8, 7, PAL.ink); px(203, 78, 6, 5, "#253145");
    px(203, 78, 6, 1, PAL.gold); px(203, 82, 6, 1, PAL.gold); px(205, 79, 2, 3, "#ffffff");

    // Festive Decorations on the King's Cross 9¾ Archway:
    // 1. Lush evergreen pine garland with glowing gold & ruby baubles draped along the brick arch!
    for (let dx = -19; dx <= 19; dx += 2) {
      const aY = Math.round(Math.sqrt(Math.max(0, 1 - (dx / 19) ** 2)) * 17);
      px(206 + dx, 64 - aY, 3, 2, "#15543e");
      px(206 + dx, 64 - aY, 2, 1, "#227858");
      if (Math.abs(dx) % 6 === 2) {
        const bCol = Math.abs(dx) % 12 === 2 ? PAL.gold : "#ff5972";
        px(206 + dx, 66 - aY, 2, 2, bCol);
      }
    }
    // 2. Festive Christmas wreath with crimson bow hanging on the stone keystone!
    px(203, 46, 6, 6, "#14543c"); px(204, 47, 4, 4, "#247d5b"); px(205, 48, 2, 2, "#59301a");
    px(205, 51, 2, 2, "#e02b44"); px(204, 52, 4, 1, PAL.gold);
    // 3. Twin vintage wrought-iron glowing bracket lamps flanking BOTH granite pilasters!
    for (const [bx, lx] of [[172, 170], [236, 237]]) {
      px(bx, 54, 4, 2, "#1c2433");
      px(lx, 56, 5, 6, PAL.ink); px(lx + 1, 57, 3, 4, "#ffd570"); px(lx + 2, 57, 1, 2, "#fff8db");
      drawSoftGlow(lx + 2, 59, 11, "rgba(255, 214, 120, 0.28)");
    }
    // 4. Round glowing Victorian station clock hanging under the King's Cross vault next to the 9¾ arch!
    px(153, 46, 2, 8, "#1c2433");
    px(149, 53, 10, 10, PAL.ink); px(150, 54, 8, 8, PAL.gold); px(151, 55, 6, 6, "#fff7de");
    px(154, 56, 1, 3, PAL.ink); px(154, 58, 2, 1, "#b5222e");
    drawSoftGlow(154, 58, 10, "rgba(255, 228, 145, 0.24)");

    // Subtle magical golden shimmer along the brick portal (hinting [E]!)
    const shimmer = 0.14 + 0.08 * Math.sin(t * 3.2);
    drawSoftGlow(206, 78, 18, `rgba(255, 224, 130, ${shimmer.toFixed(2)})`);
    const spPhase = Math.floor(t * 4) % 4;
    px(194 + spPhase * 7, 74 - (spPhase % 2) * 4, 1, 1, PAL.gold);
    px(216 - spPhase * 5, 80 - ((spPhase + 1) % 2) * 5, 1, 1, "#fff5cc");

    // ===== 4. TALL, SLENDER, ULTRA-DETAILED GOTHIC CLOCK TOWER WITH SWINGING GOLDEN PENDULUM! (cx = 270) =====
    // Base plinth & slender brick-and-stone shaft (38px wide — graceful & tall!)
    px(248, 92, 44, 8, "#301820");
    px(251, 26, 38, 74, "#3a1e26");
    px(253, 28, 34, 71, "#572b34");
    // Decorative alternating carved stone quoins up both slender edges
    for (let qy = 30; qy < 92; qy += 5) {
      px(252, qy, 3, 3, "#7a444f"); px(285, qy, 3, 3, "#7a444f");
    }
    // Tall steep Gothic spire soaring right to the top of the screen (y = 2..26)!
    for (let ry = 0; ry < 22; ry++) {
      const rw = Math.max(2, 44 - ry * 2);
      px(270 - Math.floor(rw / 2), 26 - ry, rw, 2, ry % 3 === 0 ? "#243b61" : "#1a2d4d");
      if (ry < 20) px(270 - Math.floor(rw / 2), 26 - ry, 2, 1, "#e8f4ff");
    }
    px(269, 0, 2, 6, PAL.gold); px(267, 2, 6, 1, PAL.cream);
    drawSoftGlow(270, 3, 8, "rgba(255, 232, 140, 0.36)");
    // Gilded cornice belts & upper clock housing
    px(249, 26, 42, 2, PAL.gold);
    px(249, 54, 42, 2, PAL.gold);
    // Glowing Round Gold-Rimmed Clock Face (cy = 40!)
    drawSoftGlow(270, 40, 17, "rgba(255, 230, 150, 0.34)");
    px(259, 30, 22, 20, PAL.gold); px(261, 28, 18, 24, PAL.gold);
    px(261, 32, 18, 16, PAL.cream); px(263, 30, 14, 20, PAL.cream);
    px(270, 31, 1, 2, PAL.ink); px(270, 47, 1, 2, PAL.ink);
    px(262, 40, 2, 1, PAL.ink); px(276, 40, 2, 1, PAL.ink);
    px(270, 34, 1, 7, PAL.ink);
    const clockWound = Boolean(q.ch8ClockWound);
    if (midnightStruck) px(269, 32, 3, 8, "#d92638");
    else if (clockWound) px(269, 33, 1, 7, "#d92638");
    else px(264, 37, 6, 1, "#d92638");

    // ARCHED GLASS PENDULUM CASE WITH REAL SWINGING GOLDEN PENDULUM! (y = 58..82)
    px(262, 58, 16, 24, "#1a1118");
    px(263, 59, 14, 22, "#291b24");
    px(264, 60, 12, 20, "rgba(255, 224, 150, 0.12)");
    // Pendulum stays FROZEN still until players wind/help the clock (q.ch8ClockWound), then swings smoothly!
    const pAng = clockWound ? Math.sin(t * 2.4) * 0.42 : -0.18;
    const bobX = Math.round(270 + Math.sin(pAng) * 14);
    const bobY = Math.round(61 + Math.cos(pAng) * 14);
    for (let s = 1; s <= 13; s++) {
      px(Math.round(270 + Math.sin(pAng) * s), Math.round(61 + Math.cos(pAng) * s), 1, 1, clockWound ? PAL.gold : "#9c8552");
    }
    px(bobX - 2, bobY - 1, 5, 4, clockWound ? PAL.gold : "#b59d65");
    px(bobX - 1, bobY, 2, 2, clockWound ? "#ffffff" : "#bfe3ff");
    // Carved arched doorway at bottom of tower
    px(263, 85, 14, 15, "#241317"); px(265, 86, 10, 13, "#593022"); px(269, 86, 2, 13, "#241317");

    // 5. Entrance #1 UP: GRAND VICTORIAN MUSEUM-CINEMA «Зал воспоминаний и кино Люмена» (x = 348..444, cx = 396)!
    // Ornate curved snow-laden dome roof + gilded cupola spire & star finial!
    for (let dx = -44; dx <= 44; dx++) {
      const domeH = Math.round(Math.sqrt(Math.max(0, 1 - (dx / 44) ** 2)) * 20);
      px(396 + dx, 46 - domeH, 1, domeH + 2, Math.abs(dx) % 8 === 0 ? "#2b4570" : "#1a2d4f");
      px(396 + dx, 44 - domeH, 1, 3, "#edf5ff");
    }
    // Delicate central rooftop lantern cupola with golden finial
    px(391, 21, 10, 7, PAL.ink); px(392, 22, 8, 5, "#ffd570"); px(395, 22, 2, 5, "#3a1e24");
    px(390, 19, 12, 3, "#1a2d4f"); px(392, 17, 8, 2, "#edf5ff");
    px(395, 12, 2, 6, PAL.gold); px(393, 14, 6, 1, "#fff5cc");
    drawSoftGlow(396, 14, 8, "rgba(255, 232, 145, 0.36)");

    // Rich crimson-burgundy masonry facade with sculpted cream stone cornice & plinth
    px(349, 45, 94, 57, PAL.ink);
    px(351, 47, 90, 53, "#5e2332");
    for (let fy = 50; fy < 98; fy += 5) px(351, fy, 90, 1, "#4a1a26");
    // Molded cream & gold cornice + lower stone plinth & steps
    px(347, 44, 98, 4, PAL.ink); px(348, 45, 96, 2, "#ede1cc"); px(348, 47, 96, 1, PAL.gold);
    px(348, 43, 96, 2, "#f2f8ff"); // snow eaves
    px(349, 94, 94, 7, "#362b38"); px(349, 94, 94, 2, "#59495c");
    px(380, 98, 32, 3, "#c4b6a6"); px(378, 100, 36, 2, "#9c8f80"); // grand entrance steps!

    // 4 Fluted Cream-Stone Classical Pilasters with gilded capitals
    for (const colX of [352, 376, 410, 434]) {
      px(colX, 48, 6, 46, "#d9ccb8");
      px(colX + 1, 48, 2, 46, "#f5ede0");
      px(colX + 5, 48, 1, 46, "#8c7f6d");
      px(colX - 1, 48, 8, 3, PAL.gold);
      px(colX - 1, 91, 8, 3, "#b8aa96");
    }

    // Tall Arched Stained-Glass Windows on left & right wings + Framed Movie Poster Cases underneath!
    for (const wx of [360, 419]) {
      px(wx, 55, 13, 19, PAL.ink); px(wx + 2, 52, 9, 4, PAL.ink);
      px(wx + 1, 56, 11, 17, "#ffd26b"); px(wx + 3, 53, 7, 4, "#fff4c9");
      px(wx + 6, 53, 1, 20, "#4a221d"); px(wx + 1, 63, 11, 1, "#4a221d");
      drawSoftGlow(wx + 6, 63, 13, "rgba(255, 214, 120, 0.28)");
      // Illuminated mini cinema poster frame below each window
      px(wx + 1, 77, 11, 14, PAL.ink); px(wx + 2, 78, 9, 12, PAL.gold);
      px(wx + 3, 79, 7, 10, wx < 390 ? "#18335e" : "#224a42");
      px(wx + 5, 81, 3, 3, "#ffe699"); px(wx + 4, 85, 5, 3, "#d93b4b");
    }

    // Vintage Illuminated Cinema Marquee Canopy with twinkling chase bulbs above the arched entrance!
    px(377, 56, 38, 10, PAL.ink);
    px(378, 57, 36, 8, "#38141c");
    px(379, 58, 34, 6, "#6e1c2e");
    px(381, 60, 30, 2, "#fff3cc"); // marquee sign strip
    for (let mx = 378; mx <= 412; mx += 4) {
      const lit = ((Math.floor(t * 5) + Math.floor(mx / 4)) % 2) === 0;
      px(mx, 56, 2, 2, lit ? "#fff6cc" : PAL.gold);
      px(mx, 64, 2, 2, !lit ? "#fff6cc" : PAL.gold);
    }
    drawSoftGlow(396, 61, 16, "rgba(255, 224, 135, 0.25)");

    // Grand Double Arched Warm-Glowing Doors + Festive Wreath
    px(384, 70, 24, 29, PAL.ink); px(387, 67, 18, 4, PAL.ink);
    px(386, 71, 20, 27, "#592c1e"); px(388, 68, 16, 4, "#592c1e");
    px(388, 72, 7, 18, "#ffd26b"); px(388, 72, 7, 6, "#fff5cc");
    px(397, 72, 7, 18, "#ffd26b"); px(397, 72, 7, 6, "#fff5cc");
    px(395, 68, 2, 30, "#2e1610");
    px(393, 86, 1, 3, PAL.gold); px(398, 86, 1, 3, PAL.gold);
    // Tiny wreath on marquee center top
    px(393, 50, 6, 6, "#165740"); px(395, 52, 2, 2, "#e02b44");

    // 6. Royal Blue Postbox (x = 504) & ORGANIC ROUND drawMatrix SNOWMEN Хруст и Сугроб!
    px(496, 74, 16, 26, "#162d54"); px(497, 75, 14, 24, "#244a85");
    px(494, 72, 20, 4, "#162d54"); px(495, 70, 18, 3, "#e8f2fc");
    px(499, 78, 10, 2, PAL.gold); px(502, 84, 4, 4, PAL.gold);
    drawMatrix(MAT_SNOWMAN, 524, 89, { k: PAL.ink, w: "#f2f8ff", s: "#b8d6f0", c: "#d92b44", h: "#223452", g: PAL.gold, o: "#ff7b24", p: PAL.blush, t: "#5c3b24" });
    drawMatrix(MAT_SNOWMAN, 548, 89, { k: PAL.ink, w: "#f2f8ff", s: "#b8d6f0", c: "#2aa6a6", h: "#7a2232", g: PAL.gold, o: "#ff7b24", p: PAL.blush, t: "#5c3b24" }, true);

    // 7. Entrance #2 UP: GRAND FESTIVE TRIUMPHAL ARCHWAY TO HUGE 820x480 «ГЛАВНАЯ ПЛОЩАДЬ 00:00» (x = 648)!
    for (let dy = 0; dy < 26; dy += 2) {
      const pw = 42 - Math.floor(dy * 0.5);
      px(648 - Math.floor(pw / 2), 100 - dy, pw, 2, dy % 4 === 0 ? "#c8dff5" : "#dcebfa");
    }
    px(644, 62, 8, 14, "#15543f"); px(647, 58, 2, 4, PAL.gold);
    px(610, 44, 14, 58, "#3a4a66"); px(612, 46, 5, 54, "#596e91");
    px(672, 44, 14, 58, "#3a4a66"); px(674, 46, 5, 54, "#596e91");
    for (let dx = -38; dx <= 38; dx++) {
      const archY = Math.round(Math.sqrt(Math.max(0, 1 - (dx / 38) ** 2)) * 20);
      px(648 + dx, 48 - archY, 1, 11, "#15543f");
      px(648 + dx, 46 - archY, 1, 3, "#e8f2fc");
      if (Math.abs(dx) % 6 === 0) px(648 + dx, 57 - archY, 2, 2, Math.abs(dx) % 12 === 0 ? PAL.gold : "#ff637d");
    }
    px(646, 22, 5, 5, PAL.gold); px(648, 18, 1, 13, PAL.cream); px(642, 24, 13, 1, PAL.cream);
    drawSoftGlow(648, 24, 11, "rgba(255, 232, 140, 0.42)");
    px(615, 38, 4, 6, PAL.gold); px(677, 38, 4, 6, PAL.gold);
    drawSoftGlow(617, 41, 10, "rgba(255, 214, 120, 0.30)");
    drawSoftGlow(679, 41, 10, "rgba(255, 214, 120, 0.30)");

    // Lush evergreen garlands & fairy lights across Station Canopy eaves & decorated potted spruces!
    for (let gx = 14; gx < 140; gx += 6) {
      px(gx, 45, 5, 2, "#165741");
      px(gx + 1, 47, 2, 2, gx % 12 === 0 ? PAL.gold : "#ff5972");
    }
    for (const px0 of [240, 308, 452, 594, 704]) {
      px(px0 - 4, 96, 8, 6, "#5c341d"); px(px0 - 5, 95, 10, 2, PAL.gold);
      px(px0 - 4, 88, 8, 7, "#165944"); px(px0 - 2, 83, 4, 5, "#1f7357");
      px(px0 - 1, 81, 2, 2, PAL.gold); px(px0 - 2, 91, 2, 2, "#ff5972"); px(px0 + 1, 89, 2, 2, PAL.gold);
    }
    // Cozy Wrought-Iron Platform Bench & Candy-Cane Post between Square Arch & Overlook!
    px(736, 94, 30, 4, "#593322"); px(736, 99, 30, 3, "#6e402b");
    px(738, 102, 2, 5, "#1e273d"); px(762, 102, 2, 5, "#1e273d");

    // 8. Entrance #3 UP: Stone Staircase & Evergreen Arch to «Смотровая терраса» (x = 824)!
    for (let st = 0; st < 5; st++) {
      px(802 + st * 2, 98 - st * 4, 44 - st * 4, 5, st % 2 === 0 ? "#4a5c7a" : "#617699");
      px(803 + st * 2, 98 - st * 4, 42 - st * 4, 1, "#e8f2fc");
    }
    px(800, 52, 8, 50, "#3a4a66"); px(840, 52, 8, 50, "#3a4a66");
    px(800, 44, 48, 10, "#165741"); px(804, 41, 40, 5, "#1d6e52"); px(802, 40, 44, 2, "#e8f2fc");
    px(821, 45, 6, 5, "#d92b44"); px(823, 50, 2, 4, PAL.gold);

    // 9. Conductor Timofey welcoming passengers on the platform
    drawTimofey(R, 146, 94, t, true);

    // 10. Snow Footprints, Players, Particles, Dense 3-Layer Snowfall & [E] Hint
    for (const fp of footprints) {
      const a = Math.max(0.1, (fp.life / fp.maxLife) * 0.55);
      px(fp.x - 1, fp.y, 3, 2, `rgba(120, 152, 190, ${a.toFixed(2)})`);
    }
    const sorted = [...players].sort((a, b) => a.y - b.y);
    for (const pl of sorted) drawPlayer(R, pl, t, 0);
    for (const p of fx) px(p.x, p.y, 2, 2, p.col);
    for (const s of snow) {
      if (s.layer === 0) spx(s.x, s.y, 1, 1, "rgba(215, 235, 255, 0.55)");
      else if (s.layer === 1) spx(s.x, s.y, 1, 1, "#ffffff");
      else spx(s.x, s.y, 2, 2, "#ffffff");
    }

    const near = showHint ? getNearestSpot(players[activeIdx]) : null;
    if (near && spots[near]) {
      const sp = spots[near];
      const hy = (near === "stationBench" ? 50 : 64) + Math.floor(Math.sin(t * 5) * 2);
      px(sp.x - 6, hy, 12, 10, PAL.ink); px(sp.x - 5, hy + 1, 10, 8, PAL.gold);
      px(sp.x - 2, hy + 3, 4, 1, PAL.ink); px(sp.x - 2, hy + 5, 3, 1, PAL.ink);
      px(sp.x - 2, hy + 7, 4, 1, PAL.ink); px(sp.x - 2, hy + 3, 1, 5, PAL.ink);
    }
  }

  const benchSeated = [false, false];
  function toggleBenchSit(idx, pls) {
    benchSeated[idx] = !benchSeated[idx];
    if (pls && pls[idx]) {
      pls[idx].seated = benchSeated[idx];
      if (benchSeated[idx]) {
        pls[idx].x = 744 + idx * 14;
        pls[idx].y = 104;
        pls[idx].dir = 1;
        pls[idx].moving = false;
      } else {
        pls[idx].y = 114;
      }
    }
    return benchSeated[idx];
  }
  function isBenchSeated(idx) { return Boolean(benchSeated[idx]); }
  function isLocked(idx) { return Boolean(benchSeated[idx]); }
  function resetActivities(pls) {
    benchSeated[0] = false; benchSeated[1] = false;
    if (pls) pls.forEach((p) => { if (p) p.seated = false; });
  }
  function getNpcHitboxes() {
    return [{ key: "timofey", x: 116, y: 104, r: 14 }];
  }

  return {
    WORLD_W, worldWidth: WORLD_W, clampWalkable, getNearestSpot,
    toggleBenchSit, isBenchSeated, isLocked, getNpcHitboxes,
    toggleSparklers: () => false, toggleWaltz: () => false,
    resetActivities, spawnBurst, update, draw,
  };
}
