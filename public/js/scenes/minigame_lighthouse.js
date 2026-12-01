import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";

// Redesigned Cooperative Minigame: "Зажги Снежный маяк"
// Crystal-clear, smooth, NEVER auto-completes! Player actively catches orbiting aurora fireflies
// by pressing Space/E near them (or clicking them, or pulsing the golden thread between both players)!
export function createLighthouseMinigame({ audio, onProgressSync, onFinish }) {
  const TARGET_COUNT = 100;
  let active = false;
  let collected = 0;
  let finishWave = 0;
  let pulseWave = 0;
  let pulseX = 128, pulseY = 104;
  let msg = "";
  let msgT = 0;
  let soloCompanion = false;

  const wisps = [];
  const fx = [];
  const domePlayers = [
    { id: 0, x: 74,  y: 134, dir: 1,  moving: false, walkT: 0, coat: "mustard", scarf: "berry",   hat: "none", hair: "short", blinkT: 2.0 },
    { id: 1, x: 182, y: 134, dir: -1, moving: false, walkT: 0, coat: "berry",   scarf: "mustard", hat: "none", hair: "bob",   blinkT: 3.1 },
  ];

  function spawnWisp(index = 0) {
    const kinds = [
      { col: PAL.gold,         glow: "rgba(255, 224, 120, 0.28)" },
      { col: PAL.auroraTeal,   glow: "rgba(56, 200, 216, 0.28)"  },
      { col: PAL.auroraViolet, glow: "rgba(176, 114, 248, 0.30)" },
    ];
    const k = kinds[index % kinds.length];
    const side = (index % 2 === 0) ? 0 : 1;
    const baseX = side === 0 ? (34 + Math.random() * 58) : (164 + Math.random() * 58);
    const baseY = 46 + Math.random() * 44;
    wisps.push({
      x: baseX, y: baseY,
      baseX, baseY,
      rx: 14 + Math.random() * 14,
      ry: 8 + Math.random() * 10,
      spd: 1.1 + Math.random() * 0.7,
      phase: Math.random() * 6.28,
      caught: false,
      trail: [],
      ...k,
    });
  }

  function start(isSolo, realPlayers) {
    active = true;
    soloCompanion = isSolo;
    collected = 0;
    finishWave = 0;
    pulseWave = 0;
    msg = "";
    msgT = 5.5;
    wisps.length = 0;
    fx.length = 0;

    for (let i = 0; i < 2; i++) {
      if (realPlayers && realPlayers[i]) {
        domePlayers[i].coat = realPlayers[i].coat;
        domePlayers[i].scarf = realPlayers[i].scarf;
        domePlayers[i].hat = realPlayers[i].hat;
        domePlayers[i].hair = realPlayers[i].hair;
      }
      domePlayers[i].x = i === 0 ? 70 : 186;
      domePlayers[i].y = 134;
      domePlayers[i].dir = i === 0 ? 1 : -1;
    }

    for (let i = 0; i < 12; i++) spawnWisp(i);
    if (audio) audio.auroraChime();
  }

  function stop() {
    active = false;
    wisps.length = 0;
    fx.length = 0;
  }

  function isActive() { return active; }

  function setPartnerPos(slot, x, y, dir, moving) {
    if (slot < 0 || slot > 1) return;
    domePlayers[slot].x = Math.max(24, Math.min(VIEW_W - 24, Number(x) || domePlayers[slot].x));
    domePlayers[slot].y = Math.max(129, Math.min(140, Number(y) || 134));
    domePlayers[slot].dir = dir === -1 ? -1 : 1;
    domePlayers[slot].moving = Boolean(moving);
    if (moving) domePlayers[slot].walkT += 0.55;
  }

  function setExternalCharge(val) {
    collected = Math.max(collected, Math.min(TARGET_COUNT, Number(val) || 0));
    if (active && collected >= TARGET_COUNT && finishWave === 0) {
      finishWave = 0.01;
      if (audio) audio.auroraChime();
      spawnBurst(128, 69, PAL.gold, 36);
      spawnBurst(128, 69, PAL.auroraGreen, 24);
      msg = "Снежный маяк зажёгся! Туман внизу рассеивается!";
      msgT = 3.0;
    }
  }

  function spawnBurst(x, y, col, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 14 + Math.random() * 30;
      fx.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, col, life: 0.45 + Math.random() * 0.3 });
    }
  }

  function distToSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    if (len2 < 0.001) return Math.hypot(px - ax, py - ay);
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  // Player actively presses Space/E to catch nearby wisps OR wisps touching the golden thread!
  function triggerPulse(activeIdx) {
    if (!active || finishWave > 0) return;
    const me = domePlayers[activeIdx];
    const p0 = domePlayers[0], p1 = domePlayers[1];
    const threadOn = Math.hypot(p0.x - p1.x, p0.y - p1.y) <= 150;

    pulseWave = 1.0;
    pulseX = me.x;
    pulseY = me.y - 18;
    let caughtNow = 0;

    for (const w of wisps) {
      if (w.caught) continue;
      const nearMe = Math.hypot(w.x - me.x, w.y - (me.y - 22)) < 54;
      const onThread = threadOn && distToSegment(w.x, w.y, p0.x, p0.y - 16, p1.x, p1.y - 16) < 28;
      if (nearMe || onThread) {
        w.caught = true;
        caughtNow++;
        spawnBurst(w.x, w.y, w.col, 10);
      }
    }

    if (caughtNow > 0) {
      if (audio) audio.crystalBell();
      msg = caughtNow >= 2 ? "Отлично! Золотая нить поймала сразу несколько огоньков ✨" : "Огонёк летит к линзе маяка! ✨";
      msgT = 2.0;
    } else {
      if (audio) audio.chime(440, 0.1);
      msg = "";
      msgT = 1.8;
    }
  }

  // Click directly on any orbiting wisp to catch & send it gracefully to the lens!
  function handleClick(vx, vy, activeIdx) {
    if (!active || finishWave > 0) return;
    let hit = false;
    for (const w of wisps) {
      if (w.caught) continue;
      if (Math.hypot(vx - w.x, vy - w.y) < 22) {
        w.caught = true;
        hit = true;
        spawnBurst(w.x, w.y, w.col, 12);
        if (audio) audio.crystalBell();
        msg = "Огонёк направлен в хрустальную линзу! ✨";
        msgT = 1.8;
        break;
      }
    }
    if (!hit) triggerPulse(activeIdx);
  }

  function update(dt, keys, activeIdx, sendPartnerPos) {
    if (!active) return;

    if (msgT > 0) msgT = Math.max(0, msgT - dt);
    if (pulseWave > 0) pulseWave = Math.max(0, pulseWave - dt * 2.2);

    if (finishWave > 0) {
      finishWave += dt * 0.72;
      for (let i = fx.length - 1; i >= 0; i--) {
        fx[i].x += fx[i].vx * dt; fx[i].y += fx[i].vy * dt; fx[i].life -= dt;
        if (fx[i].life <= 0) fx.splice(i, 1);
      }
      if (finishWave >= 1.35) {
        active = false;
        if (onFinish) onFinish();
      }
      return;
    }

    const me = domePlayers[activeIdx];
    let dx = 0, dy = 0;
    if (keys["a"] || keys["ф"] || keys["arrowleft"]) dx -= 1;
    if (keys["d"] || keys["в"] || keys["arrowright"]) dx += 1;
    if (keys["w"] || keys["ц"] || keys["arrowup"]) dy -= 1;
    if (keys["s"] || keys["ы"] || keys["arrowdown"]) dy += 1;
    if (dx || dy) {
      const len = Math.hypot(dx, dy);
      me.x = Math.max(24, Math.min(VIEW_W - 24, me.x + (dx / len) * 84 * dt));
      me.y = Math.max(129, Math.min(140, me.y + (dy / len) * 32 * dt));
      if (dx) me.dir = dx > 0 ? 1 : -1;
      me.moving = true;
      me.walkT += dt * 9.5;
    } else {
      me.moving = false;
    }
    if (sendPartnerPos) sendPartnerPos(me);

    if (!soloCompanion) {
      const partner = domePlayers[1 - activeIdx];
      if (partner && partner.moving) partner.walkT += dt * 9.5;
    }

    // In solo mode, partner mirrors you gently at a helpful distance to stretch the golden thread — NEVER auto-catches!
    if (soloCompanion) {
      const comp = domePlayers[1 - activeIdx];
      const desiredX = Math.max(28, Math.min(VIEW_W - 28, me.x < 128 ? me.x + 86 : me.x - 86));
      const cdx = desiredX - comp.x;
      if (Math.abs(cdx) > 4) {
        comp.x += Math.sign(cdx) * 52 * dt;
        comp.dir = cdx > 0 ? 1 : -1;
        comp.moving = true;
        comp.walkT += dt * 8.2;
      } else {
        comp.moving = false;
      }
    }

    // Update orbiting & caught wisps (smooth comet tails!)
    const lensX = 128, lensY = 69;
    for (let i = wisps.length - 1; i >= 0; i--) {
      const w = wisps[i];
      w.phase += dt * w.spd;
      w.trail.push({ x: w.x, y: w.y });
      if (w.trail.length > 7) w.trail.shift();

      if (w.caught) {
        const tx = lensX - w.x, ty = lensY - w.y;
        const d = Math.max(1, Math.hypot(tx, ty));
        w.x += (tx / d) * 96 * dt;
        w.y += (ty / d) * 96 * dt;
        if (d < 9) {
          collected = Math.min(TARGET_COUNT, collected + 1);
          spawnBurst(lensX, lensY, w.col, 16);
          if (audio) audio.chime(587.33 + collected * 45, 0.22);
          if (onProgressSync) onProgressSync(collected);
          wisps.splice(i, 1);
          if (collected >= TARGET_COUNT) {
            finishWave = 0.01;
            if (audio) audio.auroraChime();
            spawnBurst(lensX, lensY, PAL.gold, 36);
            spawnBurst(lensX, lensY, PAL.auroraGreen, 24);
            msg = "Снежный маяк зажёгся!! Туман внизу рассеивается!";
            msgT = 3.0;
          } else {
            while (wisps.length < 11 && collected + wisps.length < TARGET_COUNT) spawnWisp(collected + wisps.length);
          }
          continue;
        }
      } else {
        // Gentle figure-8 / elliptical orbit — never drifts into the lens by itself!
        w.x = w.baseX + Math.cos(w.phase) * w.rx;
        w.y = w.baseY + Math.sin(w.phase * 1.4) * w.ry;
      }
    }

    for (let i = fx.length - 1; i >= 0; i--) {
      fx[i].x += fx[i].vx * dt; fx[i].y += fx[i].vy * dt; fx[i].life -= dt;
      if (fx[i].life <= 0) fx.splice(i, 1);
    }
  }

  function draw(R, ctx, t) {
    if (!active) return;
    const { spx, drawSoftGlow } = R;
    const pct = collected / TARGET_COUNT;

    // 1. Deep starry night sky + Silky 2px Shimmering Aurora Borealis!
    spx(0, 0, VIEW_W, 54, PAL.skyTop);
    spx(0, 54, VIEW_W, 46, PAL.skyMid);
    spx(0, 100, VIEW_W, 24, PAL.skyLow);
    for (let i = 0; i < 48; i++) {
      const sx = 6 + (((i * 73 + i * i * 11) >>> 0) % (VIEW_W - 12));
      const sy = 6 + (((i * 41 + i * i * 7) >>> 0) % 74);
      if (Math.sin(t * 2.4 + i) > -0.3) spx(sx, sy, 1, 1, i % 3 === 0 ? PAL.gold : PAL.snowCrisp);
    }
    // Vivid 2-layer silky northern lights + falling snow outside glass dome!
    for (let layer = 0; layer < 2; layer++) {
      for (let x = 2; x < VIEW_W - 2; x += 2) {
        const w = Math.sin(x * (0.024 + layer * 0.008) + t * (0.75 - layer * 1.1)) * 9 + Math.cos(x * 0.05 - t * 0.5) * 4;
        const by = Math.floor(54 + layer * 8 + w);
        const h = Math.floor(28 + Math.sin(x * 0.04 + t + layer) * 7);
        const a = (layer === 0 ? 0.46 : 0.32) + pct * 0.24;
        spx(x, by - 3, 2, 3, `rgba(128, 255, 206, ${Math.min(0.9, a * 1.25).toFixed(2)})`);
        spx(x, by - Math.floor(h * 0.5), 2, Math.floor(h * 0.5), `rgba(46, 238, 190, ${(a * 0.85).toFixed(2)})`);
        spx(x, by - h, 2, Math.floor(h * 0.4), `rgba(196, 110, 255, ${(a * 0.55).toFixed(2)})`);
      }
    }
    for (let i = 0; i < 48; i++) {
      const sx = ((i * 53 - Math.floor(t * (18 + (i % 4) * 6))) % VIEW_W + VIEW_W) % VIEW_W;
      const sy = ((i * 29 + Math.floor(t * (22 + (i % 3) * 8))) % 112);
      spx(sx, sy, i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1, i % 2 === 0 ? "#ffffff" : PAL.snowCrisp);
    }

    // Snowy distant alpine peaks
    for (let x = 0; x < VIEW_W; x += 3) {
      const mh = 18 + Math.round(Math.sin(x * 0.042) * 10 + Math.cos(x * 0.09) * 4);
      spx(x, 112 - mh, 3, mh + 12, PAL.pineMid);
      if (mh > 20) spx(x, 112 - mh, 3, 2, PAL.snowCrisp);
    }

    // 2. Grand Vaulted Brass & Glass Lantern Room Dome + Moonlit Sea Reflection + Ornate Iron Catwalk!
    // Crescent moon & gentle moonlit shimmer on distant sea
    drawSoftGlow(222, 22, 14, "rgba(255, 238, 175, 0.22)", true);
    spx(219, 18, 6, 8, "#fff4cc"); spx(221, 19, 4, 6, PAL.skyTop);
    // Vaulted dome ceiling cornice with brass rivets
    spx(0, 0, VIEW_W, 12, "#1c1318");
    spx(0, 10, VIEW_W, 2, "#8a6220");
    for (let rx = 8; rx < VIEW_W; rx += 16) spx(rx, 10, 2, 2, PAL.gold);
    // Arched brass glass mullions + delicate diagonal diamond lattice panes
    for (const mx of [12, 54, 96, 160, 202, 244]) {
      spx(mx - 1, 12, 4, 108, PAL.ink);
      spx(mx, 12, 2, 108, "#5c3e1e");
      spx(mx, 12, 1, 108, "#9c6d2c"); // brass highlight edge
      // Graceful arched spandrel corners under ceiling
      spx(mx - 6, 12, 14, 2, "#24181e");
      spx(mx - 4, 14, 10, 2, "#24181e");
      spx(mx - 2, 16, 6, 2, "#24181e");
      // Diagonal glass bracing glint
      for (let d = 0; d < 12; d += 3) spx(mx + 4 + d, 22 + d, 1, 1, "rgba(180, 230, 255, 0.22)");
    }
    // Warm brass wall sconces mounted on outer dome pillars!
    for (const sx of [12, 244]) {
      spx(sx - 2, 74, 6, 6, PAL.ink); spx(sx - 1, 75, 4, 4, PAL.gold); spx(sx, 76, 2, 2, "#fff8d6");
      drawSoftGlow(sx + 1, 77, 11, "rgba(255, 214, 120, 0.30)", true);
    }
    // Ornate wrought-iron gallery balustrade with brass top handrail
    spx(0, 100, VIEW_W, 3, PAL.ink); spx(0, 101, VIEW_W, 1, PAL.gold);
    spx(0, 110, VIEW_W, 2, "#2a354d");
    for (let rx = 10; rx < VIEW_W; rx += 12) {
      spx(rx, 103, 2, 16, "#1f293d");
      spx(rx + 5, 105, 2, 2, "#3a4c6e");
    }
    // Planked oak catwalk deck with brass trim
    spx(0, 118, VIEW_W, 26, PAL.ink);
    spx(0, 120, VIEW_W, 24, "#4f2f1e");
    spx(0, 120, VIEW_W, 2, "#9c6d2c");
    for (let fy = 126; fy < VIEW_H; fy += 6) spx(0, fy, VIEW_W, 1, "#382014");

    // 3. GRAND FACETED CRYSTAL FRESNEL LENS ON CLOCKWORK BRASS PEDESTAL WITH SPINNING GEARS!
    const lx = 128, ly = 66;
    const glowR = 18 + Math.floor(pct * 38);
    drawSoftGlow(lx, ly, glowR, `rgba(255, 224, 130, ${(0.22 + pct * 0.36).toFixed(2)})`, true);
    // Cast-iron & brass clockwork pedestal with visible spinning golden gears!
    spx(lx - 11, 90, 22, 30, PAL.ink);
    spx(lx - 10, 91, 20, 28, "#2a3245");
    spx(lx - 8, 93, 16, 24, "#3b465e");
    spx(lx - 15, 87, 30, 5, PAL.ink); spx(lx - 14, 88, 28, 3, PAL.gold); // brass turntable ring
    // Rotating clockwork gear inside pedestal window
    const gearPh = Math.floor(t * 6) % 2;
    spx(lx - 5, 99, 10, 10, "#1c2230");
    spx(lx - 3, 101, 6, 6, PAL.gold); spx(lx - 1, 103, 2, 2, "#1c2230");
    if (gearPh === 0) { spx(lx - 4, 103, 8, 2, PAL.gold); spx(lx - 1, 100, 2, 8, PAL.gold); }
    else { spx(lx - 4, 100, 2, 2, PAL.gold); spx(lx + 2, 100, 2, 2, PAL.gold); spx(lx - 4, 106, 2, 2, PAL.gold); spx(lx + 2, 106, 2, 2, PAL.gold); }
    // Brass finial crown & ventilation spire atop the Fresnel lens!
    spx(lx - 10, ly - 22, 20, 4, PAL.ink); spx(lx - 9, ly - 21, 18, 2, PAL.gold);
    spx(lx - 4, ly - 27, 8, 5, "#8a6220"); spx(lx - 1, ly - 32, 2, 6, PAL.gold);
    // Multi-prism faceted rounded crystal Fresnel lens with sparkling refractive highlights!
    for (let dy = -19; dy <= 19; dy++) {
      const f = Math.abs(dy) / 19;
      const hw = Math.max(5, Math.round(Math.sqrt(Math.max(0, 1 - f * f * 0.52)) * 14));
      spx(lx - hw - 1, ly + dy, (hw + 1) * 2, 1, PAL.ink);
      spx(lx - hw, ly + dy, hw * 2, 1, pct > 0.2 ? "#e89830" : "#5ea8d6");
      if (hw > 3) spx(lx - hw + 2, ly + dy, (hw - 2) * 2, 1, pct > 0.45 ? PAL.gold : "#9ee3ff");
      if (hw > 6 && Math.abs(dy) < 13) spx(lx - hw + 5, ly + dy, (hw - 5) * 2, 1, pct > 0.7 ? "#ffffff" : "#fff6d1");
    }
    // Concentric brass prism frames & central bullseye optic!
    for (const ry of [ly - 13, ly - 6, ly + 6, ly + 13]) spx(lx - 13, ry, 26, 1, "#7a521e");
    spx(lx - 5, ly - 5, 10, 10, PAL.gold); spx(lx - 3, ly - 3, 6, 6, "#ffffff");
    spx(lx - 1, ly - 18, 2, 36, "rgba(120, 80, 28, 0.55)");

    // 4. Shimmering Golden Thread between both players!
    const p0 = domePlayers[0], p1 = domePlayers[1];
    if (Math.hypot(p0.x - p1.x, p0.y - p1.y) <= 150) {
      const steps = 26;
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const tx = Math.round(p0.x + (p1.x - p0.x) * f);
        const sag = Math.sin(f * Math.PI) * 10 + Math.sin(t * 7 + f * 8) * 2;
        const ty = Math.round((p0.y - 16) + ((p1.y - 16) - (p0.y - 16)) * f + sag);
        spx(tx, ty, 2, 2, i % 3 === 0 ? "#ffffff" : PAL.gold);
      }
    }

    // Expanding warm catch-pulse ring when player presses Space/E!
    if (pulseWave > 0) {
      const r = Math.floor((1 - pulseWave) * 44) + 6;
      drawSoftGlow(pulseX, pulseY, r, `rgba(255, 232, 145, ${(pulseWave * 0.25).toFixed(2)})`, true);
    }

    // 5. Smooth Circular Comet-Tailed Aurora Fireflies (zero square blobs!)
    for (const w of wisps) {
      for (let ti = 0; ti < w.trail.length; ti++) {
        const tp = w.trail[ti];
        const a = ((ti + 1) / w.trail.length) * 0.45;
        drawSoftGlow(tp.x, tp.y, ti > 4 ? 2 : 1, `rgba(255, 245, 220, ${a.toFixed(2)})`, true);
      }
      drawSoftGlow(w.x, w.y, w.caught ? 8 : 6, w.glow, true);
      drawSoftGlow(w.x, w.y, 3, w.col, true);
      spx(w.x - 1, w.y - 1, 2, 2, "#ffffff");
    }

    // 6. Both Players on the catwalk
    const screenR = {
      px: spx,
      drawMatrix: (m, mx, my, mp, fl) => {
        const cols = m[0].length;
        for (let r = 0; r < m.length; r++) {
          for (let c = 0; c < cols; c++) {
            const ch = m[r][fl ? cols - 1 - c : c];
            if (mp[ch]) spx(mx + c, my + r, 1, 1, mp[ch]);
          }
        }
      },
    };
    drawPlayer(screenR, p0, t, 0);
    drawPlayer(screenR, p1, t, 0);

    for (const f of fx) spx(f.x, f.y, 2, 2, f.col);

    if (finishWave > 0) {
      const r = Math.floor(finishWave * 165);
      const a = Math.max(0, 0.55 * (1 - finishWave / 1.35));
      drawSoftGlow(lx, ly, r, `rgba(255, 240, 175, ${a.toFixed(3)})`, true);
    }

    // Clean top progress bar + clear prompt
    ctx.save();
    ctx.font = "8px 'Tiny5', monospace";
    ctx.textBaseline = "top";
    spx(18, 3, VIEW_W - 36, 12, "rgba(18, 12, 24, 0.82)");
    ctx.fillStyle = PAL.gold;
    ctx.fillText(`ОГОНЬКИ: ${collected}/${TARGET_COUNT}`, 24, 5);
    spx(110, 6, 118, 6, PAL.ink);
    spx(111, 7, Math.floor(116 * pct), 4, collected >= TARGET_COUNT ? "#ffffff" : PAL.auroraGreen);

    // Bottom hint bar removed for clean view!
    ctx.restore();
  }

  return { start, stop, isActive, triggerPulse, handleClick, setPartnerPos, setExternalCharge, update, draw };
}
