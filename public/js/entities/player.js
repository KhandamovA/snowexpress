import { PAL, COAT_OPTIONS, SCARF_OPTIONS } from "../core/palette.js";

export function createInitialPlayers() {
  return [
    {
      id: 0, name: "Пассажир 1", x: 76, y: 125, dir: 1, moving: false, walkT: 0,
      hat: "none", scarf: "berry", coat: "mustard", hair: "short",
      drink: null, sipsLeft: 0, sipT: 0, eatT: 0, eatItem: "cookie",
      vx: 0, vy: 0, onIce: false, spinT: 0, sparklerT: 0,
      blinkT: 2.5, targetX: null, targetY: null, hidden: false
    },
    {
      id: 1, name: "Пассажир 2", x: 106, y: 125, dir: 1, moving: false, walkT: 0,
      hat: "none", scarf: "mustard", coat: "berry", hair: "bob",
      drink: null, sipsLeft: 0, sipT: 0, eatT: 0, eatItem: "cookie",
      vx: 0, vy: 0, onIce: false, spinT: 0, sparklerT: 0,
      blinkT: 4.1, targetX: null, targetY: null, hidden: false
    },
  ];
}

function drawPlayerMug(px, x, y, drinkName, flip) {
  const rx = Math.floor(x), ry = Math.floor(y);
  if (drinkName === "Мандариновый чай") {
    px(rx, ry, 5, 6, PAL.ink);
    px(rx + 1, ry + 1, 3, 4, PAL.snowCrisp);
    px(rx + 1, ry + 2, 3, 2, PAL.tangerine);
  } else if (drinkName === "Юдзу-чай") {
    px(flip ? rx + 5 : rx - 1, ry + 2, 1, 2, PAL.ink);
    px(rx, ry, 5, 6, PAL.ink);
    px(rx + 1, ry + 1, 3, 4, "#e8c47a");
    px(rx + 1, ry + 1, 3, 2, "#ffa834");
    px(rx + 3, ry - 1, 2, 2, PAL.tangerine);
  } else if (drinkName === "Горячее молоко") {
    px(flip ? rx + 5 : rx - 1, ry + 2, 1, 2, PAL.ink);
    px(rx, ry, 5, 6, PAL.ink);
    px(rx + 1, ry + 1, 3, 4, PAL.winter1);
    px(rx + 1, ry + 1, 3, 2, "#ffffff");
  } else if (drinkName === "Хвойный чай") {
    px(flip ? rx + 5 : rx - 1, ry + 2, 1, 2, PAL.ink);
    px(rx, ry, 5, 6, PAL.ink);
    px(rx + 1, ry + 1, 3, 4, PAL.cream);
    px(rx + 1, ry + 1, 3, 1, PAL.amber);
    // Tiny green pine sprig peeking out of the mug!
    px(rx + 3, ry - 1, 2, 2, PAL.emerald2);
  } else if (drinkName === "Горячий сбитень") {
    px(flip ? rx + 5 : rx - 1, ry + 2, 1, 2, PAL.ink);
    px(rx, ry, 5, 6, PAL.ink);
    px(rx + 1, ry + 1, 3, 4, PAL.wood3);
    px(rx + 1, ry + 1, 3, 1, PAL.amber);
    // Tiny cinnamon stick peeking out
    px(rx + 3, ry - 1, 1, 2, PAL.wood1);
  } else if (drinkName && drinkName.includes("зефир")) {
    px(flip ? rx + 5 : rx - 1, ry + 2, 1, 2, PAL.ink);
    px(rx, ry, 5, 6, PAL.ink);
    px(rx + 1, ry + 1, 3, 4, PAL.berry2);
    px(rx + 1, ry + 1, 3, 1, PAL.cocoa);
    // Flat 2D pixel marshmallow cubes on top
    px(rx + 1, ry - 1, 1, 1, "#ffffff");
    px(rx + 3, ry - 1, 1, 1, PAL.cream);
  } else {
    px(flip ? rx + 5 : rx - 1, ry + 2, 1, 2, PAL.ink);
    px(rx, ry, 5, 6, PAL.ink);
    px(rx + 1, ry + 1, 3, 4, PAL.cream);
    px(rx + 1, ry + 1, 3, 1, PAL.cocoa);
  }
}

