import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";

export function createCh1BakeryScene(getQuest) {
  const spots = {
    doorExit:    { x: 26,  y: 124, radius: 26 },
    cat:         { x: 92,  y: 124, radius: 28 },
    cookieTable: { x: 140, y: 124, radius: 26 },
    imbir:       { x: 202, y: 124, radius: 34 },
  };
  const crumbs = [];

  function clampWalkable(x, y) {
    return { x: Math.max(20, Math.min(234, x)), y: Math.max(117, Math.min(130, y)) };
  }

  function getNearestSpot(p) {
    let best = null, bestD = Infinity;
    for (const [k, s] of Object.entries(spots)) {
      const d = Math.hypot(p.x - s.x, p.y - s.y);
      if (d < s.radius && d < bestD) { best = k; bestD = d; }
    }
    return best;
  }

  function spawnCookieCrumbs(x, y) {
    for (let i = 0; i < 12; i++) {
      crumbs.push({
        x: x + (Math.random() * 6 - 3),
        y: y - 18 + (Math.random() * 4 - 2),
        vx: (Math.random() - 0.5) * 28,
        vy: -14 - Math.random() * 14,
        life: 0.7 + Math.random() * 0.35,
        col: i % 2 === 0 ? PAL.gold : PAL.wood3,
      });
    }
  }

  function update(dt) {
    for (let i = crumbs.length - 1; i >= 0; i--) {
      const c = crumbs[i];
      c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 45 * dt; c.life -= dt;
      if (c.life <= 0) crumbs.splice(i, 1);
    }
  }

  function drawCatBulochka(R, x, y, hasCarrot, t) {
    const { spx, drawMatrix } = R;
    const purr = Math.sin(t * 3.8) > 0.6 ? 1 : 0;
    // Plush burgundy pillow with golden cord trim & corner tassels
    spx(x - 14, y + 10, 32, 8, PAL.ink);
    spx(x - 13, y + 11, 30, 6, PAL.berry1);
    spx(x - 12, y + 11, 28, 2, PAL.berry2);
    spx(x - 13, y + 15, 30, 1, PAL.gold);
    spx(x - 16, y + 15, 3, 3, PAL.gold);
    spx(x + 17, y + 15, 3, 3, PAL.gold);

    // Cute pear-shaped chubby orange cat (verified v2 sprite!)
    const catMat = [
      ".....kk.......kk......",
      "....kppk.....kppk.....",
      "....kpaakkkkkaapk.....",
      "...kaaaadaadaaaaak....",
      "...kaaaaaaaaaaaaaak...",
      "..kaakkkaaaaakkkaak...",
      "..kdaakaaataaakaadak..",
      "..kaaaaaakakaaaaaak...",
      ".kaaaaaaaaaaaaaaaaak..",
      ".kdaaaaaaafffaaaaaak..",
      ".kaaaaaaaffffaaaaaaak.",
      ".kdaaaaaaffffaaaaaaak.",
      ".kaaaaaaaffffaaaaaaak.",
      ".kaaaaffffffffaaaakdk.",
      ".kaaaaffffffffaaakaak.",
      "..kaaaaffffffaaakdaak.",
      "..kkffkffffffkkkaaaak.",
      "...kkkkkkkkkkkkkkkkk..",
    ];
    drawMatrix(catMat, x - 9, y - 5 + purr, {
      k: PAL.ink, a: PAL.amber, d: PAL.wood2, p: PAL.blush, f: PAL.skin, t: PAL.berry2
    });

    // Realistic tapered diagonal carrot with leafy green top hugged tightly in Bulochka's paws!
    if (hasCarrot) {
      const carrotMat = [
        ".....kk.kk..",
        "....kEEkEEk.",
        ".....kEEEk..",
        "....kkttkk..",
        "...ktgtttk..",
        "..ktgtCttk..",
        "..kttttCk...",
        ".kttCttk....",
        ".ktttCk.....",
        "ktttk.......",
        ".kkk........",
      ];
      drawMatrix(carrotMat, x - 1, y - 2 + purr, {
        k: PAL.ink, t: PAL.tangerine, g: PAL.gold, C: PAL.wood3, E: PAL.emerald2
      });
      // Two cute chubby cat paws hugging both sides of the carrot!
      spx(x - 1, y + 3 + purr, 3, 2, PAL.skin);
      spx(x + 6, y + 3 + purr, 3, 2, PAL.amber);
    }
  }

  function drawBakerImbir(R, x, y, t) {
    const { drawMatrix } = R;
    const bob = Math.sin(t * 3.0) > 0.65 ? 1 : 0;
    // Adorable Gingerbread Baker Imbir (verified v2 sprite!)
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
      "....kkcckwwwwkcckk....",
      "...kccckwccccwkccck...",
      "...kccckwwwwwwkccck...",
    ];
    drawMatrix(imbirMat, x - 11, y - 22 + bob, {
      k: PAL.ink, w: PAL.cream, s: PAL.snowCrisp, c: PAL.mustard1, p: PAL.blush
    });
  }

  function drawCookieTable(R, x, y, t) {
    const { spx } = R;
    // Cozy round-edged wooden tasting table with lacy cream runner
    spx(x - 12, y, 26, 5, PAL.ink);
    spx(x - 11, y + 1, 24, 3, PAL.wood3);
    spx(x - 6, y + 1, 14, 3, PAL.cream);
    spx(x - 5, y + 4, 12, 3, PAL.berry1);
    spx(x - 9, y + 5, 3, 13, PAL.ink);
    spx(x - 8, y + 5, 1, 12, PAL.wood2);
    spx(x + 8, y + 5, 3, 13, PAL.ink);
    spx(x + 9, y + 5, 1, 12, PAL.wood2);
    // Porcelain plate stacked with golden gingerbread star cookies!
    spx(x - 7, y - 3, 16, 4, PAL.ink);
    spx(x - 6, y - 2, 14, 2, PAL.snowCrisp);
    // Three star cookies piled invitingly
    spx(x - 4, y - 6, 5, 4, PAL.wood3); spx(x - 3, y - 5, 3, 2, PAL.gold);
    spx(x + 1, y - 6, 5, 4, PAL.wood3); spx(x + 2, y - 5, 3, 2, PAL.gold);
    spx(x - 1, y - 8, 5, 4, PAL.mustard1); spx(x, y - 7, 3, 2, PAL.cream);
    // Warm inviting sparkle above the cookie plate
    if (Math.sin(t * 4.2) > 0.35) {
      spx(x + 1, y - 12, 1, 3, PAL.gold);
      spx(x, y - 11, 3, 1, PAL.cream);
    }
  }

  function drawInteractHint(R, x, y, t) {
    const { spx } = R;
    const bob = Math.round(Math.sin(t * 5) * 1.2);
    const rx = Math.floor(x) - 6, ry = Math.floor(y) + bob;
    spx(rx, ry, 12, 10, PAL.ink);
    spx(rx + 1, ry + 1, 10, 8, PAL.gold);
    spx(rx + 2, ry + 2, 8, 6, PAL.wood0);
    spx(rx + 4, ry + 3, 4, 1, PAL.gold);
    spx(rx + 4, ry + 5, 3, 1, PAL.gold);
    spx(rx + 4, ry + 7, 4, 1, PAL.gold);
    spx(rx + 4, ry + 3, 1, 5, PAL.gold);
  }

  function render(R, t, players, soloMode, activeIdx, showHints) {
    const { spx, drawSoftGlow } = R;
    const q = getQuest();

    // Warm timber walls, ceiling beams & wooden floorboards
    spx(0, 0, VIEW_W, 112, PAL.wood0);
    for (let x = 0; x < VIEW_W; x += 10) spx(x, 0, 1, 112, PAL.ink);
    spx(0, 0, VIEW_W, 8, PAL.ink);
    spx(0, 1, VIEW_W, 6, PAL.wood1);
    spx(0, 112, VIEW_W, 32, PAL.wood2);
    spx(0, 112, VIEW_W, 1, PAL.ink);
    for (let y = 117; y < VIEW_H; y += 5) spx(0, y, VIEW_W, 1, PAL.wood1);

    // Ornate cozy woven carpet across the bakery floor!
    spx(54, 117, 134, 18, PAL.ink);
    spx(55, 118, 132, 16, PAL.berry0);
    spx(57, 120, 128, 12, PAL.berry1);
    spx(57, 120, 128, 1, PAL.gold);
    spx(57, 131, 128, 1, PAL.gold);
    for (let x = 66; x < 178; x += 14) {
      spx(x, 124, 4, 4, PAL.gold);
      spx(x + 1, 125, 2, 2, PAL.cream);
    }
    // Carpet fringe
    for (let y = 118; y < 134; y += 2) {
      spx(52, y, 2, 1, PAL.cream);
      spx(188, y, 2, 1, PAL.cream);
    }

    // Entrance door on far left with snowy night transom & window + dried wheat bundle
    spx(10, 12, 32, 12, PAL.ink);
    spx(11, 13, 30, 10, PAL.skyMid);
    spx(10, 28, 32, 84, PAL.ink);
    spx(11, 29, 30, 82, PAL.wood2);
    spx(16, 38, 20, 28, PAL.ink);
    spx(17, 39, 18, 26, PAL.skyMid);
    spx(17, 54, 18, 11, PAL.skyLow);
    spx(25, 39, 2, 26, PAL.wood1);
    spx(17, 51, 18, 2, PAL.wood1);
    spx(35, 74, 3, 4, PAL.gold);
    // Dried wheat/herb bundle hanging right of door
    spx(45, 28, 5, 16, PAL.wood3);
    spx(46, 30, 3, 12, PAL.gold);
    spx(45, 34, 5, 2, PAL.berry1);

    // Brick baking oven with detailed staggered brickwork, pots, pans & bread peel!
    spx(54, 40, 72, 72, PAL.ink);
    spx(55, 41, 70, 70, PAL.wood2);
    spx(74, 8, 32, 33, PAL.ink);
    spx(75, 8, 30, 32, PAL.wood2);
    for (let y = 46; y < 110; y += 6) {
      spx(56, y, 68, 1, PAL.wood1);
      for (let x = 60 + ((y / 6) % 2) * 6; x < 122; x += 12) {
        spx(x, y - 5, 1, 5, PAL.wood1);
        if ((x + y) % 18 === 0) spx(x + 1, y - 4, 8, 3, PAL.wood3);
      }
    }
    // Pots on oven ledge & iron skillets on left + wooden bread peel on right
    spx(58, 34, 12, 6, PAL.ink); spx(59, 35, 10, 4, PAL.skyLow);
    spx(108, 33, 14, 7, PAL.ink); spx(109, 34, 12, 5, PAL.rac1);
    spx(57, 70, 9, 9, PAL.ink); spx(58, 71, 7, 7, PAL.rac0); spx(60, 73, 2, 2, PAL.rac1);
    spx(61, 80, 9, 9, PAL.ink); spx(62, 81, 7, 7, PAL.rac0);
    spx(115, 52, 9, 17, PAL.ink); spx(116, 53, 7, 15, PAL.wood3);
    spx(118, 69, 3, 41, PAL.ink); spx(119, 69, 1, 41, PAL.wood3);

    // Beautiful arched brick hearth fireplace with lively multi-tongue animated fire & rising embers!
    const hFlk = Math.sin(t * 5.2) * 0.5 + Math.sin(t * 9.3) * 0.5;
    drawSoftGlow(90, 82, 32 + hFlk * 2.5, `rgba(240, 150, 62, ${(0.17 + hFlk * 0.035).toFixed(3)})`, true);
    drawSoftGlow(92, 118, 24 + hFlk * 1.5, `rgba(255, 217, 120, ${(0.12 + hFlk * 0.025).toFixed(3)})`, true);

    // Arched dark brick opening (true rounded arch, not a flat rectangle!)
    for (let dy = 0; dy < 34; dy++) {
      const archInset = dy < 12 ? Math.round((1 - Math.sqrt(Math.max(0, 1 - Math.pow((12 - dy) / 12, 2)))) * 12) : 0;
      const x1 = 72 + archInset;
      const w = 36 - archInset * 2;
      // Outer keystone brick border
      spx(x1 - 2, 62 + dy, w + 4, 1, dy % 3 === 0 ? PAL.ink : PAL.wood3);
      // Deep warm firebox interior
      spx(x1, 62 + dy, w, 1, PAL.wood0);
      if (dy > 4) spx(x1 + 2, 62 + dy, Math.max(2, w - 4), 1, "#2a1216");
    }

    // Glowing embers & crossed wooden logs at the base of the hearth
    spx(76, 91, 28, 5, PAL.ink);
    spx(78, 92, 14, 3, PAL.wood2);
    spx(88, 91, 14, 3, PAL.wood1);
    for (let ex = 79; ex < 101; ex += 4) {
      const glow = Math.sin(t * 6 + ex) > 0;
      spx(ex, 94, 2, 1, glow ? PAL.gold : PAL.berry2);
    }

    // 4 independent dancing flame tongues (deep orange -> gold -> bright cream core!)
    const tongues = [
      { cx: 81, baseH: 13, spd: 8.2, ph: 0.0 },
      { cx: 88, baseH: 20, spd: 6.7, ph: 1.4 },
      { cx: 94, baseH: 17, spd: 7.5, ph: 2.8 },
      { cx: 99, baseH: 11, spd: 9.1, ph: 4.1 },
    ];
    for (const f of tongues) {
      const h = Math.max(6, Math.round(f.baseH + Math.sin(t * f.spd + f.ph) * 3.2));
      const sway = Math.round(Math.sin(t * (f.spd * 0.7) + f.ph) * 1.4);
      for (let r = 0; r < h; r++) {
        const frac = r / h;
        const hw = Math.max(1, Math.round((1 - frac) * 4.2));
        const fx = f.cx + Math.round(sway * frac);
        const fy = 91 - r;
        spx(fx - hw, fy, hw * 2, 1, PAL.tangerine);
        if (hw >= 2 && r < h - 2) spx(fx - hw + 1, fy, (hw - 1) * 2, 1, PAL.gold);
        if (r < h * 0.48 && hw >= 2) spx(fx - 1, fy, 2, 1, PAL.cream);
      }
    }
    // Floating tiny orange sparks rising inside the chimney arch
    for (let i = 0; i < 4; i++) {
      const spT = (t * 0.9 + i * 0.27) % 1;
      const sx = 82 + i * 5 + Math.round(Math.sin(t * 5 + i * 2) * 2);
      const sy = Math.floor(86 - spT * 20);
      if (sy > 66) spx(sx, sy, 1, 1, spT < 0.5 ? PAL.cream : PAL.gold);
    }

    // Dried orange-slice garland, holly sprig & two hanging brass lamps!
    for (let x = 122; x < 248; x += 13) {
      const sag = Math.round(Math.sin(((x - 122) % 65) / 65 * Math.PI) * 5);
      spx(x, 12 + sag, 13, 1, PAL.ink);
      spx(x + 3, 13 + sag, 7, 7, PAL.ink);
      spx(x + 4, 14 + sag, 5, 5, PAL.amber);
      spx(x + 5, 15 + sag, 3, 3, PAL.gold);
    }
    // Holly sprig between lamps
    spx(193, 24, 12, 6, PAL.emerald1);
    spx(197, 26, 4, 4, PAL.berry2);
    for (const lx of [172, 226]) {
      drawSoftGlow(lx, 32, 18, "rgba(255, 217, 120, 0.16)", true);
      spx(lx, 8, 1, 18, PAL.ink);
      spx(lx - 5, 26, 11, 5, PAL.ink);
      spx(lx - 4, 27, 9, 3, PAL.wood4);
      spx(lx - 2, 31, 5, 5, PAL.gold);
      spx(lx - 1, 32, 3, 3, PAL.cream);
    }

    // Detailed spice shelves & tied flour sacks
    for (const sy of [46, 68]) {
      spx(132, sy, 42, 3, PAL.ink); spx(133, sy + 1, 40, 1, PAL.wood3);
      spx(224, sy, 28, 3, PAL.ink); spx(225, sy + 1, 26, 1, PAL.wood3);
    }
    for (let i = 0; i < 4; i++) {
      spx(135 + i * 9, 36, 6, 10, PAL.ink);
      spx(136 + i * 9, 37, 4, 2, PAL.wood3); // cork lid
      spx(136 + i * 9, 39, 4, 6, [PAL.amber, PAL.berry1, PAL.wood2, PAL.gold][i]);
      spx(137 + i * 9, 40, 1, 4, PAL.cream); // glass glint
    }
    for (const fx of [136, 154]) {
      spx(fx, 56, 14, 12, PAL.ink);
      spx(fx + 1, 57, 12, 10, PAL.deerLight);
      spx(fx + 2, 57, 10, 3, PAL.cream);
      spx(fx + 4, 59, 6, 1, PAL.wood2);
    }
    spx(228, 35, 13, 11, PAL.ink); spx(229, 36, 11, 9, PAL.deerLight);
    spx(228, 57, 18, 4, PAL.skyLow); spx(228, 62, 18, 4, PAL.rac1);

    // Cute Baker Imbir behind counter
    drawBakerImbir(R, 200, 80, t);

    // Wooden pastry display counter with glass showcase & detailed buns/stars/marshmallows!
    spx(160, 78, 92, 34, PAL.ink);
    spx(161, 79, 90, 5, PAL.wood3);
    spx(161, 84, 90, 27, PAL.wood1);
    spx(236, 68, 11, 11, PAL.ink); spx(237, 69, 9, 9, PAL.wood2); spx(239, 71, 2, 5, PAL.cream);
    spx(168, 86, 78, 22, PAL.ink);
    spx(169, 87, 76, 20, PAL.wood0);
    spx(169, 96, 76, 1, PAL.wood3);
    // Cinnamon rolls, gingerbread stars, marshmallows & cocoa mugs
    for (let i = 0; i < 2; i++) {
      spx(173 + i * 9, 90, 7, 5, PAL.wood3); spx(174 + i * 9, 91, 5, 3, PAL.cream); spx(175 + i * 9, 92, 3, 1, PAL.wood2);
    }
    spx(195, 90, 5, 5, PAL.gold); spx(197, 89, 1, 7, PAL.gold);
    spx(204, 90, 5, 5, PAL.gold); spx(206, 89, 1, 7, PAL.gold);
    spx(215, 90, 4, 4, PAL.cream); spx(220, 91, 4, 4, PAL.cream);
    spx(232, 89, 6, 6, PAL.cream); spx(233, 90, 4, 1, PAL.cocoa);
    spx(175, 99, 8, 6, PAL.wood3); spx(176, 100, 6, 3, PAL.cream);
    spx(196, 99, 6, 6, PAL.gold); spx(205, 99, 6, 6, PAL.wood3);
    spx(216, 100, 9, 5, PAL.cream);
    spx(232, 99, 6, 6, PAL.cream); spx(233, 100, 4, 1, PAL.cocoa);

    // Gingerbread Cookie Tasting Table (interactive!)
    drawCookieTable(R, 138, 96, t);

    // Chubby Cat Bulochka on cushion in front of oven
    drawCatBulochka(R, 92, 98, !q.carrotCat, t);

    // Players
    const list = soloMode ? [players[0]] : [players[0], players[1]].sort((a, b) => a.y - b.y);
    for (const pl of list) drawPlayer(R, pl, t, 0);

    // Cookie crumbs when eating!
    for (const c of crumbs) spx(c.x, c.y, 2, 2, c.col);

    if (showHints) {
      const near = getNearestSpot(players[activeIdx]);
      if (near === "doorExit") drawInteractHint(R, 26, 44, t);
      else if (near === "cat") drawInteractHint(R, 92, 78, t);
      else if (near === "cookieTable") drawInteractHint(R, 138, 76, t);
      else if (near === "imbir") drawInteractHint(R, 200, 44, t);
    }
  }

  return { name: "ch1_bakery", worldWidth: VIEW_W, clampWalkable, getNearestSpot, spawnCookieCrumbs, update, render };
}
