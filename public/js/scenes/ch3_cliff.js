import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";

// Secret Chapter 3 Mini-Location: «Утёс за перевалом • Старый подъёмник и Дверь Бу»
// Expanded 360px alpine cliff promontory with sheer abyssal drop-offs on both sides,
// wide lush snow-laden pines, a large detailed vintage gondola cabin, and Boo's Door!
export function createCh3CliffScene(getQuest) {
  const WORLD_W = 360;
  let doorActive = false;
  let doorPeekT = 0;
  const particles = [];

  const stars = Array.from({ length: 120 }, (_, i) => ({
    x: 4 + ((i * 53 + i * i * 7 + 11) % (WORLD_W - 8)),
    y: 3 + ((i * 29 + i * i * 5 + 7) % 68),
    phase: i * 0.71,
    tier: i % 9 === 0 ? 2 : (i % 3 === 0 ? 1 : 0),
  }));

  const snow = Array.from({ length: 96 }, (_, i) => ({
    x: (i * 37) % WORLD_W,
    y: (i * 23) % VIEW_H,
    vx: -7 - (i % 4) * 2.2,
    vy: 11 + (i % 3) * 4.0,
    sz: i % 8 === 0 ? 2 : 1,
    ph: i * 0.8,
  }));

  const spots = {
    cableCarBack: { x: 74,  y: 116, radius: 32 },
    doorConsole:  { x: 176, y: 116, radius: 24 },
    booDoor:      { x: 224, y: 116, radius: 28 },
    cliffEdge:    { x: 304, y: 116, radius: 26 },
  };

  function clampWalkable(x, y) {
    return {
      x: Math.max(40, Math.min(316, x)),
      y: Math.max(112, Math.min(121, y)),
    };
  }

  function getNearestSpot(p) {
    if (!p) return null;
    let best = null, bestD = Infinity;
    for (const [k, s] of Object.entries(spots)) {
      const d = Math.hypot(p.x - s.x, p.y - s.y);
      if (d <= s.radius && d < bestD) { best = k; bestD = d; }
    }
    return best;
  }

  function spawnBurst(x, y, col = PAL.gold, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 12 + Math.random() * 26;
      particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 12,
        col, life: 0.45 + Math.random() * 0.4,
      });
    }
  }

  function toggleDoorPower() {
    doorActive = !doorActive;
    spawnBurst(224, 52, doorActive ? "#ff384c" : PAL.ice1, 16);
    if (doorActive) spawnBurst(176, 92, PAL.gold, 10);
    return doorActive;
  }

  function triggerDoorPeek() {
    doorActive = true;
    doorPeekT = 3.2;
    spawnBurst(224, 86, "#ff99e6", 14);
    spawnBurst(224, 80, "#ffe87a", 12);
  }

  function isDoorActive() { return doorActive; }

  function onSnowballHit(sx, sy, audio) {
    if (sx >= 198 && sx <= 250 && sy >= 46 && sy <= 112) {
      spawnBurst(sx, sy, PAL.snowCrisp, 12);
      if (audio) audio.chime(660, 0.14);
      if (!doorActive) {
        doorActive = true;
        spawnBurst(224, 52, "#ff384c", 14);
      }
      return { hit: "boo_door" };
    }
    return null;
  }

  function update(dt) {
    if (doorPeekT > 0) doorPeekT = Math.max(0, doorPeekT - dt);
    for (const s of snow) {
      s.x += (s.vx + Math.sin(s.ph + performance.now() * 0.0012) * 3) * dt;
      s.y += s.vy * dt;
      if (s.x < -2) s.x = WORLD_W + 2;
      if (s.y > VIEW_H + 2) { s.y = -2; s.x = Math.random() * WORLD_W; }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 35 * dt; pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
  }

  function drawCircle(px, cx, cy, r, col) {
    for (let dy = -r; dy <= r; dy++) {
      const hw = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)));
      px(cx - hw, cy + dy, hw * 2 + 1, 1, col);
    }
  }

  function drawCurve(px, x0, y0, cx0, cy0, x1, y1, steps, thick, col) {
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const inv = 1 - u;
      const x = Math.round(inv * inv * x0 + 2 * inv * u * cx0 + u * u * x1);
      const y = Math.round(inv * inv * y0 + 2 * inv * u * cy0 + u * u * y1);
      px(x, y, thick, thick, col);
    }
  }

  function drawInteractHint(R, x, y, t) {
    const { px } = R;
    const bob = Math.round(Math.sin(t * 5) * 1.4);
    const rx = Math.floor(x) - 6, ry = Math.floor(y) + bob;
    px(rx, ry, 12, 10, PAL.ink);
    px(rx + 1, ry + 1, 10, 8, PAL.gold);
    px(rx + 2, ry + 2, 8, 6, PAL.wood0);
    px(rx + 4, ry + 3, 4, 1, PAL.gold);
    px(rx + 4, ry + 5, 3, 1, PAL.gold);
    px(rx + 4, ry + 7, 4, 1, PAL.gold);
    px(rx + 4, ry + 3, 1, 5, PAL.gold);
  }

  function drawPinkFlower(px, cx, cy, big = false) {
    const rad = big ? 3.2 : 2.1;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const fx = Math.round(cx + Math.cos(a) * rad);
      const fy = Math.round(cy + Math.sin(a) * rad);
      drawCircle(px, fx, fy, 1, i < 2 ? "#ffbdf2" : "#ef98de");
    }
    drawCircle(px, cx, cy, 1, "#ffe866");
  }

  // Sculpted organic Boo's Door & Monsters, Inc. steel station (cx = 224)
  function drawBoosDoorStation(R, cx, baseY, t) {
    const { px, drawSoftGlow } = R;
    const dx = cx - 17;
    const dy = baseY - 58;

    for (let ry = -2; ry <= 2; ry++) {
      const hw = Math.round(38 * Math.sqrt(Math.max(0, 1 - (ry / 2.6) ** 2)));
      px(cx - hw, baseY + ry, hw * 2, 1, "rgba(18, 28, 52, 0.34)");
    }

    // 1. Left Control Console on Tapered Pedestal + Smooth Curved Black Cables
    const conX = cx - 49, conY = baseY - 26;
    drawCurve(px, conX + 6, conY + 10, conX - 4, conY + 24, dx - 9, baseY - 4, 18, 2, "#191c24");
    drawCurve(px, conX + 6, conY + 9, conX - 3, conY + 23, dx - 9, baseY - 5, 16, 1, "#353c4a");
    for (let r = 0; r < 18; r++) {
      const ox = Math.floor(r * 0.14);
      px(conX + 6 + ox, conY + 8 + r, 5, 1, PAL.ink);
      px(conX + 7 + ox, conY + 8 + r, 3, 1, "#7c8480");
      px(conX + 8 + ox, conY + 8 + r, 1, 1, "#a6ada8");
    }
    px(conX - 1, conY - 1, 17, 1, PAL.ink);
    px(conX - 2, conY, 19, 9, PAL.ink);
    px(conX - 1, conY + 9, 17, 1, PAL.ink);
    px(conX - 1, conY, 17, 9, "#757d7a");
    px(conX, conY + 1, 15, 7, "#919994");
    px(conX + 1, conY + 2, 5, 4, "#4f5656");
    px(conX + 2, conY + 3, 1, 1, "#c8d0cd"); px(conX + 4, conY + 3, 1, 1, "#c8d0cd");
    px(conX + 7, conY + 2, 3, 5, "#3a4040");
    px(conX + 8, conY + 2, 1, 2, "#dce3e0"); px(conX + 8, conY + 5, 1, 2, "#dce3e0");
    px(conX + 12, conY + 2, 2, 2, doorActive ? "#ff3b4e" : "#9c2432");
    if (doorActive && Math.sin(t * 6) > 0) drawSoftGlow(conX + 13, conY + 3, 5, "rgba(255, 65, 85, 0.35)");
    px(conX + 11, conY + 5, 2, 2, doorActive ? "#5cf08c" : "#386e4a");

    // 2. Smooth Curved Metallic Side Pylons + True Circular Riveted Wheel Hubs
    for (const side of [-1, 1]) {
      for (let r = 0; r < 43; r++) {
        const f = r / 42;
        const w = Math.round(3 + Math.pow(f, 1.35) * 12 + Math.sin(f * Math.PI) * 2.5);
        const rx = side === -1 ? (dx - w - 2) : (dx + 36);
        px(rx - 1, baseY - 43 + r, w + 2, 1, PAL.ink);
        px(rx, baseY - 43 + r, w, 1, side === -1 ? "#7e857e" : "#6c736d");
        if (w > 4) px(rx + (side === -1 ? 1 : 0), baseY - 43 + r, 2, 1, "#a6ada5");
      }
      for (let ry = dy + 14; ry < baseY - 8; ry += 5) {
        drawCircle(px, side === -1 ? dx - 2 : dx + 35, ry, 1, "#2a2f33");
      }
      const hx = side === -1 ? dx - 9 : dx + 43;
      const hy = baseY - 4;
      drawCircle(px, hx, hy, 6, PAL.ink);
      drawCircle(px, hx, hy, 5, "#8d948d");
      drawCircle(px, hx, hy, 3, "#b2b9b1");
      drawCircle(px, hx, hy, 1, "#666c67");
      for (let a = 0; a < 6; a++) {
        const ang = (a / 6) * Math.PI * 2;
        px(Math.round(hx + Math.cos(ang) * 4), Math.round(hy + Math.sin(ang) * 4), 1, 1, a < 3 ? "#e4ebe3" : "#444a46");
      }
    }

    // 3. Right Curved Pneumatic Hoses & Articulated Clamp Jaw
    const armX = dx + 38, armY = dy + 17;
    drawCurve(px, armX - 2, armY - 4, armX + 8, armY - 9, armX + 7, armY + 3, 14, 2, "#181b22");
    drawCurve(px, armX - 2, armY - 1, armX + 5, armY - 5, armX + 4, armY + 4, 12, 2, "#2b303c");
    drawCircle(px, armX + 3, armY + 5, 3, PAL.ink);
    drawCircle(px, armX + 3, armY + 5, 2, "#9aa199");
    drawCurve(px, armX + 4, armY + 4, armX + 10, armY + 2, armX + 15, armY + 1, 10, 2, "#8c938c");
    drawCurve(px, armX + 4, armY + 6, armX + 10, armY + 8, armX + 14, armY + 8, 10, 2, "#6a706b");
    drawCurve(px, armX + 5, armY + 23, armX + 11, armY + 24, armX + 14, armY + 20, 10, 2, "#7e857e");

    // 4. Arched Dark-Olive Steel Door Frame & Round Glowing RED Lamp Crown
    px(dx - 2, dy - 7, 38, 1, PAL.ink);
    px(dx - 3, dy - 6, 40, 65, PAL.ink);
    px(dx - 2, dy - 5, 38, 63, "#3b4240");
    px(dx - 1, dy - 4, 36, 61, "#4a524f");
    drawCircle(px, cx, dy - 5, 6, PAL.ink);
    drawCircle(px, cx, dy - 5, 5, "#4a524f");
    const redPulse = doorActive ? (0.48 + Math.sin(t * 5.2) * 0.14) : 0.14;
    drawSoftGlow(cx, dy - 5, doorActive ? 16 : 8, `rgba(255, 42, 62, ${redPulse.toFixed(2)})`);
    drawCircle(px, cx, dy - 5, 3, PAL.ink);
    drawCircle(px, cx, dy - 5, 2, doorActive ? "#ff2a3c" : "#8c1a26");
    px(cx - 1, dy - 6, 2, 2, doorActive ? "#ff9ca6" : "#c93448");
    if (doorActive) px(cx - 1, dy - 6, 1, 1, "#ffffff");

    // 5. BOO'S WHITE WOODEN DOOR
    if (doorPeekT > 0) {
      px(dx, dy, 34, 58, "#ffdd85");
      px(dx + 2, dy + 2, 30, 54, "#fff4c2");
      drawSoftGlow(cx, dy + 30, 28, "rgba(255, 224, 130, 0.30)");
    }
    const doorOff = doorPeekT > 0 ? 4 : 0;
    const wx = dx + doorOff;
    const dw = 34 - doorOff;
    px(wx, dy, dw, 58, "#eef2f7");
    px(wx + 1, dy + 1, dw - 2, 56, "#fafcff");
    px(wx, dy, 2, 58, "#cfd6e0");
    if (doorActive) drawSoftGlow(cx + 2, dy + 36, 20, "rgba(255, 244, 210, 0.16)");

    if (dw >= 28) {
      for (const pxOff of [4, 18]) {
        const pxP = wx + pxOff;
        px(pxP + 2, dy + 4, 6, 1, "#bcc4d1");
        px(pxP + 1, dy + 5, 8, 1, "#bcc4d1");
        px(pxP, dy + 6, 10, 22, "#bcc4d1");
        px(pxP + 2, dy + 5, 6, 1, "#eef1f6");
        px(pxP + 1, dy + 6, 8, 21, "#eef1f6");
        px(pxP + 2, dy + 7, 6, 19, "#fafcff");
        px(pxP, dy + 34, 10, 17, "#c9a6b5");
        px(pxP + 1, dy + 35, 8, 15, "#f7f9fc");
      }
    }

    drawPinkFlower(px, wx + 16, dy + 31, false);
    drawPinkFlower(px, wx + 9,  dy + 38, false);
    drawPinkFlower(px, wx + 9,  dy + 46, false);
    drawPinkFlower(px, wx + 23, dy + 40, false);
    drawPinkFlower(px, wx + 16, dy + 53, true);

    drawCircle(px, wx + dw - 4, dy + 32, 2, PAL.ink);
    px(wx + dw - 5, dy + 31, 2, 2, PAL.gold);
    px(wx + dw - 5, dy + 31, 1, 1, "#fff6cc");
    px(wx + dw - 4, dy + 35, 1, 2, "#383d47");

    px(dx - 2, baseY - 2, 38, 4, PAL.ink);
    for (let sx = dx - 1; sx < dx + 35; sx += 4) {
      px(sx, baseY - 1, 2, 2, "#e8b42c");
      px(sx + 2, baseY - 1, 2, 2, "#242936");
    }

    px(dx - 1, dy - 7, 9, 2, PAL.snowCrisp);
    px(dx + 28, dy - 7, 8, 2, PAL.snowCrisp);
    px(conX, conY - 2, 15, 2, PAL.snowCrisp);
    px(conX + 2, conY - 3, 11, 1, "#ffffff");
  }

  // LARGE, ULTRA-DETAILED Vintage Alpine Cable-Car Station & Gondola Cabin (x = 74)
  function drawCableCarReturn(R, t) {
    const { px, drawSoftGlow } = R;

    // 1. Twin taut catenary steel cables descending left into the misty abyss!
    drawCurve(px, 84, 30, 36, 46, -10, 68, 44, 2, "#222a3d");
    drawCurve(px, 84, 29, 36, 45, -10, 67, 44, 1, "#627394");
    drawCurve(px, 84, 34, 38, 50, -10, 72, 44, 1, "#3a455e");

    // 2. Heavy Carved Timber A-Frame Pylon Tower & Snow-Capped Crossbeam + Station Lantern
    drawCurve(px, 82, 32, 81, 72, 76, 114, 26, 4, PAL.ink);
    drawCurve(px, 82, 33, 81, 72, 77, 113, 26, 2, PAL.wood2);
    drawCurve(px, 84, 33, 89, 72, 94, 113, 26, 3, PAL.ink);
    drawCurve(px, 85, 33, 89, 72, 94, 112, 26, 1, PAL.wood3);
    // Horizontal cross-brace & iron bolts
    px(77, 68, 15, 3, PAL.ink);
    px(78, 69, 13, 1, PAL.wood2);
    // Top beam & thick snow cap
    px(44, 26, 48, 5, PAL.ink);
    px(45, 27, 46, 3, PAL.wood1);
    px(42, 23, 52, 4, PAL.snowCrisp);
    px(46, 22, 44, 2, "#ffffff");
    // Warm brass station lantern hanging from right end of gantry beam
    drawSoftGlow(92, 36, 12, "rgba(255, 214, 120, 0.30)");
    px(90, 31, 4, 6, PAL.ink);
    px(91, 32, 2, 4, PAL.gold);
    px(91, 33, 1, 2, "#ffffff");

    // Large spoked iron pulley wheel + tension guide wheel
    drawCircle(px, 68, 33, 6, PAL.ink);
    drawCircle(px, 68, 33, 5, "#4c5a75");
    drawCircle(px, 68, 33, 3, "#788aa8");
    drawCircle(px, 68, 33, 1, PAL.gold);
    drawCircle(px, 84, 31, 3, PAL.ink);
    px(83, 30, 2, 2, "#788aa8");

    // 3. LARGE, DETAILED SWAYING GONDOLA CABIN (width 38px, height 36px!)
    const sway = Math.round(Math.sin(t * 1.85) * 1.3);
    const gx = 48 + sway, gy = 54;
    // Forged steel curved suspension arm & clamp bracket
    drawCurve(px, 68, 35, gx + 19, 44, gx + 19, gy - 3, 12, 3, PAL.ink);
    drawCurve(px, 68, 35, gx + 19, 44, gx + 19, gy - 3, 12, 1, "#8596b3");
    px(gx + 14, gy - 5, 10, 4, PAL.ink);
    px(gx + 15, gy - 4, 8, 2, "#627394");

    // Arched snowy roof with brass roof-rack rail & hanging crystal icicles
    px(gx + 4, gy - 5, 30, 2, "#ffffff");
    px(gx - 2, gy - 3, 42, 4, PAL.ink);
    px(gx - 1, gy - 2, 40, 2, PAL.snowCrisp);
    px(gx - 1, gy + 1, 40, 2, "#59351e"); // timber eaves trim
    for (const icX of [gx + 1, gx + 36]) {
      px(icX, gy + 2, 2, 4, PAL.ice1);
      px(icX, gy + 2, 1, 2, "#ffffff");
    }

    // Main cabin body (oak upper panels + crimson lower skirt + gold belt molding)
    px(gx, gy + 2, 38, 32, PAL.ink);
    px(gx + 2, gy + 34, 34, 2, PAL.ink); // rounded bottom bevel
    px(gx + 1, gy + 3, 36, 17, PAL.wood2);
    // Vertical oak planks
    for (let px0 = gx + 5; px0 < gx + 34; px0 += 6) px(px0, gy + 3, 1, 17, PAL.wood1);
    // Lower crimson paneled body
    px(gx + 1, gy + 20, 36, 13, PAL.berry1);
    px(gx + 2, gy + 33, 34, 2, PAL.berry0);
    // Brass belt rail & snow-express gold crest emblem in the center!
    px(gx + 1, gy + 19, 36, 2, PAL.gold);
    px(gx + 16, gy + 23, 6, 6, PAL.ink);
    px(gx + 17, gy + 24, 4, 4, PAL.gold);
    px(gx + 18, gy + 25, 2, 2, "#fff5cc");

    // THREE detailed arched glowing windows with interior bench & cozy curtains!
    for (let wi = 0; wi < 3; wi++) {
      const wx0 = gx + 4 + wi * 11;
      px(wx0 + 1, gy + 5, 6, 1, PAL.ink);
      px(wx0, gy + 6, 8, 11, PAL.ink);
      px(wx0 + 1, gy + 6, 6, 10, "#ffce66");
      px(wx0 + 2, gy + 7, 4, 5, "#fff4c2");
      // Tiny dark burgundy curtains on window sides
      px(wx0 + 1, gy + 6, 1, 6, PAL.berry1);
      px(wx0 + 6, gy + 6, 1, 6, PAL.berry1);
      // Window frame crossbar
      px(wx0 + 1, gy + 11, 6, 1, PAL.wood2);
    }
    drawSoftGlow(gx + 19, gy + 12, 18, "rgba(255, 214, 120, 0.25)");

    // Sturdy snow-dusted wooden boarding deck at the left cliff edge
    px(34, 110, 56, 7, PAL.ink);
    px(35, 111, 54, 5, PAL.wood2);
    px(35, 111, 54, 1, PAL.wood4);
    for (let bx = 40; bx < 86; bx += 8) px(bx, 112, 1, 4, PAL.wood0);
    px(36, 110, 12, 2, PAL.snowCrisp);
  }

  function draw(R, t, players, cam, activeIdx, snowballs, snowAim, showHints) {
    const { px, spx, drawSoftGlow, drawLushPine } = R;

    // 1. Deep Starry Alpine Night Sky + Sweeping Aurora + Crescent Moon
    spx(0, 0, VIEW_W, 38, "#050918");
    spx(0, 38, VIEW_W, 36, "#0b1633");
    spx(0, 74, VIEW_W, 70, "#13244a");

    for (let x = 0; x < VIEW_W; x += 2) {
      const ay = 15 + Math.round(Math.sin(x * 0.032 + t * 0.85) * 6 + Math.cos(x * 0.015) * 3);
      spx(x, ay, 2, 16, "rgba(62, 238, 185, 0.20)");
      spx(x, ay - 4, 2, 7, "rgba(176, 110, 255, 0.14)");
    }

    for (const st of stars) {
      const tw = Math.sin(t * 2.2 + st.phase);
      if (tw > -0.25) {
        px(st.x, st.y, 1, 1, st.tier === 2 && tw > 0.4 ? PAL.gold : (st.tier === 1 ? PAL.ice1 : PAL.cream));
      }
    }
    drawSoftGlow(220, 20, 14, "rgba(255, 240, 185, 0.24)", true);
    drawCircle(spx, 220, 20, 4, "#fff4cc");
    drawCircle(spx, 222, 19, 3, "#050918");

    // 2. Layered Jagged Alpine Mountain Ranges & Swirling Misty Gorge Far Below
    for (const [pkx, pkw, pkh, col, hiCol] of [
      [18, 86, 54, "#0c1833", "#49658f"],
      [108, 108, 64, "#0f1e3f", "#5c7ca8"],
      [214, 96, 58, "#0c1833", "#49658f"],
      [318, 94, 56, "#0f1e3f", "#5c7ca8"],
    ]) {
      for (let r = 0; r < pkh; r++) {
        const jag = Math.round(Math.sin(r * 0.45 + pkx) * 2.4);
        const w = Math.max(2, Math.round((r / pkh) * pkw) + jag);
        const y0 = 124 - pkh + r;
        px(pkx - Math.floor(w / 2), y0, w, 1, col);
        if (r < pkh * 0.36) px(pkx - Math.floor(w / 2), y0, Math.max(1, Math.floor(w * 0.36)), 1, hiCol);
        if (r < pkh * 0.16) px(pkx - Math.floor(w / 2), y0, Math.max(1, Math.floor(w * 0.20)), 1, "#d8ebfa");
      }
    }
    for (let i = 0; i < 22; i++) {
      const mx = ((i * 22 + Math.floor(t * 3)) % (WORLD_W + 24)) - 12;
      const my = 127 + Math.round(Math.sin(i * 1.3 + t * 0.7) * 3);
      drawCircle(px, mx, my, 9, "rgba(180, 212, 245, 0.14)");
    }
    // Tiny distant glowing lights of the Snow Express winding far below in the valley!
    for (let i = 0; i < 7; i++) {
      const tx = 266 + ((i * 7 - Math.floor(t * 4) + 70) % 70);
      px(tx, 134, 3, 1, i === 0 ? PAL.berry2 : PAL.gold);
    }

    // 3. GRAND, WIDE SCULPTED ALPINE CLIFF PROMONTORY (x = 28..332, sheer drop-offs on BOTH sides!)
    for (let y = 115; y < VIEW_H; y++) {
      const f = (y - 115) / (VIEW_H - 115);
      const jagL = Math.round(Math.sin(y * 0.55) * 3.5 + Math.cos(y * 0.28) * 2.5);
      const jagR = Math.round(Math.cos(y * 0.52) * 3.5 + Math.sin(y * 0.31) * 2.5);
      const lx = Math.round(28 + Math.pow(f, 0.85) * 30 + jagL);
      const rx = Math.round(332 - Math.pow(f, 0.85) * 32 + jagR);
      if (rx > lx) {
        px(lx, y, rx - lx, 1, (y % 4 === 0) ? "#1b263b" : "#283754");
        px(lx + 2, y, Math.max(4, Math.floor((rx - lx) * 0.20)), 1, "#3f5478");
        px(rx - Math.max(5, Math.floor((rx - lx) * 0.16)), y, Math.max(5, Math.floor((rx - lx) * 0.16)), 1, "#151d30");
      }
    }
    // Wide undulating snow plateau & overhanging rounded snow cornices!
    for (let x = 28; x <= 332; x++) {
      const edgeFade = Math.min(1, Math.min((x - 28) / 16, (332 - x) / 16));
      const drift = Math.round(Math.sin(x * 0.048) * 1.8 + Math.cos(x * 0.12) * 1.0);
      const topY = 109 + drift + Math.round((1 - edgeFade) * 3);
      const botY = 120 + Math.round(Math.sin(x * 0.08 + 1.2) * 2.2) - Math.round((1 - edgeFade) * 2);
      px(x, topY, 1, Math.max(3, botY - topY), PAL.snowCrisp);
      px(x, topY, 1, 2, "#ffffff");
      if (botY > topY + 4) px(x, botY - 3, 1, 3, PAL.snowMist);
    }
    for (const [ix, ih] of [[32, 6], [40, 9], [52, 5], [72, 7], [286, 6], [298, 9], [312, 7], [322, 5]]) {
      px(ix, 120, 2, ih, PAL.ice1);
      px(ix, 120, 1, Math.max(2, ih - 2), "#ffffff");
    }

    // WIDE, LUSH SNOW-LADEN ALPINE PINES framing the cliffside & Boo's Door!
    drawLushPine(124, 111, 5, { pineDark: "#0b2922", pineMid: "#14473a", pineFar: "#206150", baseHalf: 5, stepW: 4, tierH: 8 });
    drawLushPine(146, 112, 4, { pineDark: "#0b2922", pineMid: "#14473a", pineFar: "#206150", baseHalf: 4, stepW: 3, tierH: 7 });
    drawLushPine(284, 111, 5, { pineDark: "#0b2922", pineMid: "#14473a", pineFar: "#206150", baseHalf: 5, stepW: 4, tierH: 8 });

    // Crooked wooden cliff overlook signpost (x = 308)
    px(307, 95, 3, 16, PAL.ink);
    px(308, 96, 1, 14, PAL.wood3);
    px(301, 97, 15, 6, PAL.ink);
    px(302, 98, 13, 4, PAL.wood2);
    px(304, 99, 9, 1, PAL.gold);

    // 4. Large Detailed Vintage Cable Car (Left) & Sculpted Boo's Door Station (Center-Right)
    drawCableCarReturn(R, t);
    drawBoosDoorStation(R, 224, 112, t);

    // 5. Players
    const drawList = [...players].filter((p) => p && !p.hidden).sort((a, b) => a.y - b.y);
    for (const pl of drawList) drawPlayer(R, pl, t, 0);

    // 6. Snowballs
    if (snowballs) {
      for (const sb of snowballs) {
        drawCircle(px, Math.floor(sb.x), Math.floor(sb.y), 2, PAL.ink);
        px(sb.x - 1, sb.y - 1, 2, 2, "#ffffff");
      }
    }

    // 7. Particles & Falling Snow
    for (const pt of particles) px(pt.x, pt.y, 2, 2, pt.col);
    for (const s of snow) px(s.x, s.y, s.sz, s.sz, s.sz > 1 ? "#ffffff" : PAL.snowCrisp);

    // 8. Crisp [E] Hints
    if (showHints && players[activeIdx] && !players[activeIdx].hidden) {
      const near = getNearestSpot(players[activeIdx]);
      if (near && spots[near]) {
        const hy = {
          cableCarBack: 38,
          doorConsole:  70,
          booDoor:      34,
          cliffEdge:    76,
        }[near] || 70;
        drawInteractHint(R, spots[near].x, hy, t);
      }
    }
  }

  return {
    WORLD_W,
    worldWidth: WORLD_W,
    clampWalkable,
    getNearestSpot,
    spawnBurst,
    toggleDoorPower,
    triggerDoorPeek,
    isDoorActive,
    onSnowballHit,
    update,
    draw,
  };
}
