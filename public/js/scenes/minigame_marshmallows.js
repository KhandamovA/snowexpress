import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";

export function createMarshmallowMinigame({ audio, onScoreChange, onFinish }) {
  let active = false;
  let timeLeft = 45;
  let myScore = 0;
  let partnerScore = 0;
  let showPartnerScore = false;
  let spawnAcc = 0;
  let steamAcc = 0;
  let imbirMsg = "";
  let imbirMsgT = 0;
  let imbirJumpT = 0;

  // Each player plays their own clean mug on their own screen!
  const mug = { x: 128, y: 112, bounceT: 0, shakeT: 0, foam: 0, trim: PAL.berry1 };
  const items = [];
  const pops = [];
  const fx = [];

  function start(isSolo, activeIdx = 0) {
    showPartnerScore = !isSolo;
    active = true;
    timeLeft = 45;
    myScore = 0;
    partnerScore = 0;
    spawnAcc = 0.25;
    imbirMsg = "Лови зефирки, корицу и звёздочки!";
    imbirMsgT = 2.8;
    imbirJumpT = 0;
    mug.x = 128; mug.bounceT = 0; mug.shakeT = 0; mug.foam = 0;
    mug.trim = activeIdx === 0 ? PAL.mustard1 : PAL.berry1;
    items.length = 0;
    pops.length = 0;
    fx.length = 0;
    if (onScoreChange) onScoreChange(0, false);
    if (audio) audio.chime(523.25, 0.2);
  }

  function stop() {
    active = false;
    items.length = 0;
    pops.length = 0;
    fx.length = 0;
  }

  function setPartnerScore(val) {
    partnerScore = Number(val) || 0;
  }

  function isActive() { return active; }

  function spawnItem() {
    const r = Math.random();
    let kind = "mallow", pts = 1, vy = 30 + Math.random() * 18;
    if (r < 0.48) { kind = "mallow"; pts = 1; }
    else if (r < 0.72) { kind = "cinnamon"; pts = 2; vy += 6; }
    else if (r < 0.87) { kind = "star"; pts = 3; vy += 9; }
    else if (r < 0.94) { kind = "button"; pts = -1; vy += 8; }
    else { kind = "pepper"; pts = -1; vy += 10; }

    items.push({
      kind, pts,
      x: 24 + Math.random() * (VIEW_W - 48),
      y: -8,
      vy,
      swayPhase: Math.random() * 6.28,
      swayAmp: kind === "mallow" ? 14 : 7,
    });
  }

  function spawnSplash(x, y, col, count = 8) {
    for (let i = 0; i < count; i++) {
      const a = -Math.PI * Math.random();
      const sp = 16 + Math.random() * 28;
      fx.push({ kind: "spark", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 8, life: 0.45 + Math.random() * 0.25, col });
    }
  }

  function update(dt, keys, mouseVx, useMouse) {
    if (!active) return;

    timeLeft = Math.max(0, timeLeft - dt);
    if (imbirMsgT > 0) imbirMsgT = Math.max(0, imbirMsgT - dt);
    if (imbirJumpT > 0) imbirJumpT = Math.max(0, imbirJumpT - dt);
    if (mug.bounceT > 0) mug.bounceT = Math.max(0, mug.bounceT - dt);
    if (mug.shakeT > 0) mug.shakeT = Math.max(0, mug.shakeT - dt);

    if (timeLeft <= 0) {
      active = false;
      if (onScoreChange) onScoreChange(myScore, true);
      if (audio) {
        audio.chime(523.25, 0.16);
        setTimeout(() => audio.chime(659.25, 0.18), 110);
        setTimeout(() => audio.chime(783.99, 0.28), 220);
      }
      if (onFinish) onFinish(myScore, partnerScore, showPartnerScore);
      return;
    }

    // Smooth mug control via A/D, Arrows, OR active mouse movement (keyboard release NEVER snaps back to idle cursor!)
    let dir = 0;
    if (keys["a"] || keys["ф"] || keys["arrowleft"]) dir -= 1;
    if (keys["d"] || keys["в"] || keys["arrowright"]) dir += 1;
    const mouseMoved = typeof mouseVx === "number" && mug._lastMouseVx !== null && Math.abs(mouseVx - mug._lastMouseVx) > 0.6;
    if (typeof mouseVx === "number") mug._lastMouseVx = mouseVx;
    if (dir !== 0) {
      mug._mouseDriving = false;
      mug.x += dir * 145 * dt;
    } else {
      if (useMouse && mouseMoved) mug._mouseDriving = true;
      if (mug._mouseDriving && useMouse && typeof mouseVx === "number") {
        const diff = mouseVx - mug.x;
        if (Math.abs(diff) > 1.2) mug.x += diff * Math.min(1, dt * 12);
      }
    }
    mug.x = Math.max(22, Math.min(VIEW_W - 22, mug.x));

    // Warm steam rising from mug
    steamAcc += dt;
    if (steamAcc > 0.28) {
      steamAcc = 0;
      fx.push({ kind: "steam", x: mug.x + (Math.random() * 10 - 5), y: mug.y - 4, vx: (Math.random() - 0.5) * 4, vy: -11, life: 0.9, col: PAL.cream });
    }

    // Spawn falling sweets
    spawnAcc -= dt;
    if (spawnAcc <= 0) {
      spawnItem();
      spawnAcc = Math.max(0.38, 0.72 - (45 - timeLeft) * 0.007);
    }

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.vy * dt;
      it.swayPhase += dt * 3.0;
      const drawX = it.x + Math.sin(it.swayPhase) * (it.swayAmp * 0.16);

      if (it.kind === "star" && Math.random() < 0.22) {
        fx.push({ kind: "dust", x: drawX, y: it.y - 2, vx: 0, vy: -4, life: 0.35, col: PAL.gold });
      }

      if (Math.abs(drawX - mug.x) < 14 && it.y >= mug.y - 4 && it.y <= mug.y + 8) {
        if (it.pts > 0) {
          myScore += it.pts;
          mug.foam = Math.min(7, mug.foam + 0.55);
          mug.bounceT = 0.22;
          imbirJumpT = it.pts >= 3 ? 0.5 : 0.2;
          if (onScoreChange) onScoreChange(myScore, false);
          if (audio) audio.chime(523.25 + it.pts * 110, 0.13);
          spawnSplash(mug.x, mug.y, it.pts >= 3 ? PAL.gold : PAL.cream, it.pts >= 3 ? 12 : 7);
          pops.push({ x: mug.x, y: mug.y - 10, text: "+" + it.pts, col: it.pts >= 3 ? PAL.gold : PAL.cream, life: 0.85 });
          if (it.kind === "star") { imbirMsg = "Ого! Пряничная звёздочка! +3"; imbirMsgT = 1.6; }
        } else {
          myScore = Math.max(0, myScore - 1);
          mug.shakeT = 0.45;
          if (onScoreChange) onScoreChange(myScore, false);
          if (audio) audio.chime(246.94, 0.18);
          spawnSplash(mug.x, mug.y, PAL.berry2, 8);
          pops.push({ x: mug.x, y: mug.y - 10, text: it.kind === "pepper" ? "АПЧХИ!" : "ОЙ!", col: PAL.berry2, life: 0.9 });
          imbirMsg = it.kind === "pepper" ? "Апчхи! Щепотка перца попала!" : "Ой, это же пуговица от колпака!";
          imbirMsgT = 2.0;
        }
        items.splice(i, 1);
        continue;
      }
      if (it.y > VIEW_H + 8) items.splice(i, 1);
    }

    for (let i = pops.length - 1; i >= 0; i--) {
      pops[i].y -= 18 * dt; pops[i].life -= dt;
      if (pops[i].life <= 0) pops.splice(i, 1);
    }
    for (let i = fx.length - 1; i >= 0; i--) {
      const p = fx[i];
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.kind === "spark") p.vy += 58 * dt;
      p.life -= dt;
      if (p.life <= 0) fx.splice(i, 1);
    }
  }

  function drawImbirCheering(R, x, y, t) {
    const { drawMatrix } = R;
    const jmp = imbirJumpT > 0 ? -Math.round(Math.sin((imbirJumpT / 0.5) * Math.PI) * 5) : (Math.sin(t * 3.2) > 0.65 ? -1 : 0);
    // EXACT 1-to-1 Gingerbread Baker Imbir from ch1_bakery.js!
    const mat = [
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
    drawMatrix(mat, x - 11, y - 11 + jmp, {
      k: PAL.ink, w: PAL.cream, s: PAL.snowCrisp, c: PAL.mustard1, p: PAL.blush
    });
  }

  function drawItem(R, it) {
    const { spx, drawSoftGlow } = R;
    const x = Math.floor(it.x + Math.sin(it.swayPhase) * (it.swayAmp * 0.16));
    const y = Math.floor(it.y);
    if (it.kind === "mallow") {
      spx(x - 4, y - 3, 9, 7, PAL.ink);
      spx(x - 3, y - 2, 7, 5, PAL.cream);
      spx(x - 3, y + 1, 7, 2, PAL.snowCrisp);
      spx(x - 2, y - 1, 3, 1, "#ffffff");
    } else if (it.kind === "cinnamon") {
      spx(x - 5, y - 2, 11, 5, PAL.ink);
      spx(x - 4, y - 1, 9, 3, PAL.wood3);
      spx(x - 3, y, 7, 1, PAL.wood2);
      spx(x + 3, y - 1, 2, 3, PAL.wood4);
    } else if (it.kind === "star") {
      drawSoftGlow(x, y, 6, "rgba(255, 217, 120, 0.24)", true);
      spx(x - 1, y - 4, 3, 9, PAL.ink);
      spx(x - 4, y - 1, 9, 3, PAL.ink);
      spx(x - 3, y - 3, 7, 7, PAL.ink);
      spx(x, y - 3, 1, 7, PAL.gold);
      spx(x - 3, y, 7, 1, PAL.gold);
      spx(x - 2, y - 2, 5, 5, PAL.mustard1);
      spx(x - 1, y - 1, 3, 3, PAL.gold);
      spx(x, y, 1, 1, PAL.cream);
    } else if (it.kind === "button") {
      spx(x - 3, y - 3, 7, 7, PAL.ink);
      spx(x - 2, y - 2, 5, 5, PAL.snowMist);
      spx(x - 1, y - 1, 1, 1, PAL.ink);
      spx(x + 1, y + 1, 1, 1, PAL.ink);
    } else {
      spx(x - 3, y - 3, 7, 7, PAL.ink);
      spx(x - 2, y - 2, 5, 5, PAL.berry2);
      spx(x, y - 4, 2, 2, PAL.emerald2);
      spx(x - 1, y - 1, 2, 2, PAL.gold);
    }
  }

  function drawMug(spx, t) {
    const sh = mug.shakeT > 0 ? Math.round(Math.sin(t * 48) * 2) : 0;
    const squash = mug.bounceT > 0 ? 1 : 0;
    const x = Math.floor(mug.x) + sh;
    const y = Math.floor(mug.y) + squash;

    // Shadow on wooden counter
    spx(x - 12, 125, 25, 3, "rgba(25, 16, 24, 0.45)");
    // Handle
    spx(x + 11, y + 3, 5, 9, PAL.ink);
    spx(x + 11, y + 4, 4, 7, mug.trim);
    spx(x + 11, y + 5, 2, 5, PAL.wood2);
    // Big festive ceramic mug
    spx(x - 12, y, 24, 16 - squash, PAL.ink);
    spx(x - 11, y + 1, 22, 14 - squash, PAL.cream);
    spx(x - 11, y + 10 - squash, 22, 4, mug.trim);
    spx(x - 11, y + 10 - squash, 22, 1, PAL.gold);
    // Highlight stripe on left side of mug
    spx(x - 9, y + 4, 2, 5, "#ffffff");
    // Snowflake emblem on mug center
    spx(x, y + 5, 1, 5, PAL.gold);
    spx(x - 2, y + 7, 5, 1, PAL.gold);
    spx(x, y + 7, 1, 1, PAL.berry2);
    // Rich cocoa inside top rim
    spx(x - 10, y + 1, 20, 3, PAL.cocoa);
    // Growing marshmallow mountain as you catch sweets!
    const fH = Math.floor(mug.foam);
    if (fH > 0) {
      spx(x - 9, y - Math.min(4, fH), 18, Math.min(4, fH) + 1, PAL.cream);
      spx(x - 6, y - Math.min(5, fH) - 1, 12, 2, "#ffffff");
    }
  }

  function render(R, ctx, t) {
    if (!active) return;
    const { spx, drawSoftGlow } = R;

    // 1. Cozy Warm Fairytale Bakery Kitchen Backdrop (matching ch1_bakery.js!)
    spx(0, 0, VIEW_W, 122, "#3a2219");
    for (let x = 0; x < VIEW_W; x += 14) spx(x, 0, 1, 122, "#2c1812");
    for (let y = 24; y < 122; y += 16) spx(0, y, VIEW_W, 1, "#301a13");
    // Warm honey-wood wainscoting along lower back wall
    spx(0, 88, VIEW_W, 34, "#4f2f20"); spx(0, 88, VIEW_W, 2, "#73462f");

    // Frosted Snowy Bakery Window on upper right showing midnight blue sky & falling snow!
    spx(188, 28, 52, 42, "#26140f"); spx(190, 30, 48, 38, "#102145");
    spx(192, 34, 44, 5, "rgba(100, 232, 190, 0.22)");
    for (let i = 0; i < 10; i++) {
      const fx = 192 + ((i * 11 + Math.floor(t * 4)) % 44);
      const fy = 31 + ((i * 7 + Math.floor(t * 9)) % 34);
      spx(fx, fy, 1, 1, "#e8f4ff");
    }
    spx(190, 63, 48, 5, "#dcebfa"); // snow on sill
    spx(213, 30, 2, 38, "#3a2016"); spx(190, 48, 48, 2, "#3a2016");

    // AUTHENTIC CURVED TERRACOTTA BRICK BAKERY OVEN & CRACKLING HEARTH FIRE (left side, matching ch1_bakery.js!)
    spx(8, 46, 56, 76, "#241310");
    spx(10, 48, 52, 74, "#7a3b2c");
    // Staggered warm terracotta brick masonry pattern!
    for (let by = 50; by < 120; by += 6) {
      spx(10, by, 52, 1, "#4f241b");
      const off = (by % 12 === 0) ? 0 : 5;
      for (let bx = 12 + off; bx < 60; bx += 10) spx(bx, by, 1, 6, "#4f241b");
    }
    // Stone oven mantel shelf with glowing candle & copper kettle
    spx(6, 44, 60, 5, "#593524"); spx(6, 44, 60, 2, "#875338");
    spx(16, 36, 10, 8, "#c47d34"); spx(18, 34, 6, 2, PAL.gold); // copper kettle
    spx(46, 38, 3, 6, PAL.cream); spx(46, 35, 3, 3, PAL.gold);  // candle

    // Arched stone oven mouth with glowing wood logs & lively 3-tongue crackling hearth fire!
    for (let dx = -16; dx <= 16; dx++) {
      const arch = Math.round(Math.sqrt(Math.max(0, 1 - (dx / 16) ** 2)) * 12);
      spx(36 + dx, 84 - arch, 1, 24 + arch, "#1a0e0e");
      spx(36 + dx, 82 - arch, 1, 2, "#9e533e"); // brick arch voussoirs
    }
    // Exact 1-to-1 Bakery Hearth Fire from ch1_bakery.js: crossed wooden logs, pulsing embers, 4 tapered dancing flame tongues & rising sparks!
    const hFlk = Math.sin(t * 5.2) * 0.5 + Math.sin(t * 9.3) * 0.5;
    drawSoftGlow(36, 94, 28 + hFlk * 2.5, `rgba(240, 150, 62, ${(0.20 + hFlk * 0.035).toFixed(3)})`, true);
    spx(22, 103, 28, 5, PAL.ink);
    spx(24, 104, 14, 3, PAL.wood2);
    spx(34, 103, 14, 3, PAL.wood1);
    for (let ex = 25; ex < 47; ex += 4) {
      const glow = Math.sin(t * 6 + ex) > 0;
      spx(ex, 106, 2, 1, glow ? PAL.gold : PAL.berry2);
    }
    const tongues = [
      { cx: 27, baseH: 13, spd: 8.2, ph: 0.0 },
      { cx: 34, baseH: 20, spd: 6.7, ph: 1.4 },
      { cx: 40, baseH: 17, spd: 7.5, ph: 2.8 },
      { cx: 45, baseH: 11, spd: 9.1, ph: 4.1 },
    ];
    for (const f of tongues) {
      const h = Math.max(6, Math.round(f.baseH + Math.sin(t * f.spd + f.ph) * 3.2));
      const sway = Math.round(Math.sin(t * (f.spd * 0.7) + f.ph) * 1.4);
      for (let r = 0; r < h; r++) {
        const frac = r / h;
        const hw = Math.max(1, Math.round((1 - frac) * 4.2));
        const fx0 = f.cx + Math.round(sway * frac);
        const fy0 = 103 - r;
        spx(fx0 - hw, fy0, hw * 2, 1, PAL.tangerine);
        if (hw >= 2 && r < h - 2) spx(fx0 - hw + 1, fy0, (hw - 1) * 2, 1, PAL.gold);
        if (r < h * 0.48 && hw >= 2) spx(fx0 - 1, fy0, 2, 1, PAL.cream);
      }
    }
    for (let i = 0; i < 4; i++) {
      const spT = (t * 0.9 + i * 0.27) % 1;
      const sx = 28 + i * 5 + Math.round(Math.sin(t * 5 + i * 2) * 2);
      const sy = Math.floor(98 - spT * 20);
      if (sy > 74) spx(sx, sy, 1, 1, spT < 0.5 ? PAL.cream : PAL.gold);
    }

    // Wooden Bakery Shelves with Glass Cookie Jars, Hanging Pretzels & Spices (center)
    for (const sy of [48, 76]) {
      spx(72, sy, 108, 4, "#241310"); spx(73, sy + 1, 106, 2, "#7a4b2e");
    }
    const jarCols = ["#e8a048", "#c93448", "#ffd966", "#2aa67a", "#f2b880"];
    for (let i = 0; i < 5; i++) {
      const jx = 78 + i * 20;
      spx(jx, 37, 9, 11, PAL.ink); spx(jx + 1, 38, 7, 9, "#c4e4f7");
      spx(jx + 2, 40, 5, 6, jarCols[i]); spx(jx + 1, 36, 7, 2, "#8c5228"); // cork lid!
      // Tiny golden gingerbread cookies & pretzels on lower shelf
      spx(jx + 1, 69, 7, 7, "#c77438"); spx(jx + 2, 70, 5, 5, "#e8a048");
    }

    // Festive Evergreen & Dried-Orange Garland swooping across the bakery ceiling!
    for (let x = 6; x < VIEW_W - 6; x += 10) {
      const sag = Math.round(Math.sin(((x % 84) / 84) * Math.PI) * 5);
      spx(x, 19 + sag, 10, 3, "#165741");
      if (x % 20 === 6) { spx(x + 3, 22 + sag, 4, 4, "#ff8b24"); spx(x + 4, 23 + sag, 2, 2, "#ffd966"); }
      else spx(x + 4, 22 + sag, 2, 2, (Math.floor(t * 3) + x) % 2 === 0 ? PAL.gold : "#ff637d");
    }
    for (const lx of [96, 166]) {
      drawSoftGlow(lx, 32, 16, "rgba(255, 220, 125, 0.16)", true);
      spx(lx, 17, 1, 11, PAL.ink); spx(lx - 4, 28, 9, 4, "#b87e24"); spx(lx - 2, 32, 5, 3, PAL.gold);
    }

    // Cheering Baker Imbir behind the counter!
    drawImbirCheering(R, 224, 108, t);

    // Warm wooden counter at bottom
    spx(0, 120, VIEW_W, 24, PAL.ink);
    spx(0, 122, VIEW_W, 22, PAL.wood2);
    spx(0, 122, VIEW_W, 3, PAL.wood4);
    for (let x = 0; x < VIEW_W; x += 24) spx(x, 125, 1, 19, PAL.wood1);

    // Particles (steam, sparkles)
    for (const p of fx) {
      if (p.kind === "steam") spx(p.x, p.y, 2, 2, "rgba(255,245,220,0.45)");
      else spx(p.x, p.y, 2, 2, p.col);
    }

    // Falling sweets & funny items
    for (const it of items) drawItem(R, it);

    // Player's own mug
    drawMug(spx, t);

    // Crisp pixel-art Top Scoreboard (own score + partner's live score in co-op!)
    spx(4, 3, 248, 15, "rgba(28, 17, 24, 0.90)");
    spx(4, 3, 248, 1, PAL.gold);
    spx(4, 17, 248, 1, PAL.wood3);
    spx(4, 3, 1, 15, PAL.wood3);
    spx(251, 3, 1, 15, PAL.wood3);

    ctx.font = "8px 'Tiny5', monospace";
    ctx.fillStyle = PAL.gold;
    ctx.fillText(`ЛОВИ ЗЕФИРКУ • ${Math.ceil(timeLeft)}с`, 10, 13);
    ctx.fillStyle = PAL.cream;
    if (showPartnerScore) {
      ctx.fillText(`ТЫ: ${myScore}`, 148, 13);
      ctx.fillStyle = "#f7b2a6";
      ctx.fillText(`ДРУГ: ${partnerScore}`, 194, 13);
    } else {
      ctx.fillText(`СЧЁТ: ${myScore}`, 190, 13);
    }

    // Baker Imbir's live cheerful comment bar at bottom
    if (imbirMsgT > 0 && imbirMsg) {
      spx(16, 129, 224, 12, "rgba(25, 16, 24, 0.80)");
      spx(16, 129, 224, 1, PAL.wood3);
      ctx.font = "7px 'Tiny5', monospace";
      ctx.fillStyle = PAL.gold;
      ctx.fillText(imbirMsg.slice(0, 44), 22, 137);
    }

    // Floating +1 / +2 / +3 popups
    ctx.font = "8px 'Tiny5', monospace";
    for (const p of pops) {
      ctx.fillStyle = p.col;
      ctx.fillText(p.text, Math.floor(p.x) - 6, Math.floor(p.y));
    }
  }

  return { start, stop, setPartnerScore, isActive, update, render };
}
