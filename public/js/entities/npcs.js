import { PAL } from "../core/palette.js";

// ===== CONDUCTOR TIMOFEY (CUTE 3/4-LEFT BADGER WITH LANTERN & ROUND GLASSES) =====
export function drawTimofey(R, x, y, t, liftLantern = false) {
  const { px, drawMatrix } = R;
  const breath = Math.sin(t * 2.2) > 0.65 ? 1 : 0;
  const sway = Math.sin(t * 2.6) > 0.5 ? 1 : 0;
  const rx = Math.floor(x);
  const ry = Math.floor(y);

  const lanX = rx - 1;
  const lanY = ry + (liftLantern ? 15 : 17) + breath;

  // Soft warm lantern halo
  px(lanX - 4, lanY - 3, 15, 15, "rgba(255, 217, 120, 0.14)");
  px(lanX - 1, lanY, 9, 9, "rgba(255, 217, 120, 0.26)");

  const timofeyBase = [
    ".......kkkkkkkk.......",
    "......kbbbbbbbbk......",
    "......kbbgbbbbbkk.....",
    ".....kbbgggggbbbbk....",
    "....kkkkkkkkkkkkkk....",
    "....kbbbbbbbbkkssk....",
    ".....kkdwwwdddksk.....",
    "....kkkdwwwdddkkk.....",
    "...koOkddwwwkoOkwk....",
    "...kOOkkwwwkkOOkwk....",
    "...kkkkwwwwwkkkkswk...",
    "....kwwwwwkwwwwssk....",
    ".....kwwwwwwwwkk......",
    "......kkkkkkkkk.......",
    "......kbbwkbBbbkk.....",
    ".....kbbbkbbbbbbbk....",
    ".....kbbbkbbbbbbbk....",
    ".....kbbbgbbbbbbbk....",
    ".....kbbbbbbbbbbbk....",
    ".....kbbbgbbbbbbbk....",
    ".....kbbbbbbbbbbbk....",
    ".....kBBBBkBBBBkrk....",
    ".....kBBBBkBBBBkrrk...",
    "......kkkk..kkkkkk....",
    "......kDDk..kDDk......",
    ".....kDDDk.kDDDk......",
    ".....kkkkk.kkkkk......",
  ];

  const armMat = liftLantern
    ? [
        "..kk...",
        ".krrkk.",
        ".krrbbk",
        "..kkkk.",
      ]
    : [
        "..kk...",
        ".krrkkk",
        ".krrbbk",
        "..kkkk.",
      ];

  const lanternMat = [
    "..kkk..",
    ".kmmmk.",
    "kmmgmmk",
    "kmggcmk",
    "kmgccmk",
    "kmggcmk",
    "kmmmmmk",
    ".kkkkk.",
  ];

  const map = {
    k: PAL.ink,
    b: PAL.navyCoat1,
    B: PAL.navyCoat0,
    D: "#0f182e",
    g: PAL.gold,
    c: PAL.cream,
    w: "#f7f3ea",
    s: "#c9c2c6",
    d: "#47404e",
    r: PAL.rac1,
    o: PAL.snowMist,
    O: PAL.snowCrisp,
    m: PAL.wood2,
  };

  drawMatrix(timofeyBase, rx, ry + breath, map);
  drawMatrix(armMat, rx, ry + (liftLantern ? 12 : 14) + breath, map);
  drawMatrix(lanternMat, lanX + (sway ? 0 : 0), lanY, map);
}

// ===== ORIGINAL BORIS THE REINDEER (WITH 3-STAGE REACH/SIP ANIMATION & BLINK) =====
export const BORIS_X = 63;
export const BORIS_Y = 70;

function drawBorisMug(px, x, y, tilted = false) {
  const rx = Math.floor(x), ry = Math.floor(y);
  px(rx - 1, ry + 2, 1, 2, PAL.ink);
  px(rx, ry, 6, 6, PAL.ink);
  px(rx + 1, ry + 1, 4, 4, PAL.cream);
  px(rx + 1, ry + 1, tilted ? 3 : 4, tilted ? 2 : 1, PAL.cocoa);
}

export function drawBoris(R, boris, sy) {
  const { px, drawMatrix } = R;
  const bx = BORIS_X;
  const by = BORIS_Y + sy;
  const st = boris.state;
  const blink = boris.blinkT < 0.14;

  drawMatrix([
    "..a...a...a..a..",
    "..a..a.....a.a..",
    "...aa.......aa..",
    "....a.......a...",
    "....a.......a...",
  ], bx + 4, by, { a: PAL.antler });

  drawMatrix([
    ".kk..kkkkkkk..kk..",
    "kddkkdDDDDDdkkddk.",
    ".kkkddDDDDDDdkkk..",
    "...kddDDDDDDdk....",
    "...kddDedDDDdkk...",
    "...kddDedDDDdllk..",
    "...kddddDDDDdllkk.",
    "....kddddddddllk..",
    ".....kddddddddk...",
  ], bx + 3, by + 5, {
    k: PAL.ink, d: PAL.deer1, D: PAL.deer2, l: PAL.deerLight,
    e: (st === "sip" || blink) ? PAL.deer0 : PAL.ink
  });
  px(bx + 18, by + 10, 2, 2, PAL.ink);
  if (st === "sip") {
    px(bx + 10, by + 10, 1, 1, PAL.ink);
    px(bx + 11, by + 9, 1, 1, PAL.ink);
    px(bx + 12, by + 10, 1, 1, PAL.ink);
  }

  drawMatrix([
    "....krrrrrrrrrk...",
    "...krrbrrbrrbrrk..",
    "..krrbrrbrrbrrbrk.",
    "..krrrrrrrrrrrk...",
    ".krrwrrrrrrwrrrk..",
    ".krrrrrwwrrrrrrk..",
    ".krrwrrrrrrwrrrk..",
    ".krrrrrrrrrrrrrk..",
    ".krrbrrrrrrrbrrk..",
    "..krrrrrrrrrrrk...",
    "..kkkkkkkkkkkkk...",
  ], bx + 2, by + 14, { k: PAL.ink, r: PAL.berry1, b: PAL.berry0, w: PAL.cream });

  px(bx + 1, by + 23, 3, 3, PAL.cream);
  px(bx + 1, by + 22, 2, 1, PAL.ink);
  drawMatrix([
    "...kkkkkkkkkkk...",
    "..kddDDDDDddddk..",
    ".kdDDDDDDDdddddk.",
    ".kdddddddddddddk.",
    "..kddd0000kddddk.",
    "...kkkkkkk.kdddk.",
    "...........k000k.",
    "...........kdddk.",
    "...........kkkkk.",
  ], bx + 4, by + 24, { k: PAL.ink, d: PAL.deer1, D: PAL.deer2, "0": PAL.deer0 });
}

export function drawBorisArmAndMug(R, boris, sy) {
  const { px, drawMatrix } = R;
  const bx = BORIS_X, by = BORIS_Y + sy;
  const st = boris.state;
  if (st === "idle") {
    px(bx + 12, by + 19, 8, 4, PAL.ink);
    px(bx + 12, by + 20, 7, 2, PAL.berry1);
    px(bx + 19, by + 20, 2, 2, PAL.deer0);
    drawBorisMug(px, 90, 85 + sy, false);
  } else if (st === "reach") {
    px(bx + 12, by + 19, 13, 4, PAL.ink);
    px(bx + 12, by + 20, 11, 2, PAL.berry1);
    px(bx + 23, by + 20, 2, 2, PAL.deer0);
    drawBorisMug(px, 89, 84 + sy, false);
  } else if (st === "sip") {
    // Unified rounded-elbow sleeve matrix (zero stray corner pixels!)
    const sipArm = [
      ".....kk..",
      "....k00k.",
      "....krrk.",
      "....krrk.",
      "....krrk.",
      "....krrk.",
      "kkkkkrrk.",
      "rrrrrrrk.",
      "rrrrrrk..",
      "kkkkkk...",
    ];
    drawMatrix(sipArm, bx + 12, by + 12, { k: PAL.ink, r: PAL.berry1, "0": PAL.deer0 });
    drawBorisMug(px, bx + 19, by + 10, true);
  }
}

// ===== ORIGINAL SHURIK THE RACCOON BARISTA (4-FRAME POLISH + TAIL WAG + CAP) =====
export function drawShurik(R, shurik, t, sy) {
  const { px, drawMatrix } = R;
  const sx = 310, sy0 = 73 + sy;
  const frame = Math.floor(t * 5.0) % 4;

  drawMatrix([
    "..kkk........kkk..",
    ".kgggk......kgggk.",
    ".kgwgkkkkkkkkwgwk.",
    ".kggggggggggggggk.",
    "kggdddggwwggdddggk",
    "kgdwddggwwggddwdgk",
    "kggdddggwwggdddggk",
    "kggggwwwwwwwwggggk",
    ".kgggwwwkkwwwgggk.",
    "..kgggwwwwwwgggk..",
    "...kkkkkkkkkkkk...",
  ], sx + 2, sy0 + 2, { k: PAL.ink, g: PAL.rac1, d: PAL.rac0, w: PAL.rac2 });
  px(sx + 7, sy0 + 2, 8, 3, PAL.ink);
  px(sx + 8, sy0 + 3, 6, 1, PAL.berry1);
  px(sx + 9, sy0 + 2, 4, 1, PAL.berry2);

  drawMatrix([
    "...kkkkkkkkkkkk...",
    "..kwwwddddddwwwk..",
    ".kwwwddwddwddwwwk.",
    ".kwwwddwddwddwwwk.",
    ".kwwwddwddwddwwwk.",
    ".kwwwddwddwddwwwk.",
    ".kwwwddwddwddwwwk.",
    ".kwwwddwddwddwwwk.",
    ".kwwwddwddwddwwwk.",
    ".kwwwddwddwddwwwk.",
  ], sx + 2, sy0 + 13, { k: PAL.ink, w: PAL.cream, d: PAL.rac0 });

  const wag = (frame === 1 || frame === 2) ? 1 : 0;
  px(sx + 20, sy0 + 16 + wag, 6, 6, PAL.ink);
  px(sx + 21, sy0 + 17 + wag, 4, 4, PAL.rac1);
  px(sx + 22, sy0 + 17 + wag, 1, 4, PAL.rac0);
  px(sx + 24, sy0 + 17 + wag, 1, 4, PAL.rac0);

  const gx = sx + 7, gy = sy0 + 13;
  px(gx, gy, 6, 8, PAL.ink);
  px(gx + 1, gy + 1, 4, 6, PAL.snowCrisp);
  px(gx + 2, gy + 1, 1, 5, PAL.cream);
  const offsets = [[0, 0], [2, 1], [1, 2], [-1, 1]];
  const [ox, oy] = offsets[frame];
  px(gx + 1 + ox, gy + 1 + oy, 6, 4, PAL.ink);
  px(gx + 2 + ox, gy + 2 + oy, 4, 2, PAL.cream);
  px(gx + 5 + ox, gy + 3 + oy, 3, 3, PAL.rac0);
  if (shurik.glintFrame > 0) {
    px(gx + 1, gy - 2, 1, 3, PAL.cream);
    px(gx, gy - 1, 3, 1, PAL.cream);
  }
}

