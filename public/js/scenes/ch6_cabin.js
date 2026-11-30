import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";

// Chapter 6 Interior: Ultra-Cozy Sculpted Captain's Cabin aboard «Полярная звёздочка»!
// Inspired by classic wooden sailing ship stern cabins:
// curved hull timber knees & ceiling beams, arched panoramic stern gallery windows with gathered velvet curtains,
// ornate curved brass candle chandelier, circular brass ship's wheel clock & porthole door,
// rounded cast-iron belly stove with tapered multi-tongue hearth fire, curved copper kettle & woven firewood basket,
// carved knee-hole oak chart desk with overhanging parchment map, feathered quill & tall crimson captain's chair,
// rounded glass ship-in-a-bottle, true circular antique globe on brass meridian ring, and domed brass-strapped sea chest!
export function createCh6CabinScene(getQuest) {
  const WORLD_W = VIEW_W;

  const spots = {
    doorExit:      { x: 24,  y: 122, radius: 24 },
    brassStove:    { x: 58,  y: 120, radius: 24 },
    mapTable:      { x: 124, y: 120, radius: 28 },
    nauticalGlobe: { x: 174, y: 120, radius: 24 },
    cabinLantern:  { x: 214, y: 120, radius: 26 },
  };

  // --- Curved Nautical Interior Pixel-Art Sprites ---

  // Circular riveted brass door porthole (10x10)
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

  // Circular brass ship's wheel barometer/clock (13x13)
  const CLOCK_MAT = [
    "......g......",
    "..g..kkk..g..",
    "...kkGGGkk...",
    "..kGgccccGk..",
    ".kGgckkcccGk.",
    ".kGccckrrcGk.",
    "gGGcccrrccGGg",
    ".kGccccccgGk.",
    ".kGgccccggGk.",
    "..kGgggggGk..",
    "...kkGGGkk...",
    "..g..kkk..g..",
    "......g......",
  ];

  // Hanging coiled hemp rope loop on wall peg (9x11)
  const WALL_ROPE_MAT = [
    "...kkk...",
    "..kgggk..",
    ".krRRRrk.",
    "krRkkkRrk",
    "krRk.kRrk",
    "krRk.kRrk",
    "krRk.kRrk",
    "krRkkkRrk",
    ".krRRRrk.",
    "..krrrk..",
    "...kkk...",
  ];

  // Curved brass candle chandelier with 3 scrolled arms & wax candles (27x12)
  const CHANDELIER_MAT = [
    ".............g.............",
    ".............g.............",
    "..f.........fGf.........f..",
    "..w.........wGw.........w..",
    ".kwk.......kwGwk.......kwk.",
    ".kGk.......kGGGk.......kGk.",
    "..kGkk...kkGGGGGkk...kkGk..",
    "...kGGkkkGGGgGgGGGkkkGGk...",
    "....kkGGGGkk.g.kkGGGGkk....",
    "......kkkk...g...kkkk......",
    ".............G.............",
  ];

  // Curved copper kettle with arched handle & S-spout (12x8)
  const KETTLE_MAT = [
    "....kkkk....",
    "...k....k...",
    "..k.kGGk.k..",
    "kk.kGGGGk.k.",
    ".kkGGgGGgk..",
    "..kGGGGggk..",
    "..kggggggk..",
    "...kkkkkk...",
  ];

  // Woven rounded firewood basket with round log ends (11x9)
  const BASKET_MAT = [
    "..kk.kk.kk.",
    ".kLLkLLkLLk",
    "kkllkllkllk",
    "kwwwwwwwwwk",
    "kWwdWwdWwdK",
    "kdwWdwWdwWk",
    ".kWwdWwdWk.",
    ".kdddddkdk.",
    "..kkkkkkk..",
  ];

  // Tall curved crimson-velvet captain's chair (13x25)
  const CHAIR_MAT = [
    "...kkkkkkk...",
    "..kwwwwwWwk..",
    ".kwwrrrrrwwk.",
    ".kwrRRRRrrwk.",
    ".kwrRrgRrrwk.",
    ".kwrRRRRrrwk.",
    ".kwrRRRRrrwk.",
    ".kwrRRRRrrwk.",
    ".kwrRrrRrrwk.",
    ".kwwrrrrrwwk.",
    "kwwkwwwwwkwwk",
    "kWwkrrrrrkWwk",
    "kwwkRRRRrkwwk",
    "kwwkRRRRrkwwk",
    ".kwwwwwwwwwk.",
    ".kwwrrrrrwwk.",
    ".kwwwwwwwwwk.",
    "..kwk...kwk..",
    "..kwk...kwk..",
    "..kwk...kwk..",
    "..kwk...kwk..",
    "..kdk...kdk..",
    "..kk.....kk..",
  ];

  // True rounded glass Ship-in-a-Bottle (22x10)
  const BOTTLE_MAT = [
    "...kkkkkkkkkkkkkk.....",
    "..kccCCCCCCCCCCCCkk...",
    ".kcCbbbbbsbssssbbCCkkk",
    "kcCbbbbsssbsssssbbCCdk",
    "kcCbbbssssbssssssbCCdk",
    "kcCbbwwwwwwwwwwwbbCCdk",
    "kcCbbbwWWWWwwwbbbbbCkk",
    ".kcCbbbbbbbbbbbbbbCCk.",
    "..kccCCCCCCCCCCCCkk...",
    "...kkkkkkkkkkkkkk.....",
  ];

  // True circular Antique Globe on brass meridian ring & turned tripod (15x16)
  const GLOBE_MAT = [
    ".....kkkkk.....",
    "...kkbbggbkk...",
    "..kbbgggggbbkG.",
    ".kbbgggbbggbbkG",
    ".kbbggbbbbbbbkG",
    ".kbbbbbbbggbbkG",
    ".kbbbgbbbgggGk.",
    "..kbbbbbbggGk..",
    "...kkbbbbGGk...",
    ".....kkGGGk....",
    ".......kGk.....",
    "......kGGgk....",
    ".....kGkkGgk...",
    "....kGk..kGgk..",
    "....kk....kk...",
  ];

  // Miniature decorative brass helm mounted above bookshelf (11x11)
  const MINI_HELM_MAT = [
    ".....g.....",
    "..g.kkk.g..",
    "...kwgwk...",
    "..kwk.kwk..",
    ".kkw.g.wkk.",
    "ggkggGggkgg",
    ".kkw.g.wkk.",
    "..kwk.kwk..",
    "...kwgwk...",
    "..g.kkk.g..",
    ".....g.....",
  ];

  function clampWalkable(x, y) {
    return {
      x: Math.max(18, Math.min(238, x)),
      y: Math.max(115, Math.min(128, y)),
    };
  }

  function getNearestSpot(pl) {
    const q = getQuest ? getQuest() : {};
    let best = null, bestD = Infinity;
    for (const [k, s] of Object.entries(spots)) {
      if (k === "cabinLantern" && q.ch6LanternCabin) continue;
      const d = Math.hypot(pl.x - s.x, pl.y - s.y);
      if (d < s.radius && d < bestD) { best = k; bestD = d; }
    }
    return best;
  }

  function update() {}

  function draw(R, t, players, activeIdx, showHint) {
    const { px, drawSoftGlow, drawMatrix } = R;
    const q = getQuest ? getQuest() : {};
    const flick = Math.sin(t * 9.5) * 0.5 + 0.5;
    const flick2 = Math.cos(t * 14.3) * 0.5 + 0.5;

    // 1. Rich Mahogany & Cedar Ship Cabin Walls + Curved Timber Hull Knees & Ceiling Beams
    px(0, 0, VIEW_W, VIEW_H, "#1a100c");
    px(0, 12, VIEW_W, 92, "#382117");
    for (let y = 14; y < 104; y += 7) {
      px(0, y, VIEW_W, 1, "#26150e");
      px(0, y + 1, VIEW_W, 1, "#4a2d1f");
    }
    // Carved wainscoting panels with beveled trim
    px(0, 74, VIEW_W, 30, "#2d1a11");
    px(0, 73, VIEW_W, 2, "#6b432b");
    px(0, 75, VIEW_W, 1, "#1f110b");
    for (let wx = 8; wx < VIEW_W; wx += 18) {
      px(wx, 78, 14, 22, "#3d2418");
      px(wx + 1, 79, 12, 20, "#4c2f20");
      px(wx + 2, 80, 10, 1, "#5e3b29");
    }
    // Vertical ship ribs with curved arched ceiling knees (wooden corbels!)
    for (const rx of [4, 76, 176, 248]) {
      px(rx, 10, 6, 94, "#21120c");
      px(rx + 1, 10, 4, 94, "#4d3020");
      px(rx + 2, 10, 1, 94, "#6e4730");
      // Curved arched knee corbels connecting ribs to deckhead beams
      if (rx < 240) {
        px(rx + 6, 14, 6, 3, "#3d2418");
        px(rx + 6, 17, 4, 3, "#3d2418");
        px(rx + 6, 20, 2, 3, "#3d2418");
      }
      if (rx > 10) {
        px(rx - 6, 14, 6, 3, "#3d2418");
        px(rx - 4, 17, 4, 3, "#3d2418");
        px(rx - 2, 20, 2, 3, "#3d2418");
      }
    }
    // Overhead carved timber deckhead beam with brass rivets
    px(0, 0, VIEW_W, 14, "#21120c");
    px(0, 11, VIEW_W, 3, "#5c3926");
    px(0, 11, VIEW_W, 1, "#784c33");
    for (let bx = 14; bx < VIEW_W; bx += 32) px(bx, 12, 2, 1, PAL.gold);

    // 2. Polished Deck Floor Planks + Rounded-Corner Navy & Gold Compass-Rose Rug with Fringe
    px(0, 104, VIEW_W, 40, "#4c2f1f");
    for (let y = 106; y < 144; y += 5) {
      px(0, y, VIEW_W, 1, "#362014");
      px(0, y + 1, VIEW_W, 1, "#593825");
    }
    for (let x = 14; x < VIEW_W; x += 26) px(x, 104, 1, 40, "#3b2316");
    // Rounded-corner compass-rose rug with golden fringe
    for (let fy = 115; fy <= 131; fy += 2) {
      px(72, fy, 2, 1, "#e6c387");
      px(186, fy, 2, 1, "#e6c387");
    }
    px(76, 113, 108, 20, PAL.ink);
    px(74, 115, 112, 16, PAL.ink);
    px(76, 115, 108, 16, "#1a3454");
    px(78, 117, 104, 12, "#244770");
    px(80, 118, 100, 1, PAL.gold);
    px(80, 127, 100, 1, PAL.gold);
    // 8-point golden compass star in rug center
    px(129, 119, 2, 8, PAL.gold);
    px(124, 122, 12, 2, PAL.gold);
    px(126, 120, 2, 2, "#e09c5a"); px(132, 120, 2, 2, "#e09c5a");
    px(126, 124, 2, 2, "#e09c5a"); px(132, 124, 2, 2, "#e09c5a");
    px(128, 121, 4, 4, "#c93b3b");
    px(129, 122, 2, 2, PAL.cream);

    // 3. Arched Panoramic Stern Gallery Windows (x=86..166, y=20..58) with Aurora & Draped Gathered Velvet Curtains!
    // Carved arched upper cornice above stern gallery
    px(86, 20, 80, 38, PAL.ink);
    px(90, 18, 72, 3, PAL.ink);
    px(88, 22, 76, 34, "#593622");
    px(91, 19, 70, 3, "#784a30");
    for (let pi = 0; pi < 3; pi++) {
      const gx = 91 + pi * 24;
      // Arched window glass opening
      px(gx, 27, 21, 26, "#081226");
      px(gx + 2, 25, 17, 3, "#081226");
      px(gx + 5, 24, 11, 2, "#081226");
      // Frozen moonlit sea horizon
      px(gx, 42, 21, 11, "#13294d");
      px(gx, 41, 21, 1, "#2a528a");
      // Flowing aurora ribbons
      const aw = Math.floor(Math.sin(t * 1.7 + pi) * 2);
      px(gx + 1, 31 + aw, 19, 4, "rgba(62, 232, 182, 0.55)");
      px(gx + 2, 34 + aw, 17, 3, "rgba(148, 118, 250, 0.35)");
      px(gx + 4, 28, 1, 1, PAL.snowCrisp);
      px(gx + 15, 29, 1, 1, PAL.gold);
      px(gx + 9, 44, 1, 1, PAL.ice0);
      if (pi === 1) {
        // Crescent moon in center arched pane
        px(gx + 9, 26, 4, 4, PAL.cream);
        px(gx + 11, 26, 3, 3, "#081226");
      }
      // Subtle curved window mullion crossbars & frosty snow in bottom corners
      px(gx + 10, 24, 1, 29, "#422717");
      px(gx, 38, 21, 1, "#422717");
      px(gx, 51, 4, 2, "rgba(215, 240, 255, 0.45)");
      px(gx + 17, 51, 4, 2, "rgba(215, 240, 255, 0.45)");
    }
    // Draped Gathered Burgundy Velvet Curtains curving smoothly to golden tiebacks!
    // Left curtain (curves inward at y=42 tieback, flares softly at top & bottom)
    for (let cy = 20; cy <= 57; cy++) {
      const dist = Math.abs(cy - 42);
      const w = cy < 25 ? 11 - (cy - 20) : (dist < 4 ? 5 : Math.min(9, 5 + Math.floor(dist * 0.25)));
      px(83, cy, w, 1, "#591522");
      px(84, cy, Math.max(2, w - 2), 1, "#8f2739");
      if (w >= 6) px(85, cy, 2, 1, "#b0384c");
    }
    px(83, 41, 6, 2, PAL.gold); // golden tieback left
    // Right curtain (mirrored soft curve)
    for (let cy = 20; cy <= 57; cy++) {
      const dist = Math.abs(cy - 42);
      const w = cy < 25 ? 11 - (cy - 20) : (dist < 4 ? 5 : Math.min(9, 5 + Math.floor(dist * 0.25)));
      const rx = 169 - w;
      px(rx, cy, w, 1, "#591522");
      px(rx + 1, cy, Math.max(2, w - 2), 1, "#8f2739");
      if (w >= 6) px(rx + w - 4, cy, 2, 1, "#b0384c");
    }
    px(163, 41, 6, 2, PAL.gold); // golden tieback right
    // Scalloped velvet valance across top of stern gallery
    for (let vx = 85; vx < 167; vx += 2) {
      const sag = Math.round(Math.sin(((vx - 85) % 27) / 27 * Math.PI) * 3);
      px(vx, 19, 2, 3 + sag, "#7a1e2f");
      px(vx, 21 + sag, 2, 1, PAL.gold);
    }

    // 4. Ornate Curved Brass Candle Chandelier swaying gently at center top
    const sway = Math.sin(t * 1.8) > 0.4 ? 1 : (Math.sin(t * 1.8) < -0.4 ? -1 : 0);
    const fCol = Math.sin(t * 12) > 0 ? "#fff5b8" : PAL.lantern;
    drawMatrix(CHANDELIER_MAT, 113 + sway, 13, {
      k: PAL.ink, g: PAL.amber, G: PAL.gold, w: PAL.cream, f: fCol,
    });
    for (const lx of [115, 126, 137]) {
      drawSoftGlow(lx + sway, 16, 14, "rgba(255, 220, 125, 0.16)");
    }

    // 5. Arched Exit Cabin Door on Left (x=12..34) with Circular Porthole + Ship's Wheel Clock & Coiled Wall Rope!
    px(12, 55, 24, 51, PAL.ink);
    px(14, 52, 20, 4, PAL.ink);
    px(17, 50, 14, 3, PAL.ink);
    px(14, 56, 20, 48, "#5c3a25");
    px(16, 53, 16, 4, "#5c3a25");
    px(18, 51, 12, 3, "#6e462d");
    px(16, 78, 16, 22, "#422717");
    px(17, 79, 14, 1, "#6b432b");
    px(30, 78, 2, 3, PAL.gold);
    // True circular brass porthole in cabin door!
    drawMatrix(PORTHOLE_MAT, 19, 60, {
      k: PAL.ink, g: PAL.amber, G: PAL.gold, b: "#1b365e", s: PAL.snowCrisp,
    });

    // Circular Brass Ship's Wheel Clock / Barometer mounted beside stove (x=61, y=24)
    drawMatrix(CLOCK_MAT, 61, 24, {
      k: PAL.ink, g: PAL.amber, G: PAL.gold, c: PAL.cream, r: "#c93b3b",
    });

    // Oval Coiled Hemp Rope Loop hanging on wall peg (x=63, y=42)
    drawMatrix(WALL_ROPE_MAT, 63, 42, {
      k: PAL.ink, g: PAL.gold, r: "#a87d4a", R: "#e6c387",
    });

    // 6. Rounded Cast-Iron Belly Stove with Tapered Multi-Tongue Hearth Fire + Curved Copper Kettle + Woven Basket!
    const hx = 40, hy = 72;
    // Copper stovepipe flue rising to ceiling with brass collar rings
    px(hx + 8, 14, 6, 58, PAL.ink);
    px(hx + 9, 14, 4, 58, "#8f5534");
    px(hx + 10, 14, 1, 58, "#c28052");
    for (const ry of [28, 46, 64]) px(hx + 8, ry, 6, 2, PAL.gold);

    // Curved Copper Kettle perched on stove top!
    drawMatrix(KETTLE_MAT, hx + 13, hy - 9, {
      k: PAL.ink, G: "#e89454", g: "#b56133",
    });
    const stY = Math.floor((t * 8) % 6);
    px(hx + 14, hy - 9 - stY, 1, 2, "rgba(230, 244, 255, 0.55)");
    px(hx + 13, hy - 12 - (stY % 4), 1, 2, "rgba(230, 244, 255, 0.35)");

    // Rounded-shoulder cast-iron belly stove with curved feet
    px(hx, hy - 2, 22, 3, PAL.ink);
    px(hx + 2, hy - 3, 18, 2, "#6e4429");
    px(hx + 1, hy - 1, 20, 2, "#875534");
    // Tapered belly stove silhouette
    px(hx, hy + 1, 22, 30, PAL.ink);
    px(hx - 1, hy + 8, 24, 18, PAL.ink);
    px(hx + 1, hy + 2, 20, 28, "#353d4a");
    px(hx, hy + 9, 22, 16, "#3f4857");
    px(hx + 2, hy + 3, 18, 2, PAL.gold); // brass trim band
    px(hx + 1, hy + 25, 20, 2, "#556175");
    // Curved claw feet
    px(hx + 1, hy + 31, 4, 3, PAL.ink); px(hx + 2, hy + 31, 2, 2, "#4f5a6b");
    px(hx + 17, hy + 31, 4, 3, PAL.ink); px(hx + 18, hy + 31, 2, 2, "#4f5a6b");

    // Arched cast-iron firebox opening
    px(hx + 5, hy + 12, 12, 16, PAL.ink);
    px(hx + 6, hy + 10, 10, 3, PAL.ink);
    px(hx + 7, hy + 9, 8, 2, PAL.ink);

    // Tapered 4-tongue Bakery-style crackling hearth fire!
    const f1 = Math.round(Math.sin(t * 11) * 1.5);
    const f2 = Math.round(Math.cos(t * 15 + 1.2) * 1.4);
    const f3 = Math.round(Math.sin(t * 19 + 2.4) * 1.2);
    drawSoftGlow(hx + 11, hy + 21, 30, `rgba(255, 148, 56, ${(0.22 + flick * 0.05).toFixed(2)})`);
    drawSoftGlow(hx + 11, hy + 31, 18, `rgba(255, 178, 86, ${(0.12 + flick2 * 0.04).toFixed(2)})`);
    // Glowing ember bed & crossed logs
    px(hx + 5, hy + 25, 12, 3, "#7a2318");
    px(hx + 6, hy + 26, 10, 2, "#d94a26");
    px(hx + 6, hy + 24, 5, 2, "#3d1e17");
    px(hx + 11, hy + 23, 5, 2, "#4a251c");
    // Tapered flame tongues (narrowing to 1px tips!)
    px(hx + 6, hy + 20 + f1, 3, 5 - f1, "#d93b26"); px(hx + 7, hy + 18 + f1, 1, 2, "#e85428");
    px(hx + 9, hy + 17 + f2, 4, 8 - f2, "#e85428"); px(hx + 10, hy + 14 + f2, 2, 3, "#f58a2c"); px(hx + 11, hy + 13 + f2, 1, 1, "#ffd978");
    px(hx + 13, hy + 19 + f3, 3, 6 - f3, "#d93b26"); px(hx + 14, hy + 17 + f3, 1, 2, "#e85428");
    // Bright orange & white-gold core
    px(hx + 7, hy + 20 + Math.min(0, f2), 8, 5, "#f58a2c");
    px(hx + 9, hy + 18 + Math.min(0, f1), 4, 5, "#ffa73b");
    px(hx + 9, hy + 21 + Math.min(0, f3), 4, 3, "#ffe985");
    px(hx + 10, hy + 22, 2, 2, "#fff9d2");
    // Rising tiny glowing sparks inside the firebox
    const sp1 = Math.floor((t * 14) % 9);
    const sp2 = Math.floor((t * 11 + 4) % 9);
    px(hx + 8 + (sp1 % 3), hy + 20 - sp1, 1, 1, "#ffd978");
    px(hx + 12 - (sp2 % 3), hy + 21 - sp2, 1, 1, "#ff9e42");

    // Woven Rounded Firewood Basket beside stove (x=63, y=95)
    drawMatrix(BASKET_MAT, hx + 23, hy + 23, {
      k: PAL.ink, K: PAL.ink, L: "#cfa070", l: "#8a5a32", w: "#6b4126", W: "#8c5735", d: "#472916",
    });

    // 7. Ornate Framed Painting of «Полярная звёздочка» under Northern Lights! (x=12..42, y=22..44)
    px(12, 22, 30, 22, PAL.ink);
    px(13, 23, 28, 20, PAL.gold);
    px(14, 24, 26, 18, "#8c5b24");
    px(15, 25, 24, 16, "#0b1a38");
    px(15, 27, 24, 3, "rgba(72, 240, 188, 0.55)");
    px(15, 36, 24, 5, "#1b3b6e"); px(16, 38, 6, 2, "#cfe6fa");
    px(19, 34, 15, 4, "#8c2234"); px(21, 31, 7, 3, "#fff2dc");
    px(26, 27, 2, 8, "#8a5a30"); px(28, 28, 5, 5, "#fff4e0");
    px(21, 35, 2, 1, PAL.gold); px(25, 35, 2, 1, PAL.gold); px(29, 35, 2, 1, PAL.gold);

    // 8. Tall Crimson Captain's Chair (x=83, y=82) + Carved Knee-Hole Oak Chart Desk (x=96..168)!
    drawMatrix(CHAIR_MAT, 83, 82, {
      k: PAL.ink, w: "#633a22", W: "#8f5936", d: "#422515", r: "#7a1d2e", R: "#ad2d42", g: PAL.gold,
    });
    // Carved desk tabletop with beveled overhanging edge
    px(95, 80, 76, 6, PAL.ink);
    px(96, 81, 74, 4, "#875534");
    px(97, 81, 72, 1, "#ad744c");
    // Left & right drawer pedestals with recessed knee-hole in center!
    px(98, 86, 24, 19, PAL.ink);
    px(99, 86, 22, 18, "#593520");
    px(101, 88, 18, 6, "#422616"); px(109, 90, 3, 2, PAL.gold);
    px(101, 96, 18, 6, "#422616"); px(109, 98, 3, 2, PAL.gold);
    // Center recessed knee-hole shadow & carved apron drawer
    px(122, 86, 22, 6, PAL.ink);
    px(122, 86, 22, 5, "#422616");
    px(131, 88, 4, 1, PAL.gold);
    px(122, 92, 22, 12, "rgba(18, 10, 8, 0.45)");
    // Right drawer pedestal
    px(144, 86, 24, 19, PAL.ink);
    px(145, 86, 22, 18, "#593520");
    px(147, 88, 18, 6, "#422616"); px(155, 90, 3, 2, PAL.gold);
    px(147, 96, 18, 6, "#422616"); px(155, 98, 3, 2, PAL.gold);

    // Draped Parchment Sea Chart curling softly over desk edge!
    px(104, 77, 32, 6, "#f2e4c2");
    px(106, 83, 18, 4, "#e3d0a6");
    px(108, 86, 12, 2, "#cbb484");
    px(106, 78, 14, 1, "#5c9bc4");
    px(109, 80, 18, 1, "#b84339");
    px(110, 84, 8, 1, "#5c9bc4");
    // Brass sextant + curved white feather quill in inkwell
    px(139, 77, 8, 3, PAL.gold);
    px(140, 76, 3, 2, PAL.cream);
    px(149, 78, 3, 3, PAL.ink); px(150, 79, 1, 1, "#2b5c8f"); // inkwell
    px(151, 75, 2, 3, "#e8f2fc"); px(152, 73, 2, 2, PAL.snowCrisp); px(153, 72, 1, 1, PAL.snowCrisp); // curved feather quill!
    // Warm brass key glint on chart table if key not yet found
    if (!q.ch6CabinKey && !q.ch6LanternCabin) {
      const kPulse = 0.24 + 0.14 * Math.sin(t * 5.2);
      drawSoftGlow(134, 78, 8, `rgba(255, 224, 110, ${kPulse.toFixed(2)})`);
      px(132, 77, 4, 2, PAL.gold); px(135, 78, 1, 2, PAL.gold);
    }

    // 9. Carved Nautical Bookshelf, True Rounded Ship-in-a-Bottle, Circular Antique Globe & Domed Sea Chest (x=184..244)
    // Miniature circular brass helm mounted above bookshelf
    drawMatrix(MINI_HELM_MAT, 208, 12, {
      k: PAL.ink, g: PAL.amber, G: PAL.gold, w: "#875736",
    });
    // Carved molded bookshelf cornice
    px(184, 23, 58, 4, PAL.ink);
    px(185, 24, 56, 2, "#784c30");
    px(186, 26, 54, 60, PAL.ink);
    px(188, 27, 50, 57, "#422718");
    for (const sy of [42, 62, 79]) {
      px(188, sy, 50, 3, "#6b432b");
      px(188, sy, 50, 1, "#8c5a3a");
    }
    // Top shelf: varied-height antique leather books with gold bands
    const bSpecs = [
      ["#b83a3a", 12], ["#2b5c8f", 10], ["#3e7a4d", 13], ["#d49b2a", 11],
      ["#7a3e6b", 12], ["#2a7a7a", 9], ["#a35229", 11],
    ];
    for (let i = 0; i < bSpecs.length; i++) {
      const [col, bh] = bSpecs[i];
      const bx = 191 + i * 6;
      const by = 42 - bh;
      px(bx, by, 5, bh, col);
      px(bx + 1, by + 2, 3, 1, PAL.gold);
      px(bx + 1, 40, 3, 1, PAL.gold);
    }
    // Middle shelf left: True Rounded Glass Ship-in-a-Bottle!
    drawMatrix(BOTTLE_MAT, 190, 52, {
      k: PAL.ink, c: "#6baec7", C: "#a3e4f5", b: "#1d3d5c", s: PAL.snowCrisp,
      w: "#6e4226", W: "#9c623b", d: "#9e6b3b",
    });
    // Middle shelf right: True Circular Antique Globe on brass meridian ring & tripod!
    drawMatrix(GLOBE_MAT, 219, 46, {
      k: PAL.ink, b: "#2c73a6", g: "#5da665", G: PAL.gold,
    });
    // Bottom shelf: rolled charts & brass spyglass tube
    px(191, 73, 18, 4, "#e6d4ad"); px(192, 74, 16, 1, "#fff5db"); px(198, 73, 2, 4, "#b83a3a");
    px(214, 74, 16, 3, PAL.gold); px(216, 74, 12, 1, "#fff2b3");

    // Domed-Lid Brass-Strapped Sea Chest (x=192, y=84..106)
    // Arched barrel-top lid
    px(195, 84, 36, 3, PAL.ink);
    px(193, 86, 40, 3, PAL.ink);
    px(192, 88, 42, 18, PAL.ink);
    px(196, 85, 34, 2, "#7d4b2c");
    px(194, 87, 38, 3, "#6e4024");
    px(194, 90, 38, 14, "#57321c");
    // Brass horizontal lid rim & curved vertical straps with rivets
    px(194, 91, 38, 2, PAL.gold);
    px(200, 85, 3, 19, PAL.amber); px(201, 85, 1, 19, PAL.gold);
    px(223, 85, 3, 19, PAL.amber); px(224, 85, 1, 19, PAL.gold);
    // Gleaming golden keyhole clasp
    px(210, 90, 6, 6, PAL.ink);
    px(211, 91, 4, 4, PAL.gold);
    px(212, 92, 2, 2, "#fff5bd");
    if (!q.ch6LanternCabin) {
      drawSoftGlow(213, 93, 12, `rgba(255, 212, 92, ${(0.22 + 0.1 * Math.sin(t * 4)).toFixed(2)})`);
    }

    // 10. Draw Players sorted by Y
    const sorted = [...players].sort((a, b) => a.y - b.y);
    for (const pl of sorted) drawPlayer(R, pl, t, 0);

    // 11. Raised [E] Hint above nearest spot
    const near = showHint ? getNearestSpot(players[activeIdx]) : null;
    if (near && spots[near]) {
      const sp = spots[near];
      const hy = 52 + Math.floor(Math.sin(t * 5) * 2);
      px(sp.x - 6, hy, 12, 10, PAL.ink);
      px(sp.x - 5, hy + 1, 10, 8, PAL.gold);
      px(sp.x - 2, hy + 3, 4, 1, PAL.ink);
      px(sp.x - 2, hy + 5, 3, 1, PAL.ink);
      px(sp.x - 2, hy + 7, 4, 1, PAL.ink);
      px(sp.x - 2, hy + 3, 1, 5, PAL.ink);
    }
  }

  return { WORLD_W, worldWidth: WORLD_W, clampWalkable, getNearestSpot, update, draw };
}
