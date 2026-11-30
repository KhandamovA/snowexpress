import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";
import { drawTimofey, drawPotapTailDeck, drawBarnabas, drawShkiper } from "../entities/npcs.js";

export function createTailDeckScene(getQuest) {
  const stars = Array.from({ length: 62 }, (_, i) => ({
    x: 4 + ((i * 37) % 192),
    y: 4 + ((i * 19) % 58),
    phase: i * 0.71,
    big: i % 8 === 0,
  }));
  const farPines = Array.from({ length: 14 }, (_, i) => ({ x: i * 24 + (i % 3) * 5 }));
  const nearPines = Array.from({ length: 10 }, (_, i) => ({ x: i * 32 + (i % 2) * 7 }));
  const snow = Array.from({ length: 64 }, (_, i) => ({
    x: Math.random() * VIEW_W,
    y: Math.random() * VIEW_H,
    vx: -28 - Math.random() * 22,
    vy: 12 + Math.random() * 14,
    big: i % 4 === 0,
  }));
  const particles = [];
  const shootingStars = [];
  let ambientStarTimer = 4.5;
  let santa = null; // { x, baseY, y, speed, phase, dustAcc } — locked while flying!

  const spots = {
    potapTail:    { x: 42,  y: 116, radius: 30, ch3Only: true },
    railing:      { x: 46,  y: 116, radius: 30 },
    barnabasTail: { x: 62,  y: 116, radius: 22, ch6Only: true },
    shkiperTail:  { x: 82,  y: 116, radius: 20, ch6Only: true },
    sparklers:    { x: 102, y: 116, radius: 22 },
    timofey:   { x: 162, y: 116, radius: 30 },
    doorBack:  { x: 204, y: 116, radius: 26 },
  };

  function clampWalkable(x, y) {
    return { x: Math.max(26, Math.min(208, x)), y: Math.max(111, Math.min(120, y)) };
  }

  function getNearestSpot(p) {
    const q = getQuest ? getQuest() : {};
    let best = null, bestD = Infinity;
    for (const [k, s] of Object.entries(spots)) {
      if (s.ch3Only && !q.ch3Completed) continue;
      if (s.ch6Only && !q.ch6Completed) continue;
      if (k === "railing" && q.ch3Completed) continue;
      const d = Math.hypot(p.x - s.x, p.y - s.y);
      if (d < s.radius && d < bestD) { best = k; bestD = d; }
    }
    return best;
  }

  function triggerSantaFlyby(force = false) {
    if (santa !== null) return false; // Already flying — 5% chance disabled until Santa finishes!
    if (!force && Math.random() >= 0.05) return false;
    const baseY = 34 + Math.random() * 18;
    santa = {
      x: -44,
      baseY,
      y: baseY,
      speed: 24 + Math.random() * 8,
      phase: Math.random() * 6.28,
      dustAcc: 0,
    };
    return true;
  }

  function launchShootingStar(fromUser = false) {
    const santaTriggered = fromUser ? triggerSantaFlyby(false) : false;
    // Random origin across the upper night sky & varied dramatic angle!
    const fromRight = Math.random() > 0.25;
    const sx = fromRight ? (95 + Math.random() * 100) : (25 + Math.random() * 75);
    const sy = 4 + Math.random() * 24;
    const speed = 115 + Math.random() * 65;
    const dirX = fromRight ? -1 : 1;
    const angle = 0.22 + Math.random() * 0.34;
    shootingStars.push({
      x: sx, y: sy,
      vx: dirX * Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.95 + Math.random() * 0.45,
      maxLife: 1.4,
      trail: [],
      dustAcc: 0,
    });
    return { santaTriggered };
  }

  function spawnSparkler(x, y, extra) {
    const n = extra ? 28 : 16;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 16 + Math.random() * 32;
      particles.push({
        kind: "spark", x, y, vx: Math.cos(a) * sp - 10, vy: Math.sin(a) * sp - 12,
        life: 0.5 + Math.random() * 0.4, maxLife: 0.9, col: i % 2 === 0 ? PAL.gold : PAL.cream
      });
    }
    if (extra) {
      return launchShootingStar(true);
    }
    return { santaTriggered: false };
  }

  function spawnSnowball(pl, onAudio) {
    particles.push({ kind: "snowball", x: pl.x + pl.dir * 8, y: pl.y - 16, vx: pl.dir * 130, vy: -22, life: 1.1, maxLife: 1.1 });
    if (onAudio) onAudio();
  }

  function update(dt) {
    for (const s of snow) {
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < -3) s.x = VIEW_W + 2;
      if (s.y > VIEW_H + 2) { s.y = -3; s.x = Math.random() * VIEW_W; }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      if (pt.kind === "spark") pt.vy += 22 * dt;
      if (pt.kind === "stardust") pt.vy += 6 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    // Smooth distant Santa sleigh flyby (left -> right)
    if (santa) {
      santa.x += santa.speed * dt;
      santa.phase += dt * 2.4;
      santa.y = santa.baseY + Math.sin(santa.phase) * 2.2;
      santa.dustAcc += dt;
      if (santa.dustAcc > 0.12) {
        santa.dustAcc = 0;
        particles.push({
          kind: "stardust",
          x: santa.x + 2,
          y: santa.y + 5 + (Math.random() * 2 - 1),
          vx: -8, vy: 3 + Math.random() * 4,
          life: 0.7, maxLife: 0.7,
          col: Math.random() > 0.5 ? PAL.gold : PAL.cream,
        });
      }
      if (santa.x > VIEW_W + 18) santa = null;
    }

    // Occasional ambient shooting star across the winter sky
    ambientStarTimer -= dt;
    if (ambientStarTimer <= 0) {
      ambientStarTimer = 9 + Math.random() * 7;
      launchShootingStar();
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const st = shootingStars[i];
      st.trail.unshift({ x: st.x, y: st.y });
      if (st.trail.length > 14) st.trail.pop();
      st.x += st.vx * dt;
      st.y += st.vy * dt;
      st.life -= dt;
      st.dustAcc += dt;
      if (st.dustAcc > 0.045) {
        st.dustAcc = 0;
        particles.push({
          kind: "stardust",
          x: st.x + (Math.random() * 3 - 1.5),
          y: st.y + (Math.random() * 3 - 1.5),
          vx: -st.vx * 0.08 + (Math.random() * 8 - 4),
          vy: 4 + Math.random() * 8,
          life: 0.45 + Math.random() * 0.3,
          maxLife: 0.75,
          col: Math.random() > 0.4 ? PAL.gold : PAL.snowCrisp,
        });
      }
      if (st.life <= 0 || st.x < -30 || st.x > VIEW_W + 30 || st.y > 95) {
        shootingStars.splice(i, 1);
      }
    }
  }

  function drawRotatingWheel(R, wx, wy, t) {
    const { spx } = R;
    // Outer iron rim (11px diameter)
    spx(wx - 4, wy - 5, 9, 11, PAL.ink);
    spx(wx - 5, wy - 4, 11, 9, PAL.ink);
    // Steel tire ring
    spx(wx - 3, wy - 4, 7, 9, PAL.skyLow);
    spx(wx - 4, wy - 3, 9, 7, PAL.skyLow);
    // Dark inner wheel well
    spx(wx - 2, wy - 3, 5, 7, PAL.ink);
    spx(wx - 3, wy - 2, 7, 5, PAL.ink);

    // Smoothly rotating spokes (4 spokes spinning clockwise as train moves right ->)
    const ang = t * 11.5;
    for (let k = 0; k < 4; k++) {
      const a = ang + (k * Math.PI) / 2;
      for (let r = 1; r <= 3; r++) {
        const sx = Math.round(wx + Math.cos(a) * r);
        const sy = Math.round(wy + Math.sin(a) * r);
        spx(sx, sy, 1, 1, r === 3 ? PAL.snowCrisp : PAL.snowMist);
      }
    }
    // Brass hubcap
    spx(wx - 1, wy - 1, 3, 3, PAL.wood4);
    spx(wx, wy, 1, 1, PAL.ink);
  }

  function drawBogieAndWheels(R, t, sy) {
    const { spx } = R;
    const wy = 131; // wheels roll right along rail y = 136!

    // Under-carriage shadow & coupling buffer on left tail
    spx(18, 121 + sy, 238, 4, PAL.ink);
    spx(22, 122 + sy, 232, 2, PAL.wood0);
    // Rear iron bumper buffer on left
    spx(11, 118 + sy, 7, 5, PAL.ink);
    spx(12, 119 + sy, 5, 3, PAL.skyLow);
    spx(9, 117 + sy, 2, 7, PAL.ink);

    // Two bogie frames (front-left under deck + rear-right under carriage)
    for (const bx of [56, 174]) {
      // Steel bogie beam & springs
      spx(bx, 124 + sy, 52, 5, PAL.ink);
      spx(bx + 1, 125 + sy, 50, 3, PAL.skyLow);
      spx(bx + 22, 123 + sy, 8, 6, PAL.ink);
      spx(bx + 23, 124 + sy, 6, 4, PAL.wood3);
      // Pair of clearly rotating iron wheels!
      drawRotatingWheel(R, bx + 11, wy, t);
      drawRotatingWheel(R, bx + 41, wy, t);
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
    const { spx } = R;
    const sy = Math.sin(t * 2.1) > 0.86 ? 1 : 0;

    // 1. Starry winter night sky over the open tail deck
    spx(0, 0, VIEW_W, 38, PAL.skyTop);
    spx(0, 38, VIEW_W, 36, PAL.skyMid);
    spx(0, 74, VIEW_W, 70, PAL.skyLow);
    for (let x = 0; x < 200; x += 2) {
      spx(x, 37, 1, 1, PAL.skyMid);
      spx(x + 1, 38, 1, 1, PAL.skyTop);
    }

    // Faint silky aurora shimmer high in the night sky behind the speeding train!
    for (let ax = 8; ax < 192; ax += 4) {
      const ay = 14 + Math.round(Math.sin(ax * 0.05 + t * 0.6) * 4);
      spx(ax, ay, 4, 6, "rgba(72, 245, 192, 0.09)");
      spx(ax, ay - 3, 4, 4, "rgba(186, 110, 255, 0.06)");
    }

    // Twinkling stars & crescent moon
    for (const st of stars) {
      const tw = Math.sin(t * 2.5 + st.phase);
      if (tw > -0.25) {
        spx(st.x, st.y, 1, 1, tw > 0.6 ? PAL.cream : PAL.snowMist);
        if (st.big && tw > 0.6) {
          spx(st.x - 1, st.y, 3, 1, PAL.gold);
          spx(st.x, st.y - 1, 1, 3, PAL.gold);
        }
      }
    }
    const mx = 42, my = 16;
    spx(mx, my, 10, 10, PAL.cream);
    spx(mx + 3, my + 1, 7, 8, PAL.skyTop);
    spx(mx - 1, my + 2, 1, 6, PAL.cream);
    spx(mx + 2, my - 1, 6, 1, PAL.cream);
    spx(mx + 2, my + 10, 6, 1, PAL.cream);

    // Distant Santa Claus sleigh & 2 reindeer silhouette gliding smoothly left -> right
    if (santa) {
      const sx = Math.floor(santa.x);
      const syS = Math.floor(santa.y);
      R.drawSoftGlow(sx + 18, syS + 4, 22, "rgba(255, 224, 130, 0.20)", true);
      const gallop = Math.sin(t * 9) > 0 ? 1 : 0;
      const santaMat = [
        "...........................s..s....s..s..",
        ".....ss......................ss......ss..",
        "....ssss...................sss.....sss...",
        "..s.ssss..s..............sssss...sssssR..",
        "..sssssssss....gggggggg..ssss....ssss....",
        "..sssssssss..gg........gg.ss......ss.....",
        "...sssssss................s..s....s..s...",
        ".gggggggggggg............................",
        "..g........g.............................",
      ];
      // Draw screen-space silhouette
      for (let r = 0; r < santaMat.length; r++) {
        const row = santaMat[r];
        for (let c = 0; c < row.length; c++) {
          const ch = row[c];
          if (ch === ".") continue;
          const col = ch === "R" ? PAL.berry2 : (ch === "g" ? PAL.gold : "#d8e6f7");
          const oy = (c > 24 && r >= 6) ? gallop : 0;
          spx(sx + c, syS + r + oy, 1, 1, col);
        }
      }
      // Subtle moonlit highlight on sleigh & reindeer backs
      spx(sx + 5, syS + 1, 2, 1, PAL.snowMist);
      spx(sx + 27, syS + 3, 3, 1, PAL.snowMist);
      spx(sx + 35, syS + 3, 3, 1, PAL.snowMist);
    }

    // Spectacular random-origin shooting stars with glowing multi-segment trails!
    for (const st of shootingStars) {
      const fade = Math.min(1, st.life * 1.8);
      for (let i = st.trail.length - 1; i >= 0; i--) {
        const pt = st.trail[i];
        const frac = 1 - i / st.trail.length;
        const a = frac * frac * fade;
        const sz = i < 3 ? 2 : 1;
        const col = i < 4
          ? `rgba(255, 245, 220, ${(a * 0.95).toFixed(2)})`
          : i < 9
            ? `rgba(255, 217, 120, ${(a * 0.85).toFixed(2)})`
            : `rgba(136, 170, 207, ${(a * 0.7).toFixed(2)})`;
        spx(pt.x, pt.y, sz, sz, col);
      }
      // Radiant 4-point star flare head
      R.drawSoftGlow(st.x, st.y, 5, `rgba(255, 217, 120, ${(0.26 * fade).toFixed(2)})`, true);
      spx(st.x - 2, st.y, 5, 1, PAL.gold);
      spx(st.x, st.y - 2, 1, 5, PAL.gold);
      spx(st.x - 1, st.y - 1, 3, 3, PAL.cream);
    }

    // 2. Parallax snowy evergreen forest gliding past
    const span = 290;
    for (const p of farPines) {
      const px0 = (((p.x - Math.floor(t * 18)) % span + span) % span) - 30;
      R.drawLushPine(px0, 122, 5, { screen: true, darkOnly: true, pineDark: PAL.pineFar, tierH: 10, stepW: 3 });
    }
    for (const p of nearPines) {
      const px0 = (((p.x - Math.floor(t * 42)) % span + span) % span) - 30;
      R.drawLushPine(px0, 126, 5, { screen: true, darkOnly: false, tierH: 12, stepW: 3 });
    }

    // Snowy ground & fast-moving railway tracks & sleepers right under the wheels!
    spx(0, 126, VIEW_W, 18, PAL.snowMist);
    spx(0, 134, VIEW_W, 10, PAL.snowCrisp);
    const tieShift = Math.floor(t * 92) % 12;
    for (let x = -tieShift; x < VIEW_W + 12; x += 12) {
      spx(x, 137, 6, 3, PAL.wood0);
      spx(x + 1, 138, 4, 1, PAL.wood1);
    }
    // Steel rail directly under wheels (y = 136)
    spx(0, 136, VIEW_W, 2, PAL.ink);
    spx(0, 136, VIEW_W, 1, PAL.snowMist);

    // 3. Train tail roof overhang with snow (lifted 6px to show full wheels below)
    spx(18, 16 + sy, 238, 6, PAL.ink);
    spx(20, 17 + sy, 236, 4, PAL.snowCrisp);
    spx(22, 20 + sy, 234, 2, PAL.snowMist);
    spx(18, 22 + sy, 238, 6, PAL.wood0);
    spx(18, 28 + sy, 238, 2, PAL.ink);
    // Support posts
    spx(22, 28 + sy, 4, 78, PAL.ink);
    spx(23, 29 + sy, 2, 76, PAL.wood3);
    spx(108, 28 + sy, 4, 78, PAL.ink);
    spx(109, 29 + sy, 2, 76, PAL.wood2);

    // 4. Rear carriage wall on the right (x = 186..256)
    spx(186, 28 + sy, 70, 82, PAL.wood1);
    spx(186, 28 + sy, 2, 82, PAL.ink);
    for (let x = 194; x < 254; x += 10) spx(x, 30 + sy, 1, 76, PAL.wood0);
    spx(188, 80 + sy, 68, 3, PAL.wood4);
    // Door back to Passenger Car
    spx(196, 38 + sy, 28, 70, PAL.ink);
    spx(197, 39 + sy, 26, 68, PAL.wood2);
    spx(202, 44 + sy, 16, 24, PAL.ink);
    spx(203, 45 + sy, 14, 22, PAL.amber);
    spx(203, 56 + sy, 14, 11, PAL.gold);
    spx(200, 72 + sy, 3, 2, PAL.gold);
    // Porch sconce
    spx(204, 28 + sy, 12, 10, "rgba(255, 217, 120, 0.22)");
    spx(208, 31 + sy, 4, 5, PAL.ink);
    spx(209, 32 + sy, 2, 3, PAL.cream);
    // Side window
    spx(234, 44 + sy, 20, 24, PAL.ink);
    spx(235, 45 + sy, 18, 22, PAL.gold);
    spx(235, 45 + sy, 18, 6, PAL.amber);

    // 5. Rotating iron bogie & wheels underneath the tail deck!
    drawBogieAndWheels(R, t, sy);

    // 6. Open wooden balcony deck & wrought-iron rear railing
    spx(14, 106 + sy, 242, 15, PAL.wood2);
    spx(14, 106 + sy, 242, 2, PAL.ink);
    spx(14, 119 + sy, 242, 3, PAL.wood0);
    spx(14, 122 + sy, 242, 1, PAL.ink);
    for (let x = 22; x < 250; x += 10) spx(x, 108 + sy, 1, 11, PAL.wood1);
    spx(16, 107 + sy, 38, 3, PAL.snowCrisp);
    spx(16, 109 + sy, 36, 1, PAL.snowMist);

    // Wrought-iron rear railing
    spx(16, 80 + sy, 170, 3, PAL.ink);
    spx(17, 81 + sy, 168, 1, PAL.wood4);
    for (let x = 20; x < 184; x += 12) {
      spx(x, 83 + sy, 2, 24, PAL.ink);
      spx(x + 1, 83 + sy, 1, 23, PAL.skyLow);
    }
    // Red tail lantern
    const pulse = 0.16 + Math.sin(t * 2.8) * 0.04;
    R.drawSoftGlow(15, 80 + sy, 11, `rgba(217, 85, 91, ${pulse.toFixed(3)})`, true);
    spx(12, 76 + sy, 7, 8, PAL.ink);
    spx(13, 77 + sy, 5, 6, PAL.berry2);
    spx(14, 78 + sy, 3, 3, PAL.gold);

    // Small table with sparklers jar on the deck
    const tx = 90;
    spx(tx, 91 + sy, 22, 4, PAL.ink);
    spx(tx + 1, 92 + sy, 20, 2, PAL.wood3);
    spx(tx + 3, 95 + sy, 2, 11, PAL.ink);
    spx(tx + 17, 95 + sy, 2, 11, PAL.ink);
    spx(tx + 8, 85 + sy, 6, 6, PAL.ink);
    spx(tx + 9, 86 + sy, 4, 4, PAL.berry1);
    spx(tx + 9, 80 + sy, 1, 5, PAL.snowMist);
    spx(tx + 11, 79 + sy, 1, 6, PAL.snowCrisp);
    spx(tx + 13, 81 + sy, 1, 4, PAL.snowMist);
    if (Math.sin(t * 4.5) > 0.3) {
      spx(tx + 10, 77 + sy, 3, 1, PAL.gold);
      spx(tx + 11, 76 + sy, 1, 3, PAL.cream);
    }

    // 6.5 Polar Bear Potap sitting on the back balcony edge dangling his paws after Ch3!
    const qTail = getQuest ? getQuest() : {};
    if (qTail.ch3Completed) {
      drawPotapTailDeck(R, 19, 90 + sy, t, true);
    }
    if (qTail.ch6Completed) {
      drawShkiper(R, 82, 81 + sy, t, { flip: true, flapping: false });
      drawBarnabas(R, 62, 116 + sy, t, { flip: true, blowingBubble: true });
    }

    // 7. Conductor Timofey standing near the rear door
    drawTimofey(R, 162, 83 + sy, t, false);

    // 8. Players on the open tail deck
    const list = soloMode ? [players[0]] : [players[0], players[1]].sort((a, b) => a.y - b.y);
    for (const pl of list) drawPlayer(R, pl, t, sy);

    // 9. Sparkler particles, falling stardust & snow
    for (const pt of particles) {
      if (pt.kind === "spark") spx(pt.x, pt.y + sy, 2, 2, pt.col);
      else if (pt.kind === "stardust") spx(pt.x, pt.y, 1, 1, pt.col);
      else if (pt.kind === "snowball") {
        spx(pt.x - 1, pt.y - 1 + sy, 4, 4, PAL.ink);
        spx(pt.x, pt.y + sy, 2, 2, PAL.snowCrisp);
      }
    }
    for (const s of snow) {
      spx(s.x, s.y, s.big ? 2 : 1, s.big ? 2 : 1, s.big ? PAL.cream : PAL.snowCrisp);
    }

    if (showHints) {
      const near = getNearestSpot(players[activeIdx]);
      if (near === "potapTail") drawInteractHint(R, 22, 70 + sy, t);
      else if (near === "sparklers") drawInteractHint(R, 102, 66 + sy, t);
      else if (near === "shkiperTail") drawInteractHint(R, 82, 54 + sy, t);
      else if (near === "barnabasTail") drawInteractHint(R, 62, 64 + sy, t);
      else if (near === "timofey") drawInteractHint(R, 172, 70 + sy, t);
      else if (near === "doorBack") drawInteractHint(R, 210, 50 + sy, t);
    }
  }

  return {
    name: "tail_deck",
    worldWidth: VIEW_W,
    spots,
    clampWalkable,
    getNearestSpot,
    spawnSparkler,
    spawnSnowball,
    launchShootingStar,
    triggerSantaFlyby,
    update,
    render,
  };
}
