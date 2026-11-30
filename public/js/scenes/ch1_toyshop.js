import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";

export function createCh1ToyshopScene(getQuest) {
  const spots = {
    doorExit: { x: 26,  y: 124, radius: 26 },
    toymaker: { x: 186, y: 124, radius: 36 },
  };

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

  // EXACT NEW Hedgehog Shopkeeper from passenger_car.js (round blue glasses, warm smile, quills & navy vest!)
  function drawCuteHedgehog(R, x, y, t) {
    const { drawMatrix } = R;
    const bob = Math.sin(t * 2.6) > 0.65 ? 1 : 0;
    const hedgeUpper = [
      ".......kkkkkkkk.........",
      ".....kkddCdCdCdkk.......",
      "....kddCdCdCdCdCdk......",
      "...kddCdCdCdddCkdk......",
      "..kddCdCdCdddCkfk.......",
      ".kddCdCdCddddkkfpk......",
      ".kddCdCddkffkffffffk....",
      ".kddCdCddkfffffffffk....",
      ".kddCdCddffkggkfkggk....",
      ".kddCdCddffkgekkkeGk....",
      ".kddCddffffkggkfkggk....",
      ".kddCddffppfffffffffkk..",
      ".kddCddfffffffkfffffk...",
      "..kddCddfffffffkkkfk....",
      "..kddCddkkffffffffkk....",
      "...kdddkwwkNNNNkwwk.....",
      "...kddkwwwkNwwNkwwwk....",
      "....kkwwwwkNNNNkwwwwk...",
      ".....kwwwwkNNgNkwwwwk...",
      ".....kwwwwkNNNNkwwwwk...",
    ];
    drawMatrix(hedgeUpper, Math.floor(x - 12), Math.floor(y - 20 + bob), {
      k: PAL.ink, d: PAL.wood2, C: PAL.wood3, D: PAL.wood1, w: PAL.cream,
      f: PAL.skin, p: PAL.blush, N: PAL.navyCoat0, g: "#7ec8f2", G: "#b8e6ff", e: "#16121f",
    }, true);
  }

  function drawBauble(spx, x, y, col, stripe) {
    spx(x + 2, y - 2, 2, 2, PAL.gold); // gold cap
    spx(x + 1, y, 4, 6, PAL.ink);
    spx(x, y + 1, 6, 4, PAL.ink);
    spx(x + 1, y + 1, 4, 4, col);
    if (stripe) spx(x + 1, y + 3, 4, 1, stripe);
    spx(x + 2, y + 1, 1, 2, PAL.cream); // glossy highlight
  }

  function drawStarOrn(spx, x, y) {
    spx(x + 2, y, 1, 5, PAL.gold);
    spx(x, y + 2, 5, 1, PAL.gold);
    spx(x + 1, y + 1, 3, 3, PAL.gold);
    spx(x + 2, y + 2, 1, 1, PAL.cream);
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

    // Cozy mahogany toyshop walls, ceiling beams & wooden floor
    spx(0, 0, VIEW_W, 112, PAL.wood0);
    spx(0, 0, VIEW_W, 7, PAL.ink);
    spx(0, 1, VIEW_W, 5, PAL.wood1);
    spx(0, 112, VIEW_W, 32, PAL.wood2);
    spx(0, 112, VIEW_W, 1, PAL.ink);
    for (let y = 117; y < VIEW_H; y += 5) spx(0, y, VIEW_W, 1, PAL.wood1);

    // Welcome mat by entrance + Big ornate emerald & gold carpet in the center!
    spx(13, 118, 28, 7, PAL.ink);
    spx(14, 119, 26, 5, PAL.wood1);
    spx(16, 121, 22, 1, PAL.gold);

    spx(54, 117, 118, 18, PAL.ink);
    spx(55, 118, 116, 16, PAL.emerald0);
    spx(57, 120, 112, 12, PAL.emerald1);
    spx(57, 120, 112, 1, PAL.gold);
    spx(57, 131, 112, 1, PAL.gold);
    for (let x = 66; x < 162; x += 14) {
      spx(x, 124, 4, 4, PAL.berry2);
      spx(x + 1, 125, 2, 2, PAL.gold);
    }
    for (let y = 118; y < 134; y += 2) {
      spx(52, y, 2, 1, PAL.gold);
      spx(172, y, 2, 1, PAL.gold);
    }

    // Left door with festive Christmas wreath & red bow
    spx(10, 26, 32, 86, PAL.ink);
    spx(11, 27, 30, 84, PAL.wood2);
    spx(16, 36, 20, 28, PAL.ink);
    spx(17, 37, 18, 26, PAL.skyMid);
    spx(21, 44, 10, 10, PAL.ink);
    spx(22, 45, 8, 8, PAL.emerald1);
    spx(24, 47, 4, 4, PAL.skyMid);
    spx(23, 52, 6, 3, PAL.berry2);
    spx(35, 74, 3, 4, PAL.gold);

    // Cozy wooden-framed shop window with burgundy curtains, cross mullions, starry sky, pine view & snow sill!
    spx(49, 26, 46, 61, PAL.ink);
    spx(50, 27, 44, 59, PAL.wood3);
    spx(52, 29, 40, 54, PAL.skyTop);
    spx(52, 54, 40, 29, PAL.skyMid);
    // Distant snowy pine silhouette & moonlit snow outside window
    for (let r = 0; r < 14; r++) { const hw = 1 + Math.floor(r * 0.45); spx(64 - hw, 64 + r, hw * 2, 1, "#12383a"); }
    spx(52, 76, 40, 7, "#cfe3f7"); spx(52, 75, 40, 2, "#ffffff");
    for (let i = 0; i < 22; i++) {
      const sx = 54 + ((i * 11) % 36);
      const sy = 31 + ((i * 9 + Math.floor(t * 14)) % 46);
      spx(sx, sy, 1, 1, PAL.snowCrisp);
    }
    // Wooden window mullions (cross-bars)
    spx(71, 29, 2, 54, PAL.wood2); spx(52, 55, 40, 2, PAL.wood2);
    // Draped burgundy velvet curtains with gold tiebacks on both sides!
    spx(51, 28, 7, 54, "#7a1b2e"); spx(53, 28, 2, 54, "#a6243d"); spx(51, 56, 7, 2, PAL.gold);
    spx(86, 28, 7, 54, "#7a1b2e"); spx(88, 28, 2, 54, "#a6243d"); spx(86, 56, 7, 2, PAL.gold);
    // Carved oak windowsill with snow dusting
    spx(47, 84, 50, 4, PAL.ink); spx(48, 85, 48, 2, PAL.wood4);

    // Carved wooden display shelves (left ornaments + center train + right bears & nutcrackers!)
    spx(102, 16, 154, 96, PAL.ink);
    spx(104, 18, 114, 92, PAL.wood1);
    spx(222, 18, 32, 92, PAL.wood0);
    for (const sy of [38, 58, 78]) {
      spx(104, sy, 150, 3, PAL.ink);
      spx(104, sy + 1, 150, 1, PAL.wood3);
    }
    spx(156, 18, 3, 92, PAL.ink);

    // Shelf 1 (left): Round glossy Christmas baubles with gold caps & stripes!
    drawBauble(spx, 108, 30, PAL.berry2, PAL.gold);
    drawBauble(spx, 118, 30, PAL.emerald2, PAL.cream);
    drawBauble(spx, 128, 30, PAL.gold, PAL.berry1);
    drawBauble(spx, 138, 30, PAL.winter1, PAL.snowCrisp);
    drawBauble(spx, 148, 30, PAL.berry1, PAL.gold);

    // Shelf 2 (left): Baubles, radiant star & crystal icicles!
    drawBauble(spx, 109, 49, PAL.berry2, null);
    drawBauble(spx, 119, 50, PAL.winter1, null);
    drawStarOrn(spx, 130, 49);
    spx(140, 44, 2, 11, PAL.snowCrisp); spx(141, 46, 1, 8, PAL.snowMist);
    spx(147, 45, 2, 10, PAL.snowCrisp);

    // Shelf 3 (left): Large ornate showcase baubles & stars
    drawBauble(spx, 109, 69, PAL.winter1, PAL.gold);
    drawBauble(spx, 121, 69, PAL.berry2, PAL.cream);
    drawBauble(spx, 133, 69, PAL.emerald2, PAL.gold);
    drawStarOrn(spx, 145, 69);

    // Shelf 1 (center): Wooden rocking horse, colorful spinning top, festive toy drum & snow globe!
    // Rocking horse (x=163, y=25)
    spx(164, 36, 14, 2, PAL.wood4); spx(163, 35, 2, 2, PAL.wood4); spx(177, 35, 2, 2, PAL.wood4);
    spx(166, 30, 10, 5, "#b86b3a"); spx(167, 31, 4, 3, PAL.berry2); // saddle
    spx(174, 26, 4, 5, "#b86b3a"); spx(176, 26, 3, 2, "#d98c54"); // head
    spx(166, 34, 2, 3, "#8a4b24"); spx(173, 34, 2, 3, "#8a4b24");
    // Toy drum with crisscrossed gold cords (x=185, y=28)
    spx(185, 29, 11, 9, PAL.ink); spx(186, 30, 9, 7, PAL.berry2); spx(186, 29, 9, 2, PAL.cream);
    spx(187, 31, 2, 5, PAL.gold); spx(192, 31, 2, 5, PAL.gold);
    // Colorful stacking pyramid rings (x=201, y=26)
    spx(201, 35, 11, 3, "#c93448"); spx(202, 32, 9, 3, PAL.gold); spx(203, 29, 7, 3, "#289ce0"); spx(204, 26, 5, 3, "#3ba85c"); spx(205, 24, 3, 2, "#ff758f");

    // Shelf 2 (center): Detailed wooden toy locomotive & colorful holiday carriages with spoked wheels!
    spx(163, 46, 15, 9, PAL.ink); spx(164, 47, 13, 7, "#243b61"); spx(170, 44, 6, 4, "#8c1d30"); // cab
    spx(165, 42, 3, 5, PAL.gold); spx(164, 40, 5, 2, "#e8f4ff"); // brass chimney + puff
    spx(165, 54, 4, 4, PAL.ink); spx(166, 55, 2, 2, PAL.gold); spx(173, 54, 4, 4, PAL.ink); spx(174, 55, 2, 2, PAL.gold);
    for (const [cx, cc] of [[180, PAL.berry2], [193, PAL.emerald1], [206, "#d9942b"]]) {
      spx(cx - 2, 52, 2, 1, PAL.ink);
      spx(cx, 48, 11, 7, PAL.ink); spx(cx + 1, 49, 9, 5, cc); spx(cx + 2, 50, 3, 2, PAL.cream); spx(cx + 6, 50, 3, 2, PAL.cream);
      spx(cx + 1, 54, 3, 4, PAL.ink); spx(cx + 2, 55, 1, 2, PAL.gold); spx(cx + 7, 54, 3, 4, PAL.ink); spx(cx + 8, 55, 1, 2, PAL.gold);
    }

    // Right shelves: Detailed drawMatrix Plush Teddy Bears with red bows, Nutcrackers with white mustaches & wrapped gifts!
    const teddyMat = [
      ".kk...kk.",
      "kbbkkkbbk",
      "kbkbbkbkb",
      ".kbbmbbk.",
      "..krrrk..",
      ".kbbbbbbk",
      "kbbmbbmbbk",
      ".kbbkkbbk",
      "..kk..kk.",
    ];
    for (const bx of [224, 238]) {
      R.drawMatrix(teddyMat, bx, 27, { k: PAL.ink, b: "#b56c3c", m: "#f0cba8", r: "#d92b44" });
    }
    for (let i = 0; i < 3; i++) {
      const nx = 223 + i * 10;
      spx(nx, 42, 8, 15, PAL.ink);
      spx(nx + 1, 43, 6, 4, "#1a2b4d"); spx(nx + 3, 43, 2, 2, PAL.gold); // tall shako
      spx(nx + 1, 47, 6, 4, PAL.skin); spx(nx + 2, 48, 1, 1, PAL.ink); spx(nx + 5, 48, 1, 1, PAL.ink);
      spx(nx + 1, 50, 6, 1, "#ffffff"); // crisp white mustache!
      spx(nx + 1, 51, 6, 5, i % 2 === 0 ? "#c9243d" : "#1e7a56"); spx(nx + 3, 52, 2, 3, PAL.gold);
    }
    // Lower right shelf: 3D ribbon-wrapped gift boxes & golden bell!
    spx(225, 67, 10, 10, PAL.ink); spx(226, 68, 8, 8, "#2a6cb8"); spx(229, 68, 2, 8, PAL.gold); spx(226, 71, 8, 2, PAL.gold);
    spx(238, 69, 10, 8, PAL.ink); spx(239, 70, 8, 6, "#c93448"); spx(242, 70, 2, 6, "#fff2dc"); spx(239, 72, 8, 2, "#fff2dc");

    // Festive double garland (pine + berry) & hanging stars/snowflakes!
    for (let x = 0; x < VIEW_W; x += 6) {
      const sag = Math.round(Math.sin((x % 52) / 52 * Math.PI) * 5);
      spx(x, 5 + sag, 6, 4, PAL.emerald1);
      spx(x + 1, 7 + sag, 4, 2, PAL.berry1);
      if (x % 12 === 0) spx(x + 2, 8 + sag, 2, 2, PAL.gold);
    }
    for (const [sx, sy, isStar] of [[60, 22, true], [84, 19, false], [182, 22, true]]) {
      spx(sx + 2, 8, 1, sy - 8, PAL.wood4);
      if (isStar) drawStarOrn(spx, sx, sy);
      else { spx(sx + 2, sy, 1, 5, PAL.snowCrisp); spx(sx, sy + 2, 5, 1, PAL.snowCrisp); }
    }

    // Cute cartoon Hedgehog Shopkeeper behind counter!
    drawCuteHedgehog(R, 194, 80, t);

    // Shop counter with vintage brass cash register, flickering candle, warm desk lamp & gift box!
    spx(148, 78, 96, 34, PAL.ink);
    spx(149, 79, 94, 5, PAL.wood4);
    spx(149, 84, 94, 27, PAL.wood1);
    // Brass cash register + candle
    spx(154, 69, 14, 10, PAL.ink); spx(155, 70, 12, 8, PAL.wood3); spx(156, 71, 10, 3, PAL.gold);
    spx(149, 71, 3, 7, PAL.cream);
    spx(150, 68 + (Math.sin(t * 10) > 0 ? 1 : 0), 1, 3, PAL.gold);
    // Gift box next to Hedgehog
    spx(208, 71, 9, 8, PAL.ink); spx(209, 72, 7, 6, PAL.berry2); spx(212, 72, 1, 6, PAL.gold); spx(209, 74, 7, 1, PAL.gold);
    // Warm lampshade desk lamp on right
    const lFlk = Math.sin(t * 3.8) * 0.5 + Math.sin(t * 7.7) * 0.5;
    drawSoftGlow(228, 67, 19 + lFlk * 2, `rgba(255, 217, 120, ${(0.21 + lFlk * 0.035).toFixed(3)})`, true);
    // Lush sculpted decorated Christmas tree in a carved barrel planter with gifts by the window!
    spx(86, 103, 12, 9, PAL.ink); spx(87, 104, 10, 7, "#6e3c20"); spx(86, 105, 12, 1, PAL.gold); spx(86, 109, 12, 1, PAL.gold);
    for (let r = 0; r < 22; r++) {
      const hw = Math.max(1, Math.round(1 + (r / 21) * 9 + Math.sin(r * 1.1) * 1.4));
      spx(92 - hw, 81 + r, hw * 2, 1, r % 4 === 0 ? "#0c382a" : (r % 2 === 0 ? "#165c45" : "#227a5c"));
      if (r % 6 === 2 && hw > 3) spx(92 - hw + 1, 81 + r, Math.max(2, hw - 2), 1, "#e8f4ff");
    }
    spx(91, 78, 3, 3, PAL.gold); spx(92, 79, 1, 1, "#ffffff");
    spx(88, 90, 2, 2, "#ff5268"); spx(94, 94, 2, 2, PAL.gold); spx(90, 97, 2, 2, "#6be0ff");
    spx(77, 105, 8, 7, PAL.ink); spx(78, 106, 6, 5, "#c93448"); spx(80, 106, 2, 5, PAL.gold);
    // Ornate Vintage Brass & Emerald-Shade Banker's Desk Lamp (replaces boxy yellow square!)
    spx(223, 76, 11, 2, PAL.ink); spx(224, 75, 9, 2, PAL.gold); // brass base
    spx(227, 69, 3, 6, PAL.gold); // brass stem
    spx(221, 65, 15, 5, PAL.ink); spx(222, 66, 13, 3, "#1e7a56"); spx(224, 65, 9, 2, "#32a878"); // curved emerald shade
    spx(222, 69, 13, 1, PAL.gold); // gold tassel trim
    spx(225, 70, 7, 2, "#fff5bd"); // warm glowing bulb underneath!

    // Glass showcase with diagonal sheen, velvet pillow with tassels & Carrot #2!
    spx(166, 86, 62, 22, PAL.ink);
    spx(167, 87, 60, 20, PAL.skyTop);
    // Glass diagonal reflection highlight
    for (let i = 0; i < 12; i++) spx(170 + i, 98 - i, 2, 1, "rgba(220, 233, 247, 0.16)");
    // Red velvet pillow with gold corner tassels
    spx(178, 100, 38, 6, PAL.ink);
    spx(179, 101, 36, 4, PAL.berry1);
    spx(180, 101, 34, 1, PAL.berry2);
    spx(177, 104, 2, 2, PAL.gold);
    spx(215, 104, 2, 2, PAL.gold);

    if (!q.carrotShop) {
      // Genuine tapered orange pixel-art carrot with ridges, glossy highlight & leafy green foliage!
      const carrotMat = [
        "..............gg.g..",
        "........kkkkkk.gGg..",
        "....kkkkhhOOhOkGGg..",
        ".kkkOOhOOOOdOOOkgg..",
        "kOOOOdOOOhOOOOOkk...",
        ".kkkOOOOOOkdOOOk....",
        "....kkkkOOOOOkk.....",
        "........kkkkk.......",
      ];
      R.drawMatrix(carrotMat, 187, 92, {
        k: PAL.ink, O: "#ff7f1f", h: "#ffb84d", d: "#c94d10", g: "#268548", G: "#52c972",
      });
    }

    const list = soloMode ? [players[0]] : [players[0], players[1]].sort((a, b) => a.y - b.y);
    for (const pl of list) drawPlayer(R, pl, t, 0);

    if (showHints) {
      const near = getNearestSpot(players[activeIdx]);
      if (near === "doorExit") drawInteractHint(R, 26, 44, t);
      else if (near === "toymaker") drawInteractHint(R, 194, 50, t);
    }
  }

  return { name: "ch1_toyshop", worldWidth: VIEW_W, clampWalkable, getNearestSpot, update: () => {}, render };
}