// =========================================================================
// CHAPTER 2 CAST: PENGUIN PLYUKH, FOX AGLAYA (+ BARREL ORGAN), 3 SPARROWS
// =========================================================================

// Cute penguin feet wiggling straight out of a puffy snowdrift!
export function drawPlyukhStuck(R, x, y, t) {
  const { px, drawMatrix } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const wigL = Math.sin(t * 5.2) > 0.35 ? -1 : 0;
  const wigR = Math.sin(t * 5.2 + 2.4) > 0.35 ? -1 : 0;

  // Ground shadow
  px(rx - 14, ry + 11, 28, 3, "rgba(18, 28, 52, 0.38)");

  // Wiggling orange penguin feet sticking up above snowdrift
  const foot = [
    ".k.k.k.",
    "kOOkOOk",
    "kOOOOOk",
    ".koook.",
    "..kkk..",
  ];
  drawMatrix(foot, rx - 9, ry - 5 + wigL, { k: PAL.ink, O: PAL.tangerine, o: PAL.fox1 });
  drawMatrix(foot, rx + 2, ry - 5 + wigR, { k: PAL.ink, O: PAL.tangerine, o: PAL.fox1 });

  // Rounded dark penguin bottom tucked into snow
  drawMatrix([
    "....kkkkkkkk....",
    "..kkbbbbbbbbkk..",
    ".kbbBBbbbbBBbbk.",
    ".kbbbbbbbbbbbbk.",
  ], rx - 8, ry - 1, { k: PAL.ink, b: PAL.navyCoat1, B: PAL.winter1 });

  // Layered puffy snowdrift around him
  drawMatrix([
    "......kkkkkkkkkk......",
    "....kksssssssssskk....",
    "..kkssWWWWWWWWWWsskk..",
    ".kssWWWWWssssWWWWWssk.",
    "kssWWWWssmmmmssWWWWssk",
    "kssWWWsmmmmmmmmWWWWssk",
    "kmmmmmmmmmmmmmmmmmmmmk",
    ".kkkkkkkkkkkkkkkkkkkk.",
  ], rx - 11, ry + 2, {
    k: "#496991", W: "#ffffff", s: PAL.snowCrisp, m: PAL.snowMist,
  });
}

// Full-body polite Penguin Plyukh in crisp red bow tie!
export function drawPlyukh(R, x, y, t, flip = false) {
  const { px, drawMatrix } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const bob = Math.sin(t * 2.8) > 0.65 ? 1 : 0;
  const blink = (t % 4.2) < 0.14;

  px(rx - 7, ry + 20, 14, 2, "rgba(18, 9, 14, 0.38)");

  const plyukhMat = [
    ".....kkkkkkkk.....",
    "...kkddddddddkk...",
    "..kddDDDDDDDDddk..",
    "..kdDwwwwwwwwDdk..",
    ".kddwwwewwwewwddk.",
    ".kddwpweoowepwddk.",
    ".kddwwwwoowwwwddk.",
    "..kddwwwwwwwwddk..",
    ".kddkrrkGGkrrkddk.",
    "kdddkrkkGGkkrkdddk",
    "kdddkwwwwwwwwkdddk",
    "kdddkwwwwwwwwkdddk",
    "kdddkwwwwwwwwkdddk",
    ".kddkwwwwwwwwkddk.",
    "..kddwwwwwwwwddk..",
    "...kkddddddddkk...",
    "....koookkoook....",
    "....kkkk..kkkk....",
  ];
  drawMatrix(plyukhMat, rx - 9, ry + 3 + bob, {
    k: PAL.ink, d: "#1c2438", D: "#334263",
    w: "#ffffff", e: blink ? "#d8e4f0" : "#12101a",
    p: "#f48fa0", o: "#f28c28",
    r: "#d92b3a", G: PAL.gold,
  }, flip);

  // Crisp bright eye sparkles so his face reads super clearly!
  // Crisp 2px dark eyes with tiny upper-left gleam
  if (!blink) {
    px(rx - 3, ry + 6 + bob, 1, 1, "#ffffff");
    px(rx + 1, ry + 6 + bob, 1, 1, "#ffffff");
  }
}


export function drawBarrelOrgan(R, x, y, t, playing = false) {
  const { px } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  // Wooden street-organ legs & carved cabinet
  px(rx + 2, ry + 11, 2, 7, PAL.ink);
  px(rx + 10, ry + 11, 2, 7, PAL.ink);
  px(rx, ry, 14, 12, PAL.ink);
  px(rx + 1, ry + 1, 12, 10, PAL.wood2);
  px(rx + 2, ry + 2, 10, 4, PAL.wood3);
  // Brass organ pipes & crank handle
  for (let i = 0; i < 4; i++) px(rx + 3 + i * 2, ry + 2, 1, 4, PAL.gold);
  px(rx + 2, ry + 7, 10, 3, PAL.berry1);
  const crank = playing ? Math.round(Math.sin(t * 10) * 2) : 0;
  px(rx + 14, ry + 4 + crank, 3, 2, PAL.gold);
  if (playing) {
    const ny = Math.floor((t * 8) % 8);
    px(rx + 5, ry - 3 - ny, 2, 2, PAL.gold);
    px(rx + 9, ry - 6 - ((ny + 4) % 8), 2, 2, PAL.cream);
  }
}

export function drawAglaya(R, x, y, t, { withOrgan = true, playing = false, flip = false } = {}) {
  const { px, drawMatrix } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const bob = Math.sin(t * 2.5) > 0.68 ? 1 : 0;
  const blink = (t % 3.9) < 0.14;
  const tailWag = Math.sin(t * 3.4) > 0.2 ? 1 : 0;

  if (withOrgan) {
    drawBarrelOrgan(R, flip ? rx + 11 : rx - 24, ry + 7, t, playing);
  }

  px(rx - 8, ry + 26, 16, 2, "rgba(18, 12, 24, 0.42)");

  // Lush fluffy white-tipped fox tail
  const tailMat = [
    "....kkkkk.",
    "..kkwwwwwk",
    ".kffwwwwwk",
    "kfffffwwwk",
    "kfffffffk.",
    ".kfffffk..",
    "..kkkkk...",
  ];
  drawMatrix(tailMat, flip ? rx - 15 : rx + 6, ry + 15 + tailWag, {
    k: PAL.ink, f: PAL.fox1, w: PAL.cream,
  }, flip);

  // Graceful feminine fox head (wider-set eyes with delicate eyelashes & blush) + flared winter skirt
  const foxMat = [
    ".kkk........kkk...",
    "kddkk......kkddk..",
    "kdffkkkkkkkkffdk..",
    ".kfffFFFFFFfffk...",
    ".kffFFFFFFFFffk...",
    "kfkFeFFFFFFeFkfk..",
    "kffbeFFFFFFebffk..",
    ".kwwwwfkkfwwwwk...",
    "..kwwwwwwwwwwk....",
    "...kkkkkkkkkk.....",
    "..kggGGggGGggkk...",
    "..kGGggGGggGGggk..",
    "...kkkkwwkkkkggk..",
    "...kffFwwFffkGGk..",
    "...kffFwwFffkkk...",
    "..krrRrrrrRrrk....",
    "..krrrRrrRrrrk....",
    ".krrrrRrrRrrrrk...",
    ".kwwwwwwwwwwwwk...",
    "..kkkkkkkkkkkk....",
    "....kdd..ddk......",
    "....kdd..ddk......",
    "....kkk..kkk......",
  ];
  drawMatrix(foxMat, rx - 8, ry + 3 + bob, {
    k: PAL.ink,
    d: PAL.fox0,
    f: PAL.fox1,
    F: PAL.fox2,
    w: PAL.cream,
    e: blink ? PAL.fox0 : PAL.ink,
    b: PAL.blush,
    g: PAL.emerald1,
    G: PAL.gold,
    r: PAL.berry1,
    R: PAL.berry2,
  }, flip);

  // Clean eye sparkle aligned on the wider-set pupils (cols 4 and 11 -> rx-4 and rx+3)
  if (!blink) {
    px(flip ? rx - 4 : rx - 4, ry + 8 + bob, 1, 1, "#ffffff");
    px(flip ? rx + 3 : rx + 3, ry + 8 + bob, 1, 1, "#ffffff");
  }
}

// Plump fairytale sparrows in tiny winter knit hats (Boss, Chik, Chirik)
export function drawSparrow(R, x, y, t, variant = "boss", hasNote = false, flip = false) {
  const { px, drawMatrix } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const hop = Math.abs(Math.sin(t * (variant === "boss" ? 3.2 : 4.6))) > 0.88 ? -2 : 0;

  px(rx - 5, ry + 13, 10, 2, "rgba(18, 28, 52, 0.35)");

  const hatCols = variant === "boss"
    ? { h: PAL.berry2, H: PAL.berry0, p: PAL.cream }
    : (variant === "chik"
      ? { h: PAL.emerald2, H: PAL.emerald0, p: PAL.gold }
      : { h: PAL.winter1, H: PAL.winter0, p: PAL.cream });

  const sparrowMat = [
    ".....kkk......",
    "....kpppk.....",
    "...khhhhhk....",
    "..khHhhhHhk...",
    "..kpppppppk...",
    "..kbbbbbbbk...",
    ".kbbBbbbBbbk..",
    "kbbbBbwkbbbok.",
    "kbbwwbbbbbbook",
    "kbbwwwwwwbbook",
    ".kwwwwwwwwwwk.",
    "..kwwwwwwwwk..",
    "...kkkkkkkk...",
    "....k....k....",
    "...kkk..kkk...",
  ];
  drawMatrix(sparrowMat, rx - 7, ry - 1 + hop, {
    k: PAL.ink,
    h: hatCols.h,
    H: hatCols.H,
    p: hatCols.p,
    b: PAL.wood2,
    B: PAL.wood3,
    w: PAL.cream,
    o: PAL.tangerine,
  }, flip);

  // Cute rosy blush dot
  px(flip ? rx - 3 : rx + 3, ry + 8 + hop, 1, 1, PAL.blush);

  // Glowing music sheet held by the sparrow!
  if (hasNote) {
    const nx = flip ? rx - 13 : rx + 7;
    const ny = ry + 3 + hop + (Math.sin(t * 5) > 0 ? 0 : 1);
    if (R.drawSoftGlow) R.drawSoftGlow(nx + 3, ny + 3, 7, "rgba(255, 240, 180, 0.24)");
    px(nx, ny, 6, 7, PAL.ink);
    px(nx + 1, ny + 1, 4, 5, PAL.cream);
    px(nx + 2, ny + 2, 1, 3, PAL.wood1);
    px(nx + 3, ny + 2, 1, 1, PAL.wood1);
    px(nx + 1, ny + 4, 2, 1, PAL.wood1);
  }
}

