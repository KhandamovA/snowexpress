import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";
import {
  drawBorisStanding, drawImbir, drawYuzu, drawPlyukh, drawCat,
  drawActorHedgehog, drawAglaya, drawLumen, drawArkady,
  drawNyusha, drawBulk, drawPotapTailDeck, drawBarnabas, drawShkiper,
} from "../entities/npcs.js";

// Chapter 8 MONUMENTAL 2D-DEPTH MAIN LOCATION: «Главная праздничная площадь 00:00» (820x480, full X+Y scrolling!)
// - Monumental ~186px 19-tier sculpted Giant Christmas Tree with 5-shade pine fronds, 5x5 shaded glass baubles, garlands & gifts!
// - Three 2:1 ISOMETRIC BANQUET TABLES overflowing with abundant New Year's feast dishes (roast turkey, Olivier salad,
//   champagne in ice bucket, fruit & cheese platters, berry pie, samovar, 3-tier cake, gingerbread house, mandarins, candelabras)!
// - Potap the Bear seated right at the banquet table! Authentic 1-to-1 Imbir & Boris + ALL 15 companions!
// - Rich festive decorations EVERYWHERE: catenary garlands with holiday pennants, shimmering Ice Swan & Ice Star sculptures,
//   striped market booths, candy-cane posts, evergreen planters with red velvet bows, 6 crackling braziers, 2D snow footprints & snowfall!
export function createCh8SquareScene(getQuest) {
  const WORLD_W = 820;
  const WORLD_H = 480;

  const stars = Array.from({ length: 185 }, (_, i) => ({
    x: (i * 41 + (i % 7) * 19) % WORLD_W,
    y: 2 + ((i * 13) % 88),
    bright: i % 5 === 0,
    phase: i * 0.65,
  }));

  const snow = Array.from({ length: 92 }, (_, i) => ({
    x: (i * 23) % VIEW_W,
    y: (i * 17) % VIEW_H,
    spd: 10 + (i % 3) * 7,
    layer: i % 3,
    phase: i * 0.5,
  }));

  const footprints = [];
  const lastStep = [{ x: -999, y: -999 }, { x: -999, y: -999 }];
  const fx = [];
  let sparklerOn = false;
  let waltzActive = false;
  let waltzT = 0;

  const spots = {
    exitSouth:     { x: 410, y: 454, radius: 36 },
    giantTree:     { x: 410, y: 252, radius: 52 },
    treeSwitch:    { x: 318, y: 252, radius: 24 },
    feastLeft:     { x: 214, y: 316, radius: 36 },
    feastCenter:   { x: 410, y: 336, radius: 38 },
    feastRight:    { x: 606, y: 316, radius: 34 },
    sparklerStand: { x: 118, y: 214, radius: 28 },
    // Individual interactive spots for EVERY SINGLE companion on the Festive Square!
    imbir:         { x: 152, y: 292, radius: 26 },
    plyukh:        { x: 176, y: 348, radius: 26 },
    boris:         { x: 272, y: 356, radius: 26 },
    yuzu:          { x: 304, y: 364, radius: 26 },
    hedgehog:      { x: 344, y: 278, radius: 26 },
    bulochka:      { x: 433, y: 245, radius: 24 },
    bulk:          { x: 526, y: 364, radius: 26 },
    nyusha:        { x: 558, y: 356, radius: 26 },
    barnabas:      { x: 578, y: 404, radius: 26 },
    shkiper:       { x: 598, y: 392, radius: 24 },
    potap:         { x: 610, y: 358, radius: 28 },
    arkady:        { x: 658, y: 344, radius: 26 },
    lumen:         { x: 666, y: 292, radius: 26 },
    aglayaDance:   { x: 696, y: 230, radius: 34 },
  };

  function pushOutSegment(px, py, ax, ay, bx, by, rx, ry) {
    const abx = bx - ax, aby = by - ay;
    const len2 = abx * abx + aby * aby || 1;
    const u = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / len2));
    const cx = ax + abx * u, cy = ay + aby * u;
    const dx = (px - cx) / rx, dy = (py - cy) / ry;
    const d2 = dx * dx + dy * dy;
    if (d2 < 1) {
      if (d2 < 1e-6) return { x: cx, y: cy + ry };
      const d = Math.sqrt(d2);
      return { x: cx + (dx / d) * rx, y: cy + (dy / d) * ry };
    }
    return { x: px, y: py };
  }

  function clampWalkable(x, y) {
    let cx = Math.max(36, Math.min(WORLD_W - 36, x));
    let cy = Math.max(182, Math.min(WORLD_H - 18, y));
    // Solid collisions around all 3 festive banquet tables (left diagonal, center horizontal, right diagonal)
    let p = pushOutSegment(cx, cy, 174, 298, 254, 334, 18, 12);
    p = pushOutSegment(p.x, p.y, 360, 332, 460, 332, 16, 13);
    p = pushOutSegment(p.x, p.y, 646, 298, 566, 334, 18, 12);
    return {
      x: Math.max(36, Math.min(WORLD_W - 36, p.x)),
      y: Math.max(182, Math.min(WORLD_H - 18, p.y)),
    };
  }

  function isLocked() { return Boolean(waltzActive); }
  function toggleSparklers() { sparklerOn = !sparklerOn; return sparklerOn; }
  function toggleWaltz(players) {
    waltzActive = !waltzActive;
    waltzT = 0;
    if (waltzActive && players) {
      if (players[0] && !players[0].hidden) { players[0].x = 682; players[0].y = 222; }
      if (players[1] && !players[1].hidden) { players[1].x = 710; players[1].y = 222; }
    }
    return waltzActive;
  }
  function resetActivities() { waltzActive = false; sparklerOn = false; }

  function spawnBurst(x, y, col = PAL.gold, count = 18) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const sp = 14 + Math.random() * 30;
      fx.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 10, col, life: 0.75 + Math.random() * 0.5 });
    }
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

  function update(dt, t, players) {
    for (const s of snow) {
      s.y += s.spd * dt;
      s.x = (s.x + Math.sin(t * 1.4 + s.phase) * 7 * dt + VIEW_W) % VIEW_W;
      if (s.y > VIEW_H) s.y = -2;
    }

    if (players) {
      for (let i = 0; i < players.length; i++) {
        const pl = players[i];
        if (!pl || pl.hidden) continue;
        const d = Math.hypot(pl.x - lastStep[i].x, pl.y - lastStep[i].y);
        if (d >= 7) {
          lastStep[i].x = pl.x; lastStep[i].y = pl.y;
          footprints.push({ x: Math.floor(pl.x), y: Math.floor(pl.y), life: 6.5, maxLife: 6.5 });
          if (footprints.length > 140) footprints.shift();
        }
      }
    }
    for (let i = footprints.length - 1; i >= 0; i--) {
      footprints[i].life -= dt;
      if (footprints[i].life <= 0) footprints.splice(i, 1);
    }

    if (Math.random() < dt * 12) {
      const br = [[276, 214], [544, 214], [276, 396], [544, 396], [114, 356], [706, 356]][Math.floor(Math.random() * 6)];
      fx.push({ x: br[0] + (Math.random() - 0.5) * 6, y: br[1] - 10, vx: (Math.random() - 0.5) * 6, vy: -14 - Math.random() * 10, col: Math.random() > 0.4 ? PAL.gold : "#ff7b36", life: 0.7 });
    }

    if (waltzActive && players) {
      waltzT += dt;
      const cx = 696, cy = 222;
      const ang = waltzT * 1.7;
      if (players[0] && !players[0].hidden) {
        players[0].x = cx + Math.cos(ang) * 14; players[0].y = cy + Math.sin(ang) * 7;
        players[0].dir = Math.cos(ang) >= 0 ? -1 : 1;
      }
      if (players[1] && !players[1].hidden) {
        players[1].x = cx - Math.cos(ang) * 14; players[1].y = cy - Math.sin(ang) * 7;
        players[1].dir = Math.cos(ang) >= 0 ? 1 : -1;
      }
      if (Math.random() < dt * 8) fx.push({ x: cx + (Math.random() - 0.5) * 26, y: cy - 16, vx: (Math.random() - 0.5) * 8, vy: -14, col: PAL.gold, life: 0.9 });
      if (waltzT > 9.5) waltzActive = false;
    }

    if (players && players[0]) {
      for (const pl of players) {
        if ((pl.sparklerT || 0) > 0 && Math.random() < dt * 16) {
          fx.push({ x: pl.x + pl.dir * 8, y: pl.y - 20, vx: (Math.random() - 0.5) * 22, vy: -12 - Math.random() * 14, col: Math.random() > 0.4 ? PAL.gold : "#fff3b0", life: 0.45 });
        }
      }
      if (players[1] && (players[0].sparklerT || 0) > 0 && (players[1].sparklerT || 0) > 0 && Math.hypot(players[0].x - players[1].x, players[0].y - players[1].y) < 34 && Math.random() < dt * 6) {
        fx.push({ x: (players[0].x + players[1].x) / 2, y: Math.min(players[0].y, players[1].y) - 20, vx: (Math.random() - 0.5) * 6, vy: -15, col: "#ff6b81", life: 0.9 });
      }
    }

    for (let i = fx.length - 1; i >= 0; i--) {
      const p = fx[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 18 * dt; p.life -= dt;
      if (p.life <= 0) fx.splice(i, 1);
    }
  }

  // ---- ABUNDANT HAND-CRAFTED drawMatrix NEW YEAR'S FEAST DISHES! ----
  const MAT_SAMOVAR = [
    "...ggg...", "....g....", "..kgggk..", ".kgyyygk.", "kgkgyygkg",
    "kgkggygkg", ".kgggggk.", "..kgggk..", ".kdddddk.", ".kkkkkkk.",
  ];
  const MAT_CAKE = [
    "....g....", "...rgr...", "..kwwwk..", ".kwrrrwk.", "kwwwwwwwk",
    "kwbbbbbwk", "kwwwwwwwk", "kgggggggk", ".kkkkkkk.",
  ];
  const MAT_MANDARINS = [
    "...gg....", "..koook..", ".kooyook.", "kooyooook", ".kcccccck", "..kcccck.", "...kkkk..",
  ];
  const MAT_CANDELABRA = [
    ".g..g..g.", ".w..w..w.", ".w..w..w.", ".ggggggg.", "....g....", "....g....", "..ggggg..",
  ];
  const MAT_GINGERHOUSE = [
    "....kk....", "...kwwk...", "..kwccwk..", ".kwccccwk.", "kwwwwwwwwk", ".kcggcggk.", ".kccddcck.", ".kkkkkkkk.",
  ];
  // Golden Roast Turkey / Goose on Silver Platter with Herbs & Cranberries!
  const MAT_TURKEY = [
    "....kkkk....",
    "..kkbbbbkk..",
    ".kbbbyybbbk.",
    "wkbbyybbbbkr",
    "gbbbbbbbbbgg",
    "kssssssssssk",
    ".kkkkkkkkkk.",
  ];
  // Classic New Year's Olivier Salad Bowl & Red Caviar Tartlets!
  const MAT_OLIVIER = [
    "..kgogkg..",
    ".kgyrgoyk.",
    "kgyoygyryk",
    ".kcccccck.",
    "..kcccck..",
    "...kkkk...",
  ];
  // Champagne / Sparkling Cider Bottle in Gleaming Silver Ice Bucket + Flutes!
  const MAT_CHAMPAGNE = [
    "...g.....",
    "...g.....",
    "..kdk..y.",
    "..kdk..y.",
    ".ksssk.g.",
    ".ksssk.g.",
    "..kkk....",
  ];
  // Abundant Fruit, Grapes, Cheese Wheel & Crusty Pie Platter!
  const MAT_PLATTER = [
    "..rr..pp..",
    ".rrykpppk.",
    "kyyykggggk",
    ".kbbbbbbk.",
    "..kkkkkk..",
  ];
  // Golden Lattice-Crust Berry Pie with Whipped Cream!
  const MAT_BERRY_PIE = [
    "...kwwk...",
    ".kkbbrbkk.",
    "kbrbrbrbrk",
    "kbbbrbrbbk",
    ".kcccccck.",
    "..kkkkkk..",
  ];
  // Crystal Punch Bowl with Ruby Berry Punch, Citrus Slices & Golden Ladle!
  const MAT_PUNCH_BOWL = [
    ".......g..",
    ".kcccckgk.",
    "kcrroroock",
    "kcrrrrrrck",
    ".kcccccck.",
    "..kcccck..",
    "...kkkk...",
  ];
  // Two-Tier Golden Dessert Stand with Frosted Berry & Pistachio Cupcakes!
  const MAT_CUPCAKE_STAND = [
    "...r..p...",
    "..wwwgww..",
    ".kkkkkkkk.",
    "....gg....",
    ".r..w..p..",
    "wwwgggwww.",
    "kkkkkkkkkk",
    "....gg....",
    "..gggggg..",
  ];
  // Porcelain Teapot with Gold Trim & Cocoa Mugs with Marshmallows!
  const MAT_TEAPOT_SET = [
    "....gg....",
    "..kwwwwk..",
    ".kwggggwk.",
    "kwwkwwkwwk",
    ".kwwwwwwk.",
    "..kkkkkk..",
  ];
  // Silver Eclair & Strawberry Tart Platter!
  const MAT_ECLAIR_TRAY = [
    "..kk..kk..",
    ".kbbkkrrk.",
    "kbyykkwwrk",
    "kssssssssk",
    ".kkkkkkkk.",
  ];
  // Cheese Wheel, Purple Grapes, Honey Jar & Crackers Board!
  const MAT_CHEESE_BOARD = [
    "..pp..gg..",
    ".pppkkyyk.",
    "kppkkyybyk",
    "kddddddddk",
    ".kkkkkkkk.",
  ];
  // Cute Pixel Tree Ornaments: Gingerbread Man, Mini Snowman, Ruby Heart, Golden Bell, Stocking!
  const MAT_ORN_GINGER = [
    "..b..",
    ".bwb.",
    "bbbbb",
    ".bwb.",
    ".b.b.",
  ];
  const MAT_ORN_SNOWMAN = [
    "..k..",
    ".www.",
    ".rrr.",
    "wwkww",
    ".www.",
  ];
  const MAT_ORN_HEART = [
    ".r.r.",
    "rwrrr",
    "rrrrr",
    ".rrr.",
    "..r..",
  ];
  const MAT_ORN_BELL = [
    ".rgr.",
    "..g..",
    ".gyg.",
    "ggggg",
    "..y..",
  ];
  const MAT_ORN_STOCKING = [
    ".www.",
    ".rrr.",
    ".rrr.",
    "rrrr.",
    "rrr..",
  ];
  // Plush Teddy Bear & Miniature Wooden Toy Train for the Tree Base!
  const MAT_TEDDY = [
    ".kk...kk.",
    "kbbkkkbbk",
    ".kbkbbkbk",
    ".kbbwbbk.",
    "..krrrk..",
    ".kbbbbbk.",
    ".kbb.bbk.",
    "..kk.kk..",
  ];
  const MAT_BAUBLE = [
    "..g..", ".whm.", "whmmd", ".mmd.", "..d..",
  ];
  // Shimmering Crystalline Ice Swan Sculpture!
  const MAT_ICE_SWAN = [
    ".....cc...",
    "....cwwc..",
    "....cwcc..",
    ".....cc...",
    "..c..cc...",
    ".cwwcwwc..",
    "cwwwwwwwc.",
    ".ccwwwwcc.",
    "..cccccc..",
  ];

  // True 2:1 Pixel-Art ISOMETRIC BANQUET TABLE overflowing with abundant, richly detailed dishes!
  function drawIsoTable(R, cx, cy, angle, t) {
    const { px, drawMatrix, drawSoftGlow } = R;
    const steamOff = Math.round(Math.sin(t * 3.2) * 1);

    if (angle === 0) {
      const hw = 50, hh = 25;
      for (let dy = -hh; dy <= hh; dy++) {
        const span = Math.round(hw * (1 - Math.abs(dy) / hh));
        px(cx - span, cy + dy + 12, span * 2, 1, "rgba(30, 50, 86, 0.24)");
      }
      for (let dx = -hw; dx <= hw; dx++) {
        const edgeY = Math.round(hh * (1 - Math.abs(dx) / hw));
        const pleat = Math.abs(dx) % 6 < 3 ? "#7a1729" : "#962035";
        px(cx + dx, cy + edgeY, 1, 11, dx < 0 ? "#6e1526" : pleat);
        px(cx + dx, cy + edgeY + 10, 1, 2, PAL.gold);
        if (Math.abs(dx) % 5 === 0) px(cx + dx, cy + edgeY + 12, 1, 1, "#ffe58a"); // golden tassels!
      }
      for (let dy = -hh; dy <= hh; dy++) {
        const span = Math.round(hw * (1 - Math.abs(dy) / hh));
        px(cx - span, cy + dy, span * 2, 1, dy < 0 ? "#b82840" : "#9c1f35");
        const inner = Math.max(0, span - 6);
        if (inner > 0 && Math.abs(dy) < hh - 3) px(cx - inner, cy + dy, inner * 2, 1, "#fff4e2");
      }
      // OVERFLOWING Central Feast Island: 11 Detailed Dishes + Steam & Candlelight!
      drawMatrix(MAT_CAKE, cx - 5, cy - 20, { k: PAL.ink, w: "#fff6e8", r: "#e0344c", b: "#d97a48", g: PAL.gold });
      drawMatrix(MAT_SAMOVAR, cx - 35, cy - 10, { k: PAL.ink, g: PAL.gold, y: "#fff3b8", d: "#9e6b1d" });
      px(cx - 31 + steamOff, cy - 13, 1, 2, "rgba(255,255,255,0.55)");
      drawMatrix(MAT_TURKEY, cx + 10, cy - 14, { k: PAL.ink, b: "#c46c28", y: "#f0a854", w: "#fff5e6", r: "#e0344c", g: "#3ba85c", s: "#d8e6f5" });
      drawMatrix(MAT_PUNCH_BOWL, cx - 22, cy - 12, { k: PAL.ink, c: "#d4ecff", r: "#d92b44", o: "#ff9933", g: PAL.gold });
      drawMatrix(MAT_BERRY_PIE, cx + 24, cy - 6, { k: PAL.ink, b: "#d98838", r: "#c9243d", w: "#ffffff", c: "#d8e6f5" });
      drawMatrix(MAT_OLIVIER, cx - 24, cy + 2, { k: PAL.ink, g: "#5ec46e", o: "#ff9933", y: "#ffe680", r: "#e0485c", c: "#d4ecff" });
      drawMatrix(MAT_CUPCAKE_STAND, cx - 10, cy - 4, { k: PAL.ink, g: PAL.gold, w: "#fff6e8", r: "#ff5972", p: "#9ef09e" });
      drawMatrix(MAT_CHAMPAGNE, cx + 22, cy + 2, { k: PAL.ink, d: "#1a5c38", g: PAL.gold, s: "#cfe2f5", y: "#fff0a6" });
      drawMatrix(MAT_MANDARINS, cx + 5, cy + 6, { k: PAL.ink, o: "#ff8820", y: "#ffb347", g: "#3ba85c", c: "#b8dcff" });
      drawMatrix(MAT_ECLAIR_TRAY, cx - 10, cy + 10, { k: PAL.ink, b: "#6e351c", y: "#f5c26b", r: "#e0344c", w: "#ffffff", s: "#d8e6f5" });
      drawMatrix(MAT_CANDELABRA, cx + 4, cy - 4, { g: PAL.gold, w: PAL.cream });
      drawSoftGlow(cx, cy - 5, 28, "rgba(255, 214, 125, 0.25)");
      return;
    }

    const len = 84;
    const x0 = angle > 0 ? cx - 42 : cx + 42;
    const y0 = cy - 23;

    for (let i = 0; i <= len; i++) {
      const tx = x0 + i * angle, ty = y0 + Math.floor(i * 0.5);
      px(tx - 14, ty + 14, 28, 4, "rgba(26, 46, 82, 0.22)");
    }
    px(x0 + 8 * angle - 2, y0 + 10, 4, 12, "#4a2a18");
    px(x0 + (len - 8) * angle - 2, y0 + Math.floor((len - 8) * 0.5) + 10, 4, 12, "#4a2a18");

    for (let i = 0; i <= len; i++) {
      const tx = x0 + i * angle, ty = y0 + Math.floor(i * 0.5);
      const fold = (i % 8 < 4) ? "#7d182b" : "#661222";
      px(tx - 14, ty + 4, 28, 10, fold);
      px(tx - 14, ty + 13, 28, 2, PAL.gold);
      if (i % 6 === 0) px(tx - 12, ty + 15, 2, 1, "#ffe58a");
      px(tx - 14, ty - 4, 28, 9, "#b0263d");
      px(tx - 8, ty - 2, 16, 5, "#fff4e2");
    }

    // 7 ABUNDANT DETAILED FEAST DISHES PACKED ALONG EACH 84px ISOMETRIC BANQUET TABLE!
    const pts = [8, 21, 34, 46, 58, 70, 79].map(d => [x0 + d * angle, y0 + Math.floor(d * 0.5)]);
    drawMatrix(MAT_CANDELABRA, pts[0][0] - 4, pts[0][1] - 10, { g: PAL.gold, w: PAL.cream });
    drawSoftGlow(pts[0][0], pts[0][1] - 8, 15, "rgba(255, 214, 120, 0.28)");

    if (angle > 0) {
      drawMatrix(MAT_TURKEY, pts[1][0] - 6, pts[1][1] - 8, { k: PAL.ink, b: "#c46c28", y: "#f0a854", w: "#fff5e6", r: "#e0344c", g: "#3ba85c", s: "#d8e6f5" });
      drawMatrix(MAT_BERRY_PIE, pts[2][0] - 5, pts[2][1] - 7, { k: PAL.ink, b: "#d98838", r: "#c9243d", w: "#ffffff", c: "#d8e6f5" });
      drawMatrix(MAT_OLIVIER, pts[3][0] - 5, pts[3][1] - 6, { k: PAL.ink, g: "#5ec46e", o: "#ff9933", y: "#ffe680", r: "#e0485c", c: "#d4ecff" });
      drawMatrix(MAT_GINGERHOUSE, pts[4][0] - 5, pts[4][1] - 10, { k: PAL.ink, w: "#ffffff", c: "#c77438", g: PAL.gold, d: "#592b18" });
      drawMatrix(MAT_TEAPOT_SET, pts[5][0] - 5, pts[5][1] - 7, { k: PAL.ink, w: "#fff6e8", g: PAL.gold });
      px(pts[5][0] + steamOff, pts[5][1] - 9, 1, 2, "rgba(255,255,255,0.55)");
      drawMatrix(MAT_MANDARINS, pts[6][0] - 4, pts[6][1] - 7, { k: PAL.ink, o: "#ff8820", y: "#ffb347", g: "#3ba85c", c: "#b8dcff" });
    } else {
      drawMatrix(MAT_CHAMPAGNE, pts[1][0] - 4, pts[1][1] - 9, { k: PAL.ink, d: "#1a5c38", g: PAL.gold, s: "#cfe2f5", y: "#fff0a6" });
      drawMatrix(MAT_CHEESE_BOARD, pts[2][0] - 5, pts[2][1] - 6, { k: PAL.ink, p: "#9c4dcc", g: "#42b862", y: "#ffd966", b: "#e6a020", d: "#7a4424" });
      drawMatrix(MAT_PUNCH_BOWL, pts[3][0] - 5, pts[3][1] - 8, { k: PAL.ink, c: "#d4ecff", r: "#d92b44", o: "#ff9933", g: PAL.gold });
      drawMatrix(MAT_SAMOVAR, pts[4][0] - 4, pts[4][1] - 11, { k: PAL.ink, g: PAL.gold, y: "#fff3b8", d: "#9e6b1d" });
      px(pts[4][0] + steamOff, pts[4][1] - 13, 1, 2, "rgba(255,255,255,0.55)");
      drawMatrix(MAT_ECLAIR_TRAY, pts[5][0] - 5, pts[5][1] - 6, { k: PAL.ink, b: "#6e351c", y: "#f5c26b", r: "#e0344c", w: "#ffffff", s: "#d8e6f5" });
      drawMatrix(MAT_CAKE, pts[6][0] - 4, pts[6][1] - 11, { k: PAL.ink, w: "#fff6e8", r: "#e0344c", b: "#d97a48", g: PAL.gold });
    }
    // Delicate porcelain plates, steaming cocoa mugs with marshmallows, candied apples & flutes along the table edge!
    for (const [k, idx] of [[0, 1], [1, 3], [2, 5]]) {
      const [px0, py0] = pts[idx];
      const ox = px0 + (k % 2 === 0 ? 8 : -9) * angle;
      // Porcelain plate + berry tart
      px(ox - 2, py0 + 1, 6, 3, "#d8e6f5"); px(ox - 1, py0 + 1, 4, 2, "#ffffff");
      px(ox, py0, 2, 2, k === 1 ? "#ff8820" : "#e0344c");
      // Steaming cocoa mug with white marshmallow dot
      const mx = px0 - (k % 2 === 0 ? 9 : -8) * angle;
      px(mx, py0 - 2, 4, 4, PAL.ink); px(mx + 1, py0 - 1, 2, 2, k === 0 ? "#c93448" : "#2a6cb8");
      px(mx + 1, py0 - 2, 2, 1, "#ffffff");
    }
  }

  function drawBrazier(R, x, y, t) {
    const { px, drawSoftGlow } = R;
    px(x - 5, y - 2, 10, 3, "rgba(20, 34, 62, 0.28)");
    px(x - 4, y - 6, 8, 5, "#232a3d");
    px(x - 6, y - 10, 12, 5, "#191f2e"); px(x - 5, y - 10, 10, 2, "#465270");
    const fl = Math.sin(t * 14 + x) > 0 ? 1 : 0;
    px(x - 4, y - 14, 8, 5, "#ff6824");
    px(x - 3, y - 17 - fl, 6, 6, "#ffb336");
    px(x - 1, y - 15, 3, 4, "#fff4c2");
    drawSoftGlow(x, y - 13, 17 + fl * 2, "rgba(255, 176, 82, 0.24)");
  }

  // Shimmering Ice Sculpture on Carved Snow Pedestal!
  function drawIceSculpture(R, x, y, flip, t) {
    const { px, drawMatrix, drawSoftGlow } = R;
    px(x - 8, y - 4, 16, 6, "#5c7a9e");
    px(x - 7, y - 5, 14, 4, "#a8cde8");
    px(x - 6, y - 6, 12, 2, "#e8f6ff");
    drawMatrix(MAT_ICE_SWAN, x - 5, y - 15, { c: "#6bc6f5", w: "#e8fbff" }, flip);
    if (Math.sin(t * 4 + x) > 0.2) px(x + (flip ? -2 : 2), y - 13, 1, 1, "#ffffff");
    drawSoftGlow(x, y - 10, 11, "rgba(135, 226, 255, 0.22)");
  }

  // Candy-Cane Striped Festive Post + Evergreen Planter with Red Bow!
  function drawCandyPost(R, x, y) {
    const { px } = R;
    px(x - 4, y - 5, 9, 6, "#4a2a18"); px(x - 5, y - 6, 11, 2, "#195c46");
    px(x - 1, y - 18, 3, 12, "#ffffff");
    for (let cy = y - 17; cy < y - 7; cy += 3) px(x - 1, cy, 3, 1, "#d92b44");
    px(x - 1, y - 20, 6, 3, "#d92b44"); px(x + 3, y - 18, 2, 3, "#ffffff"); // curved hook
    px(x - 2, y - 7, 5, 2, "#d92b44"); // bow
  }

  // Swooping Overhead Festive Evergreen & Fairy-Light Garland with Hanging Snowflakes & Crimson Bows!
  function drawPlazaGarland(px, x1, y1, x2, y2, sag, t) {
    const steps = Math.max(12, Math.floor(Math.hypot(x2 - x1, y2 - y1) / 5));
    const cols = [PAL.gold, "#ff5972", "#6be0ff", "#fff2a6", "#9ef09e"];
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const gx = Math.round(x1 + (x2 - x1) * f);
      const gy = Math.round(y1 + (y2 - y1) * f + Math.sin(f * Math.PI) * sag);
      px(gx, gy, 5, 2, "#134736");
      px(gx, gy, 4, 1, "#1e6e54");
      if (i > 0 && i < steps) {
        const col = cols[(i + Math.floor(t * 2.2)) % cols.length];
        if (i % 5 === 0) {
          // Delicate hanging pixel snowflake!
          px(gx + 1, gy + 2, 1, 5, "#dff2ff");
          px(gx - 1, gy + 4, 5, 1, "#dff2ff");
          px(gx + 1, gy + 4, 1, 1, "#ffffff");
        } else if (i % 4 === 2) {
          // Crimson holiday bow!
          px(gx - 1, gy + 1, 5, 2, "#d92b44");
          px(gx + 1, gy + 1, 1, 2, PAL.gold);
        } else {
          // Twinkling colored fairy bulb
          px(gx + 1, gy + 2, 2, 2, col);
          px(gx + 1, gy + 2, 1, 1, "#ffffff");
        }
      }
    }
  }

  // GORGEOUS ORGANIC ASYMMETRICAL GIANT CHRISTMAS TREE (~184px tall x 134px wide — ZERO uniform striping!)
  function drawMonumentalTree(R, cx, baseY, treeLit, q, t) {
    const { px, drawMatrix, drawSoftGlow } = R;

    // 1. Octagonal Carved-Stone Snow-Rimmed Planter Base
    for (let dy = -12; dy <= 12; dy++) {
      const span = Math.round(52 * (1 - Math.abs(dy) / 18));
      px(cx - span, baseY + dy, span * 2, 1, dy < 0 ? "#4c5f7d" : "#2f3d56");
      if (Math.abs(dy) >= 9) px(cx - span, baseY + dy, span * 2, 1, "#e8f4ff");
    }
    if (treeLit) drawSoftGlow(cx, baseY - 174, 18, "rgba(255, 232, 145, 0.24)");

    // 2. Massive Textured Bark Trunk
    px(cx - 10, baseY - 26, 20, 26, "#3d2214");
    px(cx - 7, baseY - 26, 7, 26, "#5e3620");

    // 3. Sculpted Continuous Organic Silhouette + Overlapping Drooping Pine Bough Clusters!
    // Base organic evergreen body (smoothly flared silhouette with irregular jagged pine edges)
    const H = 166;
    const topY = baseY - 174;
    for (let dy = 0; dy < H; dy++) {
      const f = dy / (H - 1);
      // Organic bough flare waves so edges curve gracefully like real spruce branches!
      const boughWave = Math.sin(dy * 0.42) * (2.5 + f * 4.5) + Math.cos(dy * 0.19) * (1.5 + f * 2.5);
      const halfW = Math.max(2, Math.round(2 + Math.pow(f, 0.92) * 62 + boughWave));
      const y = topY + dy;
      // Deep shadow outer silhouette
      px(cx - halfW, y, halfW * 2, 1, "#07241b");
      // Rich mid evergreen body
      if (halfW > 3) px(cx - halfW + 2, y, halfW * 2 - 4, 1, "#0f4232");
      // Lush sunlit left-side pine needles
      if (halfW > 6) px(cx - halfW + 3, y, Math.floor(halfW * 1.15), 1, "#185c46");
      if (halfW > 10) px(cx - halfW + 5, y, Math.floor(halfW * 0.65), 1, "#217559");
    }

    // Layered overlapping pine-bough tufts & organic snow-dusted tips (breaks up any flatness!)
    for (let row = 0; row < 15; row++) {
      const f = row / 14;
      const y = topY + 14 + Math.round(f * 144);
      const maxX = Math.round(6 + Math.pow(f, 0.9) * 56);
      const count = 2 + Math.floor(f * 6);
      for (let k = 0; k <= count; k++) {
        const kf = count > 0 ? (k / count) * 2 - 1 : 0; // -1..+1
        const bx = cx + Math.round(kf * maxX + Math.sin(row * 3.1 + k * 2.3) * 3);
        const bw = 9 + Math.floor(f * 6);
        const bh = 6 + Math.floor(f * 3);
        // Dark under-bough shadow pocket
        px(bx - Math.floor(bw / 2), y + bh - 2, bw, 3, "#061e16");
        // Lush arched pine tuft
        px(bx - Math.floor(bw / 2), y, bw, bh - 1, kf < 0.2 ? "#1c6b51" : "#124a38");
        px(bx - Math.floor(bw / 2) + 2, y - 1, bw - 4, 2, kf < 0.2 ? "#298566" : "#185c46");
        // Soft natural snow pillow resting on the upper curve of selected tufts
        if ((row + k) % 2 === 0) {
          const sw = Math.max(4, bw - 4);
          px(bx - Math.floor(sw / 2), y - 1, sw, 2, "#d4e8fa");
          px(bx - Math.floor(sw / 2) + 1, y - 2, Math.max(2, sw - 2), 1, "#ffffff");
        }
      }
    }

    // 4. Seven Lush Diagonal Spiral Golden Tinsel, Crimson Ribbon & Warm Twinkling Fairy-Light Strands!
    for (let s = 0; s < 7; s++) {
      const sy0 = topY + 12 + s * 22;
      const steps = 34;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const y = Math.round(sy0 + u * 20 + Math.sin(u * Math.PI) * 6);
        if (y > baseY - 12) continue;
        const f = Math.max(0, Math.min(1, (y - topY) / H));
        const maxW = Math.round(2 + Math.pow(f, 0.92) * 58);
        const x = Math.round(cx - maxW + u * maxW * 2);
        // Alternating gold tinsel & ruby velvet ribbon!
        const ribCol = s % 2 === 0 ? (treeLit ? PAL.gold : "#8c6e32") : (treeLit ? "#e0344c" : "#6e2230");
        px(x, y, 2, 2, ribCol);
        if (i % 2 === 0 && treeLit) px(x, y, 1, 1, "#fff6cc");
        if (i % 3 === 0 && treeLit) {
          const cols = ["#fff4b8", "#ff637d", "#6be0ff", PAL.gold, "#9ef09e"];
          const col = cols[(i + s * 2 + Math.floor(t * 2.6)) % cols.length];
          px(x, y + 2, 2, 2, col);
          if (i % 9 === 0) drawSoftGlow(x + 1, y + 2, 8, "rgba(255, 224, 130, 0.16)");
        }
      }
    }

    // 5. Hand-Shaded 5x5 Glossy Glass Baubles + ADORABLE Pixel Ornaments (Gingerbread, Snowman, Hearts, Bells, Stockings, Candy Canes, Bows)!
    const baublePals = [
      { g: PAL.gold, w: "#ffffff", h: "#ff889e", m: "#e02b4c", d: "#8c1329" },
      { g: PAL.gold, w: "#ffffff", h: "#9eeeff", m: "#289ce0", d: "#14578a" },
      { g: PAL.gold, w: "#ffffff", h: "#fff2a6", m: "#f0b429", d: "#9e6810" },
      { g: PAL.gold, w: "#ffffff", h: "#ffd1eb", m: "#d95cb3", d: "#822768" },
      { g: PAL.gold, w: "#ffffff", h: "#b8ffd4", m: "#2db872", d: "#146b40" },
    ];
    for (let i = 0; i < 36; i++) {
      const f = 0.12 + (i / 36) * 0.83;
      const y = topY + Math.round(f * (H - 16));
      const maxW = Math.round(Math.pow(f, 0.92) * 53);
      const x = cx + Math.round(Math.sin(i * 2.39996) * maxW);
      const pal = baublePals[i % baublePals.length];
      drawMatrix(MAT_BAUBLE, x - 2, y - 2, treeLit ? pal : { g: "#7a6638", w: "#8ea8a0", h: "#4d6b62", m: "#324a43", d: "#1c2e29" });
      if (i % 3 === 0) {
        px(x - 6, y + 2, 5, 3, "#d92b44"); px(x - 4, y + 3, 1, 1, PAL.gold); // crimson bow
      }
      if (i % 4 === 1) {
        px(x + 5, y - 1, 3, 2, "#d92b44"); px(x + 7, y + 1, 2, 5, "#ffffff"); px(x + 7, y + 3, 2, 1, "#d92b44"); // candy cane
      }
      if (i % 5 === 2 && treeLit) {
        px(x + 4, y - 3, 3, 1, PAL.gold); px(x + 5, y - 4, 1, 3, PAL.gold); // golden star charm
      }
    }

    // 14 Cute Hand-Crafted Figurine Ornaments nestled across the branches!
    const cuteOrns = [
      { f: 0.22, k: -0.55, kind: "heart" }, { f: 0.27, k: 0.50, kind: "bell" },
      { f: 0.34, k: -0.25, kind: "ginger" }, { f: 0.39, k: 0.65, kind: "snowman" },
      { f: 0.45, k: -0.68, kind: "stocking" }, { f: 0.49, k: 0.18, kind: "heart" },
      { f: 0.56, k: -0.40, kind: "bell" }, { f: 0.60, k: 0.58, kind: "ginger" },
      { f: 0.66, k: -0.72, kind: "snowman" }, { f: 0.70, k: -0.10, kind: "stocking" },
      { f: 0.75, k: 0.42, kind: "heart" }, { f: 0.80, k: -0.52, kind: "ginger" },
      { f: 0.84, k: 0.72, kind: "bell" }, { f: 0.88, k: 0.15, kind: "snowman" },
    ];
    for (const o of cuteOrns) {
      const oy = topY + Math.round(o.f * (H - 16));
      const ox = cx + Math.round(o.k * Math.pow(o.f, 0.92) * 52);
      px(ox, oy - 3, 1, 2, PAL.gold); // golden hanger loop
      if (o.kind === "ginger") drawMatrix(MAT_ORN_GINGER, ox - 2, oy - 2, { b: "#d98236", w: "#ffffff" });
      else if (o.kind === "snowman") drawMatrix(MAT_ORN_SNOWMAN, ox - 2, oy - 2, { k: PAL.ink, w: "#ffffff", r: "#e0344c" });
      else if (o.kind === "heart") drawMatrix(MAT_ORN_HEART, ox - 2, oy - 2, { r: "#ff4268", w: "#ffffff" });
      else if (o.kind === "bell") drawMatrix(MAT_ORN_BELL, ox - 2, oy - 2, { r: "#e0344c", g: PAL.gold, y: "#fff5b8" });
      else drawMatrix(MAT_ORN_STOCKING, ox - 2, oy - 2, { r: "#e0344c", w: "#ffffff" });
    }

    // 6. Players' OWN Personal Glowing Wish Lanterns hanging on the tree (ZERO strangers' wishes!)
    if (q.ch8WishP1 || q.ch8WishP2 || (Array.isArray(q.ch8WishLanterns) && q.ch8WishLanterns.length > 0)) {
      const slots = [[cx - 28, baseY - 72], [cx + 26, baseY - 78], [cx - 16, baseY - 110], [cx + 18, baseY - 52]];
      const count = Math.min(slots.length, Math.max(1, (q.ch8WishLanterns || []).length + (q.ch8WishP1 ? 1 : 0) + (q.ch8WishP2 ? 1 : 0)));
      for (let i = 0; i < count; i++) {
        const [lx, ly] = slots[i];
        const bob = Math.round(Math.sin(t * 2.4 + i * 1.5) * 1.5);
        drawSoftGlow(lx, ly + bob, 10, "rgba(255, 212, 110, 0.42)");
        px(lx - 2, ly - 3 + bob, 5, 6, "#ff9e3b"); px(lx - 1, ly - 2 + bob, 3, 4, "#fff5c4");
      }
    }

    // 7. Blazing Ornate 8-Ray Crystal-Gold Top Star!
    const sy = topY - 4;
    drawSoftGlow(cx, sy, treeLit ? 18 : 9, "rgba(255, 234, 140, 0.42)");
    px(cx - 3, sy - 3, 7, 7, PAL.gold); px(cx - 1, sy - 1, 3, 3, "#ffffff");
    px(cx, sy - 11, 1, 23, PAL.cream); px(cx - 11, sy, 23, 1, PAL.cream);
    px(cx - 6, sy - 6, 3, 3, PAL.gold); px(cx + 4, sy - 6, 3, 3, PAL.gold);
    px(cx - 6, sy + 4, 3, 3, PAL.gold); px(cx + 4, sy + 4, 3, 3, PAL.gold);

    // 8. Circle of 3D Ribbon-Wrapped Gift Boxes around the Stone Planter!
    const gifts = [
      { x: cx - 50, y: baseY - 2, w: 13, h: 11, c: "#c93448", r: PAL.gold },
      { x: cx - 34, y: baseY + 3, w: 12, h: 9,  c: "#2a6cb8", r: "#fff2dc" },
      { x: cx - 18, y: baseY + 6, w: 13, h: 9,  c: "#d9942b", r: "#b82438" },
      { x: cx - 2,  y: baseY + 7, w: 11, h: 8,  c: "#7b3fa0", r: PAL.gold },
      { x: cx + 14, y: baseY + 1, w: 18, h: 12, c: "#1e7a56", r: PAL.gold },
      { x: cx + 35, y: baseY + 3, w: 13, h: 10, c: "#c93448", r: "#fff2dc" },
    ];
    for (const g of gifts) {
      px(g.x, g.y, g.w, g.h, PAL.ink); px(g.x + 1, g.y + 1, g.w - 2, g.h - 2, g.c);
      px(g.x + 1, g.y + 1, g.w - 2, 3, "rgba(255,255,255,0.24)");
      px(g.x + Math.floor(g.w / 2) - 1, g.y + 1, 2, g.h - 2, g.r);
      px(g.x + 1, g.y + Math.floor(g.h / 2), g.w - 2, 2, g.r);
      px(g.x + Math.floor(g.w / 2) - 2, g.y - 2, 5, 2, g.r);
    }
    // Cute Plush Teddy Bear & Miniature Holiday Toy Train nestled among the presents!
    drawMatrix(MAT_TEDDY, cx - 26, baseY - 2, { k: PAL.ink, b: "#b86b35", w: "#f2cfa0", r: "#e0344c" });
    // Mini wooden toy train with glowing brass smokestack & two gift cars!
    px(cx + 10, baseY + 12, 11, 5, "#c9243d"); px(cx + 11, baseY + 9, 4, 3, "#1c386e");
    px(cx + 17, baseY + 10, 2, 2, PAL.gold); px(cx + 12, baseY + 16, 2, 2, PAL.ink); px(cx + 18, baseY + 16, 2, 2, PAL.ink);
    px(cx + 22, baseY + 13, 7, 4, "#1e7a56"); px(cx + 24, baseY + 11, 3, 2, PAL.gold); px(cx + 24, baseY + 16, 2, 2, PAL.ink);
  }

  function drawNorthChalet(px, drawSoftGlow, x, y, w, h, wallCol, roofCol, t = 0) {
    // Cozy brick chimney + rising curly snow-night smoke
    const chx = x + w - 16, chy = y - h - 16;
    px(chx, chy, 7, 12, "#4a2323"); px(chx + 1, chy + 1, 5, 10, "#753932");
    px(chx - 1, chy - 1, 9, 2, "#e8f4ff");
    for (let sm = 0; sm < 3; sm++) {
      const sy = chy - 4 - ((Math.floor(t * 7 + sm * 6)) % 14);
      const sx = chx + 2 + Math.round(Math.sin(t * 2 + sm * 1.6) * 2);
      px(sx, sy, 3, 2, "rgba(220, 236, 255, 0.38)");
    }
    // Timber-framed chalet walls
    px(x, y - h, w, h, "#241418"); px(x + 1, y - h + 1, w - 2, h - 1, wallCol);
    px(x + 2, y - h + 2, 2, h - 2, "#3a2018"); px(x + w - 4, y - h + 2, 2, h - 2, "#3a2018");
    px(x + 1, y - h + 22, w - 2, 2, "#3a2018");
    // Steep snow-capped roof
    for (let r = 0; r < 15; r++) {
      const rw = w + 10 - r * 2;
      if (rw < 4) break;
      px(x + Math.floor(w / 2) - Math.floor(rw / 2), y - h - r, rw, 2, r >= 12 ? "#e8f2fc" : roofCol);
    }
    px(x - 4, y - h, w + 8, 3, "#e8f4ff");
    // Sparkling icicles & warm twinkling fairy lights along roof eaves!
    for (let lx = x - 2; lx < x + w + 2; lx += 5) {
      px(lx, y - h + 3, 1, (lx % 2 === 0) ? 3 : 2, "#bde6ff");
      const lcol = ((Math.floor(lx / 5) + Math.floor(t * 2.5)) % 2 === 0) ? PAL.gold : "#ff7088";
      px(lx + 2, y - h + 2, 2, 2, lcol);
    }
    // Glowing mullioned windows with wooden shutters
    for (let wx = x + 7; wx < x + w - 10; wx += 16) {
      px(wx - 2, y - h + 9, 2, 11, "#2f4f3e"); px(wx + 9, y - h + 9, 2, 11, "#2f4f3e");
      px(wx, y - h + 9, 9, 11, PAL.ink); px(wx + 1, y - h + 10, 7, 9, "#ffd26b"); px(wx + 1, y - h + 10, 7, 3, "#fff4c9");
      px(wx + 4, y - h + 10, 1, 9, "#6e3e24"); px(wx + 1, y - h + 14, 7, 1, "#6e3e24");
      drawSoftGlow(wx + 4, y - h + 14, 11, "rgba(255, 214, 120, 0.26)");
    }
    // Festive evergreen Christmas wreath with crimson bow centered under gable!
    const wcx = x + Math.floor(w / 2), wcy = y - h + 5;
    px(wcx - 3, wcy - 2, 7, 6, "#14573e"); px(wcx - 2, wcy - 1, 5, 4, "#24805c");
    px(wcx - 1, wcy, 3, 2, wallCol);
    px(wcx - 2, wcy - 2, 5, 2, "#d92b44"); px(wcx, wcy - 2, 1, 2, PAL.gold);
  }

  // Cozy wooden park bench with snow cushion & folded plaid blanket
  function drawFestiveBench(R, bx, by) {
    const { px } = R;
    px(bx - 16, by + 2, 32, 3, "rgba(30, 50, 86, 0.22)");
    px(bx - 15, by - 11, 30, 5, "#4a2a18"); px(bx - 14, by - 10, 28, 3, "#6e4028");
    px(bx - 14, by - 12, 28, 2, "#e8f4ff"); // snow cap on backrest
    px(bx - 16, by - 5, 32, 4, "#5c341d"); px(bx - 15, by - 4, 30, 2, "#804b2d");
    // Folded cozy red-and-gold plaid throw blanket on one side
    px(bx + 2, by - 6, 10, 5, "#b8243a"); px(bx + 4, by - 6, 2, 5, PAL.gold); px(bx + 2, by - 4, 10, 1, "#fff2dc");
    px(bx - 14, by - 1, 3, 5, "#2b1910"); px(bx + 11, by - 1, 3, 5, "#2b1910");
  }

  // Oak mulled-wine / hot-cocoa barrel with brass tap, steaming mugs & warm glow
  function drawCocoaBarrel(R, x, y, t) {
    const { px, drawSoftGlow } = R;
    px(x - 7, y + 1, 14, 3, "rgba(30, 50, 86, 0.25)");
    px(x - 7, y - 14, 14, 15, PAL.ink);
    px(x - 6, y - 13, 12, 13, "#6e3c20");
    px(x - 4, y - 13, 4, 13, "#8a4e2c");
    px(x - 7, y - 10, 14, 2, "#3a4559"); px(x - 7, y - 4, 14, 2, "#3a4559"); // iron bands
    px(x - 5, y - 15, 10, 2, "#8a4e2c");
    px(x - 1, y - 8, 3, 2, PAL.gold); // brass tap
    // Two steaming mugs on top of the barrel
    px(x - 4, y - 19, 4, 4, "#d92b44"); px(x - 3, y - 18, 2, 1, "#fff2dc");
    px(x + 1, y - 19, 4, 4, "#28805c"); px(x + 2, y - 18, 2, 1, "#fff2dc");
    const st = Math.floor((t * 6) % 5);
    px(x - 2, y - 21 - st, 1, 2, "rgba(255, 245, 220, 0.65)");
    px(x + 3, y - 22 - ((st + 2) % 5), 1, 2, "rgba(255, 245, 220, 0.65)");
    drawSoftGlow(x, y - 16, 9, "rgba(255, 210, 130, 0.22)");
  }

  // Crystalline Glowing Ice Star Sculpture on carved snow-ice pedestal
  function drawIceStarPedestal(R, x, y, t) {
    const { px, drawSoftGlow } = R;
    const pulse = 0.28 + Math.sin(t * 2.6 + x) * 0.1;
    drawSoftGlow(x, y - 18, 16, `rgba(120, 225, 255, ${pulse.toFixed(2)})`);
    // Carved ice plinth
    px(x - 8, y - 7, 16, 8, "#7eb8e0"); px(x - 7, y - 6, 14, 6, "#b8e4ff");
    px(x - 9, y - 8, 18, 2, "#ffffff");
    // Faceted 8-point crystal ice star
    px(x - 1, y - 27, 3, 19, "#dff6ff"); px(x - 9, y - 19, 19, 3, "#dff6ff");
    px(x - 5, y - 23, 11, 11, "#8cd6ff"); px(x - 3, y - 21, 7, 7, "#ffffff");
    px(x - 1, y - 19, 3, 3, PAL.gold);
  }

  function draw(R, t, players, cam, activeIdx, showHint) {
    const { px, spx, drawSoftGlow, drawLushPine } = R;
    const q = getQuest ? getQuest() : {};
    const treeLit = Boolean(q.ch8TreeLit);

    // 1. Midnight Sky, Aurora & Snow-Capped Alps
    const skyCols = ["#050918", "#09132c", "#101f44", "#172d59", "#203b6b"];
    for (let i = 0; i < skyCols.length; i++) px(0, i * 28, WORLD_W, 30, skyCols[i]);
    for (let x = 0; x < WORLD_W; x += 3) {
      const ay = Math.floor(16 + Math.sin(x * 0.022 + t * 0.7) * 7);
      px(x, ay, 3, 12, "rgba(74, 224, 178, 0.14)"); px(x, ay + 2, 3, 6, "rgba(135, 248, 210, 0.18)");
    }
    for (const st of stars) {
      const tw = Math.sin(t * 2.4 + st.phase);
      if (tw > -0.2) px(st.x, st.y, 1, 1, st.bright && tw > 0.5 ? PAL.gold : "#e8f2ff");
    }
    drawSoftGlow(660, 28, 20, "rgba(255, 232, 165, 0.22)");
    px(656, 23, 8, 10, "#fff2c6"); px(655, 25, 10, 6, "#fff2c6");

    for (let i = 0; i < 13; i++) {
      const pkx = 34 + i * 68;
      const pkh = 40 + (i % 3) * 14;
      for (let row = 0; row < pkh; row++) {
        const rw = Math.max(2, Math.round((row / pkh) * 82));
        px(pkx - Math.floor(rw / 2), 148 - pkh + row, rw, 1, "#162747");
        if (row < pkh * 0.42) px(pkx - Math.floor(rw / 2), 148 - pkh + row, Math.max(1, Math.floor(rw * 0.4)), 1, "#6c8cb5");
        if (row < pkh * 0.20) px(pkx - Math.floor(rw / 2), 148 - pkh + row, Math.max(1, Math.floor(rw * 0.26)), 1, "#d2e5f8");
      }
    }

    // 2. VAST 820x480 SNOWY PLAZA + RADIAL COBBLESTONES!
    px(0, 146, WORLD_W, WORLD_H - 146, "#d4e6f8");
    px(0, 146, WORLD_W, 3, "#ffffff");
    for (let dy = -138; dy <= 156; dy += 2) {
      const f = dy / 160;
      const span = Math.round(365 * Math.sqrt(Math.max(0, 1 - f * f * 0.85)));
      px(410 - span, 310 + dy, span * 2, 2, "#e4f0fc");
    }
    for (const rad of [74, 132, 200, 272, 342]) {
      for (let a = 0; a < 54; a++) {
        const ang = (a / 54) * Math.PI * 2;
        const cx0 = Math.round(410 + Math.cos(ang) * rad);
        const cy0 = Math.round(304 + Math.sin(ang) * rad * 0.48);
        if (cy0 > 168 && cy0 < WORLD_H - 18) {
          px(cx0 - 3, cy0 - 1, 7, 3, rad === 74 ? "#d4c8b4" : "#bfd6ed");
          if (rad === 74 && a % 3 === 0) px(cx0 - 1, cy0, 3, 1, "#e6b85c"); // golden inlay ring around the Giant Tree!
        }
      }
    }
    // Swept golden-cobble ceremonial promenade from the South Entrance Arch to the Giant Tree!
    for (let py = 258; py < 462; py += 6) {
      px(388, py, 44, 5, "#cdddf0");
      px(390, py + 1, 40, 3, "#dceaf8");
      if (py % 18 === 0) {
        // Mini glowing festive pathway bollard lanterns flanking the grand promenade!
        for (const bx of [380, 440]) {
          px(bx - 1, py - 5, 3, 7, "#24314a");
          px(bx - 1, py - 7, 3, 3, PAL.gold);
          drawSoftGlow(bx, py - 6, 8, "rgba(255, 218, 128, 0.28)");
        }
      }
    }

    // Alpine Market Chalets & Lush Snowy Pines lining the vast northern rim!
    drawNorthChalet(px, drawSoftGlow, 34,  176, 62, 38, "#592b33", "#243b61", t);
    drawNorthChalet(px, drawSoftGlow, 140, 172, 60, 36, "#613826", "#7a1d2e", t);
    drawNorthChalet(px, drawSoftGlow, 620, 172, 60, 36, "#592b33", "#7a1d2e", t);
    drawNorthChalet(px, drawSoftGlow, 722, 176, 62, 38, "#2a4559", "#243b61", t);
    for (const tx of [20, 118, 228, 592, 700, 800]) {
      drawLushPine(tx, 180, 5, { pineDark: "#0c3327", pineMid: "#144d3b", pineFar: "#1c664e", snowCrisp: "#e8f4ff" });
    }

    // Ornate snow-capped wrought-iron plaza lampposts + SWOOPING FESTIVE PENNANT GARLANDS!
    const lamps = [[84, 294], [224, 198], [596, 198], [736, 294], [182, 418], [638, 418]];
    // Soft sculpted snowdrifts & sparkling ice-crust accents along the plaza perimeter
    for (const [dx0, dy0, dw] of [[24, 206, 44], [752, 206, 44], [24, 434, 52], [744, 434, 52], [202, 184, 38], [580, 184, 38]]) {
      px(dx0, dy0, dw, 6, "#c2d9f0"); px(dx0 + 3, dy0 - 2, dw - 6, 5, "#e6f2fc"); px(dx0 + 6, dy0 - 3, dw - 12, 2, "#ffffff");
    }

    // Lush sculpted mini-spruce trees in carved barrel planters with snow-dusted boughs, ornaments, stars & 3D gift stacks!
    for (const [px0, py0] of [[150, 232], [670, 232], [292, 424], [528, 424], [58, 258], [762, 258]]) {
      px(px0 - 8, py0 + 1, 16, 3, "rgba(30, 50, 86, 0.22)");
      // Carved oak barrel planter with brass hoops
      px(px0 - 6, py0 - 7, 12, 8, PAL.ink); px(px0 - 5, py0 - 6, 10, 6, "#6e3c20");
      px(px0 - 6, py0 - 6, 12, 1, PAL.gold); px(px0 - 6, py0 - 2, 12, 1, PAL.gold);
      // Organic multi-tiered feathered spruce boughs + snow tips
      for (let row = 0; row < 20; row++) {
        const hw = Math.max(1, Math.round(1 + (row / 19) * 8 + Math.sin(row * 1.15) * 1.5));
        px(px0 - hw, py0 - 26 + row, hw * 2, 1, row % 4 === 0 ? "#0c382a" : (row % 2 === 0 ? "#165c45" : "#227a5c"));
        if (row % 5 === 2 && hw > 3) px(px0 - hw + 1, py0 - 26 + row, Math.max(2, hw - 2), 1, "#e8f4ff");
      }
      // Golden star topper + shimmering baubles + crimson bow
      px(px0 - 1, py0 - 29, 3, 3, PAL.gold); px(px0, py0 - 28, 1, 1, "#ffffff");
      px(px0 - 4, py0 - 13, 2, 2, "#ff5268"); px(px0 + 3, py0 - 16, 2, 2, PAL.gold); px(px0 - 2, py0 - 20, 2, 2, "#6be0ff");
      // Pair of 3D ribbon-wrapped gift boxes beside each planter!
      px(px0 + 7, py0 - 6, 8, 7, PAL.ink); px(px0 + 8, py0 - 5, 6, 5, "#c93448");
      px(px0 + 10, py0 - 5, 2, 5, PAL.gold); px(px0 + 8, py0 - 3, 6, 1, PAL.gold);
      px(px0 - 14, py0 - 5, 7, 6, PAL.ink); px(px0 - 13, py0 - 4, 5, 4, "#2a6cb8");
      px(px0 - 11, py0 - 4, 1, 4, "#fff2dc");
    }

    // Ornate wrought-iron Victorian plaza lampposts with scrollwork arms, evergreen wreaths & red velvet bows!
    for (const [lx, ly] of lamps) {
      px(lx - 4, ly - 2, 9, 4, "#141d2e"); px(lx - 3, ly - 5, 7, 3, "#25344f"); // flared pedestal base
      px(lx - 1, ly - 35, 3, 31, "#1c263b"); px(lx, ly - 34, 1, 29, "#36486b"); // fluted pole
      // Scrollwork iron brackets under lantern
      px(lx - 5, ly - 32, 4, 2, "#25344f"); px(lx + 2, ly - 32, 4, 2, "#25344f");
      // Festive pine wreath + crimson bow tied halfway up each lamppost!
      px(lx - 3, ly - 20, 7, 6, "#14573e"); px(lx - 2, ly - 19, 5, 4, "#24805c");
      px(lx - 2, ly - 15, 5, 2, "#d92b44"); px(lx, ly - 15, 1, 2, PAL.gold);
      // Warm glowing glass lantern housing + snow cap
      px(lx - 4, ly - 41, 9, 8, "#141d2e"); px(lx - 3, ly - 40, 7, 6, "#ffd570");
      px(lx - 2, ly - 39, 5, 3, "#fff6cc"); px(lx - 5, ly - 43, 11, 2, "#e8f4ff");
      px(lx - 1, ly - 45, 3, 2, PAL.gold);
      drawSoftGlow(lx, ly - 37, 15, "rgba(255, 214, 120, 0.30)");
    }

    // Detailed Alpine Wooden Christmas Market Kiosks (left & right lower plaza) with display shelves, garlands & warm interiors!
    for (const [kx, ky, c1, signCol] of [[52, 366, "#c93448", PAL.gold], [722, 366, "#1e7a56", "#ff8b24"]]) {
      px(kx - 2, ky + 1, 46, 4, "rgba(30, 50, 86, 0.24)");
      // Timber-framed cabin body + cozy counter
      px(kx, ky - 26, 42, 27, "#2b1610"); px(kx + 1, ky - 25, 40, 25, "#59321e");
      px(kx + 3, ky - 22, 36, 12, "#241612"); // warm glowing interior showcase window
      px(kx + 4, ky - 21, 34, 10, "#4f2c1c");
      // Hanging warm bulb inside the booth + festive wares (gingerbread cookies, ornaments, hot cocoa pots!)
      px(kx + 19, ky - 21, 4, 3, "#fff4b8");
      px(kx + 7, ky - 14, 5, 4, "#d98236"); px(kx + 14, ky - 14, 5, 4, "#ff5972");
      px(kx + 22, ky - 15, 6, 5, PAL.gold); px(kx + 30, ky - 14, 5, 4, "#6be0ff");
      // Carved wooden front counter + decorative evergreen swag
      px(kx - 1, ky - 11, 44, 3, "#8a5230"); px(kx + 1, ky - 8, 40, 8, "#4a2818");
      px(kx + 4, ky - 6, 34, 3, "#14573e"); px(kx + 18, ky - 7, 6, 4, "#d92b44"); // counter wreath + bow!
      // Striped scalloped fabric awning + snow cap + twinkling eaves lights
      for (let ax = kx - 3; ax < kx + 45; ax += 6) {
        px(ax, ky - 30, 6, 7, ((ax - kx + 6) / 6) % 2 === 0 ? c1 : "#fff2dc");
        px(ax + 2, ky - 23, 2, 2, ((Math.floor(ax / 6) + Math.floor(t * 2.5)) % 2 === 0) ? PAL.gold : "#ff637d");
      }
      px(kx - 4, ky - 33, 50, 3, "#e8f4ff"); px(kx - 2, ky - 34, 46, 2, "#ffffff");
      // Carved wooden sign plaque on roof
      px(kx + 11, ky - 38, 20, 6, "#3a2012"); px(kx + 12, ky - 37, 18, 4, signCol);
      drawSoftGlow(kx + 21, ky - 18, 17, "rgba(255, 218, 128, 0.30)");
    }

    // Detailed Sparkler & Holiday Treats Pavilion (x = 118, y = 210)
    px(102, 210, 32, 3, "rgba(30, 50, 86, 0.22)");
    px(104, 185, 28, 26, "#2b1610"); px(105, 186, 26, 24, "#59321e");
    px(107, 188, 22, 10, "#3a2014"); // window opening
    px(110, 192, 4, 6, "#cbd8eb"); px(111, 190, 2, 2, PAL.gold); // sparkler bundle 1
    px(116, 191, 4, 7, "#ff8b24"); px(117, 189, 2, 2, "#fff5c4"); // sparkler bundle 2
    px(122, 192, 4, 6, "#cbd8eb"); px(123, 190, 2, 2, "#ff637d"); // sparkler bundle 3
    px(103, 198, 30, 3, "#8a5230"); px(107, 203, 22, 3, "#14573e"); px(116, 202, 4, 4, "#d92b44");
    for (let sx = 101; sx < 135; sx += 5) px(sx, 181, 5, 6, ((sx - 101) / 5) % 2 === 0 ? "#c93448" : "#fff2dc");
    px(100, 179, 36, 3, "#e8f4ff");
    drawSoftGlow(118, 190, 15, "rgba(255, 226, 130, 0.36)");

    // Aglaya's Ornate Carved Wooden Circular Waltz Bandstand with Glowing Perimeter Lanterns! (cx = 696, cy = 222)
    for (let dy = -16; dy <= 16; dy++) {
      const span = Math.round(37 * Math.sqrt(Math.max(0, 1 - (dy / 16) ** 2)));
      px(696 - span, 224 + dy, span * 2, 1, "#2b1912");
    }
    for (let dy = -14; dy <= 14; dy++) {
      const span = Math.round(35 * Math.sqrt(Math.max(0, 1 - (dy / 14) ** 2)));
      const plankCol = Math.abs(dy) > 12 ? "#c99642" : (dy % 3 === 0 ? "#543222" : "#6e432e");
      px(696 - span, 222 + dy, span * 2, 1, plankCol);
    }
    // Glowing miniature festive railing lanterns around the waltz floor!
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      const lx0 = Math.round(696 + Math.cos(ang) * 34);
      const ly0 = Math.round(222 + Math.sin(ang) * 14);
      px(lx0 - 1, ly0 - 7, 2, 7, "#3a2218");
      px(lx0 - 1, ly0 - 9, 3, 3, a % 2 === 0 ? PAL.gold : "#ff6b81");
      drawSoftGlow(lx0, ly0 - 8, 7, "rgba(255, 218, 128, 0.24)");
    }

    // Tree Lights Switch Pedestal (x = 318, y = 250)
    px(312, 236, 12, 16, "#38222a"); px(314, 238, 8, 12, "#593542");
    px(317, 231, 2, 6, PAL.gold); px(315, 229, 6, 4, treeLit ? "#5cf08c" : "#ff5268");
    drawSoftGlow(318, 231, 10, treeLit ? "rgba(92, 240, 140, 0.36)" : "rgba(255, 82, 104, 0.30)");

    // 2D Snow Footprints behind both players!
    for (const fp of footprints) {
      const a = Math.max(0.1, (fp.life / fp.maxLife) * 0.55);
      px(fp.x - 1, fp.y, 3, 2, `rgba(116, 148, 188, ${a.toFixed(2)})`);
    }

    // 3. Y-DEPTH SORTED RENDER QUEUE (Tree, Ice Sculptures, Candy Posts, 6 Braziers, 3 Overflowing Iso Tables, ALL 15 Friends & Players!)
    const renderables = [
      { y: 242, draw: () => drawMonumentalTree(R, 410, 242, treeLit, q, t) },
      { y: 248, draw: () => drawCat(R, 433, 243, t, false) },

      // Shimmering Ice Swan Sculptures flanking the Giant Tree!
      { y: 234, draw: () => drawIceSculpture(R, 294, 234, false, t) },
      { y: 234, draw: () => drawIceSculpture(R, 526, 234, true, t) },

      // Two Cheerful Smiling Holiday Snowmen with Scarves & Top Hats welcoming guests to the Square!
      { y: 374, draw: () => {
        for (const sx of [324, 496]) {
          px(sx - 6, 372, 12, 3, "rgba(26, 46, 82, 0.22)");
          px(sx - 5, 363, 10, 9, "#e8f4ff"); px(sx - 4, 364, 8, 7, "#ffffff");
          px(sx - 4, 356, 8, 7, "#e8f4ff"); px(sx - 3, 357, 6, 5, "#ffffff");
          px(sx - 4, 362, 8, 2, sx < 400 ? "#d92b44" : "#2884c9"); px(sx + 2, 364, 2, 3, sx < 400 ? "#d92b44" : "#2884c9"); // scarf
          px(sx - 3, 351, 6, 5, "#1c2438"); px(sx - 5, 355, 10, 2, "#1c2438"); px(sx - 3, 354, 6, 1, PAL.gold); // top hat
          px(sx - 2, 358, 1, 1, PAL.ink); px(sx + 1, 358, 1, 1, PAL.ink); px(sx, 359, 3, 1, "#ff8820"); // eyes & carrot
          px(sx, 366, 1, 1, PAL.ink); px(sx, 369, 1, 1, PAL.ink); // coal buttons
        }
      }},
      // Candy-Cane Festive Posts flanking the South Plaza Entrance & Tables!
      { y: 422, draw: () => drawCandyPost(R, 344, 422) },
      { y: 422, draw: () => drawCandyPost(R, 476, 422) },
      { y: 266, draw: () => drawCandyPost(R, 122, 266) },
      { y: 266, draw: () => drawCandyPost(R, 698, 266) },

      // 6 Crackling Wrought-Iron Fire Braziers
      { y: 214, draw: () => drawBrazier(R, 276, 214, t) },
      { y: 214, draw: () => drawBrazier(R, 544, 214, t) },
      { y: 396, draw: () => drawBrazier(R, 276, 396, t) },
      { y: 396, draw: () => drawBrazier(R, 544, 396, t) },
      { y: 356, draw: () => drawBrazier(R, 114, 356, t) },
      { y: 356, draw: () => drawBrazier(R, 706, 356, t) },

      // Shimmering Crystalline Ice Star Sculptures on Pedestals!
      { y: 250, draw: () => drawIceStarPedestal(R, 226, 250, t) },
      { y: 250, draw: () => drawIceStarPedestal(R, 594, 250, t) },

      // Cozy Oak Hot-Cocoa / Mulled-Wine Barrels flanking the Central Banquet Island!
      { y: 344, draw: () => drawCocoaBarrel(R, 334, 344, t) },
      { y: 344, draw: () => drawCocoaBarrel(R, 486, 344, t) },

      // Festive Snow-Capped Park Benches with Plaid Blankets!
      { y: 396, draw: () => drawFestiveBench(R, 132, 396) },
      { y: 396, draw: () => drawFestiveBench(R, 688, 396) },

      // AUTHENTIC 1-TO-1 TRAIN POLAR BEAR POTAP SEATED PROPERLY ON A CARVED WOODEN CHAIR IN FRONT OF THE RIGHT TABLE!
      { y: 360, draw: () => {
        // Soft snow shadow under chair & Potap
        px(598, 355, 29, 4, "rgba(30, 50, 86, 0.26)");
        // Tall carved wooden dining chair backrest behind Potap's back (right side since Potap faces left!)
        px(617, 323, 9, 25, PAL.ink);
        px(618, 324, 7, 23, "#5c331c");
        px(619, 325, 5, 19, "#7d482a");
        px(617, 321, 9, 3, PAL.gold); // golden carved chair finial!
        // Plush crimson velvet seat cushion & carved wooden legs standing firmly on the snow
        px(600, 344, 26, 6, PAL.ink);
        px(601, 345, 24, 4, "#b8243c");
        px(601, 348, 24, 1, PAL.gold); // gold trim along seat
        px(602, 350, 3, 8, "#3d2112"); px(621, 350, 3, 8, "#3d2112"); // sturdy chair legs
        // Authentic 1-to-1 Polar Bear Potap from the train (head at y=322, seated cleanly on cushion y=345, paws dangling at y=351!)
        drawPotapTailDeck(R, 610, 322, t, true);
      } },

      // THREE OVERFLOWING ISOMETRIC BANQUET TABLES!
      { y: 318, draw: () => drawIsoTable(R, 214, 314, +1, t) },
      { y: 338, draw: () => drawIsoTable(R, 410, 330,  0, t) },
      { y: 318, draw: () => drawIsoTable(R, 606, 314, -1, t) },

      // ALL 15 BELOVED COMPANIONS (Authentic 1-to-1 Imbir & Boris!)
      { y: 236, draw: () => drawAglaya(R, 712, 236, t, { withOrgan: true, playing: true, flip: true }) },
      { y: 278, draw: () => drawActorHedgehog(R, 344, 278, t, { flip: false }) },
      { y: 292, draw: () => drawImbir(R, 152, 292, t, false) }, // Authentic 1-to-1 Gingerbread Baker Imbir!
      { y: 348, draw: () => drawPlyukh(R, 176, 348, t, false) },
      { y: 356, draw: () => drawBorisStanding(R, 272, 356, t, false) }, // Authentic 1-to-1 Train Boris!
      { y: 364, draw: () => drawYuzu(R, 304, 364, t, { inBath: false, hasMandarin: true, flip: true }) },
      { y: 292, draw: () => drawLumen(R, 666, 292, t, { flip: true }) },
      { y: 344, draw: () => drawArkady(R, 658, 344, t, { flip: true, excited: true }) },
      { y: 356, draw: () => drawNyusha(R, 558, 356, t, true) },
      { y: 364, draw: () => drawBulk(R, 526, 364, t, true) },
      { y: 404, draw: () => drawBarnabas(R, 578, 404, t, { flip: true, blowingBubble: true }) },
      { y: 392, draw: () => drawShkiper(R, 592, 392, t, { flip: true, flapping: true }) },
    ];

    for (const pl of players) {
      renderables.push({
        y: pl.y,
        draw: () => {
          drawPlayer(R, pl, t, 0);
        },
      });
    }
    renderables.sort((a, b) => a.y - b.y);
    for (const item of renderables) item.draw();

    // OVERHEAD SWOOPING FAIRY-LIGHT & PENNANT GARLANDS strung HIGH between lamppost tops & the Giant Tree Star!
    drawPlazaGarland(px, 84, 258, 224, 162, 14, t);
    drawPlazaGarland(px, 224, 162, 410, 78, 14, t);
    drawPlazaGarland(px, 410, 78, 596, 162, 14, t);
    drawPlazaGarland(px, 224, 162, 596, 162, 18, t);
    drawPlazaGarland(px, 596, 162, 736, 258, 14, t);
    drawPlazaGarland(px, 84, 258, 182, 382, 12, t);
    drawPlazaGarland(px, 736, 258, 638, 382, 12, t);
    drawPlazaGarland(px, 182, 382, 372, 424, 10, t);
    drawPlazaGarland(px, 448, 424, 638, 382, 10, t);

    // GRAND CARVED FESTIVE SOUTH ENTRANCE ARCH with Evergreen Boughs, Velvet Bow, Golden Bells & Pillar Lanterns!
    px(368, 434, 10, 36, "#2c1a12"); px(370, 435, 6, 34, "#5c341d"); px(367, 432, 12, 3, PAL.gold);
    px(442, 434, 10, 36, "#2c1a12"); px(444, 435, 6, 34, "#5c341d"); px(441, 432, 12, 3, PAL.gold);
    // Warm lanterns crowning both arch pillars
    for (const ax of [373, 447]) {
      px(ax - 3, 423, 7, 9, "#1c263b"); px(ax - 2, 425, 5, 6, "#ffd570"); px(ax - 3, 421, 7, 2, "#e8f4ff");
      drawSoftGlow(ax, 427, 13, "rgba(255, 214, 120, 0.34)");
    }
    // Lush arched pine garland beam + snow cap
    px(370, 426, 80, 10, "#0f4232"); px(372, 427, 76, 7, "#1a664c"); px(372, 424, 76, 3, "#e8f4ff");
    // Big crimson velvet bow & swaying golden bells in the center of the arch!
    px(403, 427, 14, 7, "#c9243d"); px(408, 428, 4, 5, PAL.gold);
    px(405, 434, 3, 5, "#c9243d"); px(412, 434, 3, 5, "#c9243d");
    const bellSway = Math.round(Math.sin(t * 2.5));
    px(391 + bellSway, 436, 4, 4, PAL.gold); px(392 + bellSway, 440, 2, 1, "#fff2dc");
    px(425 - bellSway, 436, 4, 4, PAL.gold); px(426 - bellSway, 440, 2, 1, "#fff2dc");
    for (let gx = 376; gx <= 444; gx += 7) {
      const bcol = ((Math.floor(gx / 7) + Math.floor(t * 2.5)) % 3 === 0) ? "#ff637d" : (((Math.floor(gx / 7)) % 2 === 0) ? PAL.gold : "#6be0ff");
      px(gx, 433, 2, 2, bcol);
    }

    // Magical drifting golden winter-holiday firefly sparkles floating gently across the plaza!
    for (let sp = 0; sp < 26; sp++) {
      const spx0 = (sp * 37 + Math.sin(t * 0.7 + sp) * 14 + WORLD_W) % WORLD_W;
      const spy0 = 165 + ((sp * 29 + Math.floor(t * 6)) % 285);
      if (Math.sin(t * 3.2 + sp * 1.7) > 0.25) {
        px(Math.floor(spx0), Math.floor(spy0), 2, 2, sp % 3 === 0 ? "#fff5c4" : PAL.gold);
      }
    }

    // Particles & Dense 3-Layer Screen-Space Snowfall!
    for (const p of fx) px(p.x, p.y, 2, 2, p.col);
    for (const s of snow) {
      if (s.layer === 0) spx(s.x, s.y, 1, 1, "rgba(215, 235, 255, 0.55)");
      else if (s.layer === 1) spx(s.x, s.y, 1, 1, "#ffffff");
      else spx(s.x, s.y, 2, 2, "#ffffff");
    }

    const near = showHint ? getNearestSpot(players[activeIdx]) : null;
    if (near && spots[near]) {
      const sp = spots[near];
      const hy = sp.y - 34 + Math.floor(Math.sin(t * 5) * 2);
      px(sp.x - 6, hy, 12, 10, PAL.ink); px(sp.x - 5, hy + 1, 10, 8, PAL.gold);
      px(sp.x - 2, hy + 3, 4, 1, PAL.ink); px(sp.x - 2, hy + 5, 3, 1, PAL.ink);
      px(sp.x - 2, hy + 7, 4, 1, PAL.ink); px(sp.x - 2, hy + 3, 1, 5, PAL.ink);
    }
  }

  return {
    WORLD_W, WORLD_H, worldWidth: WORLD_W, worldHeight: WORLD_H,
    clampWalkable, getNearestSpot, isLocked, toggleSparklers, toggleWaltz,
    resetActivities, spawnBurst, getNpcHitboxes: () => Object.entries(spots).filter(([k]) => !['exitSouth','giantTree','treeSwitch','feastLeft','feastCenter','feastRight','sparklerStand'].includes(k)).map(([k, s]) => ({ key: k, x: s.x, y: s.y - 12, r: 13 })), update, draw,
  };
}
