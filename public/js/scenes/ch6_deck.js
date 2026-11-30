import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";
import { drawShkiper, drawNauticalLantern } from "../entities/npcs.js";

// Chapter 6 Ship Deck: «Палуба парусника «Полярная звёздочка»»!
// Richly sculpted curved pixel art oak deck inspired by classic nautical sailing ships:
// angled bowsprit & curved furled canvas sails in draped swags, turned oak balusters with pine garlands,
// brass spyglass on splayed tripod, rounded rope windlass, bulging riveted oak barrels, domed brass sea chest,
// coiled hemp rope, flared swan-neck brass foghorn, towering hooped mainmast with ratline ladders & crow's nest,
// arched belfry with flared brass bell, lush tapered shipboard tree, circular 8-spoke wooden helm wheel,
// domed brass compass binnacle, and ornate arched Captain's Cabin doorway with circular brass porthole!
export function createCh6DeckScene(getQuest) {
  const WORLD_W = 440;

  const stars = Array.from({ length: 80 }, (_, i) => ({
    x: (i * 39 + (i % 5) * 13) % 520,
    y: 3 + ((i * 15) % 44),
    phase: i * 0.71,
    big: i % 8 === 0,
    col: i % 5 === 0 ? PAL.gold : (i % 7 === 0 ? PAL.ice0 : PAL.snowCrisp),
  }));

  const snow = Array.from({ length: 64 }, (_, i) => ({
    x: (i * 23) % WORLD_W,
    y: (i * 17) % VIEW_H,
    vx: -8 - (i % 4) * 3,
    vy: 11 + (i % 5) * 4,
    big: i % 5 === 0,
  }));

  const fx = [];
  let helmSpinT = 0;
  let bellRingT = 0;
  let hornBlowT = 0;

  const spots = {
    deckSpyglass:   { x: 46,  y: 118, radius: 24 },
    shkiper:        { x: 84,  y: 118, radius: 26 },
    ropeLadderExit: { x: 126, y: 120, radius: 26 },
    foghorn:        { x: 174, y: 118, radius: 24 },
    mastLanterns:   { x: 232, y: 118, radius: 28 },
    shipBell:       { x: 278, y: 118, radius: 24 },
    shipWheel:      { x: 338, y: 114, radius: 26 },
    cabinDoor:      { x: 394, y: 114, radius: 26 },
  };

  // --- Curved Nautical Pixel-Art Sprites (Zero Boxiness!) ---
  const BUOY_MAT = [
    "..kkkkkk..",
    ".krrwwrrk.",
    "krrwwwwrrk",
    "krwk..kwrr",
    "kwwk..kwwk",
    "kwwk..kwwk",
    "krwk..kwrr",
    "krrwwwwrrk",
    ".krrwwrrk.",
    "..kkkkkk..",
  ];

  // Bulging riveted oak barrel with soft snow cap (14x16)
  const BARREL_MAT = [
    "...ssssssss...",
    "..skkkkkkkks..",
    ".kkwWwwwwwwkk.",
    ".kiiiiiiiiiik.",
    "kwwWWwwwwwwwdk",
    "kwwWWwwwwwwwdk",
    "kwwWWwwwwwwwdk",
    "kiIiiiiiiiiiik",
    "kwwWWwwwwwwwdk",
    "kwwWWwwwwwwwdk",
    "kwwWWwwwwwwwdk",
    "kiIiiiiiiiiiik",
    ".kwwWWwwwwwdk.",
    ".kwwWWwwwwwdk.",
    "..kkkkkkkkkk..",
  ];

  // Domed brass-bound expedition sea chest (15x13)
  const CHEST_MAT = [
    "...kkkkkkkkk...",
    "..kggwwwwwggk..",
    ".kggWWwwwwwggk.",
    "kggWWwwwwwwwggk",
    "kggggggLggggggk",
    "kggddggYggddggk",
    "kggwwggLggwwggk",
    "kggwwdddddwwggk",
    "kggwwdddddwwggk",
    "kggwwdddddwwggk",
    "kgggggggggggggk",
    ".kkkkkkkkkkkkk.",
  ];

  // Coiled hemp ship's rope resting on deck (14x7)
  const ROPE_MAT = [
    "...kkkkkkkk...",
    ".kkrrRRRRrrkk.",
    "krrRkkkkkkRrrk",
    "krRkrrRRrrkRrk",
    "krrRRrrrrRRrrk",
    ".kkrrrrrrrrkk.",
    "...kkkkkkkk...",
  ];

  // Flared curved brass harbor foghorn on oak post (16x16)
  const FOGHORN_MAT = [
    "..kk............",
    ".kGgk...........",
    "kGGgkk..........",
    "kGGggkkk........",
    "kGGgggggkkkk....",
    "kGGggggggGGgk...",
    "kGGggggggGGgk...",
    "kGGgggggkkkk....",
    ".kGggkkk..kk....",
    "..kk......kwk...",
    "..........kwk...",
    "..........kwk...",
    "..........kwk...",
    ".........kwwdk..",
    ".........kwwdk..",
    "........kkkkkkk.",
  ];

  // Brass spyglass on splayed oak tripod (15x17)
  const SPYGLASS_MAT = [
    ".........kk....",
    "......kkkGGk...",
    "...kkkGGggGk...",
    ".kkGGggggGkk...",
    ".kBggggkkk.....",
    "..kkkkk.kGk....",
    "........kwk....",
    ".......kwwdk...",
    "......kwk.kwk..",
    ".....kwk...kwk.",
    "....kwk..k..kwk",
    "...kwk...k...kw",
    "..kwk....k....k",
    "..kk.....k....k",
  ];

  // Flared swinging brass ship's bell (10x10)
  const BELL_MAT = [
    "....kk....",
    "...kggk...",
    "..kGGggk..",
    "..kGGggk..",
    ".kGGggggk.",
    ".kGGggggk.",
    "kGGGgggggk",
    "kAAaaaaAAk",
    ".kkkkkkkk.",
    "....kc....",
  ];

  // Lush tapered shipboard mini pine tree in hooped tub (13x22)
  const MINI_TREE_MAT = [
    "......y......",
    ".....yyy.....",
    "......y......",
    ".....kgk.....",
    "....kGGgk....",
    "....kGogk....",
    "...kGGGggk...",
    "..kGGgBgggk..",
    "...kGGGGgk...",
    "..kGGogGGgk..",
    ".kGGGGgGGGgk.",
    ".kGssGGGGssk.",
    "..kGGGGGGgk..",
    ".kGGBGGGogGk.",
    "kGGGGGGGGGGgk",
    "kssGGGGGGGssk",
    ".kkkkkkkdkkk.",
    "...kwwwwwk...",
    "...kiiiiik...",
    "...kwwwwwk...",
    "....kkkkk....",
  ];

  // True circular 8-spoke wooden ship's wheel (17x17) — Frame A (cardinal + diagonal)
  const WHEEL_MAT_A = [
    "........g........",
    ".......kgk.......",
    "..g...kkkkk...g..",
    "...kkkwwwwwkkk...",
    "...kwwk.g.kwwk...",
    "..kwwk..g..kwwk..",
    "..kwk.g.g.g.kwk..",
    ".kkw...ggg...wkk.",
    "ggkwggggGggggwkgg",
    ".kkw...ggg...wkk.",
    "..kwk.g.g.g.kwk..",
    "..kwwk..g..kwwk..",
    "...kwwk.g.kwwk...",
    "...kkkwwwwwkkk...",
    "..g...kkkkk...g..",
    ".......kgk.......",
    "........g........",
  ];

  // Circular ship's wheel rotated 22.5 deg for spinning animation — Frame B
  const WHEEL_MAT_B = [
    ".....g.....g.....",
    "......k...k......",
    "....kkkkkkkkk....",
    "...kwwk...kwwk...",
    "..kwwk.g.g.kwwk..",
    "g.kwk..g.g..kwk.g",
    ".kkw....g....wkk.",
    "..kw.gg.G.gg.wk..",
    "..kw...GGG...wk..",
    "..kw.gg.G.gg.wk..",
    ".kkw....g....wkk.",
    "g.kwk..g.g..kwk.g",
    "..kwwk.g.g.kwwk..",
    "...kwwk...kwwk...",
    "....kkkkkkkkk....",
    "......k...k......",
    ".....g.....g.....",
  ];

  // Domed brass compass binnacle (9x18)
  const BINNACLE_MAT = [
    "..kkkkk..",
    ".kGGgggk.",
    "kGGcccggk",
    "kGgcccggk",
    "kgggggggk",
    ".kwwwwwk.",
    ".kwwWwwk.",
    ".kwwWwwk.",
    ".kwwWwwk.",
    ".kwwWwwk.",
    ".kwwWwwk.",
    ".kwwWwwk.",
    ".kwwWwwk.",
    "kwwwwwwwk",
    "kdddddkdk",
    "kkkkkkkkk",
  ];

  // Circular brass riveted cabin porthole (10x10)
  const PORTHOLE_MAT = [
    "..kkkkkk..",
    ".kggGGggk.",
    "kgGbbbbGgk",
    "kgbsbbbsgk",
    "kGbbbsbbGk",
    "kGbbbbbbGk",
    "kgbbbbbbgk",
    "kgGbbbbGgk",
    ".kggGGggk.",
    "..kkkkkk..",
  ];

  function clampWalkable(x, y) {
    const cx = Math.max(30, Math.min(WORLD_W - 32, x));
    if (cx >= 306) return { x: cx, y: Math.max(108, Math.min(120, y)) };
    return { x: cx, y: Math.max(114, Math.min(126, y)) };
  }

  function getNearestSpot(pl) {
    let best = null, bestD = Infinity;
    for (const [k, s] of Object.entries(spots)) {
      const d = Math.hypot(pl.x - s.x, pl.y - s.y);
      if (d < s.radius && d < bestD) { best = k; bestD = d; }
    }
    return best;
  }

  function spawnBurst(x, y, col = PAL.gold, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 14 + Math.random() * 32;
      fx.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 12, life: 0.4 + Math.random() * 0.45, col });
    }
  }

  function triggerBell() { bellRingT = 1.5; spawnBurst(278, 86, PAL.gold, 16); }
  function triggerHelm() { helmSpinT = 1.8; spawnBurst(338, 92, PAL.ice0, 12); }
  function triggerFoghorn() { hornBlowT = 1.6; spawnBurst(174, 88, "#a8ecff", 18); }

  function update(dt) {
    if (helmSpinT > 0) helmSpinT = Math.max(0, helmSpinT - dt);
    if (bellRingT > 0) bellRingT = Math.max(0, bellRingT - dt);
    if (hornBlowT > 0) hornBlowT = Math.max(0, hornBlowT - dt);
    for (const s of snow) {
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < 0) s.x += WORLD_W;
      if (s.y > VIEW_H) { s.y = -2; s.x = Math.random() * WORLD_W; }
    }
    for (let i = fx.length - 1; i >= 0; i--) {
      const p = fx[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 30 * dt; p.life -= dt;
      if (p.life <= 0) fx.splice(i, 1);
    }
  }

  // Helper: draw curved billowing furled canvas sail hanging in soft swags along a yardarm
  function drawFurledSail(px, xStart, xEnd, yTop, swags) {
    const span = xEnd - xStart;
    const segW = span / swags;
    for (let x = xStart; x <= xEnd; x++) {
      const local = ((x - xStart) % segW) / segW;
      const sag = Math.round(Math.sin(local * Math.PI) * 4.2);
      const isBand = local < 0.09 || local > 0.91;
      const h = isBand ? 3 : 3 + sag;
      // Dark outline & warm shaded canvas folds
      px(x, yTop - 1, 1, 1, PAL.ink);
      px(x, yTop, 1, h, isBand ? "#6b4228" : "#f2e5cb");
      if (!isBand) {
        px(x, yTop, 1, 1, PAL.snowCrisp);
        if (h >= 4) px(x, yTop + h - 2, 1, 2, "#d4c1a1");
      }
      px(x, yTop + h, 1, 1, PAL.ink);
    }
  }

  function draw(R, t, players, cam, activeIdx, showHint) {
    const { px, spx, drawSoftGlow, drawMatrix } = R;
    const q = getQuest ? getQuest() : {};
    const cx = Math.floor(cam.x);
    const lanternCount = (q.ch6LanternCrabs ? 1 : 0) + (q.ch6LanternIce ? 1 : 0) + (q.ch6LanternCabin ? 1 : 0);
    const shipLit = Boolean(q.ch6ShipLit);

    // 1. Arctic Night Sky + 3-Layer Northern Lights + Crescent Moon + Distant Snowy Harbor & Icebergs
    spx(0, 0, VIEW_W, 20, "#060e21");
    spx(0, 20, VIEW_W, 22, "#0c1936");
    spx(0, 42, VIEW_W, 26, "#142952");
    spx(0, 68, VIEW_W, 24, "#1d3a69");
    for (let sx = 0; sx < VIEW_W; sx += 2) {
      const wx = sx + cx * 0.2;
      const y1 = Math.floor(10 + Math.sin(wx * 0.025 + t * 0.65) * 5);
      const h1 = Math.floor(16 + Math.cos(wx * 0.035 - t * 0.7) * 6);
      spx(sx, y1, 2, h1, "rgba(62, 232, 182, 0.2)");
      spx(sx, y1 + 3, 2, Math.max(4, h1 - 4), "rgba(92, 202, 255, 0.14)");
      spx(sx, y1 + 6, 2, Math.max(3, h1 - 7), "rgba(155, 118, 250, 0.12)");
    }
    const moonX = Math.floor(196 - cx * 0.08);
    drawSoftGlow(moonX, 18, 20, "rgba(215, 238, 255, 0.16)", true);
    const mRows = ["...xxxx...", ".xxxx.....", "xxxx......", "xxx.......", "xxx.......", "xxxx......", ".xxxx.....", "...xxxx..."];
    for (let r = 0; r < mRows.length; r++) for (let c = 0; c < mRows[r].length; c++) if (mRows[r][c] === "x") spx(moonX - 5 + c, 14 + r, 1, 1, PAL.cream);
    for (const st of stars) {
      const sx = Math.floor(((st.x - cx * 0.25) % 300 + 300) % 300 - 20);
      if (sx < 0 || sx > VIEW_W) continue;
      const tw = Math.sin(t * 2.5 + st.phase);
      if (tw > -0.5) {
        spx(sx, st.y, 1, 1, st.col);
        if (st.big && tw > 0.35) { spx(sx - 1, st.y, 3, 1, "rgba(255,250,235,0.4)"); spx(sx, st.y - 1, 1, 3, "rgba(255,250,235,0.4)"); }
      }
    }
    // Distant rolling snowy mountains
    for (let sx = 0; sx < VIEW_W; sx += 2) {
      const h = Math.floor(10 + Math.sin((sx + cx * 0.35) * 0.02) * 5 + Math.cos((sx + cx * 0.35) * 0.05) * 2);
      spx(sx, 84 - h, 2, h + 4, "#152645");
      spx(sx, 84 - h, 2, 2, "#87add4");
    }
    // Distant frozen sea, faceted icebergs & warm harbor lights
    spx(0, 84, VIEW_W, VIEW_H - 84, "#122a4d");
    for (const [ibx, ibw, ibh] of [[24, 26, 12], [96, 34, 16], [192, 28, 14]]) {
      const sx = Math.floor(ibx - cx * 0.22);
      for (let r = 0; r < ibh; r++) {
        const w = Math.max(2, Math.round((r / ibh) * ibw));
        const leftW = Math.max(1, Math.floor(w * 0.52));
        spx(sx - Math.floor(w / 2), 85 - ibh + r, leftW, 1, "#dff2ff");
        spx(sx - Math.floor(w / 2) + leftW, 85 - ibh + r, w - leftW, 1, "#6da9db");
      }
    }
    for (const lx of [34, 62, 118, 174, 224]) {
      const sx = Math.floor(lx - cx * 0.25);
      if (sx > 0 && sx < VIEW_W) {
        spx(sx, 83, 2, 2, PAL.gold);
        spx(sx, 86, 2, 5, "rgba(255, 210, 110, 0.26)");
      }
    }

    // 2. Angled Sweeping Bowsprit + Forward Foremast with Curved Furled Sail & Rigging!
    for (let i = 0; i < 44; i++) {
      const bx = -10 + i;
      const by = 66 + Math.floor(i * 0.25);
      const thick = i < 16 ? 3 : 4;
      px(bx, by - 1, 1, thick + 2, PAL.ink);
      px(bx, by, 1, thick, i % 10 === 0 ? "#354154" : "#7d4f32");
      px(bx, by, 1, 1, PAL.snowCrisp);
    }
    // Forestay rigging line from bowsprit tip up to foremast
    for (let i = 0; i < 58; i++) {
      const rx = 2 + Math.floor(i * 0.96);
      const ry = 67 - Math.floor(i * 0.92);
      px(rx, ry, 1, 1, "rgba(190, 212, 236, 0.36)");
    }
    // Forward spar mast (x=58) with iron hoops & curved furled sail
    px(56, 10, 6, 74, PAL.ink);
    px(57, 10, 4, 74, "#5c3b24");
    px(58, 10, 2, 74, "#7d5033");
    for (const hy of [24, 46, 66]) px(56, hy, 6, 2, "#354154");
    px(30, 33, 56, 4, PAL.ink);
    px(31, 34, 54, 2, "#6e472b");
    drawFurledSail(px, 34, 81, 32, 3);

    // Carved Curved-Top Oak Bulwarks & Turned Balusters (x=22..306, y=82..106)
    px(20, 83, 288, 4, PAL.ink);
    px(22, 82, 284, 5, PAL.ink);
    px(23, 83, 282, 3, "#7d4f32");
    px(23, 83, 282, 1, "#a67048");
    // Soft sculpted snow mounds along rail
    for (let sx = 24; sx < 302; sx += 22) {
      px(sx, 82, 16, 1, PAL.snowCrisp);
      px(sx + 2, 81, 10, 1, PAL.snowCrisp);
    }
    // Turned wooden balusters (curved spindle profile!)
    for (let rx = 28; rx < 304; rx += 12) {
      px(rx, 87, 3, 19, PAL.ink);
      px(rx + 1, 87, 1, 19, "#633c24");
      px(rx - 1, 93, 5, 5, PAL.ink);
      px(rx, 94, 3, 3, "#7d4f32");
      px(rx + 1, 94, 1, 2, "#a36c46");
    }
    // Lush Scalloped Pine Bough Garland + Twinkling Fairy Lights draped along the rail!
    for (let gx = 28; gx < 300; gx += 3) {
      const swag = Math.round(Math.sin((gx % 36) / 36 * Math.PI) * 5.2);
      px(gx, 86 + swag, 3, 3, "#1b4d38");
      px(gx + 1, 86 + swag, 2, 2, "#2c7352");
      px(gx, 86 + swag, 1, 1, "#3f916a");
      if (gx % 12 === 4) {
        const col = (gx / 12) % 2 === 0 ? PAL.gold : "#ff6b81";
        px(gx + 1, 87 + swag, 2, 2, col);
        drawSoftGlow(gx + 2, 88 + swag, 5, "rgba(255, 214, 110, 0.16)");
      }
    }
    // Deck brass railing lanterns
    drawNauticalLantern(R, 30, 77, t, { hanging: false });
    drawNauticalLantern(R, 152, 77, t + 1.2, { hanging: false });
    drawNauticalLantern(R, 296, 77, t + 2.4, { hanging: false });

    // Main Snow-Dusted Teak Deck Planks + Beveled Wooden Cargo Hatch Grate
    px(16, 104, 416, 40, PAL.ink);
    px(18, 106, 412, 36, "#5c3923");
    px(18, 108, 412, 28, "#70472c");
    for (let y = 112; y < 140; y += 5) {
      px(18, y, 412, 1, "#472a19");
      px(18, y + 1, 412, 1, "#7d5033");
    }
    for (let x = 28; x < 424; x += 26) {
      const offset = (x / 26) % 2 === 0 ? 0 : 5;
      px(x, 106 + offset, 1, 16, "#4d2e1b");
      px(x + 12, 122, 1, 18, "#4d2e1b");
    }
    // Recessed beveled wooden deck hatch grate (x=184..216, y=116..128)
    px(183, 116, 34, 12, PAL.ink);
    px(184, 115, 32, 14, PAL.ink);
    px(185, 116, 30, 12, "#7a4c2e");
    px(187, 118, 26, 8, "#301c11");
    for (let hx = 190; hx < 211; hx += 4) px(hx, 118, 2, 8, "#593520");
    px(187, 121, 26, 2, "#593520");
    // Organic rounded snow drifts along deck edges
    px(22, 105, 30, 3, PAL.snowCrisp); px(26, 104, 18, 1, PAL.snowCrisp);
    px(195, 105, 20, 2, PAL.snowCrisp); px(199, 104, 12, 1, PAL.snowCrisp);

    // 3. Towering Hooped Mainmast (x=228) with Diagonal Rope Ratlines, Crow's Nest, Curved Furled Sail & Festive Garlands!
    for (let r = 0; r < 30; r++) {
      const lx = 200 + Math.floor(r * 0.9), rx = 262 - Math.floor(r * 0.9), ry = 98 - r * 3;
      px(lx, ry, 1, 3, "rgba(185, 206, 232, 0.45)");
      px(lx + 4, ry, 1, 3, "rgba(185, 206, 232, 0.3)");
      px(rx, ry, 1, 3, "rgba(185, 206, 232, 0.45)");
      px(rx - 4, ry, 1, 3, "rgba(185, 206, 232, 0.3)");
      if (r % 3 === 0) {
        px(lx, ry, 5, 1, "rgba(195, 215, 238, 0.35)");
        px(rx - 4, ry, 5, 1, "rgba(195, 215, 238, 0.35)");
      }
    }
    // Rounded shaded mainmast with dark iron bands & rivets
    px(226, 0, 12, 108, PAL.ink);
    px(227, 0, 10, 108, "#52331f");
    px(228, 0, 7, 108, "#6e462b");
    px(230, 0, 3, 108, "#946340");
    for (const my of [12, 34, 56, 74, 96]) {
      px(226, my, 12, 3, "#273140");
      px(227, my + 1, 10, 1, "#4d5c73");
      px(229, my + 1, 1, 1, "#94a3b8");
      px(234, my + 1, 1, 1, "#94a3b8");
    }
    // Wooden crow's nest platform below yardarm
    px(218, 11, 28, 6, PAL.ink);
    px(219, 12, 26, 4, "#633c24");
    px(220, 12, 24, 1, PAL.snowCrisp);
    // Yardarm + lush 4-swag curved billowing furled sail!
    px(166, 20, 132, 5, PAL.ink);
    px(167, 21, 130, 3, "#6e472b");
    drawFurledSail(px, 173, 290, 18, 4);

    // Sweeping Festive Rope Garlands & Glowing Bulbs across the ship!
    for (let i = 0; i < 28; i++) {
      const frac = i / 27, gx = Math.floor(42 + frac * 340), gy = 36 + Math.floor(Math.sin(frac * Math.PI * 2) * 8);
      px(gx, gy, 2, 1, "rgba(195, 215, 238, 0.4)");
      if (i % 2 === 0 && (shipLit || lanternCount > 0)) {
        if (shipLit || (i / 28) < (lanternCount / 3)) {
          const cols = [PAL.gold, "#6ce6ff", "#ff758f", PAL.lantern];
          px(gx, gy + 1, 2, 2, cols[(i + Math.floor(t * 2)) % cols.length]);
          drawSoftGlow(gx + 1, gy + 2, 8, "rgba(255, 224, 130, 0.24)");
        }
      }
    }

    // 4. Curved Nautical Deck Props (All Matrix-Sculpted!)
    // Brass Spyglass on splayed oak tripod (x=46)
    drawMatrix(SPYGLASS_MAT, 38, 91, {
      k: PAL.ink, G: "#ffe07d", g: PAL.gold, B: "#8cf0ff", w: "#704528", d: "#4a2c18",
    });

    // Rounded Anchor Windlass with curved wooden drum & coiled rope (x=64)
    px(61, 97, 3, 10, PAL.ink); px(62, 98, 1, 8, "#6e4429");
    px(72, 97, 3, 10, PAL.ink); px(73, 98, 1, 8, "#6e4429");
    px(64, 98, 8, 7, PAL.ink);
    px(64, 99, 8, 5, "#c79e61");
    px(65, 99, 6, 2, "#e6c387");
    for (let rx = 65; rx <= 70; rx += 2) px(rx, 100, 1, 3, "#8a6332");
    px(62, 95, 2, 2, PAL.gold); px(72, 95, 2, 2, PAL.gold);

    // True Circular Red-and-White Lifebuoy hanging on rail (x=104, y=94)
    drawMatrix(BUOY_MAT, 99, 89, { k: PAL.ink, r: "#d93b3b", w: PAL.snowCrisp });

    // Rope Ladder Exit draped over front edge (x=126)
    px(119, 124, 2, 20, "#a87d4a"); px(133, 124, 2, 20, "#a87d4a");
    for (let ry = 127; ry < 143; ry += 4) {
      px(120, ry, 14, 2, "#78512a");
      px(121, ry, 12, 1, "#9c6d3b");
    }

    // Bulging Riveted Oak Barrel with snow cap (x=140, y=92)
    drawMatrix(BARREL_MAT, 139, 92, {
      k: PAL.ink, s: PAL.snowCrisp, w: "#734628", W: "#9e663f", d: "#4f2e19", i: "#354154", I: "#64748b",
    });

    // Domed Brass-Bound Expedition Sea Chest (x=154, y=95)
    drawMatrix(CHEST_MAT, 154, 95, {
      k: PAL.ink, g: PAL.gold, L: "#fff2b3", Y: PAL.amber, w: "#6e4024", W: "#965b36", d: "#472715",
    });

    // Flared Curved Brass Harbor Foghorn on stand (x=174)
    drawMatrix(FOGHORN_MAT, 164, 91, {
      k: PAL.ink, G: "#ffe382", g: PAL.gold, w: "#6b4126", d: "#472916",
    });
    if (hornBlowT > 0) {
      const r = Math.floor((1.6 - hornBlowT) * 18);
      px(162 - r, 93, 2, 6, "rgba(165, 240, 255, 0.78)");
      px(164 - r, 91, 2, 2, "rgba(165, 240, 255, 0.55)");
      px(164 - r, 99, 2, 2, "rgba(165, 240, 255, 0.55)");
    }

    // Coiled Hemp Rope resting near mast (x=196, y=102)
    drawMatrix(ROPE_MAT, 194, 102, {
      k: PAL.ink, r: "#b88a4a", R: "#e6c387",
    });

    // Ornate Curved Mast Lantern Rack (x=232)
    px(217, 79, 30, 2, PAL.ink);
    px(218, 78, 28, 2, PAL.gold);
    px(218, 80, 2, 2, PAL.amber); px(244, 80, 2, 2, PAL.amber);
    if (shipLit) {
      drawNauticalLantern(R, 222, 84, t, { hanging: true });
      drawNauticalLantern(R, 232, 86, t + 1, { hanging: true });
      drawNauticalLantern(R, 242, 84, t + 2, { hanging: true });
    } else {
      for (let i = 0; i < lanternCount; i++) drawNauticalLantern(R, 222 + i * 10, 84 + (i === 1 ? 2 : 0), t + i, { hanging: true });
    }

    // Arched Wooden Belfry + Flared Swinging Brass Ship's Bell (x=278)
    const bs = bellRingT > 0 ? Math.floor(Math.sin(t * 28) * 2) : 0;
    // Arched pagoda/gable roof with snow eaves
    px(268, 78, 20, 3, PAL.ink); px(269, 79, 18, 1, "#6e4429");
    px(270, 76, 16, 3, PAL.ink); px(271, 77, 14, 2, "#875534");
    px(273, 74, 10, 3, PAL.ink); px(274, 75, 8, 2, PAL.snowCrisp);
    px(270, 77, 4, 1, PAL.snowCrisp); px(282, 77, 4, 1, PAL.snowCrisp);
    // Turned support posts
    px(271, 81, 3, 27, PAL.ink); px(272, 81, 1, 27, "#6e4429");
    px(282, 81, 3, 27, PAL.ink); px(283, 81, 1, 27, "#6e4429");
    // Curved flared brass bell + rope
    drawMatrix(BELL_MAT, 273 + bs, 81, {
      k: PAL.ink, G: "#ffe382", g: PAL.gold, A: PAL.amber, a: "#b87a24", c: PAL.cream,
    });
    px(278 + bs, 91, 1, 6, "#d4aa6a");

    // 5. Raised Quarterdeck (x=306..430), Lush Mini Tree, Circular Ship's Wheel, Compass Binnacle & Arched Cabin Facade!
    px(298, 102, 10, 32, "#4d2f1c");
    px(298, 105, 10, 2, "#7d4f32"); px(298, 111, 10, 2, "#7d4f32"); px(298, 117, 10, 2, "#7d4f32");
    px(306, 98, 126, 42, PAL.ink);
    px(308, 100, 122, 38, "#633d25");
    px(308, 102, 122, 26, "#784c30");
    for (let y = 107; y < 136; y += 5) px(308, y, 122, 1, "#4f2f1c");
    // Quarterdeck rail with turned balusters & brass trim
    px(306, 78, 60, 4, PAL.ink); px(307, 79, 58, 2, PAL.gold);
    for (let rx = 310; rx < 362; rx += 10) {
      px(rx, 82, 3, 16, PAL.ink); px(rx + 1, 82, 1, 16, "#6b4126");
      px(rx, 88, 3, 3, "#8f5b38");
    }

    // Lush Tapered Shipboard New Year Tree in Hooped Wooden Tub (x=312)
    const blinkA = Math.sin(t * 4) > 0;
    drawMatrix(MINI_TREE_MAT, 306, 77, {
      k: PAL.ink, y: PAL.gold, G: "#2b7352", g: "#1b4d38", s: PAL.snowCrisp,
      o: blinkA ? PAL.gold : "#ff6b81", B: blinkA ? "#8cf0ff" : PAL.gold,
      w: "#78492a", d: "#4f2e19", i: "#354154",
    });

    // Ornate Carved Captain's Cabin Facade (x=364..428) with Curved Snow Eaves, Circular Porthole & Arched Doorway!
    px(364, 44, 64, 60, PAL.ink);
    px(366, 46, 60, 56, "#4f2f1d");
    for (let cy = 54; cy < 100; cy += 7) px(366, cy, 60, 1, "#3b2214");
    px(366, 52, 60, 2, PAL.gold);
    // Softly scalloped snow-laden overhanging roof eaves
    px(361, 41, 70, 5, PAL.ink);
    px(362, 40, 68, 5, PAL.snowCrisp);
    px(364, 39, 64, 2, PAL.snowCrisp);
    for (let sx = 363; sx < 428; sx += 8) px(sx, 45, 5, 2, "#cfe6fa");

    // Circular Brass Riveted Porthole on right side of cabin facade (x=411, y=68)
    drawMatrix(PORTHOLE_MAT, 411, 68, {
      k: PAL.ink, g: PAL.amber, G: PAL.gold, b: "#ffc966", s: "#fff4cc",
    });
    drawSoftGlow(416, 73, 10, "rgba(255, 212, 112, 0.2)");

    // Arched Captain's Cabin Doorway (x=382..406, y=58..102)
    px(382, 64, 24, 38, PAL.ink);
    px(384, 61, 20, 4, PAL.ink);
    px(387, 59, 14, 3, PAL.ink);
    px(384, 65, 20, 35, "#73472b");
    px(386, 62, 16, 4, "#73472b");
    px(388, 60, 12, 3, "#8f5b38");
    // Arched warm glowing cabin door window with curved mullions
    px(387, 68, 14, 11, PAL.lantern);
    px(389, 65, 10, 4, PAL.lantern);
    px(391, 63, 6, 2, "#fff5cc");
    px(393, 63, 2, 16, "#52321e");
    px(387, 72, 14, 2, "#52321e");
    drawSoftGlow(394, 72, 20, "rgba(255, 212, 112, 0.3)");
    // Brass ring door handle
    px(400, 84, 2, 3, PAL.gold);
    px(399, 85, 1, 2, PAL.amber);
    drawNauticalLantern(R, 374, 72, t, { hanging: true });

    // Domed Brass Compass Binnacle (x=321, y=86) + True Circular 8-Spoke Wooden Ship's Wheel (x=338, y=86)!
    drawMatrix(BINNACLE_MAT, 321, 86, {
      k: PAL.ink, G: "#ffe382", g: PAL.gold, c: "#8cf0ff", w: "#633c24", W: "#8c5735", d: "#422616",
    });
    const whX = 338, whY = 86;
    // Turned wooden helm pedestal
    px(whX - 2, whY + 3, 5, 15, PAL.ink);
    px(whX - 1, whY + 3, 3, 14, "#593520");
    px(whX, whY + 4, 1, 12, "#875736");
    // True circular 17x17 ship's wheel (alternates frames smoothly when spun!)
    const wheelFrame = (helmSpinT > 0 && Math.floor(t * 12) % 2 === 1) ? WHEEL_MAT_B : WHEEL_MAT_A;
    drawMatrix(wheelFrame, whX - 8, whY - 8, {
      k: PAL.ink, w: "#875736", g: PAL.gold, G: "#ffe382",
    });

    // 6. Seagull Bosun Shkiper perched on bow rail + Players!
    drawShkiper(R, 84, 102, t, { flip: false, flapping: bellRingT > 0 || hornBlowT > 0 });
    const sorted = [...players].sort((a, b) => a.y - b.y);
    for (const pl of sorted) drawPlayer(R, pl, t, 0);

    for (const p of fx) px(p.x, p.y, 2, 2, p.col);
    for (const s of snow) px(s.x, s.y, s.big ? 2 : 1, s.big ? 2 : 1, PAL.snowCrisp);

    const near = showHint ? getNearestSpot(players[activeIdx]) : null;
    if (near && spots[near]) {
      const sp = spots[near];
      const hy = 62 + Math.floor(Math.sin(t * 5) * 2);
      px(sp.x - 6, hy, 12, 10, PAL.ink); px(sp.x - 5, hy + 1, 10, 8, PAL.gold);
      px(sp.x - 2, hy + 3, 4, 1, PAL.ink); px(sp.x - 2, hy + 5, 3, 1, PAL.ink);
      px(sp.x - 2, hy + 7, 4, 1, PAL.ink); px(sp.x - 2, hy + 3, 1, 5, PAL.ink);
    }
  }

  // HILARIOUS DECK SPYGLASS VIEW: Starry Aurora Sky + Giant Close-Up Giggling Seagull Shkiper poking right into the lens!!
  function renderDeckSpyglassView(R, ctx, t, baseAuroraViewFn) {
    if (baseAuroraViewFn) baseAuroraViewFn(R, ctx, t);
    const { spx } = R;
    const gig = Math.round(Math.sin(t * 14) * 2.2);
    const cx = 136, cy = 84 + gig;

    function clipCirclePx(x, y, w, h, col) {
      for (let yy = Math.floor(y); yy < Math.floor(y + h); yy++) {
        for (let xx = Math.floor(x); xx < Math.floor(x + w); xx++) {
          const dx = xx - 128, dy = yy - 72;
          if (dx * dx + dy * dy <= 57 * 57) spx(xx, yy, 1, 1, col);
        }
      }
    }

    function clipEllipse(ex, ey, rx, ry, col) {
      for (let yy = Math.floor(ey - ry); yy <= Math.ceil(ey + ry); yy++) {
        for (let xx = Math.floor(ex - rx); xx <= Math.ceil(ex + rx); xx++) {
          const nx = (xx - ex) / rx, ny = (yy - ey) / ry;
          const dx = xx - 128, dy = yy - 72;
          if (nx * nx + ny * ny <= 1 && dx * dx + dy * dy <= 57 * 57) spx(xx, yy, 1, 1, col);
        }
      }
    }

    clipEllipse(cx, cy + 28, 34, 24, PAL.ink);
    clipEllipse(cx, cy + 28, 31, 21, "#d4e3f2");
    clipEllipse(cx, cy + 25, 28, 17, PAL.snowCrisp);
    clipEllipse(cx, cy - 2, 32, 29, PAL.ink);
    clipEllipse(cx, cy - 2, 29, 26, PAL.snowCrisp);
    clipEllipse(cx, cy + 10, 26, 12, "#dce8f5");
    clipEllipse(cx, cy - 5, 25, 19, PAL.snowCrisp);

    clipCirclePx(cx - 26, cy - 42, 50, 14, PAL.ink);
    clipCirclePx(cx - 23, cy - 39, 44, 6, PAL.snowCrisp);
    clipCirclePx(cx - 23, cy - 33, 44, 5, "#193357");
    clipCirclePx(cx - 6, cy - 33, 14, 3, PAL.gold);

    clipCirclePx(cx - 24, cy - 2, 10, 6, "#f59898");
    clipCirclePx(cx + 12, cy - 2, 10, 6, "#f59898");

    const squint = Math.sin(t * 4.5) > -0.25;
    if (squint) {
      for (const ex of [cx - 18, cx + 8]) {
        clipCirclePx(ex, cy - 10, 10, 3, PAL.ink);
        clipCirclePx(ex + 2, cy - 12, 6, 3, PAL.ink);
        clipCirclePx(ex + 2, cy - 9, 6, 2, PAL.snowCrisp);
      }
    } else {
      for (const ex of [cx - 18, cx + 8]) {
        clipCirclePx(ex, cy - 15, 9, 10, PAL.ink);
        clipCirclePx(ex + 2, cy - 13, 3, 3, PAL.snowCrisp);
        clipCirclePx(ex + 6, cy - 9, 1, 1, PAL.snowCrisp);
      }
    }

    const mouthOpen = Math.sin(t * 14) > 0 ? 4 : 1;
    clipCirclePx(cx - 14, cy - 2, 26, 10, PAL.ink);
    clipCirclePx(cx - 12, cy, 22, 6, "#f7be34");
    clipCirclePx(cx - 8, cy + 2, 14, 2, "#ffd966");
    clipCirclePx(cx - 10, cy + 6, 18, 4 + mouthOpen, "#7a1f2b");
    clipCirclePx(cx - 6, cy + 8, 10, 2 + Math.floor(mouthOpen / 2), "#d95b6a");
    clipCirclePx(cx - 12, cy + 9 + mouthOpen, 22, 7, PAL.ink);
    clipCirclePx(cx - 10, cy + 10 + mouthOpen, 18, 4, "#e69c24");
    clipCirclePx(cx - 2, cy + 12 + mouthOpen, 6, 2, "#e0483e");

    ctx.save();
    ctx.font = "8px 'Tiny5', monospace";
    ctx.textBaseline = "top";
    ctx.textAlign = "center";
    const puffY = 34 + Math.floor(Math.sin(t * 10) * 3);
    ctx.fillStyle = PAL.ink;
    ctx.fillText("ХИ-ХИ! КР-РЯ!", 101, puffY + 1);
    ctx.fillStyle = PAL.gold;
    ctx.fillText("ХИ-ХИ! КР-РЯ!", 100, puffY);
    ctx.restore();
  }

  return {
    WORLD_W,
    worldWidth: WORLD_W,
    clampWalkable,
    getNearestSpot,
    triggerBell,
    triggerHelm,
    triggerFoghorn,
    spawnBurst,
    update,
    draw,
    renderDeckSpyglassView,
  };
}