// Sparkling Ice Bell ornament for the train Christmas tree!
export function drawIceBell(R, x, y, t) {
  const { px, drawMatrix } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const glint = Math.sin(t * 4.2) > 0.6;
  drawMatrix([
    "..kgkgk..",
    ".kggGggk.",
    "..kibik..",
    ".kiIbbik.",
    ".kiIbBik.",
    "kiIIbbBik",
    "kiiiiiiik",
    ".kkkIkkk.",
  ], rx - 4, ry - 4, {
    k: PAL.ink, g: PAL.amber, G: PAL.gold,
    i: PAL.ice0, I: PAL.ice2, b: PAL.ice1, B: "#ffffff",
  });
  if (glint) {
    px(rx - 3, ry - 2, 1, 1, "#ffffff");
    px(rx + 3, ry + 1, 1, 1, PAL.ice2);
  }
}

// Glowing paper sky lantern floating up into the starry night!
export function drawSkyLantern(R, x, y, t) {
  const { px, drawMatrix } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const pulse = 0.14 + Math.sin(t * 5 + rx) * 0.04;
  if (R.drawSoftGlow) { R.drawSoftGlow(rx + 2, ry + 3, 11, `rgba(255, 196, 98, ${(pulse * 0.85).toFixed(2)})`); R.drawSoftGlow(rx + 2, ry + 3, 6, "rgba(255, 232, 150, 0.22)"); }
  drawMatrix([
    ".kkkkk.",
    "koOOook",
    "kOggGOk",
    "kOgCCOk",
    "kOggGOk",
    ".kOOOk.",
    "..kkk..",
  ], rx - 1, ry, {
    k: PAL.wood1, o: PAL.fox1, O: PAL.amber, g: PAL.gold, G: PAL.gold, C: PAL.cream,
  });
}

// =========================================================================
// CHAPTER 3 CAST: POLAR BEAR POTAP (ARMCHAIR & TAIL-DECK) + MINI LIGHTHOUSE
// =========================================================================

// Big, super-cute huggable Polar Bear Potap (~34x40px) in starry navy pajamas & plaid shawl in his plush red wingback armchair!
export function drawPotapArmchair(R, x, y, t, awake = false) {
  const { px, drawMatrix } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const breath = Math.sin(t * 1.8) > 0.5 ? 1 : 0;
  const blink = !awake || (t % 4.6) < 0.16;

  px(rx - 20, ry + 38, 40, 3, "rgba(18, 10, 16, 0.45)");

  // Tall plush crimson wingback armchair behind Potap
  px(rx - 18, ry + 6, 36, 32, PAL.ink);
  px(rx - 17, ry + 7, 34, 30, PAL.berry0);
  px(rx - 15, ry + 8, 30, 20, PAL.berry1);
  // Subtle tufted backrest highlights
  px(rx - 12, ry + 11, 2, 2, PAL.berry0);
  px(rx + 10, ry + 11, 2, 2, PAL.berry0);
  // Rounded padded armrests & wooden feet
  px(rx - 20, ry + 22, 7, 15, PAL.ink);
  px(rx - 19, ry + 23, 5, 13, PAL.berry2);
  px(rx - 19, ry + 23, 5, 2, PAL.cream);
  px(rx + 13, ry + 22, 7, 15, PAL.ink);
  px(rx + 14, ry + 23, 5, 13, PAL.berry2);
  px(rx + 14, ry + 23, 5, 2, PAL.cream);
  px(rx - 16, ry + 37, 4, 3, PAL.wood1);
  px(rx + 12, ry + 37, 4, 3, PAL.wood1);

  // Big soft round white polar bear head (18x13px) with round ears, shiny eyes, rosy cheeks & cute snout!
  const headMat = [
    "..kkk........kkk..",
    ".kwswkkkkkkkkwswk.",
    ".kwpwwwwwwwwwwpwk.",
    ".kwwwwwwwwwwwwwwk.",
    "kwwwwwwwwwwwwwwwwk",
    "kwwwkewwwwwwkewwwk",
    "kwwwkkwwwwwwkkwwwk",
    "kwwppwwskkswwppwwk",
    "kwwwwwsskksswwwwwk",
    ".kwwwwsskksswwwwk.",
    ".kssssswwwwsssssk.",
    "..kssssssssssssk..",
    "...kkkkkkkkkkkk...",
  ];
  drawMatrix(headMat, rx - 9, ry - 2 + breath, {
    k: PAL.ink, w: "#ffffff", s: PAL.snowCrisp, p: PAL.blush,
    e: blink ? PAL.snowMist : "#ffffff",
  });
  if (blink) {
    px(rx - 5, ry + 4 + breath, 2, 1, PAL.ink);
    px(rx + 3, ry + 4 + breath, 2, 1, PAL.ink);
  }

  // Big cozy plump belly in starry navy pajamas + draped plaid knit shawl + big fluffy bear feet with pink paw pads!
  const bodyMat = [
    "....kkkkkkkkkkkkkkkk....",
    "..kkmmddmmddmmddmmddkk..",
    ".kddmmkbbbbbbbbbbkmmddk.",
    ".kmmkbbgbbbbbbbbgbbkmmk.",
    ".kddkbbbbbbgbbbbbbbkddk.",
    "kwwwkbbgbbbbbbbbgbbkwwwk",
    "kwwwkbbbbbbgbbbbbbbkwwwk",
    "kssskbbbbbbbbbbgbbbksssk",
    ".kkkkbbgbbbbgbbbbbbkkkk.",
    "...kbbbbbbbbbbbbgbbbk...",
    "...kbbgbbbbbbgbbbbbbk...",
    "...kbbbbbbbbbbbbbbgbk...",
    "..kbbbbbbk....kbbbbbbk..",
    ".kwwwwwwwk....kwwwwwwwk.",
    ".kwppwppwk....kwppwppwk.",
    ".ksswpwssk....ksswpwssk.",
    "..kkkkkkk......kkkkkkk..",
  ];
  drawMatrix(bodyMat, rx - 12, ry + 11 + breath, {
    k: PAL.ink, b: PAL.navyCoat1, g: PAL.gold,
    m: PAL.wood3, d: PAL.wood1, w: "#ffffff", s: PAL.snowCrisp, p: PAL.blush,
  });

  if (!awake) {
    const zy = ry - 6 - Math.floor((t * 5) % 8);
    px(rx + 10, zy, 3, 1, PAL.cream);
    px(rx + 11, zy + 1, 1, 1, PAL.cream);
    px(rx + 10, zy + 2, 3, 1, PAL.cream);
  }
}

// Large, cozy Polar Bear Potap sitting right on the very back edge of the tail observation deck, furry legs dangling off!
export function drawPotapTailDeck(R, x, y, t, faceLeft = true) {
  const { px, drawMatrix } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const bob = Math.sin(t * 2.1) > 0.65 ? 1 : 0;
  const blink = (t % 4.2) < 0.14;
  const sway = Math.sin(t * 3.8) > 0 ? 1 : 0;

  // Long burgundy knit scarf fluttering behind him in the winter wind!
  px(rx + (faceLeft ? 8 : -19), ry + 13 + bob, 11, 4, PAL.ink);
  px(rx + (faceLeft ? 9 : -18), ry + 14 + bob, 9, 2, PAL.berry2);
  px(rx + (faceLeft ? 16 : -22), ry + 14 + bob + sway, 6, 3, PAL.berry1);
  px(rx + (faceLeft ? 20 : -24), ry + 15 + bob + sway, 3, 2, PAL.berry2);

  // Larger, rounder side-profile polar bear in starry navy pajamas (~22x29px) with dangling legs!
  const sideMat = [
    ".......kkk...kkk......",
    "......kwpwkkkwpwk.....",
    ".....kwwwwwwwwwwwk....",
    "....kwwwwwwwwwwwwwk...",
    "...kwwkwwwwwwwwwwwwk..",
    "..kwwwkwwwwwwwwwwwwk..",
    ".kwwwwwwpwwwwwwwwwwk..",
    ".kkwwwwwwwwwwwwwwwk...",
    "..kkwwwwwwwwwwwwwk....",
    "....krrrrrrrrrrrrk....",
    "...krrRrrrrrrrrRrrk...",
    "...krrRrrrrrrrrRrrk...",
    "...kbbgbbbbbbbbbbbk...",
    "..kbbbbbbbbgbbbbbbbk..",
    "..kbbgbbbbbbbbbbgbbk..",
    "..kwwwwwbbbbbbbbbbbk..",
    ".kwwwwwwkbbbbgbbbbbk..",
    ".kwwswwwkbbgbbbbbbbk..",
    "..kkkkkkbbbbbbbbbbbk..",
    "..kbbbbbbbbbbgbbbbk...",
    ".kbbbbbbgbbbbbbbbk....",
    ".kbbbbbbbkkkkkkkk.....",
    ".kbbgbbbbk............",
    ".kbbbbbbbkk...........",
    ".kbbbbgbbbk...........",
    ".kwwwwwwwwk...........",
    ".kwwpwwpwwk...........",
    "..ksswwssk............",
    "...kkkkkk.............",
  ];
  drawMatrix(sideMat, rx - 11, ry + bob, {
    k: PAL.ink, w: "#ffffff", s: PAL.snowCrisp, p: PAL.blush,
    r: PAL.berry1, R: PAL.berry2, b: PAL.navyCoat1, g: PAL.gold,
  }, !faceLeft);

  if (blink) {
    px(rx + (faceLeft ? -5 : 4), ry + 4 + bob, 2, 1, PAL.snowMist);
  }

  // Steaming mug of pine-needle tea held gently in his big paws!
  const mx = rx + (faceLeft ? -14 : 9);
  const my = ry + 14 + bob;
  px(mx, my, 5, 6, PAL.ink);
  px(mx + 1, my + 1, 3, 4, PAL.cream);
  px(mx + 1, my + 1, 3, 1, PAL.amber);
  px(mx + 3, my - 1, 2, 2, PAL.emerald2);
  const st = Math.floor((t * 7) % 5);
  px(mx + 2, my - 3 - st, 1, 2, "rgba(255, 245, 220, 0.6)");
}

