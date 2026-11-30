import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";
import { drawPlyukh, drawIceBell, drawMiniLighthouse, drawNyusha, drawBulk, drawWaxStar, drawMandarinLantern, drawGoldHelm, drawTheaterMask, drawArkady, drawLumen } from "../entities/npcs.js";

export const PASSENGER_WORLD_W = 416;

export function createPassengerCarScene(getQuest) {
  const WORLD_W = PASSENGER_WORLD_W;
  const stars = Array.from({ length: 110 }, () => ({
    x: Math.floor(Math.random() * WORLD_W),
    y: 35 + Math.floor(Math.random() * 32),
    phase: Math.random() * 6.28
  }));
  const farPines = Array.from({ length: 24 }, (_, i) => ({ x: i * 19 + Math.floor(Math.random() * 6) }));
  const nearPines = Array.from({ length: 16 }, (_, i) => ({ x: i * 28 + Math.floor(Math.random() * 8) }));
  const snowOut = Array.from({ length: 44 }, () => ({
    x: Math.random() * WORLD_W, y: 34 + Math.random() * 44,
    vx: -26 - Math.random() * 20, vy: 11 + Math.random() * 10
  }));

  const particles = [];
  let treeLit = true;

  // Interactive spots in the Passenger Car
  const spots = {
    doorTail:      { x: 24,  y: 124, radius: 26 },
    imbirWagon:    { x: 82,  y: 124, radius: 26, ch1Only: true },
    catWagon:      { x: 114, y: 124, radius: 24, ch1Only: true },
    sparklers:     { x: 148, y: 124, radius: 26 },
    tree:          { x: 212, y: 124, radius: 30 },
    plyukhWagon:   { x: 250, y: 124, radius: 28, ch2Only: true },
    nyushaWagon:   { x: 282, y: 124, radius: 22, ch4Only: true },
    bulkWagon:     { x: 312, y: 124, radius: 22, ch4Only: true },
    arkadyWagon:   { x: 164, y: 124, radius: 20, ch7Only: true },
    lumenWagon:    { x: 184, y: 124, radius: 20, ch7Only: true },
    hedgehogWagon: { x: 344, y: 124, radius: 30, ch1Only: true },
    doorDining:    { x: 388, y: 124, radius: 26 },
  };

  function clampWalkable(x, y) {
    return { x: Math.max(20, Math.min(WORLD_W - 20, x)), y: Math.max(117, Math.min(132, y)) };
  }

  function getNearestSpot(p) {
    const q = getQuest ? getQuest() : {};
    let best = null, bestD = Infinity;
    for (const [k, s] of Object.entries(spots)) {
      if (s.ch1Only && !q.ch1Completed) continue;
      if (s.ch2Only && !q.ch2Completed) continue;
      if (s.ch4Only && !q.ch4Completed) continue;
      if (s.ch7Only && !q.ch7Completed) continue;
      const d = Math.hypot(p.x - s.x, p.y - s.y);
      if (d < s.radius && d < bestD) { best = k; bestD = d; }
    }
    return best;
  }

  function spawnSparkler(x, y, extra) {
    const n = extra ? 24 : 14;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 14 + Math.random() * 28;
      particles.push({
        kind: "spark", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 10,
        life: 0.45 + Math.random() * 0.35, maxLife: 0.8, col: i % 2 === 0 ? PAL.gold : PAL.cream
      });
    }
  }

  function spawnSnowball(pl, onAudio) {
    particles.push({ kind: "snowball", x: pl.x + pl.dir * 8, y: pl.y - 16, vx: pl.dir * 130, vy: -22, life: 1.1, maxLife: 1.1 });
    if (onAudio) onAudio();
  }

  function toggleTreeLights() {
    treeLit = !treeLit;
    return treeLit;
  }

  function update(dt) {
    for (const s of snowOut) {
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < 0) s.x = WORLD_W;
      if (s.y > 80) { s.y = 34; s.x = Math.random() * WORLD_W; }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      if (pt.kind === "spark") pt.vy += 24 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
  }

  function drawWindowNight(R, t, sy) {
    const { px } = R;
    const wins = [{ x: 58, w: 112 }, { x: 248, w: 112 }];
    for (const w of wins) {
      // Unified tail_deck starry night sky with dithered horizon gradient!
      px(w.x, 34 + sy, w.w, 18, PAL.skyTop);
      px(w.x, 52 + sy, w.w, 16, PAL.skyMid);
      px(w.x, 68 + sy, w.w, 14, PAL.skyLow);
      for (let dx = w.x; dx < w.x + w.w; dx += 2) {
        px(dx, 51 + sy, 1, 1, PAL.skyMid);
        px(dx + 1, 52 + sy, 1, 1, PAL.skyTop);
        px(dx, 67 + sy, 1, 1, PAL.skyLow);
      }
      // Glowing crescent moon peeking through the first window (matches tail_deck!)
      if (w === wins[0]) {
        const mx = w.x + 24, my = 42 + sy;
        R.drawSoftGlow(mx, my, 10, "rgba(255, 240, 200, 0.14)");
        px(mx - 2, my - 3, 5, 6, PAL.cream);
        px(mx, my - 3, 4, 5, PAL.skyTop);
      }
      // Rich multi-colored twinkling stars + shimmering cross stars (matching tail_deck!)
      stars.forEach((st, idx) => {
        if (st.x >= w.x + 2 && st.x < w.x + w.w - 2 && st.y >= 35 && st.y <= 68) {
          const tw = Math.sin(t * 2.5 + st.phase);
          if (tw > -0.25) {
            const col = idx % 5 === 0 ? PAL.gold : (idx % 3 === 0 ? PAL.ice1 : PAL.cream);
            px(st.x, st.y + sy, 1, 1, col);
            if (idx % 9 === 0 && tw > 0.45) {
              px(st.x - 1, st.y + sy, 3, 1, "rgba(255, 245, 210, 0.7)");
              px(st.x, st.y - 1 + sy, 1, 3, "rgba(255, 245, 210, 0.7)");
            }
          }
        }
      });
      for (const p of farPines) {
        const px0 = ((p.x - Math.floor(t * 14)) % WORLD_W + WORLD_W) % WORLD_W;
        if (px0 < w.x - 14 || px0 > w.x + w.w + 14) continue;
        R.drawLushPine(px0, 78 + sy, 3, { darkOnly: true, pineDark: PAL.pineFar, clipX1: w.x, clipX2: w.x + w.w, tierH: 8, stepW: 2, baseHalf: 2, noTrunk: true });
      }
      for (const p of nearPines) {
        const px0 = ((p.x - Math.floor(t * 32)) % WORLD_W + WORLD_W) % WORLD_W;
        if (px0 < w.x - 16 || px0 > w.x + w.w + 16) continue;
        R.drawLushPine(px0, 80 + sy, 3, { darkOnly: false, clipX1: w.x, clipX2: w.x + w.w, tierH: 9, stepW: 3, baseHalf: 2, noTrunk: true });
      }
      px(w.x, 76 + sy, w.w, 6, PAL.snowCrisp);
      for (const s of snowOut) {
        if (s.x >= w.x && s.x < w.x + w.w && s.y >= 34 && s.y < 80) { const big = (Math.floor(s.x) % 5 === 0); px(s.x, s.y + sy, big ? 2 : 1, big ? 2 : 1, big ? "#ffffff" : PAL.snowCrisp); }
      }
    }
  }

  function drawLuggageRack(R, x, sy) {
    const { px } = R;
    // Brass luggage rack bar above window
    px(x, 27 + sy, 96, 2, PAL.wood4);
    px(x + 4, 29 + sy, 2, 4, PAL.ink);
    px(x + 90, 29 + sy, 2, 4, PAL.ink);
    // Vintage suitcase 1
    px(x + 12, 16 + sy, 22, 12, PAL.ink);
    px(x + 13, 17 + sy, 20, 10, PAL.wood3);
    px(x + 16, 17 + sy, 2, 10, PAL.wood1);
    px(x + 28, 17 + sy, 2, 10, PAL.wood1);
    px(x + 20, 14 + sy, 6, 2, PAL.ink);
    // Hat box / wrapped gift
    px(x + 40, 19 + sy, 12, 9, PAL.ink);
    px(x + 41, 20 + sy, 10, 7, PAL.berry1);
    px(x + 45, 20 + sy, 2, 7, PAL.gold);
    px(x + 41, 23 + sy, 10, 1, PAL.gold);
    // Cozy folded plaid blanket
    px(x + 64, 21 + sy, 18, 7, PAL.ink);
    px(x + 65, 22 + sy, 16, 5, PAL.emerald1);
    px(x + 65, 24 + sy, 16, 1, PAL.gold);
  }

  function drawCh1Ornament(R, name, x, y, t) {
    const { px } = R;
    const rx = Math.floor(x), ry = Math.floor(y);
    const gl = Math.sin(t * 4.5 + rx) > 0.55;
    // Tiny gold hanging loop
    px(rx, ry - 4, 1, 2, PAL.gold);
    const nm = String(name || "").toLowerCase();
    if (nm.includes("прянич")) {
      px(rx - 2, ry - 2, 5, 5, PAL.ink);
      px(rx, ry - 3, 1, 7, PAL.wood3);
      px(rx - 3, ry, 7, 1, PAL.wood3);
      px(rx - 1, ry - 1, 3, 3, PAL.amber);
      px(rx, ry, 1, 1, PAL.cream);
    } else if (nm.includes("снежинк")) {
      px(rx, ry - 3, 1, 7, PAL.ice2);
      px(rx - 3, ry, 7, 1, PAL.ice2);
      px(rx - 2, ry - 2, 5, 5, PAL.ice1);
      px(rx - 1, ry - 1, 3, 3, "#ffffff");
      if (gl) px(rx + 2, ry - 2, 1, 1, "#ffffff");
    } else if (nm.includes("колокольчик")) {
      // Crisp unmistakable Golden Bell with red bow, flared brass rim & clapper
      px(rx - 2, ry - 3, 5, 2, PAL.berry2);
      px(rx - 2, ry - 1, 5, 4, PAL.ink);
      px(rx - 3, ry + 1, 7, 2, PAL.ink);
      px(rx - 1, ry - 1, 3, 3, PAL.gold);
      px(rx - 2, ry + 1, 5, 1, PAL.gold);
      px(rx - 1, ry - 1, 1, 2, PAL.cream);
      px(rx, ry + 3, 1, 1, PAL.amber);
      if (gl) px(rx + 1, ry - 1, 1, 1, "#ffffff");
    } else {
      // Стеклянный снеговичок (or fallback festive bauble)
      px(rx - 2, ry, 5, 4, PAL.ink);
      px(rx - 1, ry + 1, 3, 2, PAL.snowCrisp);
      px(rx - 1, ry - 2, 3, 3, "#ffffff");
      px(rx - 1, ry, 3, 1, PAL.berry2);
      px(rx + 1, ry - 1, 2, 1, PAL.tangerine);
    }
  }

  function drawChristmasTree(R, cx, sy, t) {
    const { px, drawMatrix, drawSoftGlow } = R;
    const baseY = 111 + sy;

    // Soft circular warm glow behind the tree (no square edges!)
    if (treeLit) {
      drawSoftGlow(cx, baseY - 30, 22, "rgba(255, 217, 120, 0.08)");
      drawSoftGlow(cx, baseY - 30, 13, "rgba(255, 217, 120, 0.09)");
    }

    // Wooden tub with brass hoops
    px(cx - 6, baseY - 11, 12, 11, PAL.ink);
    px(cx - 5, baseY - 10, 10, 9, PAL.wood2);
    px(cx - 5, baseY - 8, 10, 1, PAL.wood4);
    px(cx - 5, baseY - 4, 10, 1, PAL.wood4);
    px(cx - 2, baseY - 15, 4, 5, PAL.wood0);

    // Taller 5-tier lush scalloped pine crown (35px tall!)
    const treeMat = [
      "..............k..............",
      ".............kEk.............",
      "............kEEek............",
      "...........kEEeeek...........",
      "..........kEEeeedek..........",
      ".........kEEeeddddek.........",
      "........kkeeeddddddkk........",
      ".........kEEeeeddddk.........",
      "........kEEeeeeeddddk........",
      ".......kEEeeeeddddddek.......",
      "......kEEeeeeddddddddEk......",
      ".....kEEeeedddddddddddkk.....",
      "....kkeeeddddddddddddddkk....",
      "......kEEeeeddddddddddEk.....",
      ".....kEEeeeeeedddddddddek....",
      "....kEEeeeeeeeddddddddddek...",
      "...kEEeeeeeeeddddddddddddEk..",
      "..kEEeeeeeddddddddddddddddkk.",
      ".kkeeedddddddddddddddddddddkk",
      ".....kEEeeedddddddddddddEk...",
      "....kEEeeeeeeeddddddddddek...",
      "...kEEeeeeeeeedddddddddddEk..",
      "..kEEeeeeeeeddddddddddddddEk.",
      ".kEEeeeeeedddddddddddddddddkk",
      "kkeeedddddddddddddddddddddddk",
      "....kEEeeedddddddddddddddEk..",
      "...kEEeeeeeeeddddddddddddek..",
      "..kEEeeeeeeeedddddddddddddek.",
      ".kEEeeeeeeeddddddddddddddddek",
      "kEEeeeeedddddddddddddddddddEk",
      "kkeeeddddddddddddddddddddddkk",
      ".kkkdddkkddddkkkddddkkdddkkk.",
      "....kkk..kkkk...kkkk..kkk....",
    ];
    drawMatrix(treeMat, cx - 14, baseY - 46, {
      k: PAL.ink, E: PAL.emerald2, e: PAL.emerald1, d: PAL.emerald0
    });

    // Diagonal golden tinsel garlands across all 5 tiers
    const tinsel = [
      [-2, -41], [-1, -40], [0, -40], [1, -39], [2, -39],
      [-5, -35], [-4, -34], [-3, -34], [-2, -33], [-1, -33], [0, -33], [1, -34], [2, -34], [3, -35], [4, -35],
      [-8, -29], [-7, -28], [-6, -28], [-5, -27], [-4, -27], [-3, -27], [-2, -28], [-1, -28], [0, -29], [1, -29], [2, -29], [3, -28], [4, -28], [5, -27], [6, -28],
      [-9, -23], [-8, -22], [-7, -22], [-6, -21], [-5, -21], [-4, -21], [-3, -22], [-2, -22], [-1, -23], [0, -23], [1, -23], [2, -22], [3, -22], [4, -21], [5, -21], [6, -22], [7, -22],
      [-10, -17], [-9, -16], [-8, -16], [-7, -15], [-6, -15], [-5, -15], [-4, -16], [-3, -16], [-2, -17], [-1, -17], [0, -17], [1, -16], [2, -16], [3, -15], [4, -15], [5, -15], [6, -16], [7, -16], [8, -17],
    ];
    for (const [dx, dy] of tinsel) {
      px(cx + dx, baseY + dy, 1, 1, (dx + dy) % 2 === 0 ? PAL.amber : PAL.gold);
    }

    // Colorful ornaments & twinkling fairy lights
    const ornaments = [
      [-2, -38, PAL.berry2], [2, -37, PAL.gold],
      [-5, -32, PAL.gold], [0, -31, PAL.berry2], [5, -32, PAL.winter1],
      [-7, -26, PAL.winter1], [-1, -25, PAL.gold], [4, -26, PAL.berry2], [7, -25, PAL.cream],
      [-8, -20, PAL.berry2], [-2, -19, PAL.cream], [3, -20, PAL.gold], [8, -19, PAL.winter1],
      [-10, -15, PAL.gold], [-4, -14, PAL.berry2], [2, -14, PAL.cream], [9, -15, PAL.berry2],
    ];
    ornaments.forEach(([dx, dy, col], i) => {
      const tw = treeLit && Math.sin(t * 3.0 + i * 1.15) > -0.35;
      px(cx + dx, baseY + dy, 2, 2, tw ? col : PAL.wood0);
      if (tw) px(cx + dx, baseY + dy, 1, 1, PAL.cream);
    });

    // Radiant 5-point golden star topper with soft round glow
    const starPulse = treeLit && Math.sin(t * 3.6) > -0.2;
    if (starPulse) drawSoftGlow(cx, baseY - 50, 7, "rgba(255, 217, 120, 0.22)");
    px(cx, baseY - 53, 1, 7, PAL.gold);
    px(cx - 3, baseY - 50, 7, 1, PAL.gold);
    px(cx - 2, baseY - 51, 5, 3, PAL.gold);
    px(cx - 1, baseY - 52, 3, 5, PAL.gold);
    px(cx, baseY - 51, 1, 3, PAL.cream);
    px(cx - 1, baseY - 50, 3, 1, PAL.cream);

    // Two wrapped gifts beside the tub
    px(cx - 14, baseY - 7, 8, 7, PAL.ink);
    px(cx - 13, baseY - 6, 6, 5, PAL.berry1);
    px(cx - 10, baseY - 6, 1, 5, PAL.gold);
    px(cx - 13, baseY - 4, 6, 1, PAL.gold);
    px(cx - 11, baseY - 8, 3, 1, PAL.gold);
    px(cx + 6, baseY - 6, 9, 6, PAL.ink);
    px(cx + 7, baseY - 5, 7, 4, PAL.winter1);
    px(cx + 10, baseY - 5, 1, 4, PAL.cream);
    px(cx + 7, baseY - 3, 7, 1, PAL.cream);
    px(cx + 9, baseY - 7, 3, 1, PAL.cream);
  }

  function drawSparklerTable(R, tx, sy, t) {
    const { px } = R;
    // Small cozy side table
    px(tx, 93 + sy, 24, 5, PAL.ink);
    px(tx + 1, 94 + sy, 22, 3, PAL.wood3);
    px(tx + 3, 98 + sy, 3, 13, PAL.ink);
    px(tx + 18, 98 + sy, 3, 13, PAL.ink);
    px(tx + 4, 98 + sy, 1, 12, PAL.wood2);
    px(tx + 19, 98 + sy, 1, 12, PAL.wood2);
    // Decorative cloth
    px(tx + 5, 94 + sy, 14, 2, PAL.berry1);
    px(tx + 6, 96 + sy, 12, 2, PAL.berry0);

    // Tin cup holding sparklers!
    const cx = tx + 9;
    px(cx, 87 + sy, 6, 7, PAL.ink);
    px(cx + 1, 88 + sy, 4, 5, PAL.berry2);
    px(cx + 1, 90 + sy, 4, 1, PAL.gold);
    // Sparkler sticks poking out cleanly
    px(cx + 1, 82 + sy, 1, 5, PAL.snowMist);
    px(cx + 3, 81 + sy, 1, 6, PAL.snowCrisp);
    px(cx + 5, 83 + sy, 1, 4, PAL.snowMist);
    // Subtle golden glint on the sparklers so players immediately spot them!
    if (Math.sin(t * 4.5) > 0.35) {
      px(cx + 2, 79 + sy, 3, 1, PAL.gold);
      px(cx + 3, 78 + sy, 1, 3, PAL.cream);
    }
  }

  function drawDoor(R, x, sy, isLeft) {
    const { px, drawSoftGlow } = R;
    // Ornate varnished mahogany door frame with transom light, arched glass, gold filigree & brass kickplate!
    px(x - 1, 38 + sy, 28, 72, PAL.ink);
    px(x, 39 + sy, 26, 70, "#5e3622");
    px(x + 2, 41 + sy, 22, 66, "#452516");
    px(x + 3, 42 + sy, 20, 64, "#542e1c");
    // Gold arch trim + frosted upper window
    px(x + 5, 45 + sy, 16, 26, PAL.gold);
    px(x + 6, 46 + sy, 14, 24, PAL.ink);
    px(x + 7, 47 + sy, 12, 22, isLeft ? "#162c4d" : "#d98b34");
    px(x + 7, 60 + sy, 12, 9, isLeft ? "#254a78" : PAL.gold);
    // Decorative gold cross-mullion & snowflake sparkle on glass
    px(x + 12, 47 + sy, 2, 22, "#452516");
    px(x + 7, 57 + sy, 12, 1, "#452516");
    px(x + 9, 50 + sy, 2, 2, PAL.cream);
    // Lower recessed mahogany panel with gold molding
    px(x + 5, 76 + sy, 16, 22, PAL.ink);
    px(x + 6, 77 + sy, 14, 20, "#3b1f12");
    px(x + 7, 78 + sy, 12, 18, "#4d2a19");
    px(x + 8, 79 + sy, 10, 1, PAL.amber);
    // Brass kickplate & ornate brass door handle
    px(x + 3, 102 + sy, 20, 4, PAL.gold);
    px(x + 3, 104 + sy, 20, 2, PAL.amber);
    const hx = isLeft ? x + 20 : x + 3;
    px(hx, 73 + sy, 3, 6, PAL.ink);
    px(hx + 1, 74 + sy, 2, 4, PAL.gold);
    // Warm overhead brass transom lamp
    drawSoftGlow(x + 13, 36 + sy, 8, "rgba(255, 214, 110, 0.18)");
    px(x + 10, 35 + sy, 6, 3, PAL.gold);
  }

  function drawCouches(R, sy) {
    const { px } = R;
    // Two cozy burgundy/velvet passenger sofas under the windows
    const sofas = [66, 268];
    for (const sx of sofas) {
      // Backrest overlapping lower window frame
      px(sx, 73 + sy, 58, 24, PAL.ink);
      px(sx + 1, 74 + sy, 56, 22, PAL.berry0);
      px(sx + 2, 75 + sy, 54, 19, PAL.berry1);
      px(sx + 2, 75 + sy, 54, 2, PAL.berry2);
      // Tufting lines
      for (let x = sx + 14; x < sx + 52; x += 14) px(x, 76 + sy, 1, 17, PAL.berry0);
      // Seat cushion
      px(sx - 2, 95 + sy, 62, 10, PAL.ink);
      px(sx - 1, 96 + sy, 60, 8, PAL.berry1);
      px(sx - 1, 96 + sy, 60, 2, PAL.berry2);
      // Wooden armrests & base
      px(sx - 3, 88 + sy, 5, 22, PAL.ink);
      px(sx - 2, 89 + sy, 3, 20, PAL.wood2);
      px(sx + 56, 88 + sy, 5, 22, PAL.ink);
      px(sx + 57, 89 + sy, 3, 20, PAL.wood2);
      px(sx + 2, 105 + sy, 54, 6, PAL.wood0);
      // Folded mustard throw pillow
      px(sx + 6, 86 + sy, 10, 9, PAL.ink);
      px(sx + 7, 87 + sy, 8, 7, PAL.mustard1);
      px(sx + 7, 90 + sy, 8, 1, PAL.gold);
    }
  }


  function drawNewPassengers(R, t, sy) {
    const q = getQuest ? getQuest() : {};
    if (!q.ch1Completed) return;
    const { px, drawMatrix } = R;
    const b1 = Math.sin(t * 2.8) > 0.65 ? 1 : 0;
    const purr = Math.sin(t * 3.8) > 0.6 ? 1 : 0;

    // 1. Full-body sitting Baker Imbir on the left burgundy sofa (legs resting neatly on cushion!)
    const imbirSit = [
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
    drawMatrix(imbirSit, 70, 71 + sy + b1, {
      k: PAL.ink, w: PAL.cream, s: PAL.snowCrisp, c: PAL.mustard1, C: PAL.wood3, p: PAL.blush, r: PAL.berry2
    });

    // 2. Cat Bulochka curled on a plush golden pillow right next to Imbir on the sofa!
    px(99, 94 + sy, 24, 6, PAL.ink);
    px(100, 95 + sy, 22, 4, PAL.mustard0);
    px(101, 95 + sy, 20, 1, PAL.gold);
    const catMat = [
      ".....kk.......kk......", "....kppk.....kppk.....", "....kpaakkkkkaapk.....",
      "...kaaaadaadaaaaak....", "...kaaaaaaaaaaaaaak...", "..kaakkkaaaaakkkaak...",
      "..kdaakaaataaakaadak..", "..kaaaaaakakaaaaaak...", ".kaaaaaaaaaaaaaaaaak..",
      ".kdaaaaaaafffaaaaaak..", ".kaaaaaaaffffaaaaaaak.", ".kaaaaffffffffaaaakdk.",
      "..kaaaaffffffaaakdaak.", "...kkkkkkkkkkkkkkkkk..",
    ];
    drawMatrix(catMat, 101, 82 + sy + purr, {
      k: PAL.ink, a: PAL.amber, d: PAL.wood2, p: PAL.blush, f: PAL.skin, t: PAL.berry2
    });

    // 3. Full-body standing Hedgehog looking peacefully out the right window (boots planted on floor!)
    const hx = 334, hy = 83 + sy + b1;
    const hedgeStand = [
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
      ".....kwwkkNNNgNNkkwwk...",
      "......kk.kNNNNNNk.kk....",
      ".........kDDDDDDk.......",
      "........kttttttttk......",
      "........ktttkktttk......",
      "........ktttkktttk......",
      "........ktttkktttk......",
      "........kCCCkkCCCk......",
      "........kCCCkkCCCCk.....",
      "........kkkkkkkkkkk.....",
    ];
    px(hx + 7, hy + 29, 13, 2, "rgba(18, 9, 14, 0.40)");
    drawMatrix(hedgeStand, hx, hy, {
      k: PAL.ink, d: PAL.wood2, C: PAL.wood3, D: PAL.wood1, w: PAL.cream,
      f: PAL.skin, p: PAL.blush, o: PAL.snowMist, s: PAL.snowCrisp,
      N: PAL.navyCoat0, g: "#7ec8f2", G: "#b8e6ff", e: "#16121f", t: PAL.winter0,
    });
    // His beloved childhood toy boat sitting on the windowsill beside him!
    px(344, 77 + sy, 10, 3, PAL.ink); px(345, 78 + sy, 8, 1, PAL.wood3);
    px(348, 72 + sy, 1, 5, PAL.ink); px(349, 73 + sy, 4, 4, PAL.cream);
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

  function render(R, t, players, soloMode, activeIdx, showHints) {
    const { px } = R;
    const sy = Math.sin(t * 2.1) > 0.86 ? 1 : 0;

    // Walls & ceiling
    px(0, 0, WORLD_W, 112 + sy, PAL.wood1);
    px(0, 0, WORLD_W, 16 + sy, PAL.wood0);
    px(0, 16 + sy, WORLD_W, 2, PAL.wood2);
    px(0, 18 + sy, WORLD_W, 1, PAL.ink);
    px(0, 19 + sy, WORLD_W, 14, PAL.wallNavy);
    px(0, 32 + sy, WORLD_W, 1, PAL.ink);

    for (let x = 0; x < WORLD_W; x += 28) {
      px(x, 0, 2, 16 + sy, PAL.ink);
      px(x + 2, 0, 1, 16 + sy, PAL.wood2);
    }

    drawWindowNight(R, t, sy);

    const panels = [[0, 56], [172, 74], [362, 54]];
    for (const [x, w] of panels) {
      px(x, 33 + sy, w, 78, PAL.wood1);
      for (let i = x + 6; i < x + w - 4; i += 10) px(i, 35 + sy, 1, 74, PAL.wood0);
    }

    px(0, 82 + sy, WORLD_W, 30, PAL.wood1);
    px(0, 82 + sy, WORLD_W, 2, PAL.wood3);
    px(0, 81 + sy, WORLD_W, 1, PAL.ink);
    px(0, 84 + sy, WORLD_W, 1, PAL.ink);

    // Window frames
    for (const w of [{ x: 58, w: 112 }, { x: 248, w: 112 }]) {
      px(w.x - 2, 32 + sy, w.w + 4, 2, PAL.ink);
      px(w.x - 2, 80 + sy, w.w + 4, 2, PAL.ink);
      px(w.x - 2, 32 + sy, 2, 50, PAL.ink);
      px(w.x + w.w, 32 + sy, 2, 50, PAL.ink);
      px(w.x + Math.floor(w.w / 2) - 1, 34 + sy, 2, 46, PAL.ink);
      px(w.x + Math.floor(w.w / 2), 34 + sy, 1, 46, PAL.wood2);
      px(w.x - 1, 79 + sy, w.w + 2, 2, PAL.wood3);
    }

    // Passenger car velvet curtains with golden tiebacks + ceiling pine garland + cozy framed winter painting!
    for (const w of [{ x: 58, w: 112 }, { x: 248, w: 112 }]) {
      px(w.x - 1, 33 + sy, 9, 46, PAL.berry0);
      px(w.x, 34 + sy, 7, 44, PAL.berry1);
      px(w.x + 1, 34 + sy, 2, 44, PAL.berry2);
      px(w.x - 1, 58 + sy, 9, 2, PAL.gold);
      px(w.x + w.w - 8, 33 + sy, 9, 46, PAL.berry0);
      px(w.x + w.w - 7, 34 + sy, 7, 44, PAL.berry1);
      px(w.x + w.w - 3, 34 + sy, 2, 44, PAL.berry2);
      px(w.x + w.w - 8, 58 + sy, 9, 2, PAL.gold);
      px(w.x - 3, 31 + sy, w.w + 6, 2, PAL.gold);
    }
    for (let gx = 16; gx < WORLD_W - 16; gx += 6) {
      const sag = Math.round(Math.sin((gx / 42) * Math.PI) * 3);
      px(gx, 19 + sag + sy, 6, 3, PAL.emerald0);
      px(gx + 1, 19 + sag + sy, 4, 2, PAL.emerald2);
      if (gx % 18 === 10) {
        const lit = Math.sin(t * 3.6 + gx) > -0.25;
        px(gx + 2, 22 + sag + sy, 2, 2, lit ? (gx % 36 === 10 ? PAL.gold : PAL.ice1) : PAL.wood2);
      }
    }
    // Framed tiny winter starlight painting on the left wood panel
    px(36, 46 + sy, 16, 18, PAL.ink);
    px(37, 47 + sy, 14, 16, PAL.gold);
    px(38, 48 + sy, 12, 14, PAL.skyMid);
    px(42, 51 + sy, 3, 3, PAL.cream);
    px(38, 58 + sy, 12, 4, PAL.snowCrisp);

    drawLuggageRack(R, 66, sy);
    drawLuggageRack(R, 256, sy);
    drawCouches(R, sy);
    drawNewPassengers(R, t, sy);
    drawSparklerTable(R, 136, sy, t);
    drawChristmasTree(R, 212, sy, t);
    const q2 = getQuest ? getQuest() : {};
    // Render the 2 ornaments gifted by the Hedgehog in Chapter 1 right on the tree branches!
    const ch1Orns = (q2.ornaments || []).filter((n) => n !== "Ледяной колокольчик" && n !== "Мини-маячок" && n !== "Сургучная звёздочка" && n !== "Мандариновый фонарик");
    const ornSlots = [[203, 86], [221, 89]];
    ch1Orns.slice(0, 2).forEach((name, idx) => {
      drawCh1Ornament(R, name, ornSlots[idx][0], ornSlots[idx][1] + sy, t);
    });
    if (q2.ch2Completed) {
      drawIceBell(R, 212, 76 + sy, t);
      drawPlyukh(R, 250, 92 + sy, t, true);
    }
    if (q2.ch3Completed) {
      drawMiniLighthouse(R, 212, 65 + sy, t);
    }
    if (q2.ch4Completed) {
      drawWaxStar(R, 203, 74 + sy, t);
      drawNyusha(R, 288, 77 + sy, t, false);
      drawBulk(R, 313, 77 + sy, t, true);
    }
    if (q2.ch5Completed) {
      drawMandarinLantern(R, 221, 74 + sy, t);
    }
    if (q2.ch6Completed) {
      drawGoldHelm(R, 212, 62 + sy, t);
    }
    if (q2.ch7Completed) {
      drawTheaterMask(R, 212, 82 + sy, t);
      drawArkady(R, 164, 110 + sy, t, { flip: false, excited: false });
      drawLumen(R, 184, 110 + sy, t, { flip: true });
    }

    // Doors: left -> Tail Deck, right -> Dining Car
    drawDoor(R, 10, sy, true);
    drawDoor(R, 380, sy, false);

    // Wall sconces
    for (const sx of [46, 184, 238, 370]) {
      px(sx - 5, 42 + sy, 11, 11, "rgba(255, 217, 120, 0.14)");
      px(sx - 2, 45 + sy, 5, 6, PAL.ink);
      px(sx - 1, 46 + sy, 3, 4, PAL.gold);
      px(sx, 47 + sy, 1, 2, PAL.cream);
    }

    // Floor & emerald-gold runner carpet
    px(0, 111 + sy, WORLD_W, 33, PAL.wood1);
    px(0, 111 + sy, WORLD_W, 1, PAL.ink);
    for (let y = 115 + sy; y < VIEW_H; y += 5) px(0, y, WORLD_W, 1, PAL.wood0);
    px(22, 116 + sy, WORLD_W - 44, 20, PAL.emerald0);
    px(24, 118 + sy, WORLD_W - 48, 16, PAL.emerald1);
    px(24, 118 + sy, WORLD_W - 48, 1, PAL.gold);
    px(24, 133 + sy, WORLD_W - 48, 1, PAL.gold);

    const list = soloMode ? [players[0]] : [players[0], players[1]].sort((a, b) => a.y - b.y);
    for (const pl of list) drawPlayer(R, pl, t, sy);

    for (const pt of particles) {
      if (pt.kind === "spark") px(pt.x, pt.y + sy, 2, 2, pt.col);
      else if (pt.kind === "snowball") {
        px(pt.x - 1, pt.y - 1 + sy, 4, 4, PAL.ink);
        px(pt.x, pt.y + sy, 2, 2, PAL.snowCrisp);
      }
    }

    if (showHints) {
      const near = getNearestSpot(players[activeIdx]);
      if (near === "doorTail") drawInteractHint(R, 23, 52 + sy, t);
      else if (near === "sparklers") drawInteractHint(R, 148, 70 + sy, t);
      else if (near === "tree") drawInteractHint(R, 212, 42 + sy, t);
      else if (near === "imbirWagon") drawInteractHint(R, 82, 56 + sy, t);
      else if (near === "catWagon") drawInteractHint(R, 112, 66 + sy, t);
      else if (near === "plyukhWagon") drawInteractHint(R, 250, 68 + sy, t);
      else if (near === "nyushaWagon") drawInteractHint(R, 282, 66 + sy, t);
      else if (near === "bulkWagon") drawInteractHint(R, 312, 66 + sy, t);
      else if (near === "arkadyWagon") drawInteractHint(R, 164, 64 + sy, t);
      else if (near === "lumenWagon") drawInteractHint(R, 184, 64 + sy, t);
      else if (near === "hedgehogWagon") drawInteractHint(R, 344, 62 + sy, t);
      else if (near === "doorDining") drawInteractHint(R, 393, 52 + sy, t);
    }
  }

  return {
    name: "passenger_car",
    worldWidth: WORLD_W,
    spots,
    clampWalkable,
    getNearestSpot,
    spawnSparkler,
    spawnSnowball,
    toggleTreeLights,
    update,
    render,
  };
}