export function drawPlayer(R, pl, t, sy) {
  if (pl.hidden) return;
  const { px, drawMatrix } = R;
  const coat = COAT_OPTIONS.find((c) => c.id === pl.coat) || COAT_OPTIONS[0];
  const scarf = SCARF_OPTIONS.find((s) => s.id === pl.scarf) || SCARF_OPTIONS[0];

  const spinning = (pl.spinT || 0) > 0;
  // 8-frame SLYNYRD-style natural walk cycle (or graceful glide on ice!)
  const walkFrame = pl.moving ? (Math.floor(pl.walkT) % 8) : -1;
  const walkBobs = [0, 1, 0, 0, 0, 1, 0, 0];
  const bob = spinning ? (Math.sin(t * 28) > 0 ? -1 : 0) : (walkFrame >= 0 ? walkBobs[walkFrame] : 0);
  const sip = pl.sipT > 0;
  const eating = (pl.eatT || 0) > 0;
  const hasDrink = Boolean(pl.drink && pl.sipsLeft > 0);
  const blink = pl.blinkT < 0.13;
  const flip = spinning ? (Math.floor(pl.spinT * 14) % 2 === 0) : (pl.dir === -1);

  const x0 = Math.floor(pl.x) - 10;
  const baseY = Math.floor(pl.y) - 34 + sy;
  const seated = Boolean(pl.seated);
  const inBath = Boolean(pl.inBath);
  const y0 = baseY + bob + (pl.onSled ? 4 : 0);

  if (!seated && !inBath) px(pl.x - 7, pl.y + sy, 14, 2, pl.onIce ? "rgba(25, 58, 96, 0.32)" : "rgba(18, 9, 14, 0.45)");

  const legIdle = [
    ".....kkkk..kkkk.....",
    ".....kppk..kppk.....",
    ".....kppk..kppk.....",
    ".....kppk..kppk.....",
    ".....kbbk..kbbk.....",
    ".....kbbbk.kbbbk....",
    ".....kkkkkkkkkkk....",
  ];
  const legWalk8 = [
    [
      "....kkkk...kkkk.....",
      "....kPPk....kppk....",
      "...kPPk.....kppk....",
      "...kPPk.....kppk....",
      "...kBBk.....kbbk....",
      "...kBBBk....kbbbk...",
      "...kkkkk....kkkkk...",
    ],
    [
      "....kkkk..kkkk......",
      "....kPPk..kppk......",
      "...kPPk...kppk......",
      "...kBBk...kppk......",
      "...kBBBk..kbbk......",
      "...kkkkk..kbbbk.....",
      "..........kkkkk.....",
    ],
    [
      "......kkkkkkkk......",
      "......kPPkppk.......",
      "......kPPkppk.......",
      "......kBBkppk.......",
      "......kBBBkbbk......",
      "......kkkkkbbbk.....",
      "..........kkkkk.....",
    ],
    [
      ".....kkkk..kkkk.....",
      ".....kppk...kPPk....",
      ".....kppk...kPPk....",
      ".....kppk...kBBk....",
      ".....kbbk...kBBBk...",
      ".....kbbbk..kkkkk...",
      ".....kkkkk..........",
    ],
    [
      "....kkkk...kkkk.....",
      "....kppk....kPPk....",
      "...kppk.....kPPk....",
      "...kppk.....kPPk....",
      "...kbbk.....kBBk....",
      "...kbbbk....kBBBk...",
      "...kkkkk....kkkkk...",
    ],
    [
      "....kkkk..kkkk......",
      "....kppk..kPPk......",
      "...kppk...kPPk......",
      "...kbbk...kPPk......",
      "...kbbbk..kBBk......",
      "...kkkkk..kBBBk.....",
      "..........kkkkk.....",
    ],
    [
      "......kkkkkkkk......",
      "......kppkPPk.......",
      "......kppkPPk.......",
      "......kbbkPPk.......",
      "......kbbbkBBk......",
      "......kkkkkBBBk.....",
      "..........kkkkk.....",
    ],
    [
      ".....kkkk..kkkk.....",
      ".....kPPk...kppk....",
      ".....kPPk...kppk....",
      ".....kPPk...kbbk....",
      ".....kBBk...kbbbk...",
      ".....kBBBk..kkkkk...",
      ".....kkkkk..........",
    ],
  ];
  drawMatrix(walkFrame >= 0 ? legWalk8[walkFrame] : legIdle, x0, baseY + 27, {
    k: PAL.ink, p: PAL.skyLow, P: PAL.skyTop,
    b: pl.id === 0 ? PAL.wood3 : PAL.wood2,
    B: pl.id === 0 ? PAL.wood1 : PAL.wood0,
  }, flip);

  // Gleaming ice-skate blades when gliding on the frozen pond
  if (pl.onIce) {
    px(pl.x - 5, pl.y + sy, 4, 1, PAL.ice2);
    px(pl.x + 1, pl.y + sy, 4, 1, PAL.ice2);
  }

  const coatIdle = [
    "....kkkkkkkkkkkk....",
    "...kcccCccccCccck...",
    "..kccccCccccCcccck..",
    "..kCcccCccccCcccCk..",
    "..kCcccCccccCcccCk..",
    "..kCcccCccccCcccCk..",
    "..kCcccCccccCcccCk..",
    "..kmmkkcccccckkmmk..",
    "...kk..kcccck..kk...",
    "....kkkkkkkkkkkk....",
  ];
  const coatWalkA = [
    "....kkkkkkkkkkkk....",
    "...kcccCccccCccck...",
    "..kccccCccccCcccck..",
    "..kCcccCccccCcccCk..",
    "..kCcccCccccCcccMk..",
    "..kmmccCccccCcccMk..",
    "...kkccCccccCccckk..",
    "....kcccccccccck....",
    "....kcccccccccck....",
    "....kkkkkkkkkkkk....",
  ];
  const coatWalkMid = [
    "....kkkkkkkkkkkk....",
    "...kcccCccccCccck...",
    "..kccccCccccCcccck..",
    "..kCcccCccccCcccCk..",
    "..kCcccCccccCcccCk..",
    "..kCcccCccccCcccCk..",
    "..kCmmkCccccCcccCk..",
    "...kmmkccccccckk....",
    "....kcccccccccck....",
    "....kkkkkkkkkkkk....",
  ];
  const coatWalkB = [
    "....kkkkkkkkkkkk....",
    "...kcccCccccCccck...",
    "..kccccCccccCcccck..",
    "..kCcccCccccCcccCk..",
    "..kMcccCccccCcccCk..",
    "..kMcccCccccCccmmk..",
    "...kkccCccccCccmmk..",
    "....kcccccccccckk...",
    "....kcccccccccck....",
    "....kkkkkkkkkkkk....",
  ];
  const coatWithDrink = [
    "....kkkkkkkkkkkk....",
    "...kcccCccccCccck...",
    "..kccccCccccCccck...",
    "..kCcccCccccCccck...",
    "..kCcccCccccCccck...",
    "..kCcccCccccCccck...",
    "..kCcccCccccCccck...",
    "..kmmkkcccccckk.....",
    "...kk..kcccccck.....",
    "....kkkkkkkkkkk.....",
  ];
  const coatSeq = [coatWalkA, coatWalkA, coatWalkMid, coatWalkMid, coatWalkB, coatWalkB, coatWalkMid, coatWalkMid];
  const torsoMat = (hasDrink || eating) ? coatWithDrink : (walkFrame >= 0 ? coatSeq[walkFrame] : coatIdle);
  drawMatrix(torsoMat, x0, y0 + 18, {
    k: PAL.ink, c: coat.c1, C: coat.c0, m: PAL.berry1, M: PAL.berry0
  }, flip);

  const headShort = [
    ".....kkkkkkkkkk.....", "...kkhhhhhhhhhhkk...", "..khhHHhhhhhhHHhhk..",
    "..khhhhhhhhhhhhhhk..", "..khhsshhsshhsshhk..", "..khsssssssssssssk..",
    "..khsssessssessssk..", "..khsssessssessssk..", "..kssbssssssssbssk..",
    "...kSSSSSSSSSSSSk...", "....kkkkkkkkkkkk....",
  ];
  const headBob = [
    ".....kkkkkkkkkk.....", "...kkhhhhhhhhhhkk...", "..khhHHhhhhhhHHhhk..",
    "..khhhhhhhhhhhhhhk..", "..khhhsssssshhhhhk..", "..khhhsssssssshhhk..",
    "..khhssessssesshhk..", "..khhssessssesshhk..", "..khhbssssssssbhhk..",
    "..khhSSSSSSSSSShhk..", "...kkkkkkkkkkkkkk...",
  ];
  drawMatrix(pl.hair === "bob" ? headBob : headShort, x0, y0 + 5, {
    k: PAL.ink, h: PAL.hair0, H: PAL.hair1, s: PAL.skin, S: PAL.skinShade, b: PAL.blush,
    e: (sip || eating || blink) ? PAL.wood2 : PAL.ink
  }, flip);
  if (sip || eating) {
    px(x0 + (flip ? 6 : 11), y0 + 12, 2, 1, PAL.ink);
    px(x0 + (flip ? 11 : 6), y0 + 12, 2, 1, PAL.ink);
  } else if ((pl.animeEyesLevel || 0) > 0 && !blink) {
    const lv = Math.min(5, pl.animeEyesLevel || 0);
    // Escalating hilarious anime eyes: Level 1 (cute) -> Level 5 (absurdly giant saucers bulging outside the head!)
    const dims = [
      null,
      { w: 3, h: 4, lx: 5,  rx: 12, dy: 10 }, // Lv 1: cute kawaii
      { w: 4, h: 5, lx: 4,  rx: 12, dy: 9  }, // Lv 2: big sparkling
      { w: 5, h: 6, lx: 3,  rx: 12, dy: 9  }, // Lv 3: huge!
      { w: 6, h: 7, lx: 1,  rx: 13, dy: 8  }, // Lv 4: bulging past face edges!
      { w: 8, h: 8, lx: -1, rx: 13, dy: 7  }, // Lv 5: ABSURD GIANT SAUCERS PROTRUDING OUTSIDE HEAD!
    ][lv];
    const ey = y0 + dims.dy;
    const pulse = Math.sin(t * 9) > 0 ? 1 : 0;
    for (const ex of [x0 + dims.lx, x0 + dims.rx]) {
      // White sclera rim when bulging (lv >= 3)
      if (lv >= 3) px(ex - 1, ey - 1, dims.w + 2, dims.h + 2, PAL.ink);
      px(ex, ey, dims.w, dims.h, "#ffffff");
      // Deep indigo/sapphire anime iris
      px(ex + 1, ey, Math.max(2, dims.w - 2), dims.h, "#15122b");
      px(ex + 1, ey + 1, Math.max(2, dims.w - 2), Math.max(2, dims.h - 2), lv >= 4 ? "#4285f4" : "#356fd4");
      px(ex + 1, ey + Math.floor(dims.h * 0.55), Math.max(2, dims.w - 2), Math.max(1, Math.floor(dims.h * 0.3)), "#7ad4ff");
      if (lv === 5) {
        // Starlight magenta-gold anime gleam at max level!
        px(ex + 2, ey + Math.floor(dims.h * 0.65), Math.max(2, dims.w - 4), 1, "#ffb8f0");
      }
      // Big shimmering anime specular highlights!
      const sp = lv >= 4 ? 3 : 2;
      px(ex + 1, ey + 1, sp, sp, "#ffffff");
      px(ex + dims.w - 2, ey + dims.h - 2, 1, 1, "#ffffff");
    }
    // Rosy anime blush & floating sparkles at Lv 4–5!
    px(x0 + 2, ey + dims.h - 1, 2, 1, "#ff8ca8");
    px(x0 + 16, ey + dims.h - 1, 2, 1, "#ff8ca8");
    if (lv >= 4) {
      px(x0 - 2, ey - 1 + pulse, 2, 2, PAL.gold);
      px(x0 + 20, ey + 2 - pulse, 2, 2, "#ffffff");
    }
  }

  const scarfIdle = [
    ".....kkkkkkkkkk.....", "....kssssssssssk....", "....kSSssssssSSk....",
    ".....kkkkkssskk.....", "..........kSsk......", "..........kssk......",
    "..........kS.k......", "..........k..k......",
  ];
  const scarfWalkSway = [
    ".....kkkkkkkkkk.....", "....kssssssssssk....", "....kSSssssssSSk....",
    ".....kkkkkssskk.....", ".........kSsk.......", "........kssk........",
    "........kS.k........", "........k..k........",
  ];
  const scarfStripedIdle = [
    ".....kkkkkkkkkk.....", "....kssPPssPPssk....", "....kSSPPssPPSSk....",
    ".....kkkkkPsskk.....", "..........kPPk......", "..........kssk......",
    "..........kP.k......", "..........k..k......",
  ];
  const scarfStripedSway = [
    ".....kkkkkkkkkk.....", "....kssPPssPPssk....", "....kSSPPssPPSSk....",
    ".....kkkkkPsskk.....", ".........kPPk.......", "........kssk........",
    "........kP.k........", "........k..k........",
  ];
  const isSway = (walkFrame === 0 || walkFrame === 1 || walkFrame === 4 || walkFrame === 5);
  const scarfMat = scarf.stripe
    ? (isSway ? scarfStripedSway : scarfStripedIdle)
    : (isSway ? scarfWalkSway : scarfIdle);
  drawMatrix(scarfMat, x0, y0 + 15, { k: PAL.ink, s: scarf.c1, S: scarf.c0, P: scarf.stripe || scarf.c1 }, flip);

  if (pl.inBath || pl.hat === "towel") {
    drawMatrix([
      "........kkk.........",
      ".......kttgk........",
      "......kttTTk........",
      "....kkwwwwwwkk......",
      "...kwwwwwwwwwwk.....",
      "...kwwsssssswwk.....",
      "...kkkkkkkkkkkk.....",
    ], x0, y0, {
      k: PAL.ink, w: "#ffffff", s: "#d8e4f0",
      t: "#f28322", T: "#ffb84d", g: PAL.emerald2,
    }, flip);
  } else if (pl.hat === "beanie") {
    drawMatrix([
      "........kkkk........", ".......kwwwwk.......", ".....kkrrrrrrkk.....",
      "....krrwwrrwwrrk....", "...krrrrrrrrrrrrk...", "...kwwwwwwwwwwwwk...", "...kkkkkkkkkkkkkk...",
    ], x0, y0, { k: PAL.ink, r: PAL.berry1, w: PAL.cream }, flip);
  } else if (pl.hat === "santa") {
    drawMatrix([
      "......kkkkkk........", ".....krrrrrrkk......", "....krrrrrrrrrk.....",
      "...krrrrrrrrrkwwk...", "...kwwwwwwwwwkwwk...", "...kkkkkkkkkkkkkk...",
    ], x0, y0 + 1, { k: PAL.ink, r: PAL.berry1, w: PAL.cream }, flip);
  } else if (pl.hat === "antlers") {
    drawMatrix([
      "...a..a......a..a...", "....aa........aa....", ".....a........a.....", "....krrrrrrrrrrk....",
    ], x0, y0 + 2, { a: PAL.antler, k: PAL.ink, r: PAL.berry2 }, flip);
  } else if (pl.hat === "ushanka") {
    drawMatrix([
      ".....kkkkkkkkkk.....", "....kbbbbbbbbbbk....", "...kbwwwwwwwwwwbk...",
      "...kwwwwwwwwwwwwk...", "...kwwk......kwwk...", "...kwwk......kwwk...",
    ], x0, y0 + 2, { k: PAL.ink, b: PAL.winter1, w: PAL.cream }, flip);
  } else if (pl.hat === "postal") {
    // Cozy blue postal carrier cap with golden snowflake badge!
    drawMatrix([
      "....kkkkkkkkkkkk....",
      "...kbbbbBBBBbbbbk...",
      "..kbbbbbbGGbbbbbbk..",
      "..kbbbbbgGGgbbbbbk..",
      "...kddddddddddddk...",
      "..kddDDDDDDDDDDddk..",
      "..kkkkkkkkkkkkkkkk..",
    ], x0, y0, {
      k: PAL.ink, b: PAL.winter1, B: PAL.ice0, d: PAL.navyCoat1, D: PAL.navyCoat0,
      g: PAL.amber, G: PAL.gold,
    }, flip);
  } else if (pl.hat === "captain") {
    // Crisp white-topped naval captain's cap with navy band, glossy visor & golden anchor!
    drawMatrix([
      "....kkkkkkkkkkkk....",
      "...kwwwwWWWWwwwwk...",
      "..kwwwwwwGGwwwwwwk..",
      "..kwwwwwgGGgwwwwwk..",
      "...kddddddddddddk...",
      "..kddDDggggggDDddk..",
      "..kkkkkkkkkkkkkkkk..",
    ], x0, y0, {
      k: PAL.ink, w: PAL.snowCrisp, W: PAL.cream, d: PAL.navyCoat1, D: PAL.navyCoat0,
      g: PAL.gold, G: PAL.lantern,
    }, flip);
  } else if (pl.hat === "beret") {
    // Cozy burgundy artist/director beret with tiny stem & gold pin!
    drawMatrix([
      ".......kk...........",
      "....kkkBBkkkk.......",
      "..kkBBBBBBBBbkk.....",
      ".kBBbBBBBBBBBbbk....",
      "..kbbBBGBbbbbbk.....",
      "...kkkkkkkkkkk......",
    ], x0, y0 + 1, {
      k: PAL.ink, b: "#6e1c2b", B: "#a82d42", G: PAL.gold,
    }, flip);
  } else if (pl.hat === "penguin") {
    // Cute penguin-face knit beanie won at the Chapter 2 shooting gallery!
    drawMatrix([
      "......kkkkkkkk......",
      "....kkddddddddkk....",
      "...kddwwwwwwwwddk...",
      "...kdwkwwwwwkwddk...",
      "...kdbwwwoowwwbdk...",
      "...kcccccccccccdk...",
      "...kkkkkkkkkkkkkk...",
    ], x0, y0, {
      k: PAL.ink, d: PAL.navyCoat1, w: PAL.snowCrisp,
      o: PAL.tangerine, b: PAL.blush, c: PAL.snowMist,
    }, flip);
  } else if (pl.hat === "cat_ears") {
    // Detailed knitted cat-ear beanie with shaded violet wool, pink inner ears & ribbed cuff!
    drawMatrix([
      "...kk........kk.....",
      "..kDDk......kDDk....",
      "..kDpDkkkkkkDpDk....",
      "..kDppDDDDDDppDk....",
      "..kDDdDDwwDDdDDk....",
      "..kwwdwwddwwdwwk....",
      "...kkkkkkkkkkkk.....",
    ], x0, y0, { k: PAL.ink, D: "#4f3b66", d: "#312342", p: "#ff9eb5", w: "#e8dcfa" }, flip);
  } else if (pl.hat === "bear_hood") {
    // Plush shaded teddy-bear knit hood with rounded ears, cream inner fluff & cozy fleece trim!
    drawMatrix([
      "..kkk........kkk....",
      ".kBBbk.kkkk.kbBBk...",
      ".kBcbkkBBBBkkbcBk...",
      "..kBBbBBBBBBbBBk....",
      "..kbbBBbBBbBBbbk....",
      "..kccwwccccwwcck....",
      "...kkkkkkkkkkkk.....",
    ], x0, y0, { k: PAL.ink, b: "#784420", B: "#b5723f", c: "#f2d8b3", w: "#fff5e4" }, flip);
  } else if (pl.hat === "fox_ears") {
    // Detailed ginger-fox winter hat with crisp white ear tips, shaded fur & fluffy white cuff!
    drawMatrix([
      "..kk..........kk....",
      "..kwwk......kwwk....",
      "..kfFwk.kk.kwFfk....",
      "..kffFFkFFkFFffk....",
      "..kfffFFffFFfffk....",
      "..kwwsswwwwsswwk....",
      "...kkkkkkkkkkkk.....",
    ], x0, y0, { k: PAL.ink, f: "#c44d18", F: "#f28a38", w: "#fff6e8", s: "#d8e4f0" }, flip);
  } else if (pl.hat === "earmuffs") {
    // Plush winter earmuffs with stitched crimson headband & shaded snowy fur ear-puffs!
    drawMatrix([
      ".....kkkkkkkk.......",
      "....krrRRrrrrk......",
      "...krk......krk.....",
      "..kwwk......kwwk....",
      ".kwwwsk....kwwwsk...",
      ".kwwssk....kwwssk...",
      "..kkkk......kkkk....",
    ], x0, y0 + 2, { k: PAL.ink, r: PAL.berry0, R: PAL.berry2, w: "#ffffff", s: "#b8d2eb" }, flip);
  } else if (pl.hat === "tophat") {
    // Classic Victorian winter top hat with glossy highlight, crimson satin band & holly berries!
    drawMatrix([
      ".....kkkkkkkk.......",
      "....kddDDddddk......",
      "....kddDDddddk......",
      "....kddDdddddk......",
      "....krrrrrrgbrk.....",
      "..kkkkkkkkkkkkkk....",
      "..kddDDddddddddk....",
      "...kkkkkkkkkkkk.....",
    ], x0, y0 - 2, { k: PAL.ink, d: "#1f263b", D: "#435075", r: "#c92b46", g: "#3ba85c", b: "#ff5972" }, flip);
  } else if (pl.hat === "wizard") {
    // Detailed starry midnight-blue wizard hat with bent tip, golden moon/stars & stitched brim!
    drawMatrix([
      ".........kkk........",
      ".......kkbBBk.......",
      "......kbggBbk.......",
      ".....kbbBBBBbk......",
      "....kbbgBBbgbbk.....",
      "...kggYYYYgggggk....",
      ".kkkkkkkkkkkkkkkk...",
      "..kbbBBBBbbbbbbk....",
    ], x0, y0 - 2, { k: PAL.ink, b: "#182859", B: "#2c468f", g: PAL.gold, Y: "#fff5b8" }, flip);
  } else if (pl.hat === "crown") {
    // Ornate shaded golden fairytale crown with pearl tips, ruby & sapphire center jewels!
    drawMatrix([
      "...w....ww....w.....",
      "...kg..kYYk..gk.....",
      "...kYgkYggYkggk.....",
      "...kdrgYrggbgdk.....",
      "...kggggYYggggk.....",
      "...kkkkkkkkkkkk.....",
    ], x0, y0, { k: PAL.ink, g: PAL.gold, Y: "#fff5b8", d: "#b87e18", r: "#e0344c", b: "#5cc8ff", w: "#ffffff" }, flip);
  } else if (pl.hat === "snowflake") {
    // Delicate faceted crystal-ice winter tiara with glowing snowflake star & silver filigree!
    drawMatrix([
      ".......w.ww.w.......",
      "........cccc........",
      ".....kccwwwwcck.....",
      "....kcSscwwcsSck....",
      "...kssSSssssSSssk...",
      "...kkkkkkkkkkkkkk...",
    ], x0, y0, { k: PAL.ink, s: "#94badb", S: "#d4ecff", c: "#6be0ff", w: "#ffffff" }, flip);
  }

  if (eating) {
    const chew = Math.sin(t * 16) > 0 ? 1 : 0;
    const eatArm = [
      "..............kkkk..", "..............kmmk..", "..............kcck..",
      "..............kcck..", ".............kccCk..", ".............kcck...",
      "..............kkk...",
    ];
    drawMatrix(eatArm, x0, y0 + 14 + chew, { k: PAL.ink, c: coat.c1, C: coat.c0, m: PAL.berry1 }, flip);
    const cx = flip ? x0 + 2 : x0 + 13;
    const cy = y0 + 11 + chew;
    if (pl.eatItem === "mandarin") {
      // Bright juicy mandarin orange!
      if (pl.eatT > 0.45) {
        px(cx, cy, 5, 5, PAL.ink);
        px(cx + 1, cy + 1, 3, 3, "#f28322");
        px(cx + 1, cy + 1, 2, 1, "#ffb84d");
        px(cx + 2, cy, 2, 1, PAL.emerald2);
      } else {
        px(cx + 1, cy + 1, 3, 3, PAL.ink);
        px(cx + 2, cy + 2, 1, 1, "#ffb84d");
      }
    } else if (pl.eatItem === "apple") {
      // Glossy red candied apple on a wooden stick!
      px(cx + 2, cy + 4, 1, 3, PAL.wood3);
      if (pl.eatT > 0.45) {
        px(cx, cy, 5, 5, PAL.ink);
        px(cx + 1, cy + 1, 3, 3, PAL.berry2);
        px(cx + 1, cy + 1, 1, 1, PAL.cream);
        px(cx + 3, cy + 3, 1, 1, PAL.berry0);
      } else {
        px(cx + 1, cy + 1, 3, 3, PAL.ink);
        px(cx + 2, cy + 2, 1, 1, PAL.berry2);
      }
    } else {
      if (pl.eatT > 0.45) {
        px(cx, cy, 5, 5, PAL.ink);
        px(cx + 1, cy + 1, 3, 3, PAL.wood3);
        px(cx + 2, cy, 1, 5, PAL.gold);
        px(cx, cy + 2, 5, 1, PAL.gold);
        px(cx + 2, cy + 2, 1, 1, PAL.cream);
      } else {
        px(cx + 1, cy + 1, 3, 3, PAL.ink);
        px(cx + 2, cy + 2, 1, 1, PAL.gold);
      }
    }
    const hy = y0 - 2 - Math.floor((1.4 - pl.eatT) * 6);
    px(pl.x - 1, hy, 3, 2, PAL.berry2);
    px(pl.x, hy + 2, 1, 1, PAL.berry2);
  } else if (hasDrink) {
    if (sip) {
      const sipArm = [
        "..............kkkk..", "..............kmmk..", "..............kcck..",
        "..............kcck..", ".............kccCk..", ".............kccCk..",
        ".............kcck...", "..............kkk...",
      ];
      drawMatrix(sipArm, x0, y0 + 14, { k: PAL.ink, c: coat.c1, C: coat.c0, m: PAL.berry1 }, flip);
      drawPlayerMug(px, flip ? x0 + 1 : x0 + 14, y0 + 11, pl.drink, flip);
    } else {
      const holdArm = [
        ".............kkk....", ".............kcck...", ".............kcckkk.",
        ".............kccmmk.", "..............kkkkk.",
      ];
      drawMatrix(holdArm, x0, y0 + 20, { k: PAL.ink, c: coat.c1, m: PAL.berry1 }, flip);
      drawPlayerMug(px, flip ? x0 - 3 : x0 + 18, y0 + 21, pl.drink, flip);
    }
  }

  // 5-second handheld burning sparkler (бенгальский огонь в руке)
  const spT = pl.sparklerT || 0;
  if (spT > 0) {
    const burnFrac = Math.max(0, Math.min(1, spT / 5.0));
    const handX = flip ? x0 + 2 : x0 + 17;
    const handY = y0 + 21;
    // Small raised mitten holding the wire handle
    px(handX - 1, handY, 3, 2, PAL.berry1);
    // Wire handle + remaining sparkler coating (shortens as it burns down over 5s!)
    const stickLen = 5 + Math.round(burnFrac * 5);
    const tipX = flip ? handX - 2 : handX + 2;
    const tipY = handY - stickLen;
    for (let i = 0; i <= stickLen; i++) {
      const sx = flip ? handX - Math.round((i / stickLen) * 2) : handX + Math.round((i / stickLen) * 2);
      const sy = handY - i;
      px(sx, sy, 1, 1, i > stickLen - 3 ? "#cbd8eb" : "#5a6375");
    }
    // Warm glow + crackling star + flying sparks
    if (R.drawSoftGlow) {
      const glowA = (0.28 + 0.14 * Math.abs(Math.sin(t * 28))) * (spT < 0.6 ? spT / 0.6 : 1);
      R.drawSoftGlow(tipX, tipY, 10, `rgba(255, 224, 128, ${glowA.toFixed(2)})`);
    }
    const flick = Math.floor(t * 22) % 3;
    const starCol = flick === 0 ? "#ffffff" : (flick === 1 ? PAL.gold : "#ffaa44");
    px(tipX - 2, tipY, 5, 1, starCol);
    px(tipX, tipY - 2, 1, 5, starCol);
    px(tipX, tipY, 1, 1, "#ffffff");
    // 6 lively radiating sparks
    for (let s = 0; s < 6; s++) {
      const ang = t * 7.5 + s * 1.047 + pl.id * 1.7;
      const dist = 2 + ((t * 14 + s * 3.1) % 5);
      const ox = Math.round(Math.cos(ang) * dist);
      const oy = Math.round(Math.sin(ang) * dist) + Math.floor(dist * 0.25);
      px(tipX + ox, tipY + oy, 1, 1, s % 2 === 0 ? "#fff6c2" : PAL.gold);
    }
  }
}