// Sparkling Mini Lighthouse ornament with tiny rotating golden light beam for the train tree!
export function drawMiniLighthouse(R, x, y, t) {
  const { px, drawMatrix, drawSoftGlow } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const sweep = Math.sin(t * 2.8);
  // Subtle rotating tiny light beam!
  if (Math.abs(sweep) > 0.2) {
    const dir = sweep > 0 ? 1 : -1;
    px(rx + (dir > 0 ? 3 : -11), ry - 3, 8, 2, "rgba(255, 232, 150, 0.28)");
    px(rx + (dir > 0 ? 3 : -8),  ry - 2, 5, 1, "rgba(255, 245, 200, 0.40)");
  }
  if (drawSoftGlow) drawSoftGlow(rx, ry - 2, 6, "rgba(255, 224, 130, 0.18)");
  drawMatrix([
    "...krk...",
    "..krrrk..",
    "...kkk...",
    "..kGGGk..",
    "..kGWGk..",
    "..kkkkk..",
    "..ksssk..",
    ".kssWssk.",
    ".kskWksk.",
    "kssWWWssk",
    "kGGGGGGGk",
    ".kkkkkkk.",
  ], rx - 4, ry - 7, {
    k: PAL.ink, r: PAL.berry2, G: PAL.gold, W: "#ffffff", s: PAL.stone2,
  });
}

// =========================================================================
// CHAPTER 4 CAST: SQUIRREL NYUSHA, OTTER BULK, BUNNY, CROW, WAX-SEAL STAR
// =========================================================================

// Energetic fluffy orange-red Squirrel Nyusha in an oversized blue postal cap with leather mail satchel!
// ===== CHAPTER 4 SPRITES (HANDCRAFTED FROM REFERENCES) =====

// Energetic Red Squirrel Postmistress Nyusha — fluffy curled S-tail, tufted ears, bright eyes & postal cap!
export function drawNyusha(R, x, y, t, flip = false) {
  const { px, drawMatrix } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const bob = Math.sin(t * 4.4) > 0.55 ? -1 : 0;
  const tailWag = Math.sin(t * 5.2) > 0.35 ? -1 : 0;
  const blink = (t % 3.9) < 0.13;

  // Soft ground shadow
  px(rx - 8, ry + 24, 17, 2, "rgba(18, 12, 24, 0.38)");

  // Lush S-curved fluffy squirrel tail behind her back (inspired by pixel-art squirrel reference)
  const tailMat = [
    "...kkkkk....",
    "..kFFFFFk...",
    ".kFFfffFFk..",
    ".kFffooffk..",
    ".kFfooFFfk..",
    "..kkooFFfk..",
    "....kFFffk..",
    "...kFFfffk..",
    "..kFFffook..",
    "..kFffoook..",
    "...kffook...",
    "....kkkk....",
  ];
  const tailX = flip ? (rx + 4) : (rx - 15);
  drawMatrix(tailMat, tailX, ry + 8 + tailWag, {
    k: PAL.ink, F: "#e87e3c", f: "#c85826", o: "#8f3418",
  }, flip);

  // Squirrel body + cute pointed tufted ears + oversized blue postal cap with golden snowflake + cozy scarf
  const nyushaMat = [
    ".....kkkkkkkk.....",
    "...kkbbbbbbbbkk...",
    "..kbbBBBBBBBBbbk..",
    "..kbBBbGGGGbBBbk..",
    "..kbBBbGbbGbBBbk..",
    ".kddddddddddddddk.",
    ".kddkkfkkkkfkkddk.",
    "...kffkffffkffk...",
    "..kffffFFFFffffk..",
    "..kffFFwwwwFFffk..",
    "..kffewFFFFweffk..",
    "..kffpFFkkFFpffk..",
    "...kffFwwwwFffk...",
    "....kkrrrrrrkk....",
    "...krrRRRRRRrrk...",
    "...kffkwwwwkffk...",
    "..kfffkwwwwkfffk..",
    "..kffkkwwwwkkffk..",
    "...kffkwwwwkffk...",
    "...kfffkkkkfffk...",
    "....kffk..kffk....",
    "....kddk..kddk....",
    "....kkk....kkk....",
  ];
  drawMatrix(nyushaMat, rx - 9, ry + 2 + bob, {
    k: PAL.ink,
    b: "#2a4e82", B: "#4a78b8", d: "#1b3358", G: PAL.gold,
    F: "#e87e3c", f: "#c85826", w: "#fff3df",
    e: blink ? "#c85826" : PAL.ink, p: "#f48fa0",
    r: PAL.berry1, R: PAL.berry2,
  }, flip);

  // Tiny glossy white eye sparkle
  // Crisp expressive eyes (no overlap!)
  if (!blink) {
    px(rx - 4, ry + 11 + bob, 1, 1, "#ffffff");
    px(rx + 3, ry + 11 + bob, 1, 1, "#ffffff");
  }
}

// Calm Cute River Otter Bulk — soft rounded face, big glossy eyes, warm caramel fur, blush & emerald vest!
export function drawBulk(R, x, y, t, flip = false) {
  const { px, drawMatrix } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const bob = Math.sin(t * 2.1) > 0.7 ? 1 : 0;
  const blink = (t % 4.5) < 0.14;
  const stampBob = Math.sin(t * 3.4) > 0.65 ? -1 : 0;

  px(rx - 9, ry + 24, 18, 2, "rgba(18, 12, 24, 0.36)");

  // Sleek rounded brown river-otter tail peeking behind
  const otterTail = [
    "..kkk...",
    ".kDDdk..",
    "kDDdddk.",
    ".kddddk.",
    "..kkkk..",
  ];
  drawMatrix(otterTail, flip ? (rx - 14) : (rx + 7), ry + 18, {
    k: PAL.ink, d: "#5a3928", D: "#85583f",
  }, flip);

  const bulkMat = [
    "....kkkkkkkkkk....",
    "..kkDDDDDDDDDDkk..",
    ".kDDoDDDDDDDDooDk.",
    ".kkDDDDDDDDDDDDkk.",
    ".kDDDeDDDDDDeDDDk.",
    ".kDDpeDmmmmDepDDk.",
    ".kDDpDmmkkmmDpDDk.",
    "..kDDmmmmmmmmDDk..",
    "...kkDDmmmmDDkk...",
    "....kwwkkkkwwk....",
    "...kgggwGGwgggk...",
    "..kggGGgwwgGGggk..",
    "..kggGGgGwgGGggk..",
    "..kggGGgwwgGGggk..",
    "..kggggggggggggk..",
    "...kddddddddddk...",
    "...kdddDkkDdddk...",
    "...kdddk..kdddk...",
    "...kkkk....kkkk...",
  ];
  drawMatrix(bulkMat, rx - 9, ry + 5 + bob, {
    k: PAL.ink,
    d: "#5a3928", D: "#85583f", o: "#a37052",
    m: "#f0dcc2", w: "#fff5e4",
    e: blink ? "#5a3928" : "#16111c",
    p: "#f0909e",
    g: "#1f5a44", G: "#358062",
  }, flip);

  // Big glossy eye sparkles & delicate cute whiskers
  if (!blink) {
    px(rx - 4, ry + 9 + bob, 1, 1, "#ffffff");
    px(rx + 3, ry + 9 + bob, 1, 1, "#ffffff");
  }
  px(rx - 9, ry + 11 + bob, 2, 1, "#e6d2bc");
  px(rx + 7, ry + 11 + bob, 2, 1, "#e6d2bc");

  // Gleaming brass wax-seal stamp in paw
  const sx = flip ? (rx + 8) : (rx - 12);
  const sy = ry + 12 + bob + stampBob;
  px(sx + 1, sy, 3, 4, PAL.ink);
  px(sx + 2, sy + 1, 1, 2, "#c47442");
  px(sx, sy + 4, 5, 3, PAL.ink);
  px(sx + 1, sy + 5, 3, 1, PAL.gold);
  px(sx + 1, sy + 7, 3, 1, PAL.berry2);
}

// Adorable Plump White Winter Bunny (inspired by tall-eared pixel rabbit reference) peeking from a snowdrift!
export function drawShyBunny(R, x, y, t, hasLetter = true) {
  const { px, drawMatrix } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const earTwitch = Math.sin(t * 3.8) > 0.72 ? 1 : 0;
  const blink = (t % 4.1) < 0.14;

  // Soft sculpted snowdrift mound behind & around paws
  px(rx - 13, ry + 15, 26, 7, "#a9c3e0");
  px(rx - 12, ry + 13, 24, 6, PAL.snowMist);
  px(rx - 10, ry + 12, 20, 4, PAL.snowCrisp);

  const bunnyMat = [
    "..kkk......kkk..",
    ".kwwwk....kwwwk.",
    ".kwppk....kppwk.",
    ".kwppk....kppwk.",
    ".kwppk....kppwk.",
    "..kwwkk..kkwwk..",
    "..kwwwwwwwwwwk..",
    ".kwwwwwwwwwwwwk.",
    ".kwwwewwwwwewwk.",
    ".kwwrewppwerwwk.",
    ".kwwwwwwwwwwwwk.",
    "..ksswwwwwwssk..",
    ".ksswwwwwwwwssk.",
    ".ksswwswwswwssk.",
    "..kkkkkkkkkkkk..",
  ];
  drawMatrix(bunnyMat, rx - 8, ry - 1 + earTwitch, {
    k: "#594854", w: "#ffffff", s: "#dce6f2",
    p: "#f296a8", r: "#f47e92",
    e: blink ? "#b8c4d4" : "#1a1423",
  });
  if (!blink) {
    px(rx - 3, ry + 6 + earTwitch, 1, 1, "#ffffff");
    px(rx + 3, ry + 6 + earTwitch, 1, 1, "#ffffff");
  }
  // Cute tiny whiskers
  px(rx - 9, ry + 8 + earTwitch, 2, 1, "#9aa8ba");
  px(rx + 7, ry + 8 + earTwitch, 2, 1, "#9aa8ba");

  // Front lip of snowdrift tucking the bunny in cozily
  px(rx - 11, ry + 14, 22, 4, PAL.snowCrisp);
  px(rx - 9, ry + 17, 18, 2, "#a9c3e0");

  // Letter is hidden safely behind the snowdrift — bunny hands it over when greeted!
}

// Real Eurasian Bullfinch (Снегирь) — jet-black cap, plump bright crimson breast, grey back, white wingbar!
export function drawBullfinch(R, x, y, t, flip = false) {
  const { px, drawMatrix } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const hop = Math.sin(t * 5.2 + x) > 0.72 ? -1 : 0;

  const finchMat = [
    "....kkkkk....",
    "...kbbbbbk...",
    "..kbbebbbkk..",
    ".kkbbrrrgggk.",
    "...krrrrgggk.",
    "..krrrrrwwkk.",
    "..krrrrrbbbk.",
    "...krrrrrbbkk",
    "....krrrkkbbk",
    ".....kkkk..kk",
  ];
  drawMatrix(finchMat, rx - 6, ry - 9 + hop, {
    k: "#14101a", b: "#1e1a26", e: "#ffffff",
    r: "#e04148", g: "#7d8a9c", w: "#f4f7fc",
  }, flip);
  // Delicate little legs
  px(rx - 1, ry + 1 + hop, 1, 2, "#3a2e38");
  px(rx + 1, ry + 1 + hop, 1, 2, "#3a2e38");
}

