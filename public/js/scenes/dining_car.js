import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";
import { drawBoris, drawBorisArmAndMug, drawShurik, drawAglaya, drawYuzu } from "../entities/npcs.js";

export const DINING_WORLD_W = 416;

export const DINING_DIALOGUES = {
  boris: {
    speaker: "Олень Борис",
    start: "Хорошо идём... тихо. Только снег по стеклу шуршит. Усаживайтесь рядом, не стесняйтесь.",
    choices: [
      {
        label: "А вы не должны сейчас сани везти?",
        reply: "Должен, конечно. Но я взял отгул на пару часов — в этом году в каждом третьем письме просят живую капибару. Нужно было посидеть с корицей и подумать о жизни."
      },
      {
        label: "Вкусное какао?",
        reply: "Самое правильное в этом году. У Шурика маршмеллоу сегодня особенно мягкие — подойдите к стойке, он и вам нальёт."
      }
    ]
  },
  shurik: {
    speaker: "Енот Шурик (бариста)",
    start: "О, новые лица. Тимофей говорил, что к вечеру подсядут двое... Налить чего-нибудь горячего?",
    drinks: [
      { label: "Какао с корицей", drink: "Какао с корицей", sips: 3, reply: "Держите! В кружке 3 тёплых глотка — жмите C, чтобы отпить, или F, чтобы чокнуться." },
      { label: "Мандариновый чай", drink: "Мандариновый чай", sips: 3, reply: "Свежий, ароматный — из самых спелых мандаринов с Пряничного переулка! Ровно 3 глотка уюта." },
      { label: "Двойной зефир", drink: "Двойной зефир", sips: 3, reply: "Наш главный хит! Зефирок положил с горкой — 3 больших уютных глотка!" }
    ]
  }
};

