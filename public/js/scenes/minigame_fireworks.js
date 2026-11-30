import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPixelText } from "../core/pixel_font.js";

// Chapter 8 Grand Finale Minigame: «Новогодний салют вдвоём» (2027!)
// Powerful multi-layered pixel fireworks (double crowns, 4-point glowing comet trails, crackling gold glitters,
// sky-flash lighting & snow reflections!) over a richly detailed Festive Square 00:00 skyline!
export function createFireworksMinigame({ audio, canvas, onComplete, onFinish, onLaunch, onFinishSync }) {
  let active = false;
  let phase = "countdown"; // "countdown" -> "play" -> "finale" -> "done"
  let phaseT = 0;
  let lastCount = 6;
  let launched = 0;
  let selectedShape = 0;
  let cheerPulse = 0;
  const SHAPES = [
    { id: "chrys",     label: "1 ХРИЗАНТЕМА", col: "#ffd966" },
    { id: "heart",     label: "2 СЕРДЦЕ",     col: "#ff6b8b" },
    { id: "star",      label: "3 ЗВЕЗДА",     col: "#7ee3ff" },
    { id: "snowflake", label: "4 СНЕЖИНКА",   col: "#c8f0ff" },
    { id: "willow",    label: "5 ИВА",        col: "#ffae42" },
  ];

  const rockets = [];
  const sparks = [];
  const flashes = [];
  const stars = Array.from({ length: 110 }, (_, i) => ({
    x: (i * 37 + (i % 7) * 19) % VIEW_W,
    y: 3 + ((i * 17) % 74),
    bright: i % 5 === 0,
    phase: i * 0.65,
  }));

  function start() {
    active = true;
    phase = "countdown";
    phaseT = 0;
    lastCount = 6;
    launched = 0;
    selectedShape = 0;
    cheerPulse = 0;
    rockets.length = 0;
    sparks.length = 0;
    flashes.length = 0;
    if (audio && audio.setBgmTrack) audio.setBgmTrack("fireworks");
  }

  function stop() { active = false; }

  function pushSpark(x, y, vx, vy, col, life, drag, grav, trail, crackle = false, big = false) {
    sparks.push({ x, y, vx, vy, col, life, maxLife: life, drag, grav, trail, crackle, big, hist: [] });
  }

  function spawnBurst(cx, cy, shapeId) {
    const palettes = {
      chrys:     [PAL.gold, "#fff5bd", "#ff9e3b", "#ff5274", "#ff77a8"],
      heart:     ["#ff4f78", "#ff8fab", "#ffd1dc", PAL.gold, "#ffffff"],
      star:      ["#5ce1ff", "#b8f4ff", PAL.gold, "#fff6cc", "#ffffff"],
      snowflake: ["#ffffff", "#c4eeff", "#6be0ff", "#e8f8ff", PAL.gold],
      willow:    [PAL.gold, "#ffd966", "#ffaa33", "#fff4b8", "#ff8820"],
    };
    const pal = palettes[shapeId] || palettes.chrys;
    flashes.push({ x: cx, y: cy, col: pal[0], life: 0.9, maxLife: 0.9 });
    cheerPulse = 1.0;
    if (audio && audio.fireworkPop) audio.fireworkPop(0.75);

    // Bright hot white core flash ring on every explosion!
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      pushSpark(cx, cy, Math.cos(a) * 14, Math.sin(a) * 14, "#ffffff", 0.55, 0.92, 6, false, false, true);
    }

    if (shapeId === "heart") {
      // Double-layered glowing romantic heart + sparkling gold fill!
      for (let ring = 0; ring < 2; ring++) {
        const sc = ring === 0 ? 2.15 : 1.35;
        const cnt = ring === 0 ? 44 : 24;
        for (let i = 0; i < cnt; i++) {
          const a = (i / cnt) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(a), 3) * sc;
          const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * sc;
          pushSpark(cx, cy, hx, hy, pal[(i + ring) % 4], 2.0, 0.962, 9, true, ring === 0 && i % 3 === 0, ring === 0);
        }
      }
    } else if (shapeId === "star") {
      // Giant 8-pointed radiant comet star + inner spinning halo!
      for (let i = 0; i < 56; i++) {
        const a = (i / 56) * Math.PI * 2 - Math.PI / 2;
        const mod = i % 7;
        const spike = mod === 0 ? 54 : (mod === 1 || mod === 6 ? 38 : (mod === 3 || mod === 4 ? 22 : 30));
        pushSpark(cx, cy, Math.cos(a) * spike, Math.sin(a) * spike, pal[i % pal.length], 1.95, 0.964, 11, true, mod === 0, mod === 0);
      }
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        pushSpark(cx, cy, Math.cos(a) * 20, Math.sin(a) * 20, PAL.gold, 1.35, 0.955, 10, true, true, false);
      }
    } else if (shapeId === "snowflake") {
      // Grand 6-branch crystalline snowflake with secondary frost tips!
      for (let arm = 0; arm < 6; arm++) {
        const ba = (arm / 6) * Math.PI * 2;
        for (let r = 1; r <= 7; r++) {
          const sp = r * 7.8;
          pushSpark(cx, cy, Math.cos(ba) * sp, Math.sin(ba) * sp, pal[r % pal.length], 1.95, 0.962, 6, r >= 4, r === 7, r >= 5);
          if (r === 3 || r === 5) {
            for (const sgn of [-1, 1]) {
              pushSpark(cx, cy, Math.cos(ba + sgn * 0.34) * sp * 0.9, Math.sin(ba + sgn * 0.34) * sp * 0.9, "#ffffff", 1.7, 0.96, 6, true, true, false);
            }
          }
        }
      }
    } else if (shapeId === "willow") {
      // Majestic cascading golden weeping willow with long trailing embers!
      for (let i = 0; i < 68; i++) {
        const a = (i / 68) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
        const sp = 18 + Math.random() * 38;
        pushSpark(cx, cy, Math.cos(a) * sp, Math.sin(a) * sp - 8, pal[i % pal.length], 2.55, 0.972, 23, true, i % 3 === 0, i % 2 === 0);
      }
    } else {
      // Grand Triple-Crown Chrysanthemum Bloom!
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const sp = 42 + (i % 2) * 12;
        pushSpark(cx, cy, Math.cos(a) * sp, Math.sin(a) * sp, pal[i % pal.length], 1.95, 0.962, 14, true, i % 4 === 0, true);
      }
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2 + 0.12;
        pushSpark(cx, cy, Math.cos(a) * 26, Math.sin(a) * 26, "#fff5bd", 1.45, 0.958, 12, true, false, false);
      }
    }
  }

  function triggerFinaleIfReady() {
    if (launched >= 100 && phase === "play") {
      phase = "finale"; phaseT = 0;
      spawnBurst(86, 34, "heart");
      spawnBurst(170, 34, "heart");
      spawnBurst(128, 22, "willow");
    }
  }

  function launchRocket(tx, ty, shapeIdx = selectedShape, fromRemote = false) {
    const sIdx = ((shapeIdx || 0) % SHAPES.length + SHAPES.length) % SHAPES.length;
    const startX = 48 + Math.random() * (VIEW_W - 96);
    const targetX = Math.max(26, Math.min(VIEW_W - 26, tx ?? (36 + Math.random() * (VIEW_W - 72))));
    const targetY = Math.max(16, Math.min(72, ty ?? (20 + Math.random() * 42)));
    rockets.push({
      x: startX, y: 112,
      tx: targetX, ty: targetY,
      shape: SHAPES[sIdx].id,
      col: SHAPES[sIdx].col,
      t: 0, dur: 0.44 + Math.random() * 0.14,
      sx: startX, sy: 112,
    });
    launched++;
    if (audio && audio.chime) audio.chime(660 + (sIdx * 70), 0.12);
    if (!fromRemote && onLaunch) {
      onLaunch({ tx: Math.round(targetX), ty: Math.round(targetY), shapeIdx: sIdx, launched });
    }
    triggerFinaleIfReady();
  }

  function launchRemoteRocket(tx, ty, shapeIdx, remoteTotal) {
    if (!active) return;
    if (phase === "countdown") { phase = "play"; phaseT = 0; }
    launchRocket(tx, ty, shapeIdx, true);
    if (typeof remoteTotal === "number" && remoteTotal > launched) {
      launched = remoteTotal;
      triggerFinaleIfReady();
    }
  }

  function setShape(idx) {
    if (typeof idx === "number" && idx >= 0 && idx < SHAPES.length) selectedShape = idx;
  }

  function savePostcard() {
    if (!canvas) return;
    const out = document.createElement("canvas");
    out.width = VIEW_W * 4; out.height = VIEW_H * 4;
    const octx = out.getContext("2d");
    octx.imageSmoothingEnabled = false;
    octx.drawImage(canvas, 0, 0, out.width, out.height);
    const a = document.createElement("a");
    a.download = "snow_express_2027_fireworks.png";
    a.href = out.toDataURL("image/png");
    a.click();
  }

  function finishGame(fromRemote = false) {
    if (!active) return;
    active = false;
    if (!fromRemote && onFinishSync) onFinishSync();
    const cb = onComplete || onFinish;
    if (cb) cb();
  }
  function finishFromRemote() { finishGame(true); }

  function handleKey(code) {
    if (!active) return false;
    if (code === "Digit1") { selectedShape = 0; return true; }
    if (code === "Digit2") { selectedShape = 1; return true; }
    if (code === "Digit3") { selectedShape = 2; return true; }
    if (code === "Digit4") { selectedShape = 3; return true; }
    if (code === "Digit5") { selectedShape = 4; return true; }
    if (code === "KeyP") { savePostcard(); return true; }
    if (code === "Escape") { finishGame(); return true; }
    if (phase === "play" && (code === "Space" || code === "Enter" || code === "KeyE")) {
      launchRocket();
      if (launched >= 100) {
        phase = "finale"; phaseT = 0;
        spawnBurst(86, 34, "heart");
        spawnBurst(170, 34, "heart");
        spawnBurst(128, 22, "willow");
      }
      return true;
    }
    if (phase === "done" && (code === "Space" || code === "Enter" || code === "KeyE")) {
      finishGame();
      return true;
    }
    return false;
  }

  function handleClick(vx, vy) {
    if (!active) return;
    if (vy >= VIEW_H - 18) {
      if (vx < 44) selectedShape = 0;
      else if (vx < 88) selectedShape = 1;
      else if (vx < 132) selectedShape = 2;
      else if (vx < 176) selectedShape = 3;
      else if (vx < 216) selectedShape = 4;
      else finishGame();
      return;
    }
    if (phase === "play") {
      launchRocket(vx, vy, selectedShape);
      if (launched >= 100) {
        phase = "finale"; phaseT = 0;
        spawnBurst(86, 34, "heart");
        spawnBurst(170, 34, "heart");
        spawnBurst(128, 22, "willow");
      }
    } else if (phase === "done") {
      finishGame();
    }
  }

  function update(dt) {
    if (!active) return;
    phaseT += dt;
    if (cheerPulse > 0) cheerPulse = Math.max(0, cheerPulse - dt * 1.4);

    if (phase === "countdown") {
      const left = Math.ceil(5.0 - phaseT);
      if (left < lastCount && left >= 1) {
        lastCount = left;
        if (audio && audio.clockChime) audio.clockChime(0.85);
      }
      if (phaseT >= 5.2) {
        phase = "play"; phaseT = 0;
        if (audio && audio.clockChime) audio.clockChime(1.1);
        spawnBurst(68, 32, "chrys");
        spawnBurst(188, 32, "heart");
        spawnBurst(128, 22, "willow");
      }
    } else if (phase === "finale") {
      if (phaseT > 0.65 && phaseT < 0.72) { spawnBurst(54, 38, "star"); spawnBurst(202, 38, "snowflake"); }
      if (phaseT > 1.4 && phaseT < 1.47) { spawnBurst(100, 26, "chrys"); spawnBurst(156, 26, "willow"); }
      if (phaseT > 2.15 && phaseT < 2.22) { spawnBurst(128, 28, "heart"); }
      if (phaseT >= 3.8) { phase = "done"; phaseT = 0; }
    } else if (phase === "done" && phaseT >= 2.2) {
      finishGame();
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.t += dt;
      const f = Math.min(1, r.t / r.dur);
      const ease = 1 - Math.pow(1 - f, 2);
      r.x = r.sx + (r.tx - r.sx) * ease;
      r.y = r.sy + (r.ty - r.sy) * ease;
      pushSpark(r.x, r.y + 2, (Math.random() - 0.5) * 12, 10 + Math.random() * 10, PAL.gold, 0.34, 0.92, 12, false, false, false);
      if (f >= 1) {
        spawnBurst(r.tx, r.ty, r.shape);
        rockets.splice(i, 1);
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      if (p.trail) {
        p.hist.push([p.x, p.y]);
        if (p.hist.length > 5) p.hist.shift();
      }
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy = p.vy * Math.pow(p.drag, dt * 60) + p.grav * dt;
      p.life -= dt;
      if (p.life <= 0) sparks.splice(i, 1);
    }
    for (let i = flashes.length - 1; i >= 0; i--) {
      flashes[i].life -= dt;
      if (flashes[i].life <= 0) flashes.splice(i, 1);
    }
  }

  function draw(R, ctx, t) {
    if (!active) return;
    const { spx, drawSoftGlow } = R;

    // 1. Rich Multi-Band Starry Winter Sky + Multi-Layer Northern Lights + Crescent Moon + Firework Sky Flashes
    const skyCols = ["#030712", "#071024", "#0c1938", "#12244d", "#1a3160"];
    for (let i = 0; i < skyCols.length; i++) spx(0, i * 22, VIEW_W, 24, skyCols[i]);
    // Shimmering 3-tone Northern Lights curtains
    for (let x = 0; x < VIEW_W; x += 2) {
      const ay = Math.floor(13 + Math.sin(x * 0.028 + t * 0.7) * 6);
      spx(x, ay - 3, 2, 5, "rgba(150, 110, 240, 0.10)");
      spx(x, ay, 2, 11, "rgba(68, 224, 178, 0.15)");
      spx(x, ay + 2, 2, 5, "rgba(145, 250, 215, 0.20)");
    }
    for (const st of stars) {
      const tw = Math.sin(t * 2.6 + st.phase);
      if (tw > -0.25) spx(st.x, st.y, 1, 1, st.bright && tw > 0.4 ? PAL.gold : "#e8f2ff");
    }
    // Glowing Crescent Moon top-right
    drawSoftGlow(226, 18, 16, "rgba(255, 236, 175, 0.22)", true);
    spx(222, 13, 7, 9, "#fff4cc"); spx(221, 15, 9, 5, "#fff4cc");
    spx(225, 14, 5, 7, "#071024");

    // Intense Firework Sky Flashes illuminating clouds & night air!
    for (const fl of flashes) {
      const frac = fl.life / fl.maxLife;
      drawSoftGlow(fl.x, fl.y, 46, `rgba(255, 236, 170, ${(frac * 0.30).toFixed(2)})`, true);
      drawSoftGlow(fl.x, fl.y, 24, `rgba(255, 255, 255, ${(frac * 0.22).toFixed(2)})`, true);
    }

    // 2. Layered Moonlit Snow-Capped Alps + Distant Pine Forest Silhouette!
    const peaks = [
      { cx: 18, w: 68, h: 38 }, { cx: 68, w: 76, h: 48 }, { cx: 128, w: 86, h: 52 },
      { cx: 188, w: 76, h: 46 }, { cx: 240, w: 66, h: 40 },
    ];
    for (const pk of peaks) {
      for (let r = 0; r < pk.h; r++) {
        const w = Math.max(2, Math.round((r / pk.h) * pk.w));
        spx(pk.cx - Math.floor(w / 2), 108 - pk.h + r, w, 1, "#11203d");
        if (r < pk.h * 0.38) spx(pk.cx - Math.floor(w / 2), 108 - pk.h + r, Math.max(1, Math.floor(w * 0.38)), 1, "#6c8db8");
        if (r < pk.h * 0.18) spx(pk.cx - Math.floor(w / 2), 108 - pk.h + r, Math.max(1, Math.floor(w * 0.24)), 1, "#cfe4fa");
      }
    }
    // Distant dark evergreen forest treeline along the foothills
    for (let fx = 0; fx < VIEW_W; fx += 7) {
      const fh = 8 + ((fx * 13) % 7);
      for (let r = 0; r < fh; r++) {
        const hw = Math.max(1, Math.round((r / fh) * 4));
        spx(fx - hw, 108 - fh + r, hw * 2, 1, "#0b2429");
      }
    }

    // Detailed Alpine Market Chalets with chimneys, rising smoke, roof garlands, wreaths & glowing mullioned windows!
    for (const [cx, wall, roof] of [[4, "#592b33", "#243b61"], [40, "#613826", "#7a1d2e"], [186, "#592b33", "#7a1d2e"], [222, "#2a4559", "#243b61"]]) {
      // Chimney + curly smoke
      spx(cx + 21, 77, 4, 8, "#6e352e"); spx(cx + 20, 76, 6, 2, "#e8f4ff");
      const smy = 73 - (Math.floor(t * 6 + cx) % 9);
      spx(cx + 22 + Math.round(Math.sin(t * 2 + cx)), smy, 2, 2, "rgba(215, 232, 255, 0.35)");
      // Cabin body + timber beams
      spx(cx, 87, 30, 23, "#241418"); spx(cx + 1, 88, 28, 21, wall);
      spx(cx + 2, 88, 2, 21, "#3a2018"); spx(cx + 26, 88, 2, 21, "#3a2018");
      // Snow-capped steep gable roof + eaves fairy lights
      for (let r = 0; r < 10; r++) spx(cx - 2 + r * 2, 87 - r, 34 - r * 4, 2, r >= 8 ? "#e8f4ff" : roof);
      spx(cx - 3, 86, 36, 2, "#ffffff");
      for (let lx = cx; lx <= cx + 28; lx += 5) spx(lx, 88, 2, 1, ((lx + Math.floor(t * 3)) % 2 === 0) ? PAL.gold : "#ff637d");
      // Christmas wreath under gable + warm glowing mullioned windows
      spx(cx + 13, 89, 4, 4, "#15573e"); spx(cx + 14, 89, 2, 1, "#d92b44");
      for (const wx of [cx + 5, cx + 18]) {
        spx(wx, 94, 7, 8, PAL.ink); spx(wx + 1, 95, 5, 6, "#ffd26b"); spx(wx + 1, 95, 5, 2, "#fff5cc");
        spx(wx + 3, 95, 1, 6, "#6e3e24"); spx(wx + 1, 98, 5, 1, "#6e3e24");
      }
      drawSoftGlow(cx + 15, 98, 12, "rgba(255, 214, 120, 0.24)", true);
    }

    // 3. REAL FESTIVE SQUARE FOREGROUND: Snowy Cobblestones, Firework Snow Glow, Garlands, Braziers, Tables & Giant Tree!
    spx(0, 108, VIEW_W, 18, "#d4e6f8"); spx(0, 108, VIEW_W, 2, "#ffffff");
    // Subtle cobblestone flecks & colorful firework reflections shimmering on the snow!
    for (let cx = 6; cx < VIEW_W; cx += 14) spx(cx, 114 + (cx % 3) * 2, 5, 1, "#b8d2ec");
    for (const fl of flashes) {
      const frac = fl.life / fl.maxLife;
      drawSoftGlow(fl.x, 114, 34, `rgba(255, 224, 150, ${(frac * 0.26).toFixed(2)})`, true);
    }

    // Ornate Victorian Lampposts with wreaths + swooping pennant garlands & glowing bulbs!
    for (const lx of [34, 82, 174, 222]) {
      spx(lx, 83, 2, 27, "#1c263b"); spx(lx - 1, 94, 4, 3, "#15573e"); spx(lx, 96, 2, 1, "#d92b44");
      spx(lx - 1, 79, 4, 4, "#ffd570"); spx(lx - 2, 77, 6, 2, "#e8f4ff");
      drawSoftGlow(lx + 1, 81, 10, "rgba(255, 214, 120, 0.30)", true);
    }
    for (const [x1, x2] of [[34, 82], [82, 128], [128, 174], [174, 222]]) {
      const y1 = x1 === 128 ? 58 : 82, y2 = x2 === 128 ? 58 : 82;
      const steps = Math.max(8, Math.floor(Math.abs(x2 - x1) / 4));
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const gx = Math.round(x1 + (x2 - x1) * f);
        const gy = Math.round(y1 + (y2 - y1) * f + Math.sin(f * Math.PI) * 6);
        spx(gx, gy, 3, 1, "#2a2033");
        if (i > 0 && i < steps) {
          const cols = [PAL.gold, "#ff5972", "#6be0ff", "#9ef09e"];
          spx(gx, gy + 1, 2, 2, cols[(i + Math.floor(t * 2.5)) % cols.length]);
        }
      }
    }

    // Crimson-and-gold banquet tables with candelabras & crackling fire braziers!
    for (const tx of [44, 180]) {
      spx(tx, 108, 32, 8, "#8c1b2e"); spx(tx, 108, 32, 3, "#b82840"); spx(tx, 115, 32, 1, PAL.gold);
      spx(tx + 4, 104, 4, 4, PAL.gold); spx(tx + 12, 103, 7, 5, "#fff5e6"); spx(tx + 22, 105, 6, 3, "#ff8b24");
      drawSoftGlow(tx + 16, 106, 10, "rgba(255, 218, 128, 0.22)", true);
    }
    for (const bx of [90, 166]) {
      spx(bx - 3, 107, 6, 5, "#232a3d");
      spx(bx - 2, 102, 4, 5, Math.sin(t * 14 + bx) > 0 ? "#ff8824" : "#ffbb36");
      spx(bx - 1, 103, 2, 3, "#fff2b3");
      drawSoftGlow(bx, 105, 11, "rgba(255, 180, 85, 0.34)", true);
    }

    // Lush Organic Feathered Giant Christmas Tree with Spiral Golden Ribbon, Ornaments, Bows & 3D Gifts (cx = 128)!
    for (let dy = 0; dy < 56; dy++) {
      const f = dy / 55;
      const wave = Math.sin(dy * 0.52) * (1.3 + f * 2.4);
      const hw = Math.max(1, Math.round(1 + Math.pow(f, 0.92) * 28 + wave));
      const y = 57 + dy;
      spx(128 - hw, y, hw * 2, 1, "#07241b");
      if (hw > 2) spx(128 - hw + 1, y, hw * 2 - 2, 1, dy % 6 < 2 ? "#1e7054" : "#124d3a");
      if (dy % 8 === 3 && hw > 4) spx(128 - hw + 2, y, Math.max(3, hw - 2), 1, "#dcebfa");
    }
    for (let s = 0; s < 4; s++) {
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const y = Math.round(63 + s * 12 + u * 8);
        if (y > 110) continue;
        const hw = Math.round(3 + ((y - 57) / 56) * 25);
        const x = Math.round(128 - hw + u * hw * 2);
        spx(x, y, 2, 1, PAL.gold);
        if (i % 3 === 0) spx(x, y + 1, 2, 2, ["#ff5972", "#6be0ff", "#fff4b8", PAL.gold][(i + s + Math.floor(t * 3)) % 4]);
      }
    }
    drawSoftGlow(128, 54, 14, "rgba(255, 232, 140, 0.48)", true);
    spx(127, 52, 3, 3, PAL.gold); spx(128, 48, 1, 11, PAL.cream); spx(123, 53, 11, 1, PAL.cream);
    // 3D Ribbon-wrapped gifts around tree base
    for (const [gx, gw, gh, gc, gr] of [[106, 8, 5, "#c93448", PAL.gold], [115, 7, 4, "#2a6cb8", "#fff2dc"], [132, 9, 5, "#1e7a56", PAL.gold], [142, 7, 4, "#d9942b", "#c93448"]]) {
      spx(gx, 115 - gh, gw, gh, gc); spx(gx + Math.floor(gw / 2), 115 - gh, 1, gh, gr);
    }

    // Joyful silhouettes of our friends cheering & raising arms whenever fireworks burst!
    for (const fx of [16, 28, 60, 74, 100, 156, 184, 198, 226, 240]) {
      const hop = Math.round(Math.abs(Math.sin(t * (5 + cheerPulse * 4) + fx * 0.12)) * -(2 + cheerPulse * 2));
      spx(fx - 2, 116 + hop, 5, 6, "#141b30"); spx(fx - 1, 113 + hop, 3, 3, "#1f2a4a");
      if (cheerPulse > 0.25) { spx(fx - 4, 114 + hop, 2, 3, "#141b30"); spx(fx + 3, 114 + hop, 2, 3, "#141b30"); }
    }

    // 4. Rising Rocket Comets & Powerful Multi-Point Trailing Firework Sparks + Crackling Glitter!
    for (const r of rockets) {
      spx(Math.floor(r.x) - 1, Math.floor(r.y) - 2, 2, 4, "#ffffff");
      drawSoftGlow(r.x, r.y, 7, "rgba(255, 232, 145, 0.55)", true);
    }
    for (const p of sparks) {
      const frac = p.life / p.maxLife;
      // Draw 4-point fading comet trail behind spark!
      if (p.trail && p.hist.length > 1) {
        for (let hi = 0; hi < p.hist.length; hi++) {
          const [hx, hy] = p.hist[hi];
          const ha = ((hi + 1) / p.hist.length) * frac * 0.65;
          if (ha > 0.1) spx(Math.floor(hx), Math.floor(hy), 1, 1, `rgba(255, 238, 195, ${ha.toFixed(2)})`);
        }
      }
      // Crackling sparkling glitter twinkle at end of life!
      if (p.crackle && frac < 0.35 && Math.sin(t * 48 + p.x) < 0) continue;
      const sz = (p.big && frac > 0.35) || frac > 0.65 ? 2 : 1;
      spx(Math.floor(p.x), Math.floor(p.y), sz, sz, p.crackle && frac < 0.3 ? "#ffffff" : p.col);
    }

    // 5. Crisp 1-Bit Pixel Bitmap Countdown / Title (ZERO blurry text!)
    if (phase === "countdown") {
      const left = Math.max(1, Math.ceil(5.0 - phaseT));
      drawPixelText(spx, "ДО 2027 ГОДА", VIEW_W / 2, 24, PAL.cream, { scale: 1 });
      drawPixelText(spx, String(left), VIEW_W / 2, 38, PAL.gold, { scale: 3 });
    } else if (phase === "play") {
      drawPixelText(spx, `САЛЮТ 2027 • ЗАЛПОВ: ${launched}/100`, VIEW_W / 2, 6, PAL.gold, { scale: 1 });
    } else {
      drawPixelText(spx, "С НОВЫМ 2027 ГОДОМ!", VIEW_W / 2, 14, PAL.gold, { scale: 2 });
    }

    // 6. Crisp Pixel-Art Bottom Shape Selector Toolbar (y = 126..144)
    spx(0, VIEW_H - 18, VIEW_W, 18, "#0c1224");
    spx(0, VIEW_H - 18, VIEW_W, 1, PAL.gold);
    for (let i = 0; i < 5; i++) {
      const bx = 2 + i * 42;
      const sel = i === selectedShape;
      spx(bx, VIEW_H - 15, 40, 13, sel ? "#2b3f6b" : "#151f38");
      if (sel) { spx(bx, VIEW_H - 15, 40, 1, PAL.gold); spx(bx, VIEW_H - 3, 40, 1, PAL.gold); }
      drawPixelText(spx, String(i + 1), bx + 20, VIEW_H - 12, sel ? PAL.gold : SHAPES[i].col, { scale: 1 });
    }
    spx(214, VIEW_H - 15, 40, 13, "#6e1c2c");
    drawPixelText(spx, "ФИНАЛ", 234, VIEW_H - 12, PAL.cream, { scale: 1 });
  }

  return { start, stop, update, draw, handleKey, handleClick, setShape, launchRemoteRocket, finishFromRemote, getScore: () => launched, isActive: () => active };
}