// Mischievous Black Crow perched on telegraph pole holding Letter #3
export function drawCrow(R, x, y, t, hasLetter = true) {
  const { px, drawMatrix } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const bob = Math.sin(t * 3.2) > 0.65 ? -1 : 0;

  const crowMat = [
    ".....kkkkk....",
    "....kdddddk...",
    "..kkkdwdDDdk..",
    ".kbbkddddddk..",
    "..kkkddDDdddk.",
    "....kddDDdddk.",
    "....kddddDDdk.",
    ".....kddddddkk",
    "......kkkkkddk",
    "......k..k..kk",
  ];
  drawMatrix(crowMat, rx - 7, ry - 8 + bob, {
    k: PAL.ink, d: "#232638", D: "#3a405c", w: "#ffffff", b: "#d9a84e",
  });

  if (hasLetter) {
    const gl = Math.sin(t * 5) > 0 ? 1 : 0;
    px(rx - 15, ry - 7 + bob - gl, 10, 8, PAL.ink);
    px(rx - 14, ry - 6 + bob - gl, 8, 6, PAL.gold);
    px(rx - 14, ry - 6 + bob - gl, 8, 2, "#fff2b2");
    px(rx - 13, ry - 4 + bob - gl, 6, 1, "#d99b38");
    px(rx - 11, ry - 4 + bob - gl, 2, 2, PAL.berry2);
  }
}

// Wax-Seal Star ornament for the Christmas tree
export function drawWaxStar(R, x, y, t) {
  const { px, drawSoftGlow } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const pulse = 0.14 + 0.08 * Math.sin(t * 4);
  drawSoftGlow(rx, ry, 7, `rgba(255, 198, 108, ${pulse.toFixed(2)})`);
  px(rx, ry - 4, 1, 1, PAL.gold);
  px(rx - 1, ry - 3, 3, 7, PAL.ink);
  px(rx - 3, ry - 1, 7, 3, PAL.ink);
  px(rx - 1, ry - 2, 3, 5, PAL.berry2);
  px(rx - 2, ry - 1, 5, 3, PAL.berry2);
  px(rx, ry - 1, 1, 3, PAL.gold);
  px(rx - 1, ry, 3, 1, PAL.gold);
}


// ===== CHAPTER 5 SPRITES («Горячие источники у Пихтового склона») =====

// Friendly Cozy Bathhouse Badger Parych — warm soft badger cheeks, friendly eyes, white towel & spa yukata!
export function drawParych(R, x, y, t, flip = false) {
  const { px, drawMatrix } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const bob = Math.sin(t * 2.2) > 0.72 ? 1 : 0;
  const blink = (t % 4.3) < 0.14;

  px(rx - 10, ry + 29, 20, 2, "rgba(18, 12, 24, 0.36)");

  const parychMat = [
    "......kkkkkkkkkk......",
    "....kkwwwwwwwwwwkk....",
    "...kwwwwwwwwwwwwwwk...",
    "...kwwsssssssssswwk...",
    "..kddkkkkkkkkkkkkddk..",
    "..kddkddwwwwwwddkddk..",
    "..kddddwwwwwwwwddddk..",
    ".kddwddwwwwwwwwddwddk.",
    ".kdwwdewwwwwwwwedwwdk.",
    ".kdwwpewwwkkwwwepwwdk.",
    "..kwwwwwwwwwwwwwwwwk..",
    "...kkwwwwwwwwwwwwkk...",
    "....krrrrkwwkrrrrk....",
    "...krrRRRkwwkRRRrrk...",
    "..krrRRRRkwwkRRRRrrk..",
    "..krrRRRRRkkRRRRRrrk..",
    "..krrRRRRRkkRRRRRrrk..",
    "..kbbbbbbbbbbbbbbbbk..",
    "..kbbBBBBBBBBBBBBbbk..",
    "..krrRRRRkrrkRRRRrrk..",
    "..krrRRRRkrrkRRRRrrk..",
    "..krrRRRRrrrrRRRRrrk..",
    "...kkkkkkkkkkkkkkkk...",
    "....kdddk....kdddk....",
    "...kggggk....kggggk...",
    "...kkkkk......kkkkk...",
  ];
  drawMatrix(parychMat, rx - 11, ry + 3 + bob, {
    k: "#211924", w: "#fffaf0", s: "#d8e4f0",
    d: "#5e504b", e: blink ? "#5e504b" : "#18121f",
    p: "#f296a4",
    r: "#c98b59", R: "#ebcba2",
    b: "#264d73", B: "#3c72a6", g: "#8a5a3c",
  }, flip);

  // Cute friendly eye sparkles!
  if (!blink) {
    px(rx - 6, ry + 10 + bob, 1, 1, "#ffffff");
    px(rx + 3, ry + 10 + bob, 1, 1, "#ffffff");
  }

  // Lush pine bath whisk held in paw!
  const wx = flip ? (rx - 16) : (rx + 10);
  px(wx + 2, ry + 20 + bob, 2, 6, PAL.wood2);
  px(wx, ry + 11 + bob, 7, 9, PAL.ink);
  px(wx + 1, ry + 12 + bob, 5, 7, PAL.emerald0);
  px(wx + 1, ry + 12 + bob, 4, 5, PAL.emerald1);
  px(wx + 2, ry + 13 + bob, 2, 3, PAL.emerald2);
  px(wx + 2, ry + 19 + bob, 2, 1, PAL.gold);
}

// Zen Capybara Yuzu — handcrafted from pixel-art capybara reference:
// Long sloping snout with dark brown nose patch, tiny back-set ears, peaceful zen eyes, warm caramel fur & mandarin!
export function drawYuzu(R, x, y, t, { inBath = true, hasMandarin = true, flip = false } = {}) {
  const { px, drawMatrix } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const bob = Math.sin(t * 1.8) > 0.5 ? 1 : 0;

  const pal = {
    k: "#1d1216",
    n: "#4d2717", // dark brown capybara snout tip / ears
    d: "#8c4b23", // rich shadow brown fur
    D: "#c47438", // warm golden-caramel capybara fur
    L: "#de9554", // sunlit highlight along brow & back
    p: "#eb8b96", // soft rosy cheek
    w: "#dfd4c4", W: "#fff6e8", // fluffy cream bathrobe
    g: PAL.emerald2, y: PAL.gold,
  };

  if (inBath) {
    // Rippling turquoise water ring around soaking capybara
    px(rx - 15, ry + 18, 30, 4, "rgba(130, 234, 240, 0.45)");
    px(rx - 13, ry + 19, 26, 2, "rgba(220, 252, 255, 0.7)");
    const capyBathMat = [
      "...........kkk........",
      ".........kkLLnk.......",
      "....kkkkkLLLLDnk......",
      "..kkLLLLLDDDDDDnk.....",
      ".kLLDDDDDDkkDDDDdk....",
      "knnnDDDDDDDDDDDDDdk...",
      "knnnDDpDDDDDDDDDDDdk..",
      "knnnDDDDDDDDDDDDDDDdk.",
      ".knnnddDDDDDDDDDDDDdk.",
      "..kkkdddDDDDDDDDDDddk.",
      "....kdddddddddddddddk.",
    ];
    drawMatrix(capyBathMat, rx - 11, ry + 7 + bob, pal, flip);
  } else {
    // Fluffy cream bathrobe Capybara Yuzu sitting in the Dining Car!
    px(rx - 10, ry + 26, 20, 2, "rgba(18, 12, 24, 0.36)");
    const capyRobeMat = [
      "..........kkk........",
      "........kkLLnk.......",
      "...kkkkkLLLLDnk......",
      "..kLLLLLDDDDDDnk.....",
      ".kLLDDDDDDkkDDDdk....",
      "knnnDDDDDDDDDDDDdk...",
      "knnnDDpDDDDDDDDDDdk..",
      ".knnnddDDDDDDDDDdk...",
      "..kkkwwwwwwwwwwwwk...",
      "..kwwWWWWWWWWWWWWwwk.",
      ".kwwWWWWWkWWkWWWWWwwk",
      ".kwwWWkWWkWWkWWkWWwwk",
      ".kwwWWkggggggggkWWwwk",
      ".kwwWWkggyyyyggkWWwwk",
      "..kwwWWWWWWWWWWWWwwk.",
      "...kwwwWWWWWWWWwwwk..",
      "....kdddk....kdddk...",
      "....kkkk......kkkk...",
    ];
    drawMatrix(capyRobeMat, rx - 10, ry + 8 + bob, pal, flip);
  }

  // Signature bright orange mandarin with tiny green leaf perched right on Yuzu's flat head!
  if (hasMandarin) {
    const mx = rx - 2, my = ry + (inBath ? 2 : 3) + bob;
    px(mx + 2, my - 1, 2, 2, PAL.emerald2);
    px(mx, my + 1, 6, 6, PAL.ink);
    px(mx + 1, my + 2, 4, 4, "#f28322");
    px(mx + 1, my + 2, 2, 2, "#ffb84d");
  }
}

// Adorable sleepy baby capybara resting by a warm stone (matches real capybara snout & ears!)
export function drawBabyCapy(R, x, y, t, hasMandarin = true) {
  const { px, drawMatrix } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const bob = Math.sin(t * 2.5) > 0.65 ? 1 : 0;

  px(rx - 9, ry + 14, 18, 2, "rgba(18, 12, 24, 0.3)");
  const babyMat = [
    ".......kk........",
    "...kkkkLnk.......",
    ".kkLLLDDDnk......",
    "knnDDkDDDDdk.....",
    "knnDpDDDDDDdk....",
    ".knndDDDDDDdk....",
    "..kkddddddddk....",
    "....kkkkkkkk.....",
  ];
  drawMatrix(babyMat, rx - 8, ry + 6 + bob, {
    k: "#1d1216", n: "#4d2717", d: "#8c4b23", D: "#c97b3e", L: "#e29a58", p: "#eb8b96",
  });
  if (hasMandarin) {
    px(rx + 6, ry + 9, 5, 5, PAL.ink);
    px(rx + 7, ry + 10, 3, 3, "#f28322");
    px(rx + 8, ry + 9, 2, 1, PAL.emerald2);
  }
}

// Glowing Mandarin Lantern ornament for the Passenger Car Christmas tree!
export function drawMandarinLantern(R, x, y, t) {
  const { px, drawSoftGlow } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const pulse = 0.16 + 0.08 * Math.sin(t * 3.8);
  drawSoftGlow(rx, ry, 8, `rgba(255, 174, 66, ${pulse.toFixed(2)})`);
  px(rx, ry - 4, 1, 2, PAL.emerald2);
  px(rx - 2, ry - 3, 5, 6, PAL.ink);
  px(rx - 3, ry - 2, 7, 4, PAL.ink);
  px(rx - 2, ry - 2, 5, 4, "#f28322");
  px(rx - 1, ry - 1, 3, 2, "#ffd166");
  px(rx, ry + 3, 1, 2, PAL.gold);
}