export function createDiningCarScene(getQuest) {
  const WORLD_W = DINING_WORLD_W;
  const stars = Array.from({ length: 58 }, () => ({ x: Math.floor(Math.random() * WORLD_W), y: 35 + Math.floor(Math.random() * 32), phase: Math.random() * 6.28 }));
  const farPines = Array.from({ length: 24 }, (_, i) => ({ x: i * 19 + Math.floor(Math.random() * 6), h: 14 + Math.floor(Math.random() * 12) }));
  const nearPines = Array.from({ length: 16 }, (_, i) => ({ x: i * 28 + Math.floor(Math.random() * 8), h: 20 + Math.floor(Math.random() * 14) }));
  const snowOut = Array.from({ length: 165 }, () => ({
    x: Math.random() * WORLD_W, y: 34 + Math.random() * 44,
    vx: -26 - Math.random() * 20, vy: 11 + Math.random() * 10
  }));

  const npcs = {
    doorPass: { x: 24, y: 124, interactX: 24, interactY: 124, radius: 24 },
    boris:  { x: 80,  y: 96, interactX: 114, interactY: 127, radius: 36, state: "idle", timer: 3.2, blinkT: 2.2 },
    trainMailbox: { x: 152, y: 102, interactX: 152, interactY: 125, radius: 26, ch4Only: true },
    yuzuDining: { x: 186, y: 96, interactX: 204, interactY: 125, radius: 30, ch5Only: true },
    aglayaDining: { x: 264, y: 96, interactX: 258, interactY: 126, radius: 32, ch2Only: true },
    shurik: { x: 318, y: 98, interactX: 318, interactY: 127, radius: 38, glintT: 1.8, glintFrame: 0 },
  };
  const particles = [];
  let steamAcc = 0;

  function spawnSteam(x, y) {
    particles.push({ kind: "steam", x, y, vx: (Math.random() - 0.5) * 4, vy: -9 - Math.random() * 4, life: 1.1, maxLife: 1.1 });
  }
  function spawnSparkler(x, y, extra) {
    const n = extra ? 22 : 12;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 14 + Math.random() * 26;
      particles.push({ kind: "spark", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 10, life: 0.45 + Math.random() * 0.35, maxLife: 0.8, col: i % 2 === 0 ? PAL.gold : PAL.cream });
    }
  }
  function spawnSnowball(pl, onHitAudio) {
    particles.push({ kind: "snowball", x: pl.x + pl.dir * 8, y: pl.y - 16, vx: pl.dir * 130, vy: -22, life: 1.1, maxLife: 1.1 });
    if (onHitAudio) onHitAudio();
  }

  function clampWalkable(x, y) {
    return { x: Math.max(28, Math.min(WORLD_W - 28, x)), y: Math.max(117, Math.min(132, y)) };
  }

  function getNearestNpc(p) {
    const q = getQuest ? getQuest() : {};
    let best = null, bestD = Infinity;
    for (const [k, n] of Object.entries(npcs)) {
      if (n.ch2Only && !q.ch2Completed) continue;
      if (n.ch4Only && !q.ch4Completed) continue;
      if (n.ch5Only && !q.ch5Completed) continue;
      const d = Math.hypot(p.x - n.interactX, p.y - n.interactY);
      if (d < n.radius && d < bestD) { best = k; bestD = d; }
    }
    return best;
  }

  function update(dt, t, players, soloMode) {
    for (const s of snowOut) {
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < 0) s.x = WORLD_W;
      if (s.y > 80) { s.y = 34; s.x = Math.random() * WORLD_W; }
    }

    npcs.boris.timer -= dt;
    npcs.boris.blinkT -= dt;
    if (npcs.boris.blinkT < 0) npcs.boris.blinkT = 2.6 + Math.random() * 2.4;
    if (npcs.boris.timer <= 0) {
      if (npcs.boris.state === "idle") { npcs.boris.state = "reach"; npcs.boris.timer = 0.45; }
      else if (npcs.boris.state === "reach") { npcs.boris.state = "sip"; npcs.boris.timer = 1.65; }
      else { npcs.boris.state = "idle"; npcs.boris.timer = 3.5 + Math.random() * 2.6; }
    }
    npcs.shurik.glintT -= dt;
    if (npcs.shurik.glintT <= 0) { npcs.shurik.glintFrame = 0.35; npcs.shurik.glintT = 1.5 + Math.random() * 1.0; }
    if (npcs.shurik.glintFrame > 0) npcs.shurik.glintFrame = Math.max(0, npcs.shurik.glintFrame - dt);

    steamAcc += dt;
    if (steamAcc > 0.3) {
      steamAcc = 0;
      if (npcs.boris.state === "sip") spawnSteam(84, 83);
      else spawnSteam(93, 88);
      const activeList = soloMode ? [players[0]] : players;
      for (const pl of activeList) {
        if (pl.drink && pl.sipsLeft > 0) spawnSteam(pl.x + pl.dir * 8, pl.y - (pl.sipT > 0 ? 24 : 15));
      }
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
    const wins = [{ x: 46, w: 96 }, { x: 162, w: 96 }];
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

  function drawCarArchitecture(R, t, sy) {
    const { px } = R;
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

    const panels = [[0, 44], [144, 16], [260, 156]];
    for (const [x, w] of panels) {
      px(x, 33 + sy, w, 78, PAL.wood1);
      for (let i = x + 6; i < x + w - 4; i += 10) px(i, 35 + sy, 1, 74, PAL.wood0);
    }

    px(0, 82 + sy, WORLD_W, 30, PAL.wood1);
    px(0, 82 + sy, WORLD_W, 2, PAL.wood3);
    px(0, 81 + sy, WORLD_W, 1, PAL.ink);
    px(0, 84 + sy, WORLD_W, 1, PAL.ink);
    for (let x = 6; x < WORLD_W - 8; x += 22) {
      px(x, 87 + sy, 18, 20, PAL.ink);
      px(x + 1, 88 + sy, 16, 18, PAL.wood0);
      px(x + 2, 89 + sy, 14, 16, PAL.wood2);
      px(x + 3, 90 + sy, 12, 14, PAL.wood1);
    }

    const wins = [{ x: 46, w: 96 }, { x: 162, w: 96 }];
    for (const w of wins) {
      px(w.x - 2, 32 + sy, w.w + 4, 2, PAL.ink);
      px(w.x - 2, 80 + sy, w.w + 4, 2, PAL.ink);
      px(w.x - 2, 32 + sy, 2, 50, PAL.ink);
      px(w.x + w.w, 32 + sy, 2, 50, PAL.ink);
      px(w.x + Math.floor(w.w / 2) - 1, 34 + sy, 2, 46, PAL.ink);
      px(w.x + Math.floor(w.w / 2), 34 + sy, 1, 46, PAL.wood2);
      px(w.x - 1, 79 + sy, w.w + 2, 2, PAL.wood3);
    }

    // Booths drawn AFTER window frames so headrests cleanly overlap the lower sill
    const booths = [
      { x: 52, dir: 1 }, { x: 120, dir: -1 },
      { x: 168, dir: 1 }, { x: 236, dir: -1 },
    ];
    for (const b of booths) {
      const bx = b.x;
      px(bx, 68 + sy, 18, 43, PAL.ink);
      px(bx + 1, 69 + sy, 16, 41, PAL.wood0);
      px(bx + 2, 69 + sy, 14, 3, PAL.wood3);
      px(bx + 2, 72 + sy, 14, 1, PAL.ink);
      const padX = b.dir === 1 ? bx + 5 : bx + 2;
      px(padX, 73 + sy, 11, 24, PAL.emerald0);
      px(padX + 1, 74 + sy, 9, 22, PAL.emerald1);
      px(padX + 2, 75 + sy, 7, 1, PAL.emerald2);
      px(padX + 2, 81 + sy, 7, 1, PAL.emerald0);
      px(padX + 2, 88 + sy, 7, 1, PAL.emerald0);
      px(padX + 4, 80 + sy, 2, 2, PAL.emerald2);
      px(padX + 4, 87 + sy, 2, 2, PAL.emerald2);
      const seatX = b.dir === 1 ? bx + 4 : bx - 4;
      px(seatX, 95 + sy, 18, 8, PAL.ink);
      px(seatX + 1, 96 + sy, 16, 6, PAL.emerald1);
      px(seatX + 1, 96 + sy, 16, 2, PAL.emerald2);
      px(seatX + 1, 100 + sy, 16, 2, PAL.emerald0);
      px(seatX + 1, 103 + sy, 16, 7, PAL.wood1);
      px(seatX + 2, 104 + sy, 14, 5, PAL.wood0);
      px(seatX, 103 + sy, 1, 8, PAL.ink);
      px(seatX + 17, 103 + sy, 1, 8, PAL.ink);
    }

    // Left vestibule door
    // Ornate varnished mahogany train door with arched frosted glass, gold mullion, brass kickplate & transom lamp!
    px(9, 38 + sy, 28, 72, PAL.ink);
    px(10, 39 + sy, 26, 70, "#5e3622");
    px(12, 41 + sy, 22, 66, "#452516");
    px(13, 42 + sy, 20, 64, "#542e1c");
    px(15, 45 + sy, 16, 26, PAL.gold);
    px(16, 46 + sy, 14, 24, PAL.ink);
    px(17, 47 + sy, 12, 22, "#d98b34");
    px(17, 60 + sy, 12, 9, PAL.gold);
    px(22, 47 + sy, 2, 22, "#452516");
    px(17, 57 + sy, 12, 1, "#452516");
    px(19, 50 + sy, 2, 2, PAL.cream);
    px(15, 76 + sy, 16, 22, PAL.ink);
    px(16, 77 + sy, 14, 20, "#3b1f12");
    px(17, 78 + sy, 12, 18, "#4d2a19");
    px(18, 79 + sy, 10, 1, PAL.amber);
    px(13, 102 + sy, 20, 4, PAL.gold);
    px(13, 104 + sy, 20, 2, PAL.amber);
    px(29, 73 + sy, 3, 6, PAL.ink);
    px(30, 74 + sy, 2, 4, PAL.gold);
    R.drawSoftGlow(23, 36 + sy, 8, "rgba(255, 214, 110, 0.18)");
    px(20, 35 + sy, 6, 3, PAL.gold);

    // Garland with twinkling lights
    for (let x = 22; x < WORLD_W - 22; x++) {
      const sag = Math.round(Math.sin(((x - 22) % 62) / 62 * Math.PI) * 5);
      px(x, 21 + sag + sy, 1, 1, PAL.ink);
      if ((x - 22) % 10 === 5) {
        const idx = Math.floor(x / 10);
        const cols = [PAL.gold, PAL.berry2, PAL.emerald2, PAL.amber];
        const col = cols[idx % cols.length];
        const on = Math.sin(t * 2.8 + idx) > -0.6;
        px(x - 1, 22 + sag + sy, 3, 3, on ? col : PAL.wood0);
        if (on) px(x, 23 + sag + sy, 1, 1, PAL.cream);
      }
    }

    // Dining car velvet curtains with golden tiebacks + frosted window corners + festive ceiling pine garland!
    for (const w of [{ x: 46, w: 96 }, { x: 162, w: 96 }]) {
      // Soft frost corners inside window glass
      px(w.x + 1, 35 + sy, 4, 2, "rgba(220, 240, 255, 0.45)");
      px(w.x + w.w - 5, 35 + sy, 4, 2, "rgba(220, 240, 255, 0.45)");
      // Burgundy velvet curtains with gold tiebacks
      px(w.x - 1, 33 + sy, 9, 46, PAL.berry0);
      px(w.x, 34 + sy, 7, 44, PAL.berry1);
      px(w.x + 1, 34 + sy, 2, 44, PAL.berry2);
      px(w.x - 1, 58 + sy, 9, 2, PAL.gold);
      px(w.x + w.w - 8, 33 + sy, 9, 46, PAL.berry0);
      px(w.x + w.w - 7, 34 + sy, 7, 44, PAL.berry1);
      px(w.x + w.w - 3, 34 + sy, 2, 44, PAL.berry2);
      px(w.x + w.w - 8, 58 + sy, 9, 2, PAL.gold);
      // Brass curtain valence rod
      px(w.x - 3, 31 + sy, w.w + 6, 2, PAL.gold);
    }
    // Draped pine garland & twinkling warm fairy lights along ceiling beam!
    for (let gx = 16; gx < WORLD_W - 16; gx += 6) {
      const sag = Math.round(Math.sin((gx / 38) * Math.PI) * 3);
      px(gx, 19 + sag + sy, 6, 3, PAL.emerald0);
      px(gx + 1, 19 + sag + sy, 4, 2, PAL.emerald2);
      if (gx % 18 === 10) {
        const lit = Math.sin(t * 3.8 + gx) > -0.25;
        px(gx + 2, 22 + sag + sy, 2, 2, lit ? (gx % 36 === 10 ? PAL.gold : PAL.berry2) : PAL.wood2);
      }
    }

    // Wall sconces
    for (const sx of [38, 152, 266, 386]) {
      px(sx - 5, 42 + sy, 11, 11, "rgba(255, 217, 120, 0.14)");
      px(sx - 2, 45 + sy, 5, 6, PAL.ink);
      px(sx - 1, 46 + sy, 3, 4, PAL.gold);
      px(sx, 47 + sy, 1, 2, PAL.cream);
      px(sx - 1, 51 + sy, 3, 2, PAL.wood3);
    }

    // Floor & burgundy runner carpet
    px(0, 111 + sy, WORLD_W, 33, PAL.wood1);
    px(0, 111 + sy, WORLD_W, 1, PAL.ink);
    for (let y = 115 + sy; y < VIEW_H; y += 5) px(0, y, WORLD_W, 1, PAL.wood0);
    px(22, 116 + sy, WORLD_W - 44, 20, PAL.berry0);
    px(24, 118 + sy, WORLD_W - 48, 16, PAL.berry1);
    px(24, 118 + sy, WORLD_W - 48, 1, PAL.gold);
    px(24, 133 + sy, WORLD_W - 48, 1, PAL.gold);
    for (let x = 32; x < WORLD_W - 36; x += 16) {
      px(x, 125 + sy, 4, 2, PAL.gold);
      px(x + 1, 124 + sy, 2, 4, PAL.gold);
    }
  }

  function drawBoothTables(R, sy) {
    const { px } = R;
    for (const tx of [80, 196]) {
      px(tx, 90 + sy, 32, 6, PAL.ink);
      px(tx + 1, 91 + sy, 30, 4, PAL.cream);
      px(tx + 1, 94 + sy, 30, 1, PAL.snowMist);
      px(tx + 13, 96 + sy, 6, 15, PAL.ink);
      px(tx + 14, 96 + sy, 4, 14, PAL.wood2);
      px(tx + 10, 109 + sy, 12, 2, PAL.ink);
      px(tx + 13, 81 + sy, 6, 9, PAL.ink);
      px(tx + 14, 82 + sy, 4, 5, PAL.gold);
      px(tx + 15, 83 + sy, 2, 3, PAL.cream);
      px(tx + 15, 87 + sy, 2, 2, PAL.wood3);
      px(tx + 8, 76 + sy, 16, 14, "rgba(255, 217, 120, 0.14)");
    }

    px(201, 87 + sy, 9, 4, PAL.ink);
    px(202, 88 + sy, 7, 2, PAL.cream);
    px(204, 86 + sy, 3, 2, PAL.wood3);
  }

  function drawBarArea(R, t, sy) {
    const { px } = R;
    px(286, 42 + sy, 88, 3, PAL.ink);
    px(287, 43 + sy, 86, 1, PAL.wood3);
    px(286, 62 + sy, 88, 3, PAL.ink);
    px(287, 63 + sy, 86, 1, PAL.wood3);
    for (let i = 0; i < 6; i++) {
      const bx = 292 + i * 13;
      const cols = [PAL.emerald1, PAL.berry1, PAL.amber, PAL.winter1, PAL.wood3, PAL.berry2];
      px(bx, 33 + sy, 6, 9, PAL.ink);
      px(bx + 1, 34 + sy, 4, 7, cols[i]);
      px(bx + 2, 31 + sy, 2, 2, PAL.ink);
      px(bx + 2, 35 + sy, 1, 4, PAL.cream);
    }
    for (let i = 0; i < 4; i++) {
      const mx = 294 + i * 18;
      px(mx, 55 + sy, 7, 7, PAL.ink);
      px(mx + 1, 56 + sy, 5, 5, i % 2 === 0 ? PAL.cream : PAL.gold);
      px(mx + 7, 57 + sy, 2, 3, PAL.ink);
    }

    drawShurik(R, npcs.shurik, t, sy);

    // Ornate Back-Bar Wooden Shelf, Glowing Syrup Jars, Hanging Mugs & Festive Pine Garland!
    px(280, 44 + sy, 98, 5, PAL.ink); px(281, 45 + sy, 96, 3, "#6b4027");
    for (let gx = 282; gx < 374; gx += 6) {
      px(gx, 42 + sy, 6, 3, "#1f5940");
      if (gx % 12 === 2) px(gx + 2, 43 + sy, 2, 2, gx % 24 === 2 ? PAL.gold : "#ff6b81");
    }
    // Colorful syrup/cinnamon/honey jars on upper shelf
    const jarCols = ["#e89c31", "#c9433b", "#64b86c", "#d982b5", "#5cb8e6", "#f2c14e"];
    for (let ji = 0; ji < 6; ji++) {
      const jx = 286 + ji * 14;
      px(jx, 37 + sy, 6, 7, PAL.ink); px(jx + 1, 38 + sy, 4, 5, jarCols[ji]); px(jx + 1, 36 + sy, 4, 2, PAL.gold);
    }
    // Hanging mugs beneath shelf
    for (let mi = 0; mi < 5; mi++) {
      const mx = 290 + mi * 16;
      px(mx, 49 + sy, 5, 5, PAL.ink); px(mx + 1, 50 + sy, 3, 3, mi % 2 === 0 ? PAL.cream : PAL.berry2);
    }
    // Carved Mahogany & Brass Bar Counter with Gold Molding & Brass Footrail!
    px(278, 92 + sy, 102, 20, PAL.ink);
    px(279, 93 + sy, 100, 3, "#8a5634");
    px(279, 93 + sy, 100, 1, PAL.cream);
    px(279, 96 + sy, 100, 1, PAL.ink);
    px(279, 97 + sy, 100, 14, "#422416");
    for (let x = 282; x < 372; x += 22) {
      px(x, 99 + sy, 18, 10, PAL.ink);
      px(x + 1, 100 + sy, 16, 8, "#5e3622");
      px(x + 2, 101 + sy, 14, 6, "#4d2a19");
      px(x + 3, 102 + sy, 12, 1, PAL.gold); // golden panel inlay!
    }
    // Gleaming Brass Espresso/Samovar Cocoa Machine with steam & amber gauge (x=352)
    px(352, 74 + sy, 18, 18, PAL.ink);
    px(353, 75 + sy, 16, 16, PAL.amber);
    px(355, 76 + sy, 12, 14, PAL.gold);
    px(357, 78 + sy, 4, 10, PAL.cream);
    px(359, 71 + sy, 4, 4, PAL.ink); px(360, 72 + sy, 2, 2, PAL.gold);
    px(363, 81 + sy, 4, 4, PAL.ink); px(364, 82 + sy, 2, 2, PAL.snowCrisp); // pressure dial
    px(350, 84 + sy, 3, 2, PAL.ink); // tap spout
    // Glass Pastry Cloche Dome with gingerbread & cookies (x=284)
    px(283, 82 + sy, 16, 10, PAL.ink);
    px(284, 83 + sy, 14, 8, "rgba(185, 232, 255, 0.55)");
    px(285, 84 + sy, 4, 2, PAL.snowCrisp); // glass shine
    px(286, 87 + sy, 4, 3, "#b86b35"); // gingerbread
    px(291, 86 + sy, 4, 4, "#d99248"); // cookie
    px(282, 90 + sy, 18, 2, PAL.gold); // brass cake stand
    // Cozy menu chalkboard sign on bar right (x=336)
    px(336, 83 + sy, 12, 9, PAL.ink); px(337, 84 + sy, 10, 7, "#1f3028");
    px(338, 86 + sy, 8, 1, PAL.cream); px(338, 88 + sy, 6, 1, PAL.gold);
    for (const stx of [292, 326, 360]) {
      px(stx, 104 + sy, 12, 4, PAL.ink);
      px(stx + 1, 105 + sy, 10, 2, PAL.berry1);
      px(stx + 4, 108 + sy, 4, 6, PAL.ink);
      px(stx + 5, 108 + sy, 2, 5, PAL.wood3);
      px(stx + 2, 113 + sy, 8, 2, PAL.ink);
    }
  }


  function drawTrainMailbox(R, cx, sy, t, hasLetter) {
    const { px } = R;
    const rx = Math.floor(cx);
    // Warm wooden pedestal stand right between the two booth chairs
    px(rx - 3, 98 + sy, 6, 13, PAL.ink);
    px(rx - 2, 98 + sy, 4, 12, PAL.wood2);
    px(rx - 5, 109 + sy, 10, 2, PAL.ink);
    // Blue-and-gold cozy Snow Express mailbox body
    px(rx - 7, 81 + sy, 14, 18, PAL.ink);
    px(rx - 6, 82 + sy, 12, 16, "#2c4c7a");
    px(rx - 6, 82 + sy, 12, 3, "#436ea6");
    // Rounded arch roof with gold trim
    px(rx - 6, 79 + sy, 12, 3, PAL.ink);
    px(rx - 5, 80 + sy, 10, 2, "#436ea6");
    px(rx - 6, 85 + sy, 12, 1, PAL.gold);
    // Mail slot
    px(rx - 4, 87 + sy, 8, 2, PAL.ink);
    // Tiny white envelope & wax seal emblem on front door
    px(rx - 4, 91 + sy, 8, 5, PAL.cream);
    px(rx - 1, 93 + sy, 2, 2, PAL.berry2);
    // Little red postal flag on the side — raised & glowing when partner left a letter!
    if (hasLetter) {
      const bob = Math.sin(t * 5) > 0 ? 1 : 0;
      px(rx + 7, 79 + sy - bob, 2, 8, PAL.ink);
      px(rx + 7, 78 + sy - bob, 5, 4, PAL.berry2);
      px(rx + 8, 79 + sy - bob, 3, 2, PAL.gold);
      if (Math.sin(t * 6) > 0.2) {
        px(rx - 2, 75 + sy, 2, 2, PAL.gold);
      }
    } else {
      px(rx + 7, 86 + sy, 4, 2, PAL.berry2);
    }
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

    drawCarArchitecture(R, t, sy);
    drawBoris(R, npcs.boris, sy);
    drawBoothTables(R, sy);
    drawBorisArmAndMug(R, npcs.boris, sy);
    drawBarArea(R, t, sy);
    const q = getQuest ? getQuest() : {};
    if (q.ch2Completed) {
      drawAglaya(R, 264, 90 + sy, t, { withOrgan: true, playing: true, flip: false });
    }
    if (q.ch4Completed) {
      const otherLetter = (q.playerLetters && q.playerLetters[activeIdx === 0 ? 1 : 0] || "").trim().length > 0;
      drawTrainMailbox(R, 152, sy, t, otherLetter);
    }
    if (q.ch5Completed) {
      drawYuzu(R, 186, 75 + sy, t, { inBath: false, hasMandarin: true, flip: false });
    }

    const list = soloMode ? [players[0]] : [players[0], players[1]].sort((a, b) => a.y - b.y);
    for (const pl of list) drawPlayer(R, pl, t, sy);

    for (const pt of particles) {
      if (pt.kind === "steam") {
        const a = Math.max(0, (pt.life / pt.maxLife) * 0.65);
        px(pt.x, pt.y + sy, 2, 2, `rgba(255, 245, 220, ${a.toFixed(2)})`);
      } else if (pt.kind === "spark") {
        px(pt.x, pt.y + sy, 2, 2, pt.col);
      } else if (pt.kind === "snowball") {
        px(pt.x - 1, pt.y - 1 + sy, 4, 4, PAL.ink);
        px(pt.x, pt.y + sy, 2, 2, PAL.snowCrisp);
      }
    }

    if (showHints) {
      const near = getNearestNpc(players[activeIdx]);
      if (near === "doorPass") drawInteractHint(R, 23, 52 + sy, t);
      if (near === "boris") drawInteractHint(R, 82, 50 + sy, t);
      if (near === "trainMailbox") drawInteractHint(R, 152, 64 + sy, t);
      if (near === "yuzuDining") drawInteractHint(R, 186, 56 + sy, t);
      if (near === "aglayaDining") drawInteractHint(R, 260, 62 + sy, t);
      if (near === "shurik") drawInteractHint(R, 316, 58 + sy, t);
    }
  }

  return {
    name: "dining_car",
    worldWidth: WORLD_W,
    npcs,
    clampWalkable,
    getNearestNpc,
    spawnSteam,
    spawnSparkler,
    spawnSnowball,
    update,
    render,
  };
}
