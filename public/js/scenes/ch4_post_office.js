import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";
import { drawNyusha, drawBulk } from "../entities/npcs.js";

export function createCh4PostOfficeScene(getQuest) {
  const WORLD_W = VIEW_W; // 256 cozy log post office interior
  const particles = [];
  const winSnow = Array.from({ length: 18 }, (_, i) => ({
    x: 2 + ((i * 19) % 34),
    y: 2 + ((i * 13) % 28),
    vy: 6 + (i % 4) * 2.5,
  }));
  const chuteItems = [
    { t: 0.0, kind: "letter" },
    { t: 0.36, kind: "parcel" },
    { t: 0.72, kind: "letter" },
  ];

  const spots = {
    doorExit:  { x: 24,  y: 123, radius: 22 },
    strudelTable: { x: 66, y: 123, radius: 22 },
    nyusha:    { x: 92,  y: 123, radius: 26 },
    conveyor:  { x: 138, y: 123, radius: 26 },
    bulk:      { x: 182, y: 123, radius: 26 },
    writeDesk: { x: 228, y: 123, radius: 26 },
  };

  function clampWalkable(x, y) {
    return { x: Math.max(18, Math.min(WORLD_W - 18, x)), y: Math.max(117, Math.min(131, y)) };
  }

  function getNearestSpot(p) {
    if (!p) return null;
    let best = null, bestD = Infinity;
    for (const [k, s] of Object.entries(spots)) {

      const d = Math.hypot(p.x - s.x, p.y - s.y);
      if (d < s.radius && d < bestD) { best = k; bestD = d; }
    }
    return best;
  }

  function spawnStampSparkles(x, y) {
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 14 + Math.random() * 24;
      particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 12,
        life: 0.55 + Math.random() * 0.35,
        col: i % 2 === 0 ? PAL.gold : PAL.berry2,
      });
    }
  }

  function update(dt) {
    for (const it of chuteItems) {
      it.t += dt * 0.28;
      if (it.t > 1) it.t -= 1;
    }
    for (const sf of winSnow) {
      sf.y += sf.vy * dt;
      if (sf.y > 28) { sf.y = 0; sf.x = (sf.x + 11) % 34; }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 45 * dt; pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
  }

  function drawInteractHint(R, x, y, t) {
    const { px } = R;
    const bob = Math.round(Math.sin(t * 5) * 1.3);
    const rx = Math.floor(x) - 6, ry = Math.floor(y) + bob;
    px(rx, ry, 12, 10, PAL.ink);
    px(rx + 1, ry + 1, 10, 8, PAL.gold);
    px(rx + 2, ry + 2, 8, 6, PAL.wood0);
    px(rx + 4, ry + 3, 4, 1, PAL.gold);
    px(rx + 4, ry + 5, 3, 1, PAL.gold);
    px(rx + 4, ry + 7, 4, 1, PAL.gold);
    px(rx + 4, ry + 3, 1, 5, PAL.gold);
  }

  function drawCozyHearth(R, x, y, t) {
    const { px, drawSoftGlow } = R;
    const flick = Math.sin(t * 14) > 0 ? 1 : 0;
    const flick2 = Math.sin(t * 9.5 + 1) > 0 ? 1 : 0;
    // Chimney flue rising to ceiling beam
    px(x + 7, 16, 8, y - 16, PAL.ink);
    px(x + 8, 16, 6, y - 16, "#3a3846");
    px(x + 9, 16, 2, y - 16, "#555264");
    // Rounded stone/brick fireplace base
    px(x, y, 22, 30, PAL.ink);
    px(x + 1, y + 1, 20, 28, "#6f5349");
    // Stone texture bricks
    for (let row = 0; row < 5; row++) {
      const by = y + 2 + row * 5;
      px(x + 1, by, 20, 1, "#4e3934");
      const off = (row % 2) * 5;
      px(x + 4 + off, by, 1, 5, "#4e3934");
      px(x + 12 + off, by, 1, 5, "#4e3934");
    }
    // Wooden mantlepiece with tiny snowglobe & pine sprig
    px(x - 2, y - 2, 26, 4, PAL.ink);
    px(x - 1, y - 1, 24, 2, PAL.wood3);
    px(x + 1, y - 4, 5, 2, PAL.emerald2);
    px(x + 15, y - 7, 6, 5, PAL.ink);
    px(x + 16, y - 6, 4, 3, PAL.ice1);
    px(x + 17, y - 5, 2, 1, "#ffffff");
    // Arched firebox opening
    px(x + 5, y + 12, 12, 17, PAL.ink);
    px(x + 6, y + 10, 10, 3, PAL.ink);
    px(x + 7, y + 9, 8, 2, PAL.ink);
    // Lush multi-tongue crackling hearth fire (like Bakery & Lighthouse!)
    const f1 = Math.round(Math.sin(t * 11) * 1.6);
    const f2 = Math.round(Math.cos(t * 15 + 1.2) * 1.4);
    const f3 = Math.round(Math.sin(t * 19 + 2.4) * 1.2);
    drawSoftGlow(x + 11, y + 22, 28, `rgba(255, 148, 56, ${(0.20 + flick * 0.05).toFixed(2)})`);
    drawSoftGlow(x + 11, y + 32, 16, `rgba(255, 178, 86, ${(0.10 + flick2 * 0.04).toFixed(2)})`);
    // Glowing ember bed & crossed charred logs
    px(x + 5, y + 26, 12, 3, "#7a2318");
    px(x + 6, y + 27, 10, 2, "#d94a26");
    px(x + 6, y + 25, 5, 2, "#3d1e17");
    px(x + 11, y + 24, 5, 2, "#4a251c");
    // Outer deep-red flame tongues
    px(x + 6, y + 19 + f1, 3, 7 - f1, "#d93b26");
    px(x + 9, y + 16 + f2, 4, 10 - f2, "#e85428");
    px(x + 13, y + 18 + f3, 3, 8 - f3, "#d93b26");
    // Mid bright-orange flame body
    px(x + 7, y + 20 + f2, 8, 6 - Math.min(0, f2), "#f58a2c");
    px(x + 9, y + 17 + f1, 4, 5, "#ffa73b");
    // White-gold dancing core
    px(x + 9, y + 21 + Math.min(0, f3), 4, 4, "#ffe985");
    px(x + 10, y + 22, 2, 3, "#fff9d2");
    // Rising tiny glowing sparks inside the chimney firebox!
    const sp1 = Math.floor((t * 14) % 9);
    const sp2 = Math.floor((t * 11 + 4) % 9);
    px(x + 8 + (sp1 % 3), y + 20 - sp1, 1, 1, "#ffd978");
    px(x + 12 - (sp2 % 3), y + 21 - sp2, 1, 1, "#ff9e42");
    // Tiny stacked firewood basket next to hearth
    px(x + 23, y + 22, 9, 7, PAL.ink);
    px(x + 24, y + 23, 7, 5, PAL.wood2);
    px(x + 25, y + 24, 2, 2, PAL.wood4);
    px(x + 28, y + 24, 2, 2, PAL.wood4);
  }

  // Note: signature matches ch1_bakery & ch3_lighthouse: (R, t, players, soloMode, activeIdx, showHints)
  function render(R, t, players, soloMode, activeIdx, showHints = true) {
    const { px, drawSoftGlow } = R;

    // 1. Warm honey-cedar log walls with soft shading (not flat blocks!)
    px(0, 0, WORLD_W, 110, "#4f2e22");
    for (let y = 16; y < 108; y += 7) {
      px(0, y, WORLD_W, 1, "#392017");
      px(0, y + 1, WORLD_W, 1, "#6b412e");
      px(0, y + 2, WORLD_W, 4, "#5a3526");
      // Subtle wood grain knots
      const kx = (y * 23) % 220;
      px(kx, y + 3, 5, 1, "#4a2a1e");
      px(kx + 80, y + 4, 4, 1, "#4a2a1e");
    }

    // 2. Cozy timber ceiling & diagonal rafters (inspired by pixel cabin interior reference!)
    px(0, 0, WORLD_W, 15, "#2b1814");
    px(0, 14, WORLD_W, 2, PAL.ink);
    px(0, 16, WORLD_W, 2, PAL.wood3);
    for (let x = 14; x < WORLD_W; x += 48) {
      px(x, 0, 5, 16, PAL.ink);
      px(x + 1, 1, 3, 14, PAL.wood2);
      // Diagonal corner braces
      for (let d = 0; d < 8; d++) {
        px(x - d, 16 + d, 2, 2, "#392017");
        px(x + 5 + d, 16 + d, 2, 2, "#392017");
      }
    }

    // Pine garland with twinkling warm bulbs draped along the beam
    for (let x = 8; x < WORLD_W - 8; x += 4) {
      const sag = Math.round(Math.sin((x / 36) * Math.PI) * 3);
      px(x, 18 + sag, 4, 3, PAL.emerald0);
      px(x + 1, 18 + sag, 2, 2, PAL.emerald2);
      if (x % 16 === 8) {
        const lit = Math.sin(t * 3.5 + x) > -0.3;
        px(x + 1, 21 + sag, 2, 2, lit ? (x % 32 === 8 ? PAL.gold : PAL.berry2) : PAL.wood2);
      }
    }

    // 3. Warm plank floor + cozy woven burgundy-and-gold oval rug!
    px(0, 108, WORLD_W, 36, "#5e3827");
    px(0, 108, WORLD_W, 1, PAL.ink);
    px(0, 109, WORLD_W, 1, "#7b4c34");
    for (let y = 113; y < VIEW_H; y += 5) {
      px(0, y, WORLD_W, 1, "#47291c");
      const jx = (y * 37) % 180;
      px(jx, y, 1, 5, "#47291c");
      px(jx + 96, y, 1, 5, "#47291c");
    }
    // Woven cozy oval rug in the center of the floor
    px(74, 114, 108, 18, "#3a1b24");
    px(76, 113, 104, 20, "#6d2536");
    px(79, 115, 98, 16, "#8c3345");
    px(82, 117, 92, 12, "#d4a459");
    px(85, 119, 86, 8, "#7c2c3d");
    // Rug tassels on left & right edges
    for (let ry = 115; ry < 131; ry += 3) {
      px(72, ry, 2, 1, PAL.cream);
      px(182, ry, 2, 1, PAL.cream);
    }

    // 4. Left Exit Door (arched timber door with frosted pane & wreath)
    px(8, 48, 26, 61, PAL.ink);
    px(9, 49, 24, 59, "#4d2b1d");
    px(11, 51, 20, 56, "#6a3d28");
    // Frosted snow-dusted window pane on door
    px(14, 55, 14, 15, PAL.ink);
    px(15, 56, 12, 13, "#21365c");
    px(15, 65, 12, 4, PAL.snowCrisp);
    px(20, 56, 2, 13, "#4d2b1d");
    px(15, 62, 12, 2, "#4d2b1d");
    // Little evergreen wreath on lower door
    px(18, 76, 6, 6, PAL.emerald1);
    px(19, 77, 4, 4, PAL.emerald2);
    px(20, 78, 2, 2, "#6a3d28");
    px(20, 81, 2, 2, PAL.berry2);
    // Brass doorknob
    px(28, 79, 2, 3, PAL.gold);

    // 5. Cozy brick hearth fireplace with live crackling fire!
    drawCozyHearth(R, 36, 79, t);
    // 5b. Cozy small tea table with warm golden Apple Strudel!
    px(58, 97, 17, 13, PAL.ink);
    px(59, 98, 15, 3, PAL.wood4);
    px(65, 101, 3, 9, PAL.wood2);
    px(61, 109, 11, 2, PAL.ink);
    // White doily plate + golden baked Apple Strudel with powdered sugar & warm steam!
    px(60, 94, 13, 4, PAL.cream);
    px(61, 91, 11, 5, PAL.ink);
    px(62, 92, 9, 3, "#c97d36"); // golden baked crust
    px(63, 92, 2, 1, "#fff5e4"); // powdered sugar dusting
    px(67, 92, 2, 1, "#fff5e4");
    px(65, 93, 2, 1, PAL.berry2); // sweet apple-cinnamon filling peeking
    const stY = Math.round(Math.sin(t * 4) * 1.5);
    px(64, 87 + stY, 1, 2, "rgba(255, 245, 224, 0.55)");
    px(68, 86 - stY, 1, 2, "rgba(255, 245, 224, 0.45)");


    // 6. Rich wooden mail sorting shelves (warm honey wood with varied parcels, wax-sealed scrolls & ribbons!)
    px(78, 30, 44, 42, PAL.ink);
    px(79, 31, 42, 40, "#3a2117");
    px(77, 28, 46, 3, PAL.ink);
    px(78, 29, 44, 1, PAL.wood4);
    for (let row = 0; row < 3; row++) {
      const sy = 32 + row * 13;
      px(79, sy + 11, 42, 2, "#6b412e");
      for (let col = 0; col < 3; col++) {
        const sx = 81 + col * 13;
        px(sx + 11, sy, 2, 11, "#5c3626");
        const kind = (row * 3 + col) % 3;
        if (kind === 0) {
          // Stack of cream envelopes with red wax seal
          px(sx + 1, sy + 5, 9, 6, PAL.cream);
          px(sx + 2, sy + 3, 7, 2, "#ede0c8");
          px(sx + 5, sy + 7, 2, 2, PAL.berry2);
        } else if (kind === 1) {
          // Gift parcel tied with ribbon
          px(sx + 2, sy + 3, 8, 8, col % 2 === 0 ? PAL.emerald1 : "#3e6b9c");
          px(sx + 5, sy + 3, 2, 8, PAL.gold);
          px(sx + 2, sy + 6, 8, 2, PAL.gold);
        } else {
          // Rolled letter scrolls + wax bottle
          px(sx + 1, sy + 6, 6, 5, "#f0dfc0");
          px(sx + 3, sy + 6, 1, 5, PAL.berry2);
          px(sx + 8, sy + 4, 3, 7, PAL.berry1);
        }
      }
    }

    // 7. Animated wooden mail chute dropping letters & parcels gently toward the sorting desk
    px(128, 38, 20, 14, PAL.ink);
    px(129, 39, 18, 12, "#1c1218");
    // Curved/angled chute walls
    for (let i = 0; i < 30; i++) {
      const cx = 130 + Math.floor(i * 0.45);
      const cy = 44 + i;
      px(cx - 1, cy, 18, 2, PAL.ink);
      px(cx, cy, 16, 2, i % 4 === 0 ? PAL.wood3 : PAL.wood2);
    }
    for (const it of chuteItems) {
      const ix = Math.floor(134 + it.t * 14);
      const iy = Math.floor(44 + it.t * 28);
      if (it.kind === "letter") {
        px(ix, iy, 8, 6, PAL.ink);
        px(ix + 1, iy + 1, 6, 4, PAL.cream);
        px(ix + 3, iy + 2, 2, 2, PAL.berry2);
      } else {
        px(ix, iy, 8, 7, PAL.ink);
        px(ix + 1, iy + 1, 6, 5, PAL.emerald1);
        px(ix + 3, iy + 1, 2, 5, PAL.gold);
      }
    }

    // 8. Frosted multi-pane winter window with cozy burgundy curtains & falling snow!
    px(164, 30, 40, 36, PAL.ink);
    px(165, 31, 38, 34, "#182848");
    // Twinkling stars & falling snow outside
    px(172, 36, 1, 1, PAL.gold);
    px(192, 39, 1, 1, PAL.cream);
    px(184, 34, 2, 2, PAL.snowCrisp);
    for (const sf of winSnow) {
      px(166 + Math.floor(sf.x), 32 + Math.floor(sf.y), 1, 1, PAL.snowMist);
    }
    // Snowy sill & window panes
    px(165, 61, 38, 4, PAL.snowCrisp);
    px(183, 31, 2, 34, PAL.wood2);
    px(165, 47, 38, 2, PAL.wood2);
    // Warm cozy draped curtains on left & right of window!
    px(163, 29, 7, 37, PAL.ink);
    px(164, 30, 5, 35, PAL.berry1);
    px(165, 30, 2, 35, PAL.berry2);
    px(198, 29, 7, 37, PAL.ink);
    px(199, 30, 5, 35, PAL.berry1);
    px(200, 30, 2, 35, PAL.berry2);
    // Curtain rod
    px(160, 28, 48, 2, PAL.gold);
    // Little potted winter pine on the windowsill!
    px(176, 61, 7, 5, PAL.berry0);
    px(177, 56, 5, 5, PAL.emerald1);
    px(178, 54, 3, 3, PAL.emerald2);

    // 9. Cozy main wooden postal counter with brass scale, twine & wax seal pot
    px(80, 82, 110, 27, PAL.ink);
    px(81, 83, 108, 4, PAL.wood4);
    px(81, 87, 108, 21, "#6b3e28");
    // Decorative recessed wooden front panels
    for (let cx = 86; cx < 180; cx += 24) {
      px(cx, 91, 20, 14, "#4b2a1c");
      px(cx + 1, 92, 18, 12, "#5b3523");
      px(cx + 9, 97, 2, 2, PAL.gold);
    }
    // Countertop clutter: wax seal cup, twine spool, parchment stack, tiny brass scale
    px(108, 76, 7, 6, PAL.ink); px(109, 77, 5, 4, PAL.cream); px(111, 78, 2, 2, PAL.berry2);
    px(122, 74, 5, 8, PAL.ink); px(123, 75, 3, 6, PAL.gold); // brass scale post
    px(119, 75, 11, 2, PAL.gold); // balance bar
    px(158, 77, 6, 5, PAL.berry1); // red wax pot
    px(166, 78, 5, 4, "#d8c098"); // twine spool

    // 10. Candlelit Friend-Letter Writing Nook on the far right (clear, inviting!)
    px(210, 76, 38, 33, PAL.ink);
    px(211, 77, 36, 4, PAL.wood4);
    px(211, 81, 5, 27, "#5a3423");
    px(242, 81, 5, 27, "#5a3423");
    px(216, 81, 26, 7, "#4b2a1c");
    // Parchment letter + feather quill + inkwell + glowing candle!
    px(214, 73, 11, 4, PAL.cream);
    px(217, 74, 5, 1, "#8c6d53");
    px(226, 72, 3, 5, PAL.ink); // inkwell
    px(227, 67, 2, 5, PAL.snowCrisp); // white feather quill!
    px(236, 70, 3, 7, PAL.cream); // candle
    const cFlick = Math.sin(t * 11) > 0 ? 1 : 0;
    px(237, 67 - cFlick, 2, 3 + cFlick, PAL.gold);
    drawSoftGlow(238, 69, 18, "rgba(255, 212, 120, 0.22)");
    // Framed Detailed Snow Express Winter Route Map with gold frame & red wax pins above the writing nook!
    px(213, 38, 30, 22, PAL.ink);
    px(214, 39, 28, 20, PAL.gold);
    px(216, 41, 24, 16, "#f5e8cc");
    // Tiny mountains, pine forest & dotted crimson railway route on the map!
    px(218, 44, 5, 4, "#8aa6c7"); px(229, 43, 6, 5, "#8aa6c7");
    px(218, 52, 20, 1, "#c4a882");
    for (let mx = 218; mx <= 236; mx += 3) px(mx, 49 + Math.round(Math.sin(mx * 0.4) * 2), 2, 1, "#c93448");
    px(220, 50, 2, 2, "#c93448"); px(235, 47, 2, 2, PAL.emerald1);

    // Vintage Wall Pendulum Post Clock mounted between shelves & door (x=54, y=28)
    px(51, 26, 14, 16, PAL.ink); px(52, 27, 12, 14, "#5c341d"); px(53, 28, 10, 10, PAL.gold);
    px(54, 29, 8, 8, PAL.cream); px(57, 30, 1, 4, PAL.ink); px(57, 33, 3, 1, "#c93448");
    const pend = Math.round(Math.sin(t * 3.2) * 2);
    px(57 + pend, 41, 2, 7, PAL.gold); px(56 + pend, 47, 4, 3, PAL.gold);

    // 11. Ornate Hanging Vintage Brass-and-Amber Shaded Pendant Lamps (replaces boxy yellow squares!)
    for (const lx of [84, 146, 206]) {
      px(lx, 16, 2, 8, "#2b1912");
      px(lx - 2, 23, 6, 2, PAL.gold);
      px(lx - 6, 25, 14, 4, PAL.ink); px(lx - 5, 26, 12, 2, "#8c2234"); px(lx - 4, 25, 10, 1, "#c93448"); // scalloped shade
      px(lx - 5, 28, 12, 1, PAL.gold); // gold trim
      px(lx - 3, 29, 8, 3, PAL.gold); px(lx - 2, 29, 6, 2, "#fff7d1"); // glowing warm bulb
      drawSoftGlow(lx + 1, 31, 24, "rgba(255, 215, 130, 0.18)");
    }

    // 12. NPCs: Nyusha & Bulk behind/beside the cozy counter
    drawNyusha(R, 92, 84, t, false);
    drawBulk(R, 182, 84, t, true);

    // 13. Players
    const list = soloMode ? [players[0]] : [players[0], players[1]].sort((a, b) => a.y - b.y);
    for (const pl of list) drawPlayer(R, pl, t, 0);

    for (const pt of particles) px(pt.x, pt.y, 2, 2, pt.col);

    // 14. Crisp [E] interaction hints above EVERY interactive spot!
    if (showHints && players[activeIdx]) {
      const near = getNearestSpot(players[activeIdx]);
      if (near && spots[near]) {
        const hintY = {
          doorExit: 36,
          strudelTable: 74,
          nyusha: 68,
          conveyor: 62,
          bulk: 68,
          writeDesk: 32,
        }[near] || 66;
        drawInteractHint(R, spots[near].x, hintY, t);
      }
    }
  }

  return {
    name: "ch4_post_office",
    worldWidth: WORLD_W,
    clampWalkable,
    getNearestSpot,
    spawnStampSparkles,
    update,
    render,
  };
}