// ===== CHAPTER 6: WALRUS CAPTAIN BARNABAS, SEAGULL BOSUN SHKIPER, CRABS & GOLDEN HELM =====
// Hand-crafted organic pixel-matrix sprites (rounded silhouettes, zero boxy rectangles!) + brass harbor lantern helper.

export function drawNauticalLantern(R, wx, wy, t, { hanging = false } = {}) {
  const { px, drawSoftGlow } = R;
  const rx = Math.floor(wx), ry = Math.floor(wy);
  const pulse = 0.28 + 0.1 * Math.sin(t * 4.2 + rx * 0.13);
  drawSoftGlow(rx, ry + 1, 13, `rgba(255, 208, 92, ${pulse.toFixed(2)})`);
  // Domed brass cap + ring loop (not a square!)
  if (hanging) px(rx, ry - 6, 1, 2, PAL.gold);
  px(rx - 1, ry - 4, 3, 1, PAL.ink);
  px(rx - 2, ry - 3, 5, 1, PAL.ink);
  px(rx - 1, ry - 3, 3, 1, PAL.gold);
  px(rx - 3, ry - 2, 7, 1, PAL.ink);
  px(rx - 2, ry - 2, 5, 1, PAL.amber);
  // Tapered hexagonal glass globe with brass cage ribs & warm glowing flame core
  px(rx - 3, ry - 1, 7, 3, PAL.ink);
  px(rx - 2, ry - 1, 5, 3, PAL.amber);
  px(rx - 1, ry - 1, 3, 3, PAL.lantern);
  px(rx, ry, 1, 2, PAL.cream);
  // Tapered lower glass & rounded brass finial base
  px(rx - 2, ry + 2, 5, 2, PAL.ink);
  px(rx - 1, ry + 2, 3, 1, PAL.lantern);
  px(rx - 1, ry + 3, 3, 1, PAL.gold);
  px(rx, ry + 4, 1, 1, PAL.amber);
}

export function drawBarnabas(R, x, y, t, { flip = false, blowingBubble = true } = {}) {
  const { px, drawMatrix, drawSoftGlow } = R;
  const rx = Math.floor(x);
  const ry = Math.floor(y);
  const bob = Math.sin(t * 2.0) > 0.72 ? 1 : 0;
  const d = flip ? -1 : 1;

  // Soft elliptical shadow
  px(rx - 10, ry - 1, 20, 2, "rgba(8,14,28,0.42)");
  px(rx - 8, ry, 16, 1, "rgba(8,14,28,0.3)");

  // Organic 22x33 rounded Walrus Captain matrix (curved cap, round head, plump two-lobed whiskered snout, curved tusks, peacoat & flippers!)
  const mat = [
    "......kkkkkkkkkk......",
    "....kkwwwwWWwwwwkk....",
    "...kwwwwwwGGwwwwwwk...",
    "...kwwwwwgGGgwwwwwk...",
    "....kddddddddddddk....",
    "...kdkkkkkkkkkkkkdk...",
    "....kkhhhhhhhhhhkk....",
    "...khhHHHHHHHHHHhhk...",
    "...khHeeeeHHeeeeHhk...",
    "..khHHkwHHkkHHkwHHhk..",
    "..khrHkkHHnnHHkkHrhk..",
    "..khhkmmmmmmmmmmkhhk..",
    "..kkkmMMmmNNmmMMmkkk..",
    "..kmMMMmwMMMMwmMMMm...",
    "...kmmMmmmmmmmmMmmk...",
    "...kkktTkmWWmkTtKkk...",
    "....kktTkWbbWkTtkk....",
    "...kGGkckWrrWkckGGk...",
    "..kGGdckkkWWkkkcddGk..",
    "..kdddccddddddccdddk..",
    ".kddDDccddGGddccDDddk.",
    ".kddDDccddddddccDDddk.",
    ".kffDDccddGGddccDDffk.",
    ".kffddccddddddccddffk.",
    "..kfddccddGGddccddfk..",
    "..kkddccddddddccddkk..",
    "...kddddccddccddddk...",
    "...kddddddddddddd.k...",
    "....kkddddddddddkk....",
    "....kffkk....kkffk....",
    "...kffffk....kffffk...",
    "...kkkkkk....kkkkkk...",
  ];
  const map = {
    k: PAL.ink,
    w: PAL.snowCrisp, W: PAL.cream,
    g: PAL.amber, G: PAL.gold,
    d: "#1c3152", D: "#2b4a78", c: "#132138",
    h: "#7d5b50", H: "#9c7669",
    e: "#f2e6d0", r: "#e68585",
    n: "#3d251f", N: "#c4ab89",
    m: "#e8d6b8", M: "#fff6e3",
    t: "#dfd0b4", T: "#fffaf0", K: PAL.ink,
    b: "#2a5ea1",
    f: "#694c42",
  };
  drawMatrix(mat, rx - 11, ry - 32 + bob, map, flip);

  // Curved briar pipe + warm ember + floating iridescent frost bubble
  const px0 = flip ? rx - 12 : rx + 8;
  px(px0, ry - 18 + bob, 4, 2, "#59341d");
  px(flip ? rx - 14 : rx + 11, ry - 21 + bob, 3, 4, "#7a492a");
  px(flip ? rx - 13 : rx + 12, ry - 21 + bob, 1, 1, "#ff9d3b");
  if (blowingBubble) {
    const cycle = (t * 0.65) % 1;
    const bx = Math.floor(rx + d * (13 + cycle * 9) + Math.sin(t * 3.1) * 1.5);
    const by = Math.floor(ry - 23 - cycle * 15);
    const br = cycle < 0.25 ? 2 : 3;
    drawSoftGlow(bx, by, br + 3, "rgba(150, 235, 255, 0.26)");
    px(bx - br + 1, by - br, br * 2 - 2, 1, "#9ce8ff");
    px(bx - br + 1, by + br - 1, br * 2 - 2, 1, "#d9a8ff");
    px(bx - br, by - br + 1, 1, br * 2 - 2, "#a8f0ff");
    px(bx + br - 1, by - br + 1, 1, br * 2 - 2, "#ffd1f0");
    px(bx - 1, by - 1, 1, 1, PAL.snowCrisp);
  }
}

export function drawShkiper(R, x, y, t, { flip = false, flapping = false } = {}) {
  const { px, drawMatrix } = R;
  const rx = Math.floor(x);
  const ry = Math.floor(y);
  const bob = Math.sin(t * 3.4) > 0.65 ? -1 : 0;
  const flapUp = flapping && Math.sin(t * 14) > 0;

  // Organic 20x21 rounded Seagull Bosun sprite (curved head, plump breast, tapered slate-blue wing, amber beak & sailor cap!)
  const mat = flapUp ? [
    ".......kkkkkk.......",
    "......kwwwwwwk......",
    "....kkbbbbGGbbk.....",
    "...kbkkwwwwwwkk.....",
    "......kwwwwwkwwk....",
    ".....kwwwwwkkwwkk...",
    ".....kwwwwrkkwyyyk..",
    "......kwwwwwwyyyrk..",
    "..kkkk.kbbbbwkkkk...",
    ".kSSSSkkbWWbwwk.....",
    "kSSssSSkbbGbwwwk....",
    ".kddssSSkwwwwwwk....",
    "..kkssSSkwwwwwwk....",
    "....kkkkwwwwwwwk....",
    ".....kwwwwwwwwmk....",
    "......kwwwwwwmmk....",
    ".......kkmmmmkk.....",
    ".........k..k.......",
    "........ky..yk......",
    ".......kyy..yyk.....",
  ] : [
    ".......kkkkkk.......",
    "......kwwwwwwk......",
    "....kkbbbbGGbbk.....",
    "...kbkkwwwwwwkk.....",
    "......kwwwwwkwwk....",
    ".....kwwwwwkkwwkk...",
    ".....kwwwwrkkwyyyk..",
    "......kwwwwwwyyyrk..",
    ".......kbbbbwkkkk...",
    "......kkbWWbwwwk....",
    "....kkSSkbbGbwwwk...",
    "..kkSSSSskwwwwwwk...",
    ".kmmSSssskwwwwwwk...",
    "..kkddssskwwwwwk....",
    "....kkddkkwwwwmk....",
    "......kkwwwwwmmk....",
    ".......kkmmmmkk.....",
    ".........k..k.......",
    "........ky..yk......",
    ".......kyy..yyk.....",
  ];
  const map = {
    k: PAL.ink,
    w: PAL.snowCrisp, W: PAL.cream,
    m: "#c7daed",
    b: "#1a355c", G: PAL.gold,
    r: "#e0483e",
    y: "#f5b82e",
    S: "#89a8c9", s: "#577596", d: "#23354a",
  };
  drawMatrix(mat, rx - 10, ry - 20 + bob, map, flip);
}

// Cute little red harbor crab scuttling around lantern #1!
export function drawHarborCrab(R, x, y, t, hasLantern = false) {
  const { px } = R;
  const rx = Math.floor(x + Math.sin(t * 2.8) * 3);
  const ry = Math.floor(y);
  const leg = Math.sin(t * 9) > 0 ? 1 : 0;
  px(rx - 5, ry - 2 + leg, 2, 2, "#9c2a24");
  px(rx + 3, ry - 2 + (1 - leg), 2, 2, "#9c2a24");
  px(rx - 4, ry - 1, 1, 1, "#d94a38");
  px(rx + 3, ry - 1, 1, 1, "#d94a38");
  px(rx - 4, ry - 6, 8, 5, PAL.ink);
  px(rx - 3, ry - 5, 6, 3, "#e04f3e");
  px(rx - 2, ry - 5, 4, 1, "#ff7b66");
  px(rx - 5, ry - 8 + leg, 2, 2, "#e04f3e");
  px(rx + 3, ry - 8 + (1 - leg), 2, 2, "#e04f3e");
  px(rx - 2, ry - 7, 1, 2, PAL.ink);
  px(rx + 1, ry - 7, 1, 2, PAL.ink);
  px(rx - 2, ry - 8, 1, 1, PAL.snowCrisp);
  px(rx + 1, ry - 8, 1, 1, PAL.snowCrisp);
  if (hasLantern) {
    drawNauticalLantern(R, rx, ry - 12, t, { hanging: false });
  }
}

