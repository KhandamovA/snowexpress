import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";
import { drawTimofey } from "../entities/npcs.js";

export const CH1_WORLD_W = 1040;

export function createCh1LaneScene(getQuest) {
  const WORLD_W = CH1_WORLD_W;

  const stars = Array.from({ length: 150 }, (_, i) => ({
    x: 3 + ((i * 53) % (WORLD_W - 6)),
    y: 3 + ((i * 23) % 52),
    phase: i * 0.61,
    tier: i % 11 === 0 ? 2 : (i % 4 === 0 ? 1 : 0),
  }));
  const farPines = Array.from({ length: 39 }, (_, i) => ({ x: 8 + i * 29 + (i % 3) * 5, tiers: 5 + (i % 2) }));
  const nearPines = [
    { x: 16, tiers: 5 }, { x: 230, tiers: 5 }, { x: 386, tiers: 5 }, { x: 516, tiers: 5 },
    { x: 660, tiers: 5 }, { x: 794, tiers: 5 }, { x: 822, tiers: 6 }, { x: 1022, tiers: 6 },
  ];

  // Heavy, atmospheric 3-layer snowfall (~250 flakes)
  const snow = Array.from({ length: 250 }, (_, i) => ({
    x: Math.random() * WORLD_W,
    y: Math.random() * VIEW_H,
    vx: -10 - Math.random() * 18,
    vy: 16 + Math.random() * 22,
    size: i % 4 === 0 ? 2 : 1,
    bright: i % 3 === 0,
    phase: Math.random() * 6.28,
  }));

  const particles = [];
  const footprints = [];
  const lastStepX = [null, null];

  const lampXs = [238, 384, 514, 656, 788];
  const spots = {
    timofey:     { x: 82,  y: 124, radius: 30 },
    snowmen:     { x: 190, y: 124, radius: 36 },
    doorBakery:  { x: 316, y: 124, radius: 26 },
    doorToyshop: { x: 590, y: 124, radius: 26 },
    boatLeft:    { x: 706, y: 124, radius: 26 },
    boatRight:   { x: 778, y: 124, radius: 26 },
    shrekHouse:  { x: 930, y: 124, radius: 44 },
  };

  // Boat starts in the middle of the brook (x = 744, banks at 714 and 772)
  let boatVisualX = 744;
  // Train smash cutscene state
  let smashPhase = "idle"; // "idle" | "closing" | "reverse" | "pause" | "charge" | "done"
  let doorClose = 0; // 0 = open, 1 = smoothly closed
  let smashTimer = 0;
  let trainShiftX = 0;
  let castleDestroyed = false;
  let shakeTime = 0;
  const snowChunks = [];

  function startTrainSmash(audio) {
    smashPhase = "closing";
    doorClose = 0;
    smashTimer = 0;
    trainShiftX = 0;
    castleDestroyed = false;
    shakeTime = 0;
    snowChunks.length = 0;
    if (audio) audio.chime(293.66, 0.25);
    startTrainSmash._audio = audio;
  }

  function isTrainSmashDone() {
    return smashPhase === "done";
  }

  function resetSmash() {
    smashPhase = "idle";
    doorClose = 0;
    trainShiftX = 0;
    castleDestroyed = false;
    shakeTime = 0;
    snowChunks.length = 0;
  }

  function explodeSnowCastle() {
    castleDestroyed = true;
    shakeTime = 0.65;
    if (startTrainSmash._audio) startTrainSmash._audio.trainWhistle();
    for (let i = 0; i < 75; i++) {
      const sz = 2 + Math.floor(Math.random() * 5);
      snowChunks.push({
        x: 118 + Math.random() * 54,
        y: 34 + Math.random() * 72,
        vx: 45 + Math.random() * 145 * (Math.random() > 0.22 ? 1 : -0.6),
        vy: -55 - Math.random() * 115,
        sz,
        col: i % 3 === 0 ? PAL.snowMist : (i % 5 === 0 ? PAL.cream : PAL.snowCrisp),
        life: 1.5 + Math.random() * 1.1,
      });
    }
  }

  function clampWalkable(x, y) {
    const cx = Math.max(20, Math.min(WORLD_W - 22, x));
    // Strictly keep players on the wooden footbridge deck when crossing the brook (x = 702..782)!
    if (cx >= 702 && cx <= 782) {
      const t = Math.max(0, Math.min(1, (cx - 706) / 73));
      const arch = Math.round(Math.sin(t * Math.PI) * 5);
      const deckY = 120 - arch;
      return { x: cx, y: Math.max(deckY - 2, Math.min(deckY + 1, y)) };
    }
    return { x: cx, y: Math.max(118, Math.min(128, y)) };
  }

  function isBoatAtShore(q) {
    const bx = q.boatX ?? 744;
    return bx <= 716 || bx >= 770;
  }

  function getNearestSpot(p) {
    const q = getQuest();
    const bx = q.boatX ?? 744;
    let best = null, bestD = Infinity;
    for (const [k, s] of Object.entries(spots)) {
      if (k === "boatLeft" && (q.hasBoat || q.carrotShop || bx > 716)) continue;
      if (k === "boatRight" && (q.hasBoat || q.carrotShop || bx < 770)) continue;
      const d = Math.hypot(p.x - s.x, p.y - s.y);
      if (d < s.radius && d < bestD) { best = k; bestD = d; }
    }
    for (let i = 0; i < lampXs.length; i++) {
      if (q.lampsLit[i]) continue;
      const d = Math.hypot(p.x - lampXs[i], p.y - 124);
      if (d < 22 && d < bestD) { best = "lamp_" + i; bestD = d; }
    }
    return best;
  }

  function spawnSparkler(x, y, extra) {
    const n = extra ? 22 : 14;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 14 + Math.random() * 26;
      particles.push({ kind: "spark", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 10, life: 0.45 + Math.random() * 0.35, maxLife: 0.8, col: i % 2 === 0 ? PAL.gold : PAL.cream });
    }
  }

  function spawnSnowBurst(x, y) {
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * Math.PI * 2, sp = 16 + Math.random() * 28;
      particles.push({ kind: "snowburst", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 12, life: 0.35 + Math.random() * 0.25, maxLife: 0.6, col: i % 2 === 0 ? PAL.cream : PAL.snowCrisp });
    }
  }

  // Launch snowball along exact aimed velocity vector (or default forward arc)
  function spawnSnowball(pl, onAudio, onBoatPush, aimVel = null, onPlayerHit = null) {
    const vx = aimVel ? aimVel.vx : pl.dir * 126;
    const vy = aimVel ? aimVel.vy : -28;
    particles.push({
      kind: "snowball",
      ownerId: pl.id,
      x: pl.x + (vx >= 0 ? 7 : -7),
      y: pl.y - 17,
      vx, vy,
      life: 1.5, maxLife: 1.5,
      onBoatPush,
      onPlayerHit,
    });
    if (onAudio) onAudio();
  }

  function update(dt, t, players, soloMode) {
    const q = getQuest();
    if (typeof q.boatX !== "number") q.boatX = 744;

    // Comedy train-smash cutscene physics!
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
    if (smashPhase === "closing") {
      doorClose = Math.min(1, doorClose + dt * 1.4);
      if (doorClose >= 1) {
        smashPhase = "reverse";
        smashTimer = 0;
        if (startTrainSmash._audio) startTrainSmash._audio.chime(349.23, 0.16);
      }
    } else if (smashPhase === "reverse") {
      trainShiftX -= 32 * dt;
      if (trainShiftX <= -34) {
        trainShiftX = -34;
        smashPhase = "pause";
        smashTimer = 0;
        if (startTrainSmash._audio) startTrainSmash._audio.trainWhistle();
      }
    } else if (smashPhase === "pause") {
      smashTimer += dt;
      if (smashTimer >= 0.45) {
        smashPhase = "charge";
        smashTimer = 0;
      }
    } else if (smashPhase === "charge") {
      smashTimer += dt;
      const spd = 95 + smashTimer * 180;
      trainShiftX += spd * dt;
      if (!castleDestroyed && trainShiftX >= 12) {
        explodeSnowCastle();
      }
      if (trainShiftX >= 310) {
        smashPhase = "done";
      }
    }
    for (let i = snowChunks.length - 1; i >= 0; i--) {
      const ch = snowChunks[i];
      ch.x += ch.vx * dt;
      ch.y += ch.vy * dt;
      ch.vy += 220 * dt;
      if (ch.y > 132) { ch.y = 132; ch.vy *= -0.25; ch.vx *= 0.6; }
      ch.life -= dt;
      if (ch.life <= 0) snowChunks.splice(i, 1);
    }
    boatVisualX += (q.boatX - boatVisualX) * Math.min(1, dt * 5.0);

    if (players) {
      const activeList = soloMode ? [players[0]] : players;
      activeList.forEach((pl, idx) => {
        if (!pl || !pl.moving) return;
        const onSnow = pl.x > 106 && (pl.x < 706 || pl.x > 778);
        if (!onSnow) return;
        if (lastStepX[idx] === null || Math.abs(pl.x - lastStepX[idx]) >= 7) {
          lastStepX[idx] = pl.x;
          footprints.push({ x: Math.floor(pl.x), y: Math.floor(pl.y) + ((footprints.length % 2 === 0) ? 0 : 1), life: 5.0, maxLife: 5.0 });
          if (footprints.length > 90) footprints.shift();
        }
      });
    }
    for (let i = footprints.length - 1; i >= 0; i--) {
      footprints[i].life -= dt;
      if (footprints[i].life <= 0) footprints.splice(i, 1);
    }

    for (const s of snow) {
      s.x += (s.vx + Math.sin(t * 1.6 + s.phase) * 5) * dt;
      s.y += s.vy * dt;
      if (s.x < 0) s.x = WORLD_W;
      if (s.y > VIEW_H + 2) { s.y = -2; s.x = Math.random() * WORLD_W; }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      if (pt.kind === "spark") pt.vy += 24 * dt;
      if (pt.kind === "snowburst") pt.vy += 60 * dt;
      if (pt.kind === "snowball") {
        pt.vy += 95 * dt;

        // 1) Check snowball shattering on other players!
        if (players && !soloMode) {
          let hitPl = false;
          for (const pl of players) {
            if (pl.id === pt.ownerId || pl.hidden) continue;
            if (Math.hypot(pt.x - pl.x, pt.y - (pl.y - 16)) < 11) {
              spawnSnowBurst(pt.x, pt.y);
              if (pt.onPlayerHit) pt.onPlayerHit(pl);
              particles.splice(i, 1);
              hitPl = true;
              break;
            }
          }
          if (hitPl) continue;
        }

        // 2) Check snowball hitting the toy boat — pushes boat AWAY from snowball direction!
        if (!q.hasBoat && !q.carrotShop && Math.abs(pt.x - boatVisualX) < 14 && pt.y > 120 && pt.y < 142) {
          // If snowball moves right (vx > 0), boat is pushed RIGHT (+14); if left (vx < 0), pushed LEFT (-14)!
          const pushDir = pt.vx >= 0 ? 1 : -1;
          q.boatX = Math.max(714, Math.min(772, q.boatX + pushDir * 14));
          spawnSnowBurst(boatVisualX, 130);
          if (pt.onBoatPush) pt.onBoatPush(q.boatX, isBoatAtShore(q));
          particles.splice(i, 1);
          continue;
        }

        // 3) Shatter on ground/water
        if (pt.y > 134) {
          spawnSnowBurst(pt.x, 134);
          particles.splice(i, 1);
          continue;
        }
      }
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
  }

  const TRAIN_WHEEL_MAT = [
    "..kkkkk..",
    ".kgggggk.",
    "kgdkgkdgk",
    "kggkGkggk",
    "kgkGGGkgk",
    "kggkGkggk",
    "kgdkgkdgk",
    ".kgggggk.",
    "..kkkkk..",
  ];

  function drawDetailedTrain(R, t) {
    const ox = Math.floor(trainShiftX);
    const px = (x, y, w, h, c) => R.px(x + ox, y, w, h, c);
    const wMap = { k: PAL.ink, g: PAL.rac0, d: PAL.rac1, G: PAL.gold };

    // Two full trailing passenger/dining carriages in Snow Express navy/berry/gold livery!
    for (const carX of [-278, -142]) {
      // Coupling accordion
      px(carX + 124, 58, 18, 48, PAL.ink);
      for (let cx = carX + 126; cx < carX + 140; cx += 3) px(cx, 60, 2, 44, PAL.skyTop);
      // Curved snowy roof
      px(carX - 1, 50, 126, 6, PAL.ink);
      px(carX, 51, 124, 4, PAL.snowCrisp);
      px(carX + 2, 50, 120, 2, "#ffffff");
      px(carX, 54, 124, 1, PAL.snowMist);
      // Navy upper + gold belt rail + berry lower paneling
      px(carX, 55, 124, 53, PAL.ink);
      px(carX + 1, 56, 122, 51, PAL.navyCoat1);
      px(carX + 1, 56, 122, 6, PAL.navyCoat0);
      px(carX + 1, 89, 122, 2, PAL.gold);
      px(carX + 1, 92, 122, 14, PAL.berry0);
      px(carX + 1, 93, 122, 12, PAL.berry1);
      // Four glowing mullioned windows with berry curtains
      for (const wx of [carX + 10, carX + 38, carX + 66, carX + 94]) {
        px(wx, 65, 19, 18, PAL.ink);
        px(wx + 1, 66, 17, 16, PAL.amber);
        px(wx + 2, 67, 15, 13, PAL.gold);
        px(wx + 1, 66, 3, 12, PAL.berry0);
        px(wx + 15, 66, 3, 12, PAL.berry0);
        px(wx + 4, 68, 3, 4, PAL.cream);
        px(wx + 9, 66, 1, 16, PAL.wood1);
      }
      // Rounded spoked iron wheels
      for (const whx of [carX + 20, carX + 42, carX + 78, carX + 100]) {
        R.drawMatrix(TRAIN_WHEEL_MAT, whx + ox, 104, wMap);
      }
    }

    // Lead coach (x = 0..90) + locomotive boiler nose (x = 88..122)
    px(-1, 50, 92, 6, PAL.ink);
    px(0, 51, 90, 4, PAL.snowCrisp);
    px(1, 50, 88, 2, "#ffffff");
    px(0, 54, 90, 1, PAL.snowMist);

    px(0, 55, 90, 53, PAL.ink);
    px(0, 56, 88, 51, PAL.navyCoat1);
    px(0, 56, 88, 6, PAL.navyCoat0);
    px(0, 89, 88, 2, PAL.gold);
    px(0, 92, 88, 14, PAL.berry0);
    px(0, 93, 88, 12, PAL.berry1);

    // Glowing window with curtains + warm boarding vestibule door
    px(10, 65, 22, 18, PAL.ink);
    px(11, 66, 20, 16, PAL.amber);
    px(12, 67, 18, 13, PAL.gold);
    px(11, 66, 3, 12, PAL.berry0);
    px(28, 66, 3, 12, PAL.berry0);
    px(14, 68, 3, 4, PAL.cream);
    px(20, 66, 2, 16, PAL.wood1);
    R.drawSoftGlow(21 + ox, 74, 15, "rgba(255, 217, 120, 0.11)");

    // Warm lit boarding door with brass trim & smooth sliding door panel!
    px(42, 60, 32, 46, PAL.ink);
    px(43, 61, 30, 44, PAL.gold);
    px(45, 63, 26, 42, PAL.amber);
    px(47, 65, 22, 38, PAL.cream);
    if (doorClose > 0.01) {
      const dw = Math.round(doorClose * 32);
      const dx = 42 + (32 - dw);
      px(dx, 60, dw, 46, PAL.ink);
      if (dw > 3) {
        px(dx + 2, 62, dw - 3, 27, PAL.navyCoat1);
        px(dx + 2, 89, dw - 3, 2, PAL.gold);
        px(dx + 2, 91, dw - 3, 13, PAL.berry1);
      }
      const wx = dx + 6;
      const ww = Math.min(20, (dx + dw - 4) - wx);
      if (ww > 2) {
        px(wx, 66, ww, 16, PAL.ink);
        px(wx + 1, 67, ww - 2, 14, PAL.amber);
        px(wx + 1, 72, ww - 2, 9, PAL.gold);
      }
      if (dw > 8) px(dx + 3, 86, 3, 2, PAL.gold);
    }
    px(77, 94, 7, 7, PAL.emerald0);
    px(78, 95, 5, 5, PAL.emerald2);
    px(79, 96, 3, 3, PAL.berry2);

    // Locomotive boiler nose in navy + gold stripes + brass smokestack
    px(88, 64, 34, 42, PAL.ink);
    px(89, 65, 32, 40, PAL.navyCoat0);
    px(90, 67, 30, 22, PAL.navyCoat1);
    px(90, 74, 30, 2, PAL.gold);
    px(90, 89, 30, 2, PAL.gold);
    px(90, 92, 30, 12, PAL.berry1);
    // Brass smokestack
    px(105, 46, 10, 19, PAL.ink);
    px(106, 47, 8, 17, PAL.rac0);
    px(103, 44, 14, 4, PAL.ink);
    px(104, 45, 12, 2, PAL.gold);
    // Soft rising locomotive steam puffs
    for (let i = 0; i < 4; i++) {
      const ph = (t * 0.52 + i * 0.25) % 1;
      const sx = 110 + ox - ph * 16;
      const sy = 42 - ph * 18;
      const r = 2 + Math.floor(ph * 3);
      R.drawSoftGlow(sx, sy, r, `rgba(220, 233, 247, ${(0.34 * (1 - ph)).toFixed(2)})`);
    }
    // Warm brass headlamp + iron buffer
    const headPulse = 14 + Math.sin(t * 3.5) * 1.5;
    R.drawSoftGlow(124 + ox, 72, headPulse, "rgba(255, 232, 160, 0.24)");
    px(119, 68, 6, 8, PAL.ink);
    px(120, 69, 4, 6, PAL.gold);
    px(121, 70, 3, 4, PAL.cream);
    px(121, 98, 5, 5, PAL.ink);
    px(122, 99, 3, 3, PAL.rac1);

    // Rounded spoked iron wheels under lead coach & locomotive
    for (const wx of [12, 36, 92, 110]) {
      R.drawMatrix(TRAIN_WHEEL_MAT, wx + ox, 104, wMap);
    }
  }

  function drawSnowCastle(R, tunnelOpen) {
    const { px } = R;
    const cx = 114;
    px(cx + 16, 26, 28, 86, PAL.ink);
    px(cx + 17, 27, 26, 84, PAL.snowCrisp);
    px(cx + 34, 27, 9, 84, PAL.snowMist);
    for (let x = cx + 16; x < cx + 44; x += 7) {
      px(x, 22, 5, 5, PAL.ink);
      px(x + 1, 23, 3, 4, PAL.snowCrisp);
    }
    px(cx, 44, 20, 68, PAL.ink);
    px(cx + 1, 45, 18, 66, PAL.snowCrisp);
    px(cx + 12, 45, 7, 66, PAL.snowMist);
    px(cx + 40, 48, 22, 64, PAL.ink);
    px(cx + 41, 49, 20, 62, PAL.snowCrisp);
    px(cx + 54, 49, 7, 62, PAL.snowMist);
    for (const bx of [cx, cx + 7, cx + 14]) {
      px(bx, 40, 5, 5, PAL.ink);
      px(bx + 1, 41, 3, 4, PAL.snowCrisp);
    }
    for (const bx of [cx + 40, cx + 48, cx + 56]) {
      px(bx, 44, 5, 5, PAL.ink);
      px(bx + 1, 45, 3, 4, PAL.snowCrisp);
    }
    for (let y = 34; y < 104; y += 9) {
      px(cx + 20, y, 11, 1, PAL.snowMist);
      px(cx + 4, y + 14, 8, 1, PAL.snowMist);
      px(cx + 44, y + 18, 8, 1, PAL.snowMist);
    }
    px(cx + 28, 40, 4, 8, PAL.skyMid);
    px(cx + 30, 14, 1, 10, PAL.wood2);
    px(cx + 31, 14, 7, 4, PAL.berry2);
    px(cx + 31, 15, 5, 2, PAL.gold);

    if (tunnelOpen) {
      px(cx + 18, 82, 24, 30, PAL.ink);
      px(cx + 20, 80, 20, 32, PAL.skyTop);
      px(cx + 22, 78, 16, 4, PAL.skyTop);
    } else {
      px(cx + 12, 86, 36, 26, PAL.snowCrisp);
      px(cx + 18, 92, 26, 20, PAL.snowMist);
      px(cx + 20, 94, 20, 18, PAL.snowCrisp);
    }
  }

  function drawUniqueSnowmen(R, q, t) {
    const { px, drawMatrix } = R;
    const b1 = Math.sin(t * 2.4) > 0.7 ? 1 : 0;
    const b2 = Math.sin(t * 2.4 + 1.8) > 0.7 ? 1 : 0;
    const m = {
      k: PAL.ink, w: PAL.cream, s: PAL.snowCrisp, m: PAL.snowMist,
      r: PAL.berry1, R: PAL.berry2, b: PAL.winter0, B: PAL.winter1,
      c: PAL.wood3, C: PAL.wood2,
    };
    const kx = 170, ky = 96 + b1;
    const khrustMat = [
      "......kkkkkk......", ".....kCCCCCCk.....", ".....kCccccCk.....", "....kkkkkkkkkk....",
      ".....kssssssk.....", "....kssskskssk....", "....kssssssssk....", "....kssmmmmssk....",
      "....kBBBBBBBBk....", "...kkbbbbbbbbkk...", "..kssskssssbbssk..", ".ksssskssssbbsssk.",
      ".kssssssskssssmsk.", "..kssssssssssmmk..", "..kkssssssssmmkk..", ".kssssssssssssmsk.",
      "ksssssssssssssmmsk", "ksssssssssssssmmsk", "ksssssssssssssmmsk", ".ksssssssssssmmmk.",
      "..kssssssssmmmmk..", "...kkkkkkkkkkkk...",
    ];
    px(kx - 3, ky + 10, 4, 1, PAL.wood2); px(kx - 4, ky + 9, 2, 1, PAL.wood2);
    px(kx + 17, ky + 11, 4, 1, PAL.wood2);
    drawMatrix(khrustMat, kx, ky, m);
    if (q.snowmenDone) { px(kx + 9, ky + 6, 4, 2, PAL.tangerine); px(kx + 9, ky + 6, 1, 1, PAL.gold); }
    px(kx - 5, ky + 4, 2, 16, PAL.wood2); px(kx - 7, ky + 17, 6, 5, PAL.ink); px(kx - 6, ky + 18, 4, 3, PAL.wood3);

    const sx = 198, sy = 98 + b2;
    const sugrobMat = [
      ".......kkkk.......", "......kwwwwk......", ".....kRRRRRRk.....", "....krrrrrrrrk....",
      "....kwwwwwwwwk....", "....kksssssskk....", "...kssskskssssk...", "...kssssssssssk...",
      "...kRRRRRRRRRRk...", "..kkrrrrrRRrrrkk..", ".ksssssssrrsssssk.", "kssssssssrrssssmsk",
      "kssssssskrrssssmsk", ".kssssssssssssmmk.", "ksssssssssssssmmsk", "ksssssssssssssmmsk",
      "ksssssssssssssmmsk", "ksssssssssssssmmsk", ".ksssssssssssmmmk.", "..kkkkkkkkkkkkkk..",
    ];
    px(sx - 3, sy + 11, 4, 1, PAL.wood2); px(sx + 17, sy + 10, 4, 1, PAL.wood2);
    drawMatrix(sugrobMat, sx, sy, m);
    if (q.snowmenDone) { px(sx + 8, sy + 7, 3, 2, PAL.tangerine); px(sx + 8, sy + 7, 1, 1, PAL.gold); }
    px(sx + 19, sy + 3, 2, 15, PAL.wood2); px(sx + 17, sy + 15, 6, 5, PAL.ink); px(sx + 18, sy + 16, 4, 3, PAL.wood3);
  }

  function drawStreetGarland(R, x1, x2, yBase, t) {
    const { px } = R;
    const len = x2 - x1;
    const cols = [PAL.gold, PAL.berry2, PAL.emerald2, PAL.amber];
    for (let i = 0; i <= len; i++) {
      const sag = Math.round(Math.sin((i / len) * Math.PI) * 9);
      px(x1 + i, yBase + sag, 1, 1, PAL.ink);
      if (i > 4 && i < len - 4 && i % 10 === 0) {
        const idx = Math.floor((x1 + i) / 10);
        const on = Math.sin(t * 2.8 + idx) > -0.5;
        px(x1 + i - 1, yBase + sag + 1, 3, 3, on ? cols[idx % cols.length] : PAL.wood0);
        if (on) px(x1 + i, yBase + sag + 2, 1, 1, PAL.cream);
      }
    }
  }

  function drawCandyLamp(R, x, lit, t) {
    const { px, drawSoftGlow } = R;
    px(x - 1, 78, 4, 40, PAL.ink);
    for (let y = 79; y < 117; y += 2) px(x, y, 2, 2, ((y >> 1) % 2 === 0) ? PAL.cream : PAL.berry2);
    px(x, 74, 8, 4, PAL.ink);
    px(x + 1, 75, 6, 2, PAL.cream);
    px(x + 3, 75, 2, 2, PAL.berry2);
    const lx = x + 6, ly = 78;
    if (lit) {
      // Pleasant organic flickering candle/lantern glow (both radius & alpha gently oscillate!)
      const flk = Math.sin(t * 3.4 + x) * 0.5 + Math.sin(t * 7.1 + x * 0.3) * 0.5;
      const rOuter = 17 + flk * 2.2;
      const rInner = 8.5 + flk * 1.1;
      const aOuter = 0.14 + flk * 0.035;
      const aInner = 0.22 + flk * 0.04;
      drawSoftGlow(lx + 1, ly + 4, rOuter, `rgba(255, 217, 120, ${aOuter.toFixed(3)})`);
      drawSoftGlow(lx + 1, ly + 4, rInner, `rgba(255, 232, 160, ${aInner.toFixed(3)})`);
    }
    px(lx - 1, ly, 5, 7, PAL.ink);
    px(lx, ly + 1, 3, 5, lit ? PAL.gold : PAL.skyMid);
    if (lit) px(lx + 1, ly + 2, 1, 3, PAL.cream);
  }

  function drawDetailedCottage(R, x, w, kind, t) {
    const { px, drawSoftGlow } = R;
    const wallY = 64, wallH = 50;
    const mid = x + Math.floor(w / 2);

    // Brick chimney anchored SOLIDLY into the roof slope (down to wallY = 64, NEVER floating!)
    const chX = x + w - 26;
    px(chX, 34, 13, 30, PAL.ink);
    px(chX + 1, 35, 11, 28, PAL.wood2);
    for (let cy = 39; cy < 58; cy += 4) px(chX + 1, cy, 11, 1, PAL.wood1);
    px(chX - 1, 32, 15, 4, PAL.ink);
    px(chX, 33, 13, 2, PAL.snowCrisp);
    // Warm chimney smoke
    const smY = Math.floor((t * 10 + x) % 16);
    px(chX + 4, 27 - smY, 4, 3, "rgba(220,233,247,0.36)");
    px(chX + 8, 20 - ((smY + 8) % 16), 5, 3, "rgba(220,233,247,0.28)");

    // Layered snowy pitched roof with dark wooden ridge & gingerbread icing trim
    for (let r = 0; r < 25; r++) {
      const hw = Math.floor((r / 24) * (w / 2 + 8));
      // Outer snow slope
      px(mid - hw - 1, 39 + r, (hw + 1) * 2, 1, PAL.ink);
      px(mid - hw, 39 + r, hw * 2, 1, r < 6 ? PAL.snowCrisp : (kind === "toyshop" ? PAL.wood0 : PAL.wood1));
      // Thick white snow eaves on both sides
      px(mid - hw, 39 + r, 3, 1, PAL.snowCrisp);
      px(mid + hw - 3, 39 + r, 3, 1, PAL.snowCrisp);
      if (r >= 6 && r < 23 && r % 4 === 0) {
        px(mid - hw + 5, 39 + r, 2, 1, PAL.cream);
        px(mid + hw - 7, 39 + r, 2, 1, PAL.cream);
      }
    }
    // Icing wave trim & crystal icicles along roof eave
    for (let ix = x - 4; ix < x + w + 4; ix += 4) {
      px(ix, wallY, 2, 2, PAL.cream);
      px(ix + 2, wallY + 1, 2, 2, PAL.snowCrisp);
      if (ix % 12 === 0) px(ix, wallY + 3, 1, 3, PAL.snowMist);
    }

    // Arched glowing attic window with frame
    px(mid - 7, 48, 14, 12, PAL.ink);
    px(mid - 6, 49, 12, 10, PAL.wood3);
    px(mid - 5, 50, 10, 8, PAL.gold);
    px(mid - 1, 50, 2, 8, PAL.wood1);
    px(mid - 5, 54, 10, 1, PAL.wood1);

    // Timber cottage walls + stone foundation base
    px(x, wallY, w, wallH, PAL.ink);
    px(x + 1, wallY + 1, w - 2, wallH - 2, kind === "toyshop" ? PAL.wood0 : PAL.wood1);
    for (let py = wallY + 5; py < wallY + wallH - 5; py += 5) px(x + 2, py, w - 4, 1, PAL.wood0);
    // Cozy stone foundation along bottom of walls
    px(x + 1, wallY + wallH - 5, w - 2, 4, PAL.skyLow);
    for (let fx = x + 4; fx < x + w - 4; fx += 8) px(fx, wallY + wallH - 5, 1, 4, PAL.ink);

    // Candy-cane pillars on shops; timber corner beams on house
    for (let py = wallY + 2; py < wallY + wallH - 5; py += 3) {
      const col = kind !== "house" ? (((py >> 1) % 2 === 0) ? PAL.cream : PAL.berry2) : PAL.wood2;
      px(x + 2, py, 3, 2, col);
      px(x + w - 5, py, 3, 2, col);
    }

    // Door with wreath & lantern sconce beside it
    const dx = kind === "house" ? mid - 10 : x + Math.floor(w * 0.58);
    px(dx, wallY + 18, 22, 32, PAL.ink);
    px(dx + 1, wallY + 19, 20, 30, kind === "toyshop" ? PAL.emerald0 : PAL.berry0);
    px(dx + 4, wallY + 22, 14, 11, PAL.ink);
    px(dx + 5, wallY + 23, 12, 9, PAL.gold);
    px(dx + 8, wallY + 25, 6, 6, PAL.emerald1);
    px(dx + 10, wallY + 27, 2, 2, PAL.gold);
    px(dx + 10, wallY + 30, 2, 1, PAL.berry2);
    px(dx + 17, wallY + 36, 2, 2, PAL.gold);

    // Warm showcase window with flickering glow + evergreen window box!
    const wx = x + 9;
    const ww = kind === "house" ? 24 : 44;
    const wGlow = 0.09 + Math.sin(t * 2.5 + x) * 0.02;
    drawSoftGlow(wx + ww / 2, wallY + 26, 24, `rgba(255, 217, 120, ${wGlow.toFixed(3)})`);
    px(wx - 1, wallY + 13, ww + 2, 26, PAL.wood3);
    px(wx, wallY + 14, ww, 24, PAL.ink);
    px(wx + 1, wallY + 15, ww - 2, 22, PAL.amber);
    px(wx + 2, wallY + 23, ww - 4, 13, PAL.gold);
    // Snowy evergreen window box beneath window
    px(wx, wallY + 38, ww, 4, PAL.ink);
    px(wx + 1, wallY + 39, ww - 2, 2, PAL.emerald1);
    px(wx + 2, wallY + 37, ww - 4, 2, PAL.snowCrisp);

    if (kind === "house") {
      px(wx - 5, wallY + 14, 4, 24, PAL.emerald0);
      px(wx + ww + 1, wallY + 14, 4, 24, PAL.emerald0);
      px(wx + 11, wallY + 15, 2, 22, PAL.wood1);
      px(wx + 1, wallY + 25, ww - 2, 2, PAL.wood1);
      // Warm glow from right-side cottage window too
      px(x + w - 26, wallY + 16, 16, 18, PAL.ink);
      px(x + w - 25, wallY + 17, 14, 16, PAL.gold);
      px(x + w - 19, wallY + 17, 2, 16, PAL.wood1);
      px(x + w - 25, wallY + 24, 14, 2, PAL.wood1);
    } else if (kind === "bakery") {
      px(wx + 5, wallY + 25, 7, 5, PAL.wood2); px(wx + 6, wallY + 26, 5, 3, PAL.cream);
      px(wx + 17, wallY + 24, 7, 6, PAL.gold);
      px(wx + 29, wallY + 25, 8, 5, PAL.cream); px(wx + 30, wallY + 26, 6, 1, PAL.cocoa);
      for (let ax = x + 6; ax < x + w - 6; ax += 6) {
        px(ax, wallY + 4, 6, 6, ((ax / 6) % 2 === 0) ? PAL.berry1 : PAL.cream);
      }
      px(x + 6, wallY + 10, w - 12, 1, PAL.ink);
    } else if (kind === "toyshop") {
      px(wx + 6, wallY + 19, 5, 5, PAL.berry2);
      px(wx + 16, wallY + 20, 5, 5, PAL.winter1);
      px(wx + 26, wallY + 18, 6, 6, PAL.gold);
      px(wx + 35, wallY + 21, 5, 5, PAL.emerald2);
      px(wx + 10, wallY + 29, 12, 5, PAL.wood3);
      px(wx + 24, wallY + 30, 10, 4, PAL.berry1);
      px(mid - 5, wallY + 3, 11, 8, PAL.ink);
      px(mid - 4, wallY + 4, 9, 6, PAL.gold);
      px(mid, wallY + 5, 1, 4, PAL.cream);
    }

    if (kind !== "house") {
      px(dx - 3, wallY + 48, 28, 5, PAL.ink);
      px(dx - 2, wallY + 49, 26, 3, PAL.wood3);
    }
  }

  function drawBridgeAndBrook(R, t, q) {
    const { px } = R;
    // Brook water sits cleanly between banks (x = 710..776)
    const bx = 706, bw = 74;
    px(710, 114, 66, 30, PAL.skyTop);
    px(712, 116, 62, 26, PAL.skyMid);
    // Stone & snow riverbanks on both sides so the bridge solidly touches BOTH banks!
    px(702, 114, 10, 30, PAL.skyLow);
    px(702, 114, 9, 6, PAL.snowCrisp);
    px(774, 114, 10, 30, PAL.skyLow);
    px(775, 114, 9, 6, PAL.snowCrisp);

    for (let i = 0; i < 7; i++) {
      const rx = 714 + ((i * 11 + Math.floor(t * 8)) % 56);
      const ry = 122 + (i % 3) * 6;
      px(rx, ry, 3, 1, i % 2 === 0 ? PAL.gold : PAL.snowMist);
    }

    if (!q.hasBoat && !q.carrotShop) {
      const by = 131 + Math.round(Math.sin(t * 3.2) * 1.1);
      const btx = Math.floor(boatVisualX);
      px(btx - 6, by, 13, 4, PAL.ink);
      px(btx - 5, by + 1, 11, 2, PAL.wood3);
      px(btx - 4, by + 3, 9, 1, PAL.wood1);
      px(btx, by - 7, 1, 7, PAL.ink);
      px(btx + 1, by - 6, 5, 5, PAL.cream);
      px(btx - 3, by - 5, 3, 4, PAL.snowCrisp);
      px(btx + 1, by - 7, 3, 2, PAL.berry2);
      if (isBoatAtShore(q) && Math.sin(t * 5) > 0) {
        px(btx, by - 11, 1, 3, PAL.gold);
        px(btx - 1, by - 10, 3, 1, PAL.gold);
      }
    }

    // Arched wooden bridge resting FIRMLY on both left (706) and right (780) banks!
    for (let i = 0; i < bw; i++) {
      const arch = Math.round(Math.sin((i / (bw - 1)) * Math.PI) * 5);
      px(bx + i, 117 - arch, 1, 6, PAL.ink);
      px(bx + i, 118 - arch, 1, 4, i % 4 === 0 ? PAL.wood1 : PAL.wood3);
      px(bx + i, 106 - arch, 1, 3, PAL.ink);
      px(bx + i, 107 - arch, 1, 1, PAL.wood4);
      if (i % 10 === 2 || i === 0 || i === bw - 2) {
        px(bx + i, 109 - arch, 2, 10, PAL.wood2);
      }
    }
    // Bridge end posts anchored into snow banks
    px(bx - 1, 106, 4, 17, PAL.ink); px(bx, 107, 2, 15, PAL.wood3);
    px(bx + bw - 3, 106, 4, 17, PAL.ink); px(bx + bw - 2, 107, 2, 15, PAL.wood3);
  }

  function drawAimPreview(R, pl, aimVel) {
    if (!aimVel) return;
    const { px } = R;
    const sx = pl.x + (aimVel.vx >= 0 ? 7 : -7);
    const sy = pl.y - 17;
    // Dotted parabolic arc showing exact snowball flight!
    for (let step = 1; step <= 11; step++) {
      const dt = step * 0.065;
      const ax = sx + aimVel.vx * dt;
      const ay = sy + aimVel.vy * dt + 0.5 * 95 * dt * dt;
      if (ay > 136) break;
      px(ax, ay, 2, 2, step % 2 === 0 ? PAL.gold : PAL.cream);
    }
    // Crisp crosshair at mouse target
    const tx = aimVel.targetX, ty = aimVel.targetY;
    px(tx - 3, ty, 7, 1, PAL.gold);
    px(tx, ty - 3, 1, 7, PAL.gold);
    px(tx, ty, 1, 1, PAL.cream);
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


  // Easter egg: Large, richly detailed Shrek's Winter Swamp House at the far right edge of the lane (x = 930)
  function drawShrekWinterHouse(R, cx, t) {
    const { px } = R;

    // 0. Cozy chimney smoke curling up into the starry night sky
    for (let i = 0; i < 5; i++) {
      const ph = (t * 0.48 + i * 0.2) % 1;
      const sx = Math.floor(cx - 14 + Math.sin(t * 1.3 + i * 1.5) * 5 + ph * 11);
      const sy = Math.floor(17 - ph * 18);
      const sz = ph > 0.65 ? 5 : (ph > 0.3 ? 4 : 3);
      if (sy > -4) px(sx, sy, sz, sz, ph > 0.7 ? "rgba(215,232,250,0.18)" : "rgba(235,244,255,0.4)");
    }

    // 1. Monumental gnarled hollow tree-stump chimney (y = 18..74, widening toward roof)
    const stumpRows = [
      [-21, 18, 16], [-22, 22, 18], [-23, 26, 21], [-24, 30, 24],
      [-25, 34, 27], [-26, 38, 30], [-27, 42, 34], [-28, 46, 37],
      [-30, 50, 41], [-32, 54, 45], [-34, 58, 49], [-36, 62, 53], [-38, 66, 56],
    ];
    for (const [dx, y, w] of stumpRows) {
      px(cx + dx - 1, y, w + 2, 5, PAL.ink);
      px(cx + dx, y, w, 4, "#473429");
      // Lit left bark ridge
      px(cx + dx + 2, y, Math.max(3, Math.floor(w * 0.28)), 4, "#664c3c");
      px(cx + dx + 4, y, Math.max(2, Math.floor(w * 0.14)), 4, "#80624e");
      // Shaded right bark side (violet-tinted night shadow like reference)
      px(cx + dx + w - Math.max(4, Math.floor(w * 0.28)), y, Math.max(4, Math.floor(w * 0.28)), 4, "#362b38");
      px(cx + dx + w - 3, y, 2, 4, "#241d29");
    }
    // Jagged split hollow rim at top + winter snow caps
    px(cx - 17, 17, 8, 5, PAL.ink);
    px(cx - 22, 16, 6, 4, "#664c3c"); px(cx - 22, 16, 6, 2, PAL.snowCrisp);
    px(cx - 9, 17, 5, 4, "#523c30");  px(cx - 9, 17, 5, 2, PAL.snowCrisp);
    // Vertical bark crevices
    px(cx - 15, 24, 1, 38, "#2b1f1a");
    px(cx - 6, 28, 1, 34, "#2b1f1a");
    px(cx + 3, 38, 1, 26, "#241d29");
    // Lush draped frosted moss strips hanging down the stump
    const mossStrips = [
      [-19, 25, 4, 28, "#4c7344", "#7ca367"],
      [-14, 23, 5, 35, "#3f6339", "#699457"],
      [-8,  28, 4, 30, "#4c7344", "#82ad6d"],
      [-23, 42, 4, 22, "#466b3f", "#739c5f"],
      [-1,  45, 3, 18, "#3a5c36", "#5f8a50"],
    ];
    for (const [dx, y, w, h, c1, c2] of mossStrips) {
      px(cx + dx, y, w, h, c1);
      px(cx + dx + 1, y + 1, Math.max(1, w - 2), h - 3, c2);
      px(cx + dx, y, w, 2, PAL.snowMid);
    }

    // 2. Left curving snowy-mossy earth bank & winding stepping-stone path
    px(cx - 62, 92, 24, 26, PAL.ink);
    px(cx - 61, 93, 23, 25, "#486e40");
    px(cx - 60, 92, 22, 7, PAL.snowMid);
    px(cx - 58, 90, 18, 4, PAL.snowCrisp);
    // Winding stone steps descending from the left mound
    const stones = [[-57, 99, 7], [-53, 104, 8], [-49, 109, 8], [-44, 114, 9], [-35, 117, 9]];
    for (const [sx, sy, sw] of stones) {
      px(cx + sx, sy, sw, 3, PAL.ink);
      px(cx + sx + 1, sy, sw - 2, 2, "#8792a6");
      px(cx + sx + 2, sy, sw - 4, 1, "#c8d4e6");
    }

    // 3. Recessed slate-purple timber front wall under the hillock
    px(cx - 38, 82, 76, 36, PAL.ink);
    px(cx - 37, 83, 74, 35, "#3b3247");
    px(cx - 37, 83, 74, 5, "#262030"); // deep roof overhang shadow
    for (let wx = -34; wx <= 34; wx += 6) {
      px(cx + wx, 84, 1, 33, "#282133");
      px(cx + wx + 1, 88, 1, 28, "#4b4059");
    }

    // 4. Large crooked wooden plank door — slightly ajar with warm golden glow!
    px(cx - 21, 89, 20, 29, PAL.ink);
    // Warm golden glow spilling out from the open doorway gap
    R.drawSoftGlow(cx - 5, 106, 20, "rgba(255, 198, 72, 0.28)");
    px(cx - 7, 91, 6, 26, "#f5a623");
    px(cx - 6, 92, 5, 25, "#ffd55c");
    px(cx - 5, 95, 3, 21, "#fff4bd");
    // Crooked wooden plank door slab
    px(cx - 20, 90, 13, 27, "#5e412c");
    px(cx - 19, 91, 11, 25, "#7d583d");
    px(cx - 17, 91, 2, 25, "#946b4b");
    px(cx - 15, 91, 1, 25, "#4a3221");
    px(cx - 11, 91, 1, 25, "#4a3221");
    // Iron cross-braces, bolts & curved door handle
    px(cx - 19, 96, 11, 2, "#4a3221");
    px(cx - 19, 108, 11, 2, "#4a3221");
    px(cx - 18, 96, 2, 2, "#241d26");
    px(cx - 18, 108, 2, 2, "#241d26");
    px(cx - 10, 102, 2, 4, "#241d26");
    // Wooden threshold planks & warm light reflection on snow
    px(cx - 22, 116, 23, 3, "#6e4e35");
    px(cx - 18, 117, 17, 2, "#e0bc79");
    // Little broom & woven wicker basket beside the left doorpost (matching reference!)
    px(cx - 26, 98, 2, 17, "#6e4e35");
    px(cx - 28, 112, 5, 5, "#b88a44"); px(cx - 27, 113, 3, 3, "#d9ad5b");
    px(cx - 34, 104, 7, 13, PAL.ink);
    px(cx - 33, 105, 5, 11, "#70533c");
    px(cx - 33, 108, 5, 1, "#4a3525"); px(cx - 33, 112, 5, 1, "#4a3525");

    // 5. Cozy glowing arched window on the right side of the wall
    px(cx + 12, 95, 13, 14, PAL.ink);
    px(cx + 14, 94, 9, 2, PAL.ink);
    R.drawSoftGlow(cx + 18, 102, 13, "rgba(255, 206, 84, 0.24)");
    px(cx + 13, 96, 11, 12, "#e8982a");
    px(cx + 14, 97, 9, 10, "#ffdb6e");
    px(cx + 15, 98, 4, 4, "#fff7cc");
    px(cx + 18, 96, 1, 12, "#4f3522");
    px(cx + 13, 102, 11, 1, "#4f3522");
    // Snowy window sill
    px(cx + 11, 108, 15, 2, "#593d29");
    px(cx + 12, 107, 13, 2, PAL.snowCrisp);

    // 6. Sweeping lush winter mossy-snowy hillock roof (two organic domes like reference!)
    const dome = [
      [-34, 65, 52], [-40, 68, 68], [-45, 71, 88], [-49, 74, 102],
      [-53, 77, 110], [-56, 80, 115], [-58, 83, 118],
    ];
    for (const [dx, y, w] of dome) {
      px(cx + dx - 1, y, w + 2, 4, PAL.ink);
      px(cx + dx, y, w, 4, "#436b3d");
      px(cx + dx + 3, y, Math.max(6, w - 6), 3, "#649452");
    }
    // Second rounded mossy-snowy hump curving up on the right (x+16..x+58)
    px(cx + 14, 64, 34, 6, PAL.ink);
    px(cx + 15, 65, 32, 6, "#4d7845");
    px(cx + 18, 63, 24, 4, PAL.snowCrisp);
    px(cx + 28, 82, 31, 32, PAL.ink);
    px(cx + 29, 83, 29, 31, "#355432");
    px(cx + 31, 82, 26, 10, "#4f7a47");
    px(cx + 32, 80, 24, 6, PAL.snowMid);
    px(cx + 34, 78, 18, 3, PAL.snowCrisp);

    // Thick winter snow blanket over the hillock with shaggy frosted moss tufts & icicles
    px(cx - 33, 64, 50, 4, PAL.snowCrisp);
    px(cx - 41, 67, 68, 4, PAL.snowCrisp);
    px(cx - 47, 70, 96, 4, PAL.snowMid);
    px(cx - 52, 73, 106, 4, PAL.snowMid);
    px(cx - 55, 76, 112, 3, PAL.snowCrisp);
    for (let tx = -50; tx <= 50; tx += 7) {
      const h = 4 + (Math.abs(tx) % 3);
      px(cx + tx, 79, 6, h, "#4c7842");
      px(cx + tx + 1, 79, 4, h - 1, "#7ca862");
      px(cx + tx + 2, 78, 3, 2, PAL.snowCrisp);
      if (tx % 14 === 0) px(cx + tx + 3, 83, 1, 3, "#b8ebff"); // tiny icicle
    }

    // 7. Massive gnarled tree roots arching down on the right & framing the door!
    // Left framing root beside the door
    for (let i = 0; i <= 18; i++) {
      const rx = Math.floor(cx - 32 - i * 0.35);
      const ry = Math.floor(84 + i * 1.65);
      px(rx - 1, ry, 5, 2, PAL.ink);
      px(rx, ry, 3, 2, "#5c4333");
      px(rx + 1, ry, 1, 2, "#7d5d47");
    }
    // Primary thick front root arch sweeping from roof to snow (x+2 -> x+26)
    for (let i = 0; i <= 32; i++) {
      const rx = Math.floor(cx + 1 + i * 0.68);
      const ry = Math.floor(74 + i * 1.25);
      px(rx - 1, ry, 8, 2, PAL.ink);
      px(rx, ry, 6, 2, "#634836");
      px(rx + 1, ry, 3, 2, "#8c694f");
      px(rx + 1, ry, 1, 2, "#ad8668");
    }
    // Claw-like branching rootlets planting into snow
    px(cx + 16, 112, 4, 6, "#4f382a"); px(cx + 17, 112, 2, 5, "#785842");
    px(cx + 22, 112, 4, 7, "#634836"); px(cx + 23, 113, 2, 5, "#8c694f");
    px(cx + 27, 113, 4, 5, "#4f382a");
    // Secondary massive outer root arch on far right (x+34 -> x+54)
    for (let i = 0; i <= 26; i++) {
      const rx = Math.floor(cx + 33 + i * 0.55);
      const ry = Math.floor(82 + i * 1.28);
      px(rx - 1, ry, 7, 2, PAL.ink);
      px(rx, ry, 5, 2, "#543c2d");
      px(rx + 1, ry, 2, 2, "#7a5a44");
    }
    px(cx + 40, 112, 4, 6, "#453124");
    px(cx + 46, 112, 4, 6, "#5c4333");
    px(cx + 52, 113, 3, 5, "#453124");

    // 8. Crooked wooden swamp warning sign + crate with clay pot on far left (like reference!)
    px(cx - 56, 108, 10, 9, PAL.ink);
    px(cx - 55, 109, 8, 7, "#523b2c"); px(cx - 55, 109, 8, 2, "#6e503c");
    px(cx - 53, 104, 5, 5, PAL.ink); px(cx - 52, 105, 3, 3, "#c46c78"); // little pink pot!
    px(cx - 43, 94, 3, 22, PAL.ink); px(cx - 42, 95, 1, 20, PAL.wood2);
    px(cx - 50, 90, 17, 10, PAL.ink); px(cx - 49, 91, 15, 8, PAL.wood3);
    px(cx - 49, 90, 15, 2, PAL.snowCrisp);
    // Tiny green ogre-head doodle on the sign
    px(cx - 45, 93, 6, 5, "#7ea84c");
    px(cx - 46, 92, 2, 2, "#7ea84c");
    px(cx - 40, 92, 2, 2, "#7ea84c");
    px(cx - 44, 95, 1, 1, PAL.ink);
    px(cx - 41, 95, 1, 1, PAL.ink);
    px(cx - 43, 97, 2, 1, PAL.ink);
  }

  function render(R, t, players, soloMode, activeIdx, showHints, aimVel = null) {
    const { px } = R;
    const q = getQuest();

    // 1. Rich starry night sky + moon
    px(0, 0, WORLD_W, 28, PAL.skyTop);
    px(0, 28, WORLD_W, 28, PAL.skyMid);
    px(0, 56, WORLD_W, 88, PAL.skyLow);
    for (let x = 0; x < WORLD_W; x += 2) {
      px(x, 27, 1, 1, PAL.skyMid);
      px(x + 1, 28, 1, 1, PAL.skyTop);
    }
    for (const st of stars) {
      const tw = Math.sin(t * 2.4 + st.phase);
      if (tw > -0.3) {
        if (st.tier === 2 && tw > 0.45) {
          px(st.x - 1, st.y, 3, 1, PAL.gold);
          px(st.x, st.y - 1, 1, 3, PAL.gold);
          px(st.x, st.y, 1, 1, PAL.cream);
        } else {
          px(st.x, st.y, 1, 1, st.tier === 1 && tw > 0.3 ? PAL.cream : PAL.snowMist);
        }
      }
    }
    const mx = 442, my = 14;
    R.drawSoftGlow(mx + 4, my + 4, 14, "rgba(255, 245, 220, 0.08)");
    px(mx, my, 10, 10, PAL.cream);
    px(mx + 3, my + 1, 7, 8, PAL.skyTop);

    // 2. Tall pines
    for (const p of farPines) R.drawLushPine(p.x, 86, p.tiers, { darkOnly: true, tierH: 10, stepW: 3 });
    for (const p of nearPines) R.drawLushPine(p.x, 114, p.tiers, { darkOnly: false, tierH: 11, stepW: 3 });

    // 3. Detailed train + Snow Castle blocking rails
    if (!castleDestroyed && !q.ch1Completed) drawSnowCastle(R, q.snowmenDone);
    drawDetailedTrain(R, t);

    // 4. Three detailed cottages
    drawDetailedCottage(R, 256, 118, "bakery", t);
    drawDetailedCottage(R, 404, 96,  "house", t);
    drawDetailedCottage(R, 530, 118, "toyshop", t);

    // 5. Festive street garlands
    drawStreetGarland(R, 240, 270, 74, t);
    drawStreetGarland(R, 368, 412, 72, t);
    drawStreetGarland(R, 496, 536, 72, t);
    drawStreetGarland(R, 642, 662, 74, t);

    // 6. Clean snowy street (no dashes!) + fading footprints
    px(0, 114, WORLD_W, 30, PAL.snowCrisp);
    px(0, 120, 710, 12, "#c6dcf2");
    px(776, 120, WORLD_W - 776, 12, "#c6dcf2");
    px(0, 134, WORLD_W, 10, PAL.snowMist);
    for (let x = 108; x < WORLD_W - 8; x += 26) {
      if (x > 696 && x < 778) continue;
      px(x, 115, 16, 2, PAL.cream);
      px(x + 6, 132, 18, 2, PAL.snowCrisp);
    }
    for (const fp of footprints) {
      const a = Math.max(0, Math.min(0.55, (fp.life / fp.maxLife) * 0.55));
      px(fp.x - 1, fp.y, 3, 2, `rgba(21, 37, 71, ${a.toFixed(2)})`);
    }

    // Left wooden station platform stepping onto the street
    px(0, 106, 98, 14, PAL.ink);
    px(0, 107, 97, 12, PAL.wood2);
    px(98, 111, 10, 9, PAL.wood3);

    // Arrow signpost
    px(222, 96, 3, 22, PAL.ink); px(223, 97, 1, 20, PAL.wood2);
    px(216, 99, 16, 7, PAL.ink); px(217, 100, 14, 5, PAL.wood3); px(228, 102, 2, 1, PAL.cream);

    // 7. Anchored bridge & brook with toy boat
    drawBridgeAndBrook(R, t, q);

    // 8. 5 flickering candy-cane lamps
    lampXs.forEach((lx, i) => drawCandyLamp(R, lx, q.lampsLit[i], t));

    // 9. Timofey in front of train entrance (boards train during smash cutscene!)
    if (smashPhase === "idle") drawTimofey(R, 70, 84, t, !q.snowmenDone);

    // 10. Round unique snowmen + Easter egg: Shrek's Winter Swamp House
    drawUniqueSnowmen(R, q, t);
    drawShrekWinterHouse(R, 930, t);

    // 11. Players
    const list = soloMode ? [players[0]] : [players[0], players[1]].sort((a, b) => a.y - b.y);
    for (const pl of list) drawPlayer(R, pl, t, 0);

    // 12. Aim trajectory preview while holding Q!
    if (aimVel) drawAimPreview(R, players[activeIdx], aimVel);

    // 13. Particles & heavy snowfall
    for (const pt of particles) {
      if (pt.kind === "spark" || pt.kind === "snowburst") px(pt.x, pt.y, 2, 2, pt.col);
      else if (pt.kind === "snowball") {
        px(pt.x - 1, pt.y - 1, 4, 4, PAL.ink);
        px(pt.x, pt.y, 2, 2, PAL.snowCrisp);
      }
    }
    // Flying snow castle chunks during smash!
    for (const ch of snowChunks) {
      px(ch.x - 1, ch.y - 1, ch.sz + 2, ch.sz + 2, PAL.ink);
      px(ch.x, ch.y, ch.sz, ch.sz, ch.col);
    }
    for (const s of snow) px(s.x, s.y, s.size, s.size, s.bright ? PAL.cream : PAL.snowCrisp);

    if (showHints) {
      const near = getNearestSpot(players[activeIdx]);
      if (near === "timofey") drawInteractHint(R, 80, 72, t);
      else if (near === "snowmen") drawInteractHint(R, 190, 76, t);
      else if (near === "doorBakery") drawInteractHint(R, 330, 72, t);
      else if (near === "doorToyshop") drawInteractHint(R, 604, 72, t);
      else if (near === "boatLeft") drawInteractHint(R, 710, 106, t);
      else if (near === "boatRight") drawInteractHint(R, 774, 106, t);
      else if (near === "shrekHouse") drawInteractHint(R, 922, 42, t);
      else if (near && near.startsWith("lamp_")) {
        const idx = Number(near.slice(5));
        drawInteractHint(R, lampXs[idx] + 4, 64, t);
      }
    }
  }

  return {
    name: "ch1_lane",
    worldWidth: WORLD_W,
    clampWalkable,
    getNearestSpot,
    spawnSparkler,
    spawnSnowball,
    startTrainSmash,
    isTrainSmashDone,
    resetSmash,
    getShakeOffset: () => shakeTime > 0 ? Math.round((Math.random() - 0.5) * 6 * (shakeTime / 0.65)) : 0,
    update,
    render,
  };
}
