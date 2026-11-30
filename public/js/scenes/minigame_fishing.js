import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";
import { drawShkiper } from "../entities/npcs.js";

// Chapter 6 Co-op Minigame #1: «Зимняя рыбалка чудес» (Rich Underwater Cutaway Edition!)
// 12 detailed underwater treasures & hazards: Logbook (+50), Golden Compass (+45), Lantern-Fish (+35),
// Pearl Scallop (+30), Wish Bottle (+25), Starfish (+20), Baby Crab (+20), Toy Sailboat (+15),
// Pickle Jar (+15), Valenok (+10), plus Sea-Bomb (-20), Electric Jellyfish (-15), Rusty Tin (-10)!
export function createFishingMinigame({ audio, getPlayers, getActiveIdx, getQuest, onScoreChange, onLogbookCaught, onFinish }) {
  let active = false;
  let phase = "tutorial";
  let tutTimer = 5.0;
  let playTimer = 35.0;
  let myScore = 0;
  let partnerScore = 0;
  let showPartnerScore = true;

  let hookY = 78;
  let targetY = 78;
  let hookState = "free"; // "free" -> "reeling" -> "returning"
  let caughtItem = null;
  let spawnTimer = 0.25;
  let logbookSpawned = false;
  let catchCount = 0;
  let shakeT = 0;

  const swimmers = [];
  const basketItems = [];
  const fx = [];
  const floatTexts = [];
  const bubbles = Array.from({ length: 22 }, (_, i) => ({
    x: 16 + ((i * 37) % 224), y: 52 + ((i * 19) % 82), vy: -10 - (i % 4) * 4,
  }));
  const snow = Array.from({ length: 26 }, (_, i) => ({
    x: (i * 29) % VIEW_W, y: (i * 13) % 44, vy: 8 + (i % 3) * 3,
  }));

  const POOL = [
    { id: "valenok",   name: "Валенок",       pts: 10,  r: 6, speed: 24, minY: 58, maxY: 94,  col: "#c29267", weight: 12 },
    { id: "pickles",   name: "Огурчики",      pts: 15,  r: 6, speed: 28, minY: 60, maxY: 102, col: "#6ad170", weight: 12 },
    { id: "boat",      name: "Кораблик",      pts: 15,  r: 6, speed: 30, minY: 58, maxY: 98,  col: "#e8b36b", weight: 11 },
    { id: "starfish",  name: "Морская звезда",pts: 20,  r: 6, speed: 32, minY: 74, maxY: 120, col: "#ff9e44", weight: 12 },
    { id: "crab",      name: "Снежный крабик",pts: 20,  r: 6, speed: 34, minY: 92, maxY: 128, col: "#ff6b59", weight: 10 },
    { id: "bottle",    name: "Бутылка мечты", pts: 25,  r: 6, speed: 36, minY: 64, maxY: 112, col: "#7de6ff", weight: 11 },
    { id: "pearl",     name: "Жемчужина",     pts: 30,  r: 6, speed: 38, minY: 96, maxY: 128, col: "#ffd1eb", weight: 9 },
    { id: "goldfish",  name: "Рыбка-фонарик", pts: 35,  r: 6, speed: 48, minY: 86, maxY: 128, col: "#ffd154", weight: 10 },
    { id: "compass",   name: "Золотой компас",pts: 45,  r: 6, speed: 50, minY: 104,maxY: 130, col: "#ffe37a", weight: 7 },
    { id: "tin",       name: "Ржавая банка",  pts: -10, r: 6, speed: 28, minY: 60, maxY: 106, col: "#a8b2bd", weight: 9 },
    { id: "jellyfish", name: "Медуза-искра!", pts: -15, r: 7, speed: 26, minY: 68, maxY: 122, col: "#d58cff", weight: 11 },
    { id: "bomb",      name: "Бомбочка!",     pts: -20, r: 7, speed: 36, minY: 64, maxY: 126, col: "#ff5c5c", weight: 12 },
  ];
  const TOTAL_WEIGHT = POOL.reduce((s, it) => s + it.weight, 0);

  function start(isSolo) {
    showPartnerScore = !isSolo;
    active = true;
    phase = "tutorial";
    tutTimer = 5.0;
    playTimer = 35.0;
    myScore = 0;
    partnerScore = 0;
    hookY = 76;
    targetY = 76;
    hookState = "free";
    caughtItem = null;
    spawnTimer = 0.22;
    logbookSpawned = false;
    catchCount = 0;
    shakeT = 0;
    swimmers.length = 0;
    basketItems.length = 0;
    fx.length = 0;
    floatTexts.length = 0;
    if (onScoreChange) onScoreChange(0, false);
    if (audio) audio.chime(523.25, 0.18);
  }

  function stop() {
    active = false;
    swimmers.length = 0;
    fx.length = 0;
    floatTexts.length = 0;
  }

  function skipTutorial() {
    if (active && phase === "tutorial") {
      phase = "play";
      tutTimer = 0;
      for (let i = 0; i < 5; i++) spawnSwimmer(true);
      if (audio) audio.chime(659.25, 0.16);
    }
  }

  function spawnSplash(x, y, col = "#8cf0ff", count = 10) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 14 + Math.random() * 28;
      fx.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 10, life: 0.35 + Math.random() * 0.3, col });
    }
  }

  function spawnSwimmer(initial = false) {
    const q = getQuest ? getQuest() : {};
    let def;
    if (!q.ch6LogbookFound && !logbookSpawned && playTimer < 31) {
      logbookSpawned = true;
      def = { id: "logbook", name: "Судовой журнал!", pts: 50, r: 7, speed: 30, minY: 88, maxY: 122, col: "#5ca6ff" };
    } else {
      let r = Math.random() * TOTAL_WEIGHT;
      def = POOL[0];
      for (const it of POOL) {
        r -= it.weight;
        if (r <= 0) { def = it; break; }
      }
    }
    const fromLeft = Math.random() > 0.5;
    const x = initial ? (24 + Math.random() * 208) : (fromLeft ? -14 : VIEW_W + 14);
    const y = def.minY + Math.random() * (def.maxY - def.minY);
    const vx = (fromLeft ? 1 : -1) * (def.speed + Math.random() * 14);
    swimmers.push({ ...def, x, y, vx, phase: Math.random() * 6.28 });
  }

  function triggerPull() {
    if (active && phase === "tutorial") skipTutorial();
  }

  function update(dt, mouseVy, keys) {
    if (!active) return;
    if (shakeT > 0) shakeT = Math.max(0, shakeT - dt);
    for (const s of snow) {
      s.y += s.vy * dt;
      if (s.y > 44) { s.y = -2; s.x = Math.random() * VIEW_W; }
    }
    for (const b of bubbles) {
      b.y += b.vy * dt;
      if (b.y < 48) { b.y = 134; b.x = 16 + Math.random() * 224; }
    }
    for (let i = fx.length - 1; i >= 0; i--) {
      const p = fx[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) fx.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y -= 14 * dt; ft.life -= dt;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }

    if (phase === "tutorial") {
      tutTimer -= dt;
      if (tutTimer <= 0) skipTutorial();
      return;
    }

    if (phase === "play") {
      playTimer -= dt;
      if (typeof mouseVy === "number" && mouseVy > 0) {
        targetY = Math.max(54, Math.min(132, mouseVy));
      }
      if (keys) {
        if (keys["w"] || keys["ц"] || keys["arrowup"]) targetY = Math.max(54, targetY - 82 * dt);
        if (keys["s"] || keys["ы"] || keys["arrowdown"]) targetY = Math.min(132, targetY + 82 * dt);
      }

      const activeIdx = getActiveIdx ? getActiveIdx() : 0;
      const hookX = activeIdx === 0 ? 122 : 134;

      spawnTimer -= dt;
      if (spawnTimer <= 0 && swimmers.length < 11) {
        spawnSwimmer(false);
        spawnTimer = 0.5 + Math.random() * 0.38;
      }
      for (let i = swimmers.length - 1; i >= 0; i--) {
        const sw = swimmers[i];
        sw.x += sw.vx * dt;
        sw.y += Math.sin(playTimer * 3.2 + sw.phase) * 8 * dt;
        if (sw.x < -22 || sw.x > VIEW_W + 22) swimmers.splice(i, 1);
      }

      if (hookState === "free") {
        hookY += (targetY - hookY) * Math.min(1, dt * 8.5);
        for (let i = swimmers.length - 1; i >= 0; i--) {
          const sw = swimmers[i];
          if (Math.hypot(sw.x - hookX, sw.y - hookY) <= sw.r + 5) {
            caughtItem = swimmers.splice(i, 1)[0];
            hookState = "reeling";
            spawnSplash(hookX, hookY, caughtItem.pts < 0 ? "#ff6b6b" : "#9ce8ff", 8);
            if (audio) audio.chime(caughtItem.pts < 0 ? 220 : 587.33, 0.14);
            break;
          }
        }
      } else if (hookState === "reeling") {
        hookY += (44 - hookY) * Math.min(1, dt * 6.2) - 26 * dt;
        if (caughtItem) { caughtItem.x = hookX; caughtItem.y = hookY + 4; }
        if (hookY <= 46) {
          hookY = 46;
          if (caughtItem) {
            if (caughtItem.id === "logbook" && onLogbookCaught) onLogbookCaught();
            myScore = Math.max(0, myScore + caughtItem.pts);
            if (caughtItem.pts > 0) {
              catchCount += 1;
              basketItems.push(caughtItem.id);
              spawnSplash(hookX, 46, caughtItem.col, 14);
              if (audio) {
                audio.chime(659.25, 0.14);
                setTimeout(() => audio.chime(880, 0.18), 80);
              }
            } else {
              shakeT = 0.28;
              spawnSplash(hookX, 46, caughtItem.col, 18);
              if (audio) audio.chime(140, 0.25);
            }
            const sign = caughtItem.pts > 0 ? `+${caughtItem.pts}` : `${caughtItem.pts}`;
            floatTexts.push({
              x: hookX, y: 36,
              text: `${caughtItem.name} ${sign}`,
              col: caughtItem.pts < 0 ? "#ff6b6b" : caughtItem.col,
              life: 1.15,
            });
            if (onScoreChange) onScoreChange(myScore, false);
          }
          caughtItem = null;
          hookState = "returning";
        }
      } else if (hookState === "returning") {
        hookY += (targetY - hookY) * Math.min(1, dt * 6.5);
        if (Math.abs(targetY - hookY) < 2.5) {
          hookY = targetY;
          hookState = "free";
        }
      }

      if (playTimer <= 0) {
        playTimer = 0;
        phase = "done";
        active = false;
        const total = myScore + (showPartnerScore ? partnerScore : 0);
        if (onScoreChange) onScoreChange(myScore, true);
        if (onFinish) onFinish(myScore, partnerScore, total, catchCount);
      }
    }
  }

  function drawItemIcon(R, id, x, y, t, flip = false) {
    const { px, drawSoftGlow } = R;
    const rx = Math.floor(x), ry = Math.floor(y);
    const d = flip ? -1 : 1;
    if (id === "logbook") {
      drawSoftGlow(rx, ry, 11, "rgba(110, 195, 255, 0.4)");
      px(rx - 5, ry - 5, 11, 10, PAL.ink);
      px(rx - 4, ry - 4, 9, 8, "#224b85");
      px(rx - 4, ry - 4, 2, 8, "#16325c"); // spine
      px(rx - 1, ry - 2, 5, 4, PAL.gold);  // golden emblem
      px(rx + 1, ry + 4, 2, 3, "#e0483e"); // red bookmark ribbon
    } else if (id === "compass") {
      drawSoftGlow(rx, ry, 10, "rgba(255, 224, 110, 0.42)");
      px(rx - 1, ry - 6, 3, 2, PAL.gold);
      px(rx - 4, ry - 4, 9, 9, PAL.ink);
      px(rx - 3, ry - 3, 7, 7, PAL.gold);
      px(rx - 2, ry - 2, 5, 5, PAL.cream);
      px(rx, ry - 2, 1, 3, "#e0483e");
      px(rx, ry, 2, 1, "#29548f");
    } else if (id === "goldfish") {
      drawSoftGlow(rx, ry, 10, "rgba(255, 218, 105, 0.36)");
      // Detailed golden angler lantern-fish!
      px(rx - 5, ry - 3, 9, 7, PAL.ink);
      px(rx - 4, ry - 2, 7, 5, "#ffb833");
      px(rx - 3, ry - 2, 5, 2, "#ffe680");
      px(rx - d * 5, ry - 3, 3, 7, "#ff8c24"); // tail fin
      px(rx - 1, ry - 5, 3, 2, "#ff9e2c");     // dorsal fin
      px(rx + d * 2, ry - 1, 1, 1, PAL.ink);   // eye
      // Tiny glowing antenna lantern in front of fish!
      px(rx + d * 4, ry - 4, 2, 1, PAL.gold);
      px(rx + d * 5, ry - 2, 2, 2, PAL.cream);
    } else if (id === "pearl") {
      drawSoftGlow(rx, ry, 9, "rgba(255, 210, 238, 0.34)");
      px(rx - 5, ry - 4, 11, 8, PAL.ink);
      px(rx - 4, ry - 3, 9, 6, "#d98db8");
      px(rx - 3, ry - 2, 7, 4, "#f5c4e0");
      px(rx - 1, ry - 2, 3, 3, PAL.snowCrisp); // gleaming pearl
      px(rx, ry - 2, 1, 1, "#ffffff");
    } else if (id === "starfish") {
      drawSoftGlow(rx, ry, 8, "rgba(255, 165, 70, 0.28)");
      px(rx - 1, ry - 5, 3, 11, "#e06d24");
      px(rx - 5, ry - 1, 11, 3, "#e06d24");
      px(rx - 3, ry - 3, 7, 7, "#ff9e44");
      px(rx - 1, ry - 1, 3, 3, PAL.gold);
      px(rx - 1, ry - 1, 1, 1, PAL.ink);
      px(rx + 1, ry - 1, 1, 1, PAL.ink);
    } else if (id === "crab") {
      const leg = Math.sin(t * 10) > 0 ? 1 : 0;
      px(rx - 5, ry - 1 + leg, 2, 2, "#b53528");
      px(rx + 4, ry - 1 + (1 - leg), 2, 2, "#b53528");
      px(rx - 4, ry - 4, 9, 6, PAL.ink);
      px(rx - 3, ry - 3, 7, 4, "#e85442");
      px(rx - 2, ry - 3, 5, 1, "#ff8775");
      px(rx - 2, ry - 5, 1, 2, PAL.ink); px(rx + 2, ry - 5, 1, 2, PAL.ink);
    } else if (id === "boat") {
      px(rx - 5, ry, 11, 4, PAL.ink);
      px(rx - 4, ry + 1, 9, 2, "#8c5732");
      px(rx, ry - 5, 1, 6, "#593520");
      px(rx + 1, ry - 5, 4, 4, PAL.snowCrisp);
      px(rx - 3, ry - 4, 3, 3, "#d9433b");
    } else if (id === "valenok") {
      px(rx - 4, ry - 5, 6, 8, PAL.ink);
      px(rx - 3, ry - 4, 4, 6, "#9e7755");
      px(rx - 3, ry - 4, 4, 2, PAL.snowCrisp);
      px(rx - 4, ry + 1, 9, 4, PAL.ink);
      px(rx - 3, ry + 2, 7, 2, "#75553b");
    } else if (id === "pickles") {
      px(rx - 4, ry - 4, 8, 9, PAL.ink);
      px(rx - 3, ry - 3, 6, 7, "#9ce8ff");
      px(rx - 2, ry - 2, 2, 5, "#3e9c46");
      px(rx + 1, ry - 1, 2, 4, "#57ba5f");
      px(rx - 3, ry - 6, 6, 2, PAL.gold);
    } else if (id === "bottle") {
      drawSoftGlow(rx, ry, 8, "rgba(125, 230, 255, 0.28)");
      px(rx - 2, ry - 6, 4, 2, "#8a5a36");
      px(rx - 4, ry - 4, 8, 9, PAL.ink);
      px(rx - 3, ry - 3, 6, 7, "#7de6ff");
      px(rx - 1, ry - 2, 3, 5, PAL.cream);
      px(rx, ry, 2, 1, "#c93b3b"); // ribbon on scroll
    } else if (id === "tin") {
      px(rx - 4, ry - 4, 9, 8, PAL.ink);
      px(rx - 3, ry - 3, 7, 6, "#8793a1");
      px(rx - 3, ry - 1, 7, 2, "#5c6673");
      px(rx - 2, ry - 5, 5, 2, "#b8c3d1");
    } else if (id === "jellyfish") {
      drawSoftGlow(rx, ry, 9, "rgba(205, 130, 255, 0.34)");
      const pulse = Math.sin(t * 9) > 0 ? 1 : 0;
      px(rx - 4, ry - 4, 9, 5, PAL.ink);
      px(rx - 3, ry - 3, 7, 3, "#c875ff");
      px(rx - 2, ry - 3, 5, 1, "#f0d4ff");
      for (const tx of [-3, 0, 3]) {
        px(rx + tx, ry + 1, 1, 4 + pulse, "#9ce8ff");
        px(rx + tx + (pulse ? 1 : -1), ry + 4, 1, 2, "#d58cff");
      }
    } else if (id === "bomb") {
      px(rx - 6, ry, 13, 1, PAL.ink);
      px(rx, ry - 6, 1, 13, PAL.ink);
      px(rx - 4, ry - 4, 9, 9, PAL.ink);
      px(rx - 3, ry - 3, 7, 7, "#2a303d");
      px(rx - 2, ry - 2, 2, 2, "#596378");
      const blink = Math.sin(t * 16) > 0;
      px(rx - 1, ry - 7, 3, 2, blink ? "#ff3b3b" : "#ffa83b");
      if (blink) drawSoftGlow(rx, ry - 6, 8, "rgba(255, 70, 70, 0.45)");
    }
  }

  function draw(R, ctx, t) {
    if (!active) return;
    const { px, drawSoftGlow } = R;
    const shX = shakeT > 0 ? Math.round(Math.sin(t * 55) * 2) : 0;
    const activeIdx = getActiveIdx ? getActiveIdx() : 0;
    const hookX = activeIdx === 0 ? 122 : 134;
    const partnerHookX = activeIdx === 0 ? 134 : 122;

    // 1. TOP ARCTIC NIGHT SKY & SNOWY FROZEN LAKE SURFACE (y=0..46)
    px(0, 0, VIEW_W, 34, "#08142b");
    for (let sx = 0; sx < VIEW_W; sx += 4) {
      const aw = Math.floor(Math.sin(sx * 0.04 + t) * 3);
      px(sx, 14 + aw, 4, 7, "rgba(68, 224, 180, 0.17)");
    }
    px(0, 34, VIEW_W, 10, "#cbe3f5");
    px(0, 42, VIEW_W, 6, "#7ab4db");
    px(106, 34, 44, 14, "#15466b");
    px(108, 35, 40, 12, "#2275a3");
    for (let ix = 8; ix < VIEW_W; ix += 18) {
      if (ix > 100 && ix < 154) continue;
      px(ix, 48, 3, 4, "#9ed8f5"); px(ix + 1, 52, 1, 3, "#c7eeff");
    }

    // 2. DEEP ARCTIC UNDERWATER CUTAWAY WITH RICH SEABED DECOR!
    px(0, 48, VIEW_W, 28, "#16466b");
    px(0, 76, VIEW_W, 32, "#103454");
    px(0, 108, VIEW_W, 28, "#0a223b");
    for (let y = 48; y < 132; y += 4) {
      const spread = Math.floor((y - 48) * 0.45);
      px(108 - spread, y, 40 + spread * 2, 4, "rgba(130, 225, 255, 0.06)");
    }
    // Layered pebble seabed + sunken anchor + glowing coral + sunken treasure chest silhouette!
    px(0, 134, VIEW_W, 10, "#1d2c42");
    px(0, 136, VIEW_W, 8, "#293b54");
    for (const [rx, rw] of [[18, 12], [68, 16], [148, 14], [212, 18]]) px(rx, 132, rw, 4, "#354a66");
    // Sunken old ship anchor on left seabed (x=42)
    px(42, 118, 2, 16, "#465870"); px(38, 121, 10, 2, "#465870"); px(37, 130, 12, 3, "#465870");
    // Sunken mini treasure chest on right seabed (x=214)
    px(214, 126, 14, 9, "#33221a"); px(215, 127, 12, 7, "#523524"); px(215, 129, 12, 1, PAL.gold);
    // Swaying underwater kelp & glowing sea anemones!
    for (const kx of [16, 62, 194, 240]) {
      const sw = Math.sin(t * 2.5 + kx) > 0 ? 1 : -1;
      px(kx, 122, 2, 14, "#1b6352");
      px(kx + sw, 114, 2, 10, "#2d8f75");
      px(kx, 110, 2, 5, "#42b594");
    }
    for (const ax of [84, 174]) {
      px(ax, 131, 6, 4, "#c9598f"); px(ax + 1, 129, 1, 3, "#ff99cc"); px(ax + 4, 129, 1, 3, "#ff99cc");
    }
    for (const b of bubbles) px(Math.floor(b.x), Math.floor(b.y), 2, 2, "rgba(180, 240, 255, 0.42)");

    // 3. BOTH PLAYERS ON STOOLS + OWN RODS + OWN CATCH BASKET!
    const pls = getPlayers ? getPlayers() : null;
    const p0 = pls && pls[0] ? pls[0] : null;
    const p1 = pls && pls[1] ? pls[1] : null;
    px(74, 34, 12, 8, "#593520");
    px(170, 34, 12, 8, "#593520");
    if (p0) drawPlayer(R, { ...p0, x: 80, y: 38, dir: 1, moving: false, seated: true }, t, 0);
    if (p1) drawPlayer(R, { ...p1, x: 176, y: 38, dir: -1, moving: false, seated: true }, t, 0);
    drawShkiper(R, 30, 36, t, { flip: false, flapping: hookState === "reeling" });

    const bx = activeIdx === 0 ? 48 : 194;
    px(bx, 28, 18, 12, PAL.ink); px(bx + 1, 29, 16, 10, "#9c6d3b"); px(bx + 2, 33, 14, 1, "#6e4822");
    for (let i = 0; i < Math.min(4, basketItems.length); i++) px(bx + 3 + i * 3, 27, 2, 2, PAL.gold);

    for (let i = 0; i < 36; i++) px(86 + i, 30 - Math.floor(i * 0.25), 2, 1, "#8a5a36");
    for (let i = 0; i < 36; i++) px(170 - i, 30 - Math.floor(i * 0.25), 2, 1, "#8a5a36");

    if (showPartnerScore) {
      const pBobY = 74 + Math.floor(Math.sin(t * 2.2) * 12);
      px(partnerHookX, 22, 1, pBobY - 22, "rgba(180, 225, 255, 0.35)");
      px(partnerHookX - 1, pBobY, 3, 3, "rgba(220, 240, 255, 0.45)");
    }

    const hx = hookX + shX;
    const hy = Math.floor(hookY);
    px(hx, 22, 1, Math.max(2, hy - 22), "#e8f6ff");
    if (phase === "play" && hookState === "free") {
      px(hx - 4, Math.floor(targetY), 2, 1, "rgba(255, 220, 120, 0.5)");
      px(hx + 3, Math.floor(targetY), 2, 1, "rgba(255, 220, 120, 0.5)");
    }
    px(hx - 1, hy, 2, 4, PAL.ink);
    px(hx, hy, 1, 3, PAL.snowCrisp);
    px(hx - 2, hy + 2, 3, 2, PAL.snowCrisp);
    px(hx - 2, hy + 1, 1, 1, PAL.gold);

    for (const sw of swimmers) drawItemIcon(R, sw.id, sw.x + shX, sw.y, t, sw.vx < 0);
    if (caughtItem) drawItemIcon(R, caughtItem.id, caughtItem.x + shX, caughtItem.y, t, false);
    for (const p of fx) px(Math.floor(p.x), Math.floor(p.y), 2, 2, p.col);
    for (const s of snow) px(Math.floor(s.x), Math.floor(s.y), 1, 1, PAL.snowCrisp);

    // 5. Crisp Tiny5 HUD
    ctx.save();
    ctx.font = "8px 'Tiny5', monospace";
    ctx.textBaseline = "top";
    px(0, 0, VIEW_W, 13, "rgba(10, 18, 36, 0.85)");
    ctx.fillStyle = PAL.gold;
    ctx.textAlign = "left";
    ctx.fillText(`УЛОВ: ${myScore}`, 6, 3);
    if (showPartnerScore) {
      ctx.fillStyle = "#8cf0ff";
      ctx.fillText(`ДРУГ: ${partnerScore}`, 74, 3);
    }
    ctx.fillStyle = PAL.snowCrisp;
    ctx.textAlign = "right";
    ctx.fillText(`${Math.ceil(playTimer)}с`, VIEW_W - 6, 3);

    for (const ft of floatTexts) {
      ctx.textAlign = "center";
      ctx.fillStyle = PAL.ink;
      ctx.fillText(ft.text, Math.floor(ft.x) + 1, Math.floor(ft.y) + 1);
      ctx.fillStyle = ft.col;
      ctx.fillText(ft.text, Math.floor(ft.x), Math.floor(ft.y));
    }

    if (phase === "tutorial") {
      px(18, 28, 220, 86, "rgba(10, 18, 36, 0.93)");
      px(18, 28, 220, 2, PAL.gold);
      px(18, 112, 220, 2, PAL.gold);
      ctx.textAlign = "center";
      ctx.fillStyle = PAL.gold;
      ctx.fillText("ЗИМНЯЯ РЫБАЛКА ЧУДЕС", 128, 36);
      ctx.fillStyle = PAL.snowCrisp;
      ctx.fillText("ДВИГАЙ МЫШКОЙ ВВЕРХ/ВНИЗ", 128, 50);
      ctx.fillText("ЧТОБЫ РЕГУЛИРОВАТЬ ГЛУБИНУ КРЮЧКА", 128, 62);
      ctx.fillStyle = "#8cf0ff";
      ctx.fillText("ЛОВИ СОКРОВИЩА И ЖУРНАЛ (+50)", 128, 76);
      ctx.fillStyle = "#ff6b6b";
      ctx.fillText("ИЗБЕГАЙ БОМБ, МЕДУЗ И БАНОК!", 128, 88);
      ctx.fillStyle = PAL.cream;
      ctx.fillText(`СТАРТ ЧЕРЕЗ ${Math.ceil(tutTimer)}с (КЛИК - СРАЗУ)`, 128, 100);
    }
    ctx.restore();
  }

  return {
    start, stop, skipTutorial, triggerPull, update, draw,
    isActive: () => active,
    setPartnerScore: (sc) => { partnerScore = sc; },
  };
}