// Golden Ship's Wheel ornament for the Passenger Car Christmas tree!
export function drawGoldHelm(R, x, y, t) {
  const { px, drawSoftGlow } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const pulse = 0.18 + 0.08 * Math.sin(t * 3.4);
  drawSoftGlow(rx, ry, 8, `rgba(255, 214, 102, ${pulse.toFixed(2)})`);
  px(rx, ry - 4, 1, 9, PAL.gold);
  px(rx - 4, ry, 9, 1, PAL.gold);
  px(rx - 3, ry - 3, 1, 1, PAL.amber);
  px(rx + 3, ry - 3, 1, 1, PAL.amber);
  px(rx - 3, ry + 3, 1, 1, PAL.amber);
  px(rx + 3, ry + 3, 1, 1, PAL.amber);
  px(rx - 2, ry - 3, 5, 1, PAL.ink);
  px(rx - 2, ry + 3, 5, 1, PAL.ink);
  px(rx - 3, ry - 2, 1, 5, PAL.ink);
  px(rx + 3, ry - 2, 1, 5, PAL.ink);
  px(rx - 2, ry - 2, 5, 5, PAL.gold);
  px(rx - 1, ry - 1, 3, 3, PAL.navyCoat0);
  px(rx, ry, 1, 1, PAL.cream);
}

// ===== CHAPTER 7: RABBIT DIRECTOR ARKADY, RACCOON PROJECTIONIST LUMEN, ACTOR HEDGEHOG & GOLDEN THEATER MASK =====
export function drawArkady(R, x, y, t, { flip = false, excited = false } = {}) {
  const { px, drawMatrix } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const bob = excited ? (Math.sin(t * 9) > 0 ? -2 : 0) : (Math.sin(t * 2.4) > 0.7 ? -1 : 0);
  px(rx - 7, ry - 1, 14, 2, "rgba(8,14,28,0.4)");

  // Organic rounded White Rabbit Director with tall ears, tilted burgundy beret, warm scarf & megaphone!
  const mat = [
    "....kk....kk......",
    "...kwwk..kwwk.....",
    "...kwpk..kwpk.....",
    "...kwpk..kwpk.....",
    "...kwwk..kwwk.....",
    "..kkBBkkkkBBkk....",
    ".kBBBBBBBBBBBBk...",
    "..kbbBBBBBBbbk....",
    "...kkwwwwwwkk.....",
    "..kwwwwwwwwwwk....",
    "..kwwkwWWwkwwk....",
    "..kwrkkppkkrwk....",
    "...kkwwwwwwkk.....",
    "...kGGGGGGGGk.....",
    "..kGGbbbbbbGGk....",
    "..kbbGGGGGGbbk....",
    ".kwbbGGGGGGbbwk...",
    ".kwwbBBBBBBbwwk...",
    "..kkbBBBBBBbkk....",
    "...kbbbbbbbbk.....",
    "...kbbkkkkbbk.....",
    "...kwwk..kwwk.....",
    "..kwwwk..kwwwk....",
    "..kkkkk..kkkkk....",
  ];
  const map = {
    k: PAL.ink, w: PAL.snowCrisp, W: PAL.cream,
    p: "#f2a6b8", r: "#f08d9e",
    b: "#6e1c2b", B: "#a32a40",
    G: PAL.gold,
  };
  drawMatrix(mat, rx - 9, ry - 24 + bob, map, flip);
  // Tiny brass director's megaphone in paw
  const mx = flip ? rx - 12 : rx + 8;
  px(mx, ry - 11 + bob, 4, 3, PAL.gold);
  px(flip ? mx - 2 : mx + 3, ry - 12 + bob, 2, 5, PAL.amber);
}

export function drawLumen(R, x, y, t, { flip = false } = {}) {
  const { px, drawMatrix } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const bob = Math.sin(t * 2.1) > 0.72 ? 1 : 0;
  px(rx - 8, ry - 1, 16, 2, "rgba(8,14,28,0.4)");

  // Organic rounded Raccoon Projectionist with masked face, gleaming round brass glasses & dark vest!
  const mat = [
    "...kk......kk.....",
    "..kggk....kggk....",
    "..kgwkkkkkkwgk....",
    "..kggggggggggk....",
    ".kggddddddddggk...",
    ".kgdGGGGGGGGdgk...",
    ".kgdGckGGkcGdgk...",
    ".kgdGccGGccGdgk...",
    "..kgdGGwwGGdgk....",
    "...kggwnnwggk.....",
    "....kkwwwwkk......",
    "...kVVVVVVVVk.....",
    "..kVVvwwwwvVVk....",
    "..kVVvGwwGvVVk....",
    ".kgVVvwwwwvVVgk...",
    ".kggVVVVVVVVggk...",
    "..kkVVVVVVVVkk....",
    "...kddddddddk.....",
    "...kddkkkkddk.....",
    "...kddk..kddk.....",
    "...kkkk..kkkk.....",
  ];
  const map = {
    k: PAL.ink, g: "#7b8696", d: "#39424f",
    w: PAL.snowCrisp, n: "#242933",
    G: PAL.gold, c: "#8cf0ff",
    V: "#2b4a78", v: "#1b3152",
  };
  drawMatrix(mat, rx - 9, ry - 21 + bob, map, flip);
  // Striped fluffy raccoon tail peeking out behind
  const tx = flip ? rx + 7 : rx - 12;
  px(tx, ry - 7 + bob, 5, 4, PAL.ink);
  px(tx + 1, ry - 6 + bob, 3, 2, "#7b8696");
  px(tx + 2, ry - 6 + bob, 1, 2, "#39424f");
}

export function drawActorHedgehog(R, x, y, t, opts = {}) {
  const { asleep = false, dancing = false } = opts;
  const rx = Math.floor(x), ry = Math.floor(y);
  const map = {
    k: PAL.ink,
    q: "#4f3222", // dark quill
    Q: "#754c33", // mid quill
    h: "#9e6e4c", // quill highlight
    f: "#f2d6b3", // soft cream face/belly
    F: "#dec09b", // face shading
    p: "#ff99a8", // rosy cheeks
    n: "#1a1420", // cute button nose / eyes
    r: "#d92b3f", // bright red bow tie!
    v: "#24476e", // theater vest
    g: PAL.gold,  // gold vest buttons
    w: PAL.cream,
  };
  if (asleep) {
    // Cozy curled-up spiny ball peeking out of the popcorn mountain!
    const mat = [
      "....kk.kk.kk....",
      "..kkqQhqQhqQkk..",
      ".kqQhqQhqQhqQqk.",
      "kqQhqqffffqqhQqk",
      "kQqffpfnffpffqQk",
      ".kQfffffffffffk.",
      "..kkffffffffkk..",
      "....kkkkkkkk....",
    ];
    R.drawMatrix(mat, rx - 8, ry - 7, map, false);
    // Gentle floating "z" sleep bubble!
    const zy = ry - 12 - Math.floor((t * 4) % 5);
    R.px(rx + 6, zy, 3, 1, PAL.cream);
    R.px(rx + 7, zy + 1, 1, 1, PAL.cream);
    R.px(rx + 6, zy + 2, 3, 1, PAL.cream);
    return;
  }
  // LARGE, expressive 18x18 Actor Hedgehog standing/dancing proudly on stage!
  const hop = dancing ? Math.round(Math.abs(Math.sin(t * 7.5)) * -4) : Math.round(Math.sin(t * 3.2) * 1);
  const armsUp = dancing && Math.sin(t * 7.5) > 0;
  const mat = armsUp ? [
    "....kk..kk..kk....",
    "..kkqQkkqQkkqQkk..",
    ".kqQhqQhqQhqQhqQk.",
    ".kQhqffffffffqhQk.",
    "kqQffkffffffkffQqk",
    "kQhffnffffffnffhQk",
    "kQqfpfffnnfffpfqQk",
    "kQqfFffffffffFfqQk",
    ".kQqffrrwrrffqQk..",
    "kfQqqfvvgvvfqqQfk.",
    "kffQqfvvgvvfqQffk.",
    ".kQQqfvvgvvfqQQk..",
    "..kQqfvvvvvfqQk...",
    "..kQqfffffffqQk...",
    "...kQffFFffQk.....",
    "....kkf..fkk......",
    "....kkk..kkk......",
  ] : [
    "....kk..kk..kk....",
    "..kkqQkkqQkkqQkk..",
    ".kqQhqQhqQhqQhqQk.",
    ".kQhqffffffffqhQk.",
    "kqQffkffffffkffQqk",
    "kQhffnffffffnffhQk",
    "kQqfpfffnnfffpfqQk",
    "kQqfFffffffffFfqQk",
    ".kQqffrrwrrffqQk..",
    ".kQqqfvvgvvfqqQk..",
    ".kQffqvvgvvqffQk..",
    ".kQffqvvgvvqffQk..",
    "..kQqfvvvvvfqQk...",
    "..kQqfffffffqQk...",
    "...kQffFFffQk.....",
    "....kkf..fkk......",
    "....kkk..kkk......",
  ];
  R.drawMatrix(mat, rx - 9, ry - 17 + hop, map, false);
}

export function drawTheaterMask(R, x, y, t) {
  const { px, drawSoftGlow } = R;
  const rx = Math.floor(x), ry = Math.floor(y);
  const pulse = 0.22 + 0.1 * Math.sin(t * 3.6);
  drawSoftGlow(rx, ry, 9, `rgba(255, 214, 102, ${pulse.toFixed(2)})`);
  // Hanging ribbon & star crest
  px(rx, ry - 6, 1, 2, "#d93b48");
  px(rx - 1, ry - 5, 3, 1, PAL.cream);
  // Sculpted comedy/drama golden masquerade mask
  px(rx - 4, ry - 3, 9, 7, PAL.ink);
  px(rx - 3, ry - 4, 7, 9, PAL.ink);
  px(rx - 3, ry - 3, 7, 7, PAL.gold);
  px(rx - 2, ry - 3, 5, 2, PAL.cream);
  // Expressive smiling mask eyes & grin
  px(rx - 2, ry - 1, 2, 1, PAL.ink);
  px(rx + 1, ry - 1, 2, 1, PAL.ink);
  px(rx - 2, ry + 1, 5, 1, "#8c2636");
  px(rx - 1, ry + 2, 3, 1, "#8c2636");
  // Ruby feather plume accent
  px(rx + 3, ry - 5, 2, 3, "#d93b48");
}


// ===== CHAPTER 7 ORGANIC FOREST SPECTATORS (Fox, Squirrel, Owl via drawMatrix!) =====
export function drawForestFox(R, x, y, t, flip = false) {
  const hop = Math.sin(t * 3.8 + x * 0.13) > 0.78 ? -1 : 0;
  const wag = Math.sin(t * 5.2 + x) > 0;
  const pal = {
    k: PAL.ink,
    o: "#e06d24",
    O: "#b54b14",
    w: PAL.cream,
    s: "#2aa6a6",
    S: "#1c757a",
    n: "#1a1624",
  };
  const mat = wag ? [
    "..kk....kk......",
    ".kOk....kOk.....",
    ".koOk..kOokk....",
    ".kooooooook..kk.",
    "kooooooooookkwwk",
    "koonoooonookwoOk",
    "kwwwoooowwwkwoOk",
    ".kwwwwwwwwk.koOk",
    "..kssSSssk.kooOk",
    ".koossssookooOk.",
    ".kowwwwwwoooOk..",
    ".kowwwwwwoook...",
    "..kOoooOOkk.....",
    "..kk...kk.......",
  ] : [
    "..kk....kk......",
    ".kOk....kOk.....",
    ".koOk..kOokk....",
    ".kooooooook.....",
    "kooooooooook.kk.",
    "koonoooonookkwwk",
    "kwwwoooowwwkwoOk",
    ".kwwwwwwwwkkoOOk",
    "..kssSSssk.kooOk",
    ".koossssookooOk.",
    ".kowwwwwwoooOk..",
    ".kowwwwwwoook...",
    "..kOoooOOkk.....",
    "..kk...kk.......",
  ];
  R.drawMatrix(mat, Math.floor(x - 8), Math.floor(y - 14 + hop), pal, flip);
}

export function drawForestSquirrel(R, x, y, t, flip = false) {
  const hop = Math.sin(t * 4.4 + x * 0.17) > 0.75 ? -1 : 0;
  const pal = {
    k: PAL.ink,
    b: "#b85c2b",
    B: "#8a3e1a",
    l: "#d97a42",
    w: PAL.cream,
    r: "#c93448",
    a: "#e8b954",
  };
  const mat = [
    ".........kkk...",
    "..kk.kk.klllk..",
    ".kbk.kbkllbbk..",
    ".kbbbbbkllbbk..",
    "kbbkbbkblbbBk..",
    "kbbbbbbkbbBk...",
    ".kbwwwbkbBk....",
    "..krrrkbbBk....",
    ".kbrrrkbbk.....",
    ".kbwawbbk......",
    ".kbwwwbbk......",
    "..kBBbBBk......",
    "..kk..kk.......",
  ];
  R.drawMatrix(mat, Math.floor(x - 7), Math.floor(y - 13 + hop), pal, flip);
}

export function drawForestOwl(R, x, y, t, flip = false) {
  const blink = Math.sin(t * 1.9 + x * 0.2) > 0.94;
  const hop = Math.sin(t * 3.1 + x * 0.11) > 0.8 ? -1 : 0;
  const pal = {
    k: PAL.ink,
    f: "#8f7a68",
    F: "#665446",
    c: PAL.cream,
    g: PAL.gold,
    y: "#e89f38",
    r: "#b8293d",
    e: blink ? "#8f7a68" : PAL.ink,
  };
  const mat = [
    "..kk....kk..",
    ".kFkk..kkFk.",
    ".kffffffffk.",
    "kfggkffkggfk",
    "kfgekffkegfk",
    "kffkkyykffk.",
    ".kffccccffk.",
    ".krrrrrrrrk.",
    "kFfccFcccfFk",
    "kFfcFccFcfFk",
    "kFfccccccfFk",
    ".kFFccccFFk.",
    "..kky..ykk..",
  ];
  R.drawMatrix(mat, Math.floor(x - 6), Math.floor(y - 13 + hop), pal, flip);
}


// ===== CHAPTER 8: POSTAL SNOWY OWL MATILDA (in navy postal cap & crimson scarf!) =====
export function drawMatilda(R, x, y, t, flip = false) {
  const blink = Math.sin(t * 2.1 + 1.2) > 0.94;
  const bob = Math.sin(t * 2.6) > 0.72 ? -1 : 0;
  const pal = {
    k: PAL.ink,
    n: "#1e3a63", // navy postal cap
    g: PAL.gold,  // brass cap badge & amber eyes
    w: "#f2f6fc", // snowy white plumage
    s: "#cad8eb", // soft wing shading
    d: "#7d90ad", // snowy owl flecks
    r: "#c93448", // warm crimson scarf
    y: "#e89f38", // beak & talons
    e: blink ? "#f2f6fc" : PAL.ink,
    m: PAL.cream, // envelope
  };
  const mat = [
    "....kkkkkk....",
    "...knnggnnk...",
    "..knnnnnnnnk..",
    "..kkkkkkkkkk..",
    ".kwwwwwwwwwwk.",
    "kwggkwwwwkggwk",
    "kwgekwwwwkegwk",
    "kwwwkkyykkwwwk",
    ".kwwrrrrrrwwk.",
    "kswwrrwwrrwwsk",
    "ksdwwwwwwwwdsk",
    "kswwdwwwwdwwsk",
    "kswwwwwwwwmmsk",
    ".ksswwwwwwssk.",
    "..kksswwsskk..",
    "...kky..ykk...",
  ];
  R.drawMatrix(mat, Math.floor(x - 7), Math.floor(y - 16 + bob), pal, flip);
}

// ---- Пекарь Имбирь (1-в-1 пряничный пекарь из пекарни 1-й главы!) ----
export function drawImbir(R, x, y, t, flip = false) {
  const { px, drawMatrix } = R;
  const bob = Math.sin(t * 3.0) > 0.65 ? -1 : 0;
  px(x - 8, y, 16, 2, "rgba(18, 12, 24, 0.28)");
  // Exact tall 30px 1-to-1 Gingerbread Baker Imbir from passenger_car.js (full white apron + berry buttons + legs!)
  const imbirMat = [
    ".......kkkkkkkk.......",
    ".....kkwwwwwwwwkk.....",
    "..kkkwwwwwwwwwwwwkkk..",
    ".kwwwwwwwwwwwwwwwwwwk.",
    "kwwwwwwwwwsswwwwwwwwwk",
    "kwwwwwwwwsssswwwwwwwwk",
    ".kwwsswwwwwwwwwwsswwk.",
    "..kksswwwwwwwwwwsskk..",
    "....kwwwwwwwwwwwwk....",
    "....ksswwwwwwwwssk....",
    "....kwwwwwwwwwwwwk....",
    "....kkkkkkkkkkkkkk....",
    "...kccwwccccccwwcck...",
    "..kcccccccccccccccck..",
    "..kccwkccccccccwkcck..",
    "..kcckkcccccccckkcck..",
    "..kcppccccccccccppck..",
    "..kcccccckcckcccccck..",
    "...kcccccckkcccccck...",
    "....kcccccccccccck....",
    "...kkcckwwwwwwkcckk...",
    "..kccckwwrwwrwwkccck..",
    "..kcckkwwwwwwwwkkcck..",
    "...kk.kwwsssswwk.kk...",
    "......kwwwwwwwwk......",
    "......kkcccccckk......",
    ".....kcccCkkCccck.....",
    ".....kccck..kccck.....",
    ".....kCcck..kccCk.....",
    "......kkk....kkk......",
  ];
  drawMatrix(imbirMat, x - 11, y - 29 + bob, {
    k: PAL.ink, w: PAL.cream, s: PAL.snowCrisp, c: PAL.mustard1, C: PAL.wood3, p: PAL.blush, r: PAL.berry2,
  }, flip);
}

// ---- Кошка Булочка (пухлая грушевидная рыжая мурлыка из пекарни!) ----
export function drawCat(R, x, y, t, flip = false) {
  const { drawMatrix } = R;
  const purr = Math.sin(t * 3.8) > 0.65 ? -1 : 0;
  const mat = [
    "...kk.....kk....",
    "..kppk...kppk...",
    "..kpaakkkkaapk..",
    ".kaaaadaadaaaak.",
    ".kaaaaaaaaaaaak.",
    "kaakkkaaaakkkaak",
    "kdaakaaataakaadk",
    "kaaaaaakakaaaaak",
    "kaaaaaffffaaaaak",
    "kdaaaaffffaaaadk",
    "kaaaaffffffaakak",
    ".kaaaffffffakdak",
    ".kkffkffffkkkaak",
    "..kkkkkkkkkkkkk.",
  ];
  drawMatrix(mat, x - 8, y - 14 + purr, {
    k: PAL.ink, a: "#e38c42", d: "#b55d24", p: PAL.blush, f: PAL.cream, t: "#f5b878",
  }, flip);
}

// ---- Олень Борис (СТОЯЧИЙ — 1-в-1 голова, ветвистые рога, ушки, мордочка и норвежский свитер из вагона-ресторана!) ----
export function drawBorisStanding(R, x, y, t, flip = false) {
  const { px, drawMatrix } = R;
  const bob = Math.sin(t * 2.1) > 0.78 ? -1 : 0;
  const blink = (t % 4.3) < 0.14;
  const bx = Math.floor(x - 10);
  const by = Math.floor(y - 31 + bob);

  // Soft ground shadow
  px(x - 8, y, 16, 2, "rgba(18, 12, 24, 0.28)");

  // 1. Exact branching antlers from dining_car drawBoris!
  drawMatrix([
    "..a...a...a..a..",
    "..a..a.....a.a..",
    "...aa.......aa..",
    "....a.......a...",
    "....a.......a...",
  ], bx + 2, by, { a: PAL.antler }, flip);

  // 2. Exact rounded ears, deer head & warm snout from dining_car drawBoris!
  drawMatrix([
    ".kk..kkkkkkk..kk..",
    "kddkkdDDDDDdkkddk.",
    ".kkkddDDDDDDdkkk..",
    "...kddDDDDDDdk....",
    "...kddDedDDDdkk...",
    "...kddDedDDDdllk..",
    "...kddddDDDDdllkk.",
    "....kddddddddllk..",
    ".....kddddddddk...",
  ], bx + 1, by + 5, {
    k: PAL.ink, d: PAL.deer1, D: PAL.deer2, l: PAL.deerLight,
    e: blink ? PAL.deer0 : PAL.ink,
  }, flip);

  // Cute black nose tip (flipped cleanly if facing left!)
  px(flip ? (bx + 1) : (bx + 16), by + 10, 2, 2, PAL.ink);

  // 3. Exact cozy Nordic snowflake berry sweater from dining_car drawBoris!
  drawMatrix([
    "....krrrrrrrrrk...",
    "...krrbrrbrrbrrk..",
    "..krrbrrbrrbrrbrk.",
    "..krrrrrrrrrrrk...",
    ".krrwrrrrrrwrrrk..",
    ".krrrrrwwrrrrrrk..",
    ".krrwrrrrrrwrrrk..",
    ".krrrrrrrrrrrrrk..",
    ".krrbrrrrrrrbrrk..",
    "..krrrrrrrrrrrk...",
    "..kkkkkkkkkkkkk...",
  ], bx, by + 14, { k: PAL.ink, r: PAL.berry1, b: PAL.berry0, w: PAL.cream }, flip);

  // Fluffy cream tail peeking out behind sweater
  px(flip ? (bx + 15) : (bx - 1), by + 22, 3, 3, PAL.cream);

  // 4. Sturdy standing deer legs & dark hooves!
  drawMatrix([
    "...kdddk..kdddk...",
    "...kdddk..kdddk...",
    "...kd0dk..kd0dk...",
    "...k000k..k000k...",
    "...kkkkk..kkkkk...",
  ], bx, by + 25, { k: PAL.ink, d: PAL.deer1, "0": PAL.deer0 }, flip);
}
