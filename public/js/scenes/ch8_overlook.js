import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPixelText } from "../core/pixel_font.js";
import { drawPlayer } from "../entities/player.js";

// Chapter 8 Sub-Location 3: «Смотровая башня и терраса» (360px richly decorated alpine overlook!)
// Features:
// - Large detailed vintage Brass Observatory Refractor Telescope (24x22px) on carved mahogany tripod with finder scope & equatorial wheel!
// - SPECIAL INTERACTIVE TELESCOPE VIEW OVERLAY: Constellation of the «Снежный экспресс» + Heart Star Pattern + «2027» in the stars,
//   gliding Shooting Comet, dancing Aurora Borealis, sweeping Snow Lighthouse, Polar Star ship in the frozen bay,
//   tiny illuminated Snow Express train crossing an arched viaduct, miniature Station 00:00 + Giant Tree, distant fireworks & live sky lanterns!
// - Rich terrace decor: festive snow-dusted mini pine tree, wrought-iron moon weathervane on gazebo, overhead fairy-light canopy,
//   steaming cocoa mugs & gingerbread plate by the bench, stone snowflake banners & twin glowing domed paper sky lanterns!
export function createCh8OverlookScene(getQuest) {
  const WORLD_W = 360;
  const stars = Array.from({ length: 130 }, (_, i) => ({
    x: (i * 37 + (i % 7) * 19) % VIEW_W,
    y: 2 + ((i * 17) % 62),
    bright: i % 4 === 0,
    phase: i * 0.65,
  }));
  const snow = Array.from({ length: 82 }, (_, i) => ({
    x: (i * 23) % VIEW_W,
    y: (i * 19) % VIEW_H,
    spd: 10 + (i % 3) * 7,
    layer: i % 3,
    phase: i * 0.5,
  }));
  const footprints = [];
  const lastStepPos = [{ x: -999, y: -999 }, { x: -999, y: -999 }];
  const launchedLanterns = [];
  const benchSeated = [false, false];
  let scopeOpen = false;

  const spots = {
    exitDoor:      { x: 42,  y: 118, radius: 26 },
    overlookScope: { x: 126, y: 118, radius: 30 },
    overlookBench: { x: 214, y: 116, radius: 28 },
    lanternLaunch: { x: 304, y: 118, radius: 30 },
  };

  // Large Detailed Vintage Brass Observatory Refractor Telescope (24x22px) with Finder Scope, Lens Hood & Mahogany Tripod!
  const MAT_TELESCOPE = [
    "..................kkkk..",
    "................kkwccck.",
    "..............kkggccwck.",
    "............kkgyyggcck..",
    "........kk.kgggyggkk....",
    ".......kggkkgyggkk......",
    "......kkgyggggkk........",
    "....kkgyygggkk..........",
    "...kddgyggkk............",
    "..kddkggkk..............",
    "..kkk.kk................",
    ".......kggk.............",
    "......kgGGgk............",
    ".......kggk.............",
    "......kbbbbk............",
    ".....kb.kb.bk...........",
    "....kb..kb..bk..........",
    "...kb.kkkkkk.bk.........",
    "..kb....kb....bk........",
    ".kb.....kb.....bk.......",
    ".k......kk......k.......",
    "gg......gg......gg......",
  ];

  function clampWalkable(x, y) {
    return {
      x: Math.max(26, Math.min(WORLD_W - 26, x)),
      y: Math.max(108, Math.min(130, y)),
    };
  }

  function isBenchSeated(idx) { return Boolean(benchSeated[idx]); }
  function isScopeOpen() { return scopeOpen; }
  function toggleScope(force) {
    scopeOpen = force !== undefined ? Boolean(force) : !scopeOpen;
    return scopeOpen;
  }
  function isLocked(idx) { return Boolean(benchSeated[idx] || scopeOpen); }

  function toggleBench(idx, pl) {
    if (benchSeated[idx]) {
      benchSeated[idx] = false;
      pl.seated = false;
      pl.y = 120;
      return false;
    }
    scopeOpen = false;
    benchSeated[idx] = true;
    pl.seated = true;
    pl.x = idx === 0 ? 206 : 222;
    pl.y = 113;
    pl.dir = 1;
    pl.moving = false;
    return true;
  }

  function launchSkyLantern() {
    for (let k = 0; k < 2; k++) {
      launchedLanterns.push({
        x: 298 + k * 12 + (Math.random() - 0.5) * 4,
        y: 88 - k * 5,
        vx: -2 + Math.random() * 6,
        vy: -(8.5 + Math.random() * 3.5),
        phase: Math.random() * 6.28,
        life: 24,
      });
    }
  }

  function resetActivities() {
    benchSeated[0] = false; benchSeated[1] = false;
    scopeOpen = false;
  }

  function getNearestSpot(pl) {
    if (!pl) return null;
    let best = null, bestD = 999;
    for (const [key, sp] of Object.entries(spots)) {
      const d = Math.hypot(pl.x - sp.x, (pl.y - sp.y) * 1.4);
      if (d <= sp.radius && d < bestD) { best = key; bestD = d; }
    }
    return best;
  }

  function update(dt, t, players) {
    for (const s of snow) {
      s.y += s.spd * dt;
      s.x = (s.x + Math.sin(t * 1.4 + s.phase) * 7 * dt + VIEW_W) % VIEW_W;
      if (s.y > VIEW_H) s.y = -2;
    }
    if (players) {
      for (let i = 0; i < players.length; i++) {
        const pl = players[i];
        if (!pl || pl.seated || pl.hidden) continue;
        const d = Math.hypot(pl.x - lastStepPos[i].x, pl.y - lastStepPos[i].y);
        if (d >= 7) {
          lastStepPos[i].x = pl.x; lastStepPos[i].y = pl.y;
          footprints.push({ x: Math.floor(pl.x), y: Math.floor(pl.y) + (footprints.length % 2), life: 5.5, maxLife: 5.5 });
          if (footprints.length > 60) footprints.shift();
        }
      }
    }
    for (let i = footprints.length - 1; i >= 0; i--) {
      footprints[i].life -= dt;
      if (footprints[i].life <= 0) footprints.splice(i, 1);
    }
    for (let i = launchedLanterns.length - 1; i >= 0; i--) {
      const l = launchedLanterns[i];
      l.x += (l.vx + Math.sin(t * 1.4 + l.phase) * 3) * dt;
      l.y += l.vy * dt;
      l.life -= dt;
      if (l.life <= 0 || l.y < -14) launchedLanterns.splice(i, 1);
    }
  }

  // Helper: draw dotted golden constellation line between two star points
  function drawConstellationLine(spx, x1, y1, x2, y2, col) {
    const steps = Math.max(4, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 2));
    for (let i = 1; i < steps; i++) {
      const f = i / steps;
      spx(Math.round(x1 + (x2 - x1) * f), Math.round(y1 + (y2 - y1) * f), 1, 1, col);
    }
  }

  // SPECIAL INTERACTIVE BRASS OBSERVATORY TELESCOPE EYEPIECE VIEW:
  // «Тайная долина сияющих оленей» — Hidden Moonlit Mountain Mirror Lake where a luminous Silver Winter Stag & Fawn
  // drink starlight beneath dancing aurora & golden shooting stars!
  const MAT_STAG = [
    "g...g.......",
    ".g.g........",
    "..g.........",
    ".wkw........",
    "wwwww.......",
    "..www.......",
    "...wwwwww...",
    "..wwwwwwww..",
    "..wwwwwwww..",
    "..ww....ww..",
    "..w......w..",
    "..w......w..",
  ];
  const MAT_FAWN = [
    "..kk..",
    ".wwww.",
    "..www.",
    "..wwww",
    "..w..w",
    "..w..w",
  ];

  function drawScopeOverlay(R, ctx, t) {
    const { spx, drawMatrix, drawSoftGlow } = R;
    const cx = VIEW_W / 2, cy = VIEW_H / 2, rad = 60;

    // 1. Deep Velvet Starry Cosmos + Dancing Emerald-Lavender Aurora
    const skyBands = ["#040714", "#070f26", "#0d1b3f", "#142754", "#1b3469"];
    for (let i = 0; i < skyBands.length; i++) spx(0, i * 18, VIEW_W, 20, skyBands[i]);
    for (let x = 64; x < 194; x += 2) {
      const ay = Math.floor(24 + Math.sin(x * 0.045 + t * 0.85) * 6 + Math.cos(x * 0.025 - t * 0.4) * 3);
      const ah = 14 + Math.floor(Math.sin(x * 0.06 + t) * 4);
      spx(x, ay - 3, 2, 4, "rgba(180, 125, 255, 0.20)");
      spx(x, ay, 2, ah, "rgba(74, 236, 192, 0.25)");
      spx(x, ay + 3, 2, Math.max(4, ah - 5), "rgba(165, 255, 230, 0.28)");
    }
    for (const st of stars) {
      const tw = Math.sin(t * 2.8 + st.phase);
      if (tw > -0.25) spx(st.x, st.y, 1, 1, st.bright && tw > 0.45 ? PAL.gold : "#eef5ff");
    }

    // Giant Luminous Moon hovering over the hidden mountain valley!
    drawSoftGlow(cx, 36, 26, "rgba(255, 238, 175, 0.34)", true);
    spx(cx - 7, 29, 14, 14, "#fff6d1");
    spx(cx - 9, 31, 18, 10, "#fff6d1");
    spx(cx - 5, 27, 10, 18, "#fff6d1");
    spx(cx - 3, 31, 3, 2, "#ebd9a2"); spx(cx + 2, 36, 3, 3, "#ebd9a2"); // gentle moon craters

    // Two Gentle Golden Shooting Stars raining stardust into the secret valley!
    for (let s = 0; s < 2; s++) {
      const sc = (t * (0.22 + s * 0.07) + s * 0.5) % 1;
      const sx = Math.floor(76 + sc * 106);
      const sy = Math.floor(24 + s * 14 + sc * 20);
      for (let k = 0; k < 10; k++) {
        const a = Math.max(0.05, 0.65 - k * 0.06);
        spx(sx - k * 2, sy - Math.floor(k * 0.4), 2, 1, `rgba(255, 236, 155, ${a.toFixed(2)})`);
      }
      spx(sx, sy, 2, 2, "#ffffff");
    }

    // 2. Secluded Moonlit Mountain Valley + Snow-Dusted Pine Framing
    const peaks = [{ cx: 80, w: 72, h: 38 }, { cx: 176, w: 72, h: 38 }, { cx: 128, w: 96, h: 30 }];
    for (const pk of peaks) {
      for (let r = 0; r < pk.h; r++) {
        const w = Math.max(2, Math.round((r / pk.h) * pk.w));
        spx(pk.cx - Math.floor(w / 2), 84 - pk.h + r, w, 1, "#122447");
        if (r < pk.h * 0.38) spx(pk.cx - Math.floor(w / 2), 84 - pk.h + r, Math.max(1, Math.floor(w * 0.34)), 1, "#7da2cc");
        if (r < pk.h * 0.18) spx(pk.cx - Math.floor(w / 2), 84 - pk.h + r, Math.max(1, Math.floor(w * 0.22)), 1, "#e6f2ff");
      }
    }
    // Lush snowy pines framing left & right shores
    for (const [px0, ph] of [[76, 18], [86, 14], [166, 15], [176, 19]]) {
      for (let r = 0; r < ph; r++) {
        const pw = 2 + Math.floor((r / ph) * 10);
        spx(px0 - Math.floor(pw / 2), 86 - ph + r, pw, 1, r % 5 === 0 ? "#e2f0ff" : "#103d30");
      }
    }

    // 3. Crystal-Blue Mirror Mountain Lake reflecting Moon & Aurora!
    spx(64, 84, 130, 10, "#dcebfa"); // snowy shore bank
    spx(64, 92, 130, 44, "#0f2952"); // deep crystal lake
    // Shimmering aurora & moon reflection ripples in the mirror lake
    for (let y = 94; y < 126; y += 2) {
      const rw = Math.max(4, 18 - Math.floor((y - 94) * 0.45) + Math.round(Math.sin(t * 3 + y * 0.6) * 2));
      spx(cx - Math.floor(rw / 2), y, rw, 1, "rgba(255, 240, 178, 0.42)");
      if (y % 4 === 0) {
        const ax = Math.round(Math.sin(t * 1.4 + y * 0.3) * 6);
        spx(88 + ax, y, 24, 1, "rgba(105, 242, 200, 0.26)");
        spx(146 - ax, y, 22, 1, "rgba(180, 135, 255, 0.22)");
      }
    }

    // 4. MAGICAL SECRET: LUMINOUS SILVER WINTER STAG & LITTLE FAWN BY THE MIRROR LAKE (screen-space spx so always centered!)
    const drawSMat = (mat, ox, oy, map) => {
      for (let r = 0; r < mat.length; r++) {
        const row = mat[r];
        for (let c = 0; c < row.length; c++) {
          const ch = row[c];
          if (ch !== "." && map[ch]) spx(ox + c, oy + r, 1, 1, map[ch]);
        }
      }
    };
    const stagX = 112, stagY = 75;
    const nod = Math.sin(t * 1.6) > 0.4 ? 1 : 0;
    drawSoftGlow(stagX + 5, stagY + 4, 18, "rgba(180, 238, 255, 0.38)", true);
    // Subtle dark silhouette halo + luminous silver Stag with glowing golden antlers!
    drawSMat(MAT_STAG, stagX + 1, stagY + nod, { g: "#7a5318", w: "#2a4570", k: "#101c38" });
    drawSMat(MAT_STAG, stagX, stagY + nod, { g: PAL.gold, w: "#f4fbff", k: "#182847" });
    spx(stagX + 2, 95, 8, 5, "rgba(220, 246, 255, 0.26)");
    // Cute little Fawn standing lovingly right beside the Stag!
    const fawnX = 132, fawnY = 81;
    drawSoftGlow(fawnX + 3, fawnY + 2, 12, "rgba(255, 232, 165, 0.36)", true);
    drawSMat(MAT_FAWN, fawnX + 1, fawnY, { w: "#2a4570", k: "#101c38" });
    drawSMat(MAT_FAWN, fawnX, fawnY, { w: "#fff6dc", k: "#182847" });
    spx(fawnX + 1, 95, 5, 3, "rgba(255, 242, 200, 0.24)");

    // Floating Golden Stardust Fireflies rising gently around the Stag & Fawn!
    for (let i = 0; i < 12; i++) {
      const fx = Math.floor(96 + ((i * 19 + Math.sin(t * 1.3 + i) * 7) % 64));
      const fy = Math.floor(88 - ((t * 6 + i * 9) % 34));
      spx(fx, fy, 1, 1, i % 2 === 0 ? PAL.gold : "#b8f4ff");
    }

    // 5. Player-Launched Sky Lanterns Drifting Through the Secret Valley Sky!
    for (const l of launchedLanterns) {
      const lx = Math.floor(74 + ((l.x * 0.4) % 108));
      const ly = Math.floor(Math.max(24, Math.min(82, l.y)));
      drawSoftGlow(lx, ly, 9, "rgba(255, 200, 100, 0.44)", true);
      spx(lx - 2, ly - 2, 4, 5, "#ff9e3b"); spx(lx - 1, ly - 1, 2, 3, PAL.cream);
    }

    // 6. Ornate Double-Bevel Brass Astronomical Eyepiece Mask, Compass Ticks & Glass Glint!
    for (let y = 0; y < VIEW_H; y++) {
      const dy = y - cy;
      if (Math.abs(dy) >= rad) { spx(0, y, VIEW_W, 1, "#04060d"); continue; }
      const span = Math.floor(Math.sqrt(rad * rad - dy * dy));
      spx(0, y, cx - span, 1, "#04060d");
      spx(cx + span, y, VIEW_W - (cx + span), 1, "#04060d");
      spx(cx - span, y, 2, 1, "#9e6b1d");
      spx(cx - span + 2, y, 2, 1, PAL.gold);
      spx(cx + span - 4, y, 2, 1, PAL.gold);
      spx(cx + span - 2, y, 2, 1, "#9e6b1d");
    }
    for (let a = 0; a < 12; a++) {
      const ang = (a / 12) * Math.PI * 2;
      spx(Math.round(cx + Math.cos(ang) * (rad - 5)), Math.round(cy + Math.sin(ang) * (rad - 5)), 1, 1, "rgba(255, 232, 155, 0.55)");
    }
    spx(cx - 34, cy - 36, 8, 2, "rgba(220, 248, 255, 0.22)");
    spx(cx - 39, cy - 32, 5, 2, "rgba(220, 248, 255, 0.16)");

    drawPixelText(spx, "ТАЙНАЯ ДОЛИНА СИЯЮЩИХ ОЛЕНЕЙ • [E]", VIEW_W / 2, VIEW_H - 9, PAL.gold, { scale: 1 });
  }

  function draw(R, t, players, cam, activeIdx, showHint, ctx) {
    const { px, spx, drawMatrix, drawSoftGlow } = R;

    // 1. Grand Sweeping Midnight Alpine Panorama!
    const skyCols = ["#050918", "#09132b", "#0f1e42", "#162b57", "#1e3869"];
    for (let i = 0; i < skyCols.length; i++) spx(0, i * 18, VIEW_W, 20, skyCols[i]);
    for (let x = 0; x < VIEW_W; x += 2) {
      const ay = Math.floor(14 + Math.sin((x + cam.x * 0.2) * 0.03 + t * 0.7) * 6);
      const ah = 11 + Math.floor(Math.sin(x * 0.05 + t) * 4);
      spx(x, ay, 2, ah, "rgba(74, 224, 178, 0.16)");
      spx(x, ay + 2, 2, Math.max(3, ah - 4), "rgba(135, 248, 210, 0.20)");
      spx(x, ay - 3, 2, 4, "rgba(165, 120, 255, 0.11)");
    }
    for (const st of stars) {
      const tw = Math.sin(t * 2.5 + st.phase);
      if (tw > -0.2) spx(st.x, st.y, 1, 1, st.bright && tw > 0.5 ? PAL.gold : "#e8f2ff");
    }
    // Glowing Crescent Moon with warm halo
    drawSoftGlow(204, 24, 22, "rgba(255, 232, 165, 0.26)", true);
    spx(200, 19, 8, 10, "#fff2c6"); spx(199, 21, 10, 6, "#fff2c6");
    spx(204, 20, 5, 7, "#0f1e42");

    // 2. Jagged Moonlit Alps & Far-Below Glowing Fairytale Valley + Mirror Lake!
    const peaks = [
      { cx: 22, w: 68, h: 38 }, { cx: 82, w: 78, h: 48 }, { cx: 146, w: 74, h: 44 },
      { cx: 210, w: 82, h: 52 }, { cx: 268, w: 68, h: 42 },
    ];
    for (const pk of peaks) {
      for (let r = 0; r < pk.h; r++) {
        const w = Math.max(2, Math.round((r / pk.h) * pk.w));
        spx(pk.cx - Math.floor(w / 2), 84 - pk.h + r, w, 1, "#152645");
        if (r < pk.h * 0.45) spx(pk.cx - Math.floor(w / 2), 84 - pk.h + r, Math.max(1, Math.floor(w * 0.42)), 1, "#7090ba");
        if (r < pk.h * 0.22) spx(pk.cx - Math.floor(w / 2), 84 - pk.h + r, Math.max(1, Math.floor(w * 0.28)), 1, "#d2e5f8");
      }
    }
    spx(0, 82, VIEW_W, 24, "#0d1b38");
    for (let vx = 10; vx < VIEW_W; vx += 14) {
      spx(vx, 84 + (vx % 3) * 2, 2, 2, vx % 28 === 0 ? PAL.gold : "#ffaa5c");
      spx(vx - 1, 90 + (vx % 2) * 3, 5, 1, "rgba(120, 240, 200, 0.30)");
    }

    // 3. Elevated Snow-Dusted Stone & Timber Overlook Terrace + Ornate Balustrade, Snowflake Banners & Garlands!
    px(0, 102, WORLD_W, 42, "#d8e9fa"); px(0, 102, WORLD_W, 3, "#ffffff"); px(0, 130, WORLD_W, 14, "#aecae6");
    // Subtle carved stone tile joints across the terrace walkway
    for (let tx = 14; tx < WORLD_W; tx += 22) {
      px(tx, 106, 1, 24, "rgba(110, 142, 180, 0.22)");
      px(tx + 10, 114, 10, 1, "rgba(110, 142, 180, 0.18)");
    }
    px(0, 92, WORLD_W, 3, "#303f5e"); px(0, 90, WORLD_W, 2, "#eef7ff");
    for (let rx = 8; rx < WORLD_W; rx += 12) {
      px(rx, 95, 2, 8, "#25324d");
      px(rx + 2, 95, 10, 3, "#15523e");
      const bulbCol = (rx + Math.floor(t * 24)) % 24 < 12 ? PAL.gold : "#ff637d";
      px(rx + 6, 97, 2, 2, bulbCol);
    }
    // Crimson-and-gold snowflake pennants hanging from stone terrace pillars!
    for (const bx of [96, 152, 252, 326]) {
      px(bx - 3, 94, 7, 10, "#8c1d30");
      px(bx - 2, 95, 5, 8, "#b82840");
      px(bx - 2, 103, 5, 1, PAL.gold);
      px(bx, 97, 1, 3, "#ffffff"); px(bx - 1, 98, 3, 1, "#ffffff"); // snowflake emblem
    }

    // Overhead Swooping Twinkling Fairy-Light String connecting Archway -> Lampposts -> Gazebo -> Lantern Stand!
    const poles = [[54, 54], [76, 61], [172, 61], [186, 56], [248, 56], [266, 61], [338, 61]];
    for (let p = 0; p < poles.length - 1; p++) {
      const [x1, y1] = poles[p], [x2, y2] = poles[p + 1];
      const steps = Math.max(6, Math.floor(Math.hypot(x2 - x1, y2 - y1) / 5));
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const gx = Math.round(x1 + (x2 - x1) * f);
        const gy = Math.round(y1 + (y2 - y1) * f + Math.sin(f * Math.PI) * 5);
        px(gx, gy, 3, 1, "#2a2238");
        if (i % 2 === 1 && i < steps) {
          const c = (i + p + Math.floor(t * 2)) % 3 === 0 ? PAL.gold : ((i + p) % 2 === 0 ? "#ff6b81" : "#7ee3ff");
          px(gx, gy + 1, 2, 2, c);
        }
      }
    }

    // Vintage Wrought-Iron Lampposts with Evergreen Wreaths & Warm Glow
    for (const lx of [76, 172, 266, 338]) {
      px(lx - 1, 66, 3, 36, "#1c263b"); px(lx - 3, 60, 7, 6, "#1c263b");
      px(lx - 2, 61, 5, 4, "#ffd570"); px(lx - 3, 58, 7, 2, "#e8f2fc");
      px(lx - 2, 74, 5, 4, "#15573e"); px(lx, 75, 1, 2, "#e0344c"); // mini wreath on post
      drawSoftGlow(lx, 63, 16, "rgba(255, 214, 120, 0.30)");
    }

    // 4. Evergreen Stone Archway Stairs descending back to «Станция 00:00» (x = 24..60) + Cozy Festive Mini Pine Tree (x = 68)!
    px(24, 58, 7, 46, "#3a4a66"); px(53, 58, 7, 46, "#3a4a66");
    px(25, 60, 5, 42, "#4f6487"); px(54, 60, 5, 42, "#4f6487");
    px(24, 52, 36, 9, "#185943"); px(26, 50, 32, 3, "#eef7ff");
    px(39, 53, 6, 4, "#d92b44"); px(41, 57, 2, 4, PAL.gold);
    // Cute snow-dusted festive mini pine tree in a wooden planter beside the archway (x = 66)
    px(62, 99, 9, 6, "#5c341d"); px(61, 98, 11, 2, "#8c5429");
    for (let r = 0; r < 18; r++) {
      const tw = 2 + Math.floor((r / 18) * 11);
      px(66 - Math.floor(tw / 2), 80 + r, tw, 1, r % 5 === 0 ? "#e8f4ff" : "#15573e");
    }
    px(66, 78, 2, 2, PAL.gold); px(64, 88, 2, 2, "#ff637d"); px(68, 92, 2, 2, PAL.gold); px(65, 95, 2, 2, "#6be0ff");
    drawSoftGlow(66, 86, 12, "rgba(255, 224, 130, 0.22)");

    // 5. LARGE DETAILED BRASS OBSERVATORY REFRACTOR TELESCOPE ON MAHOGANY TRIPOD! (x = 126)
    px(114, 105, 22, 3, "rgba(30, 50, 86, 0.22)");
    drawMatrix(MAT_TELESCOPE, 114, 85, {
      k: PAL.ink, g: PAL.gold, G: "#fff5b8", y: "#ffe48a", d: "#9e6b1d",
      c: "#6be0ff", w: "#ffffff", b: "#61351e",
    });
    drawSoftGlow(133, 88, 11, "rgba(126, 227, 255, 0.28)");
    // Brass astronomical star-chart plaque on carved wooden post next to telescope!
    px(141, 95, 2, 11, "#4a2816");
    px(138, 90, 9, 6, "#5e361c"); px(139, 91, 7, 4, "#162b57");
    px(140, 92, 1, 1, PAL.gold); px(143, 93, 1, 1, "#ffffff"); px(145, 92, 1, 1, PAL.gold);

    // 5b. Cozy Snow-Dusted Wooden Gazebo Canopy with Crescent-Moon Weathervane over the Bench for Two!
    px(186, 56, 4, 52, "#4a2a1c"); px(244, 56, 4, 52, "#4a2a1c");
    px(187, 58, 2, 48, "#6e402b"); px(245, 58, 2, 48, "#6e402b");
    for (let r = 0; r < 11; r++) {
      const rw = 70 - r * 4;
      px(217 - Math.floor(rw / 2), 56 - r, rw, 2, r >= 8 ? "#e8f4ff" : "#5e2230");
    }
    // Wrought-iron spire & golden crescent moon weathervane on top of the gazebo!
    px(216, 37, 2, 9, "#242c42");
    px(214, 34, 5, 5, PAL.gold); px(216, 35, 3, 3, "#162b57");
    px(182, 55, 70, 3, "#e8f4ff");
    for (let gx = 190; gx <= 242; gx += 6) {
      px(gx, 58, 2, 2, gx % 12 === 0 ? PAL.gold : "#ff6b81");
      if (gx % 12 === 0) drawSoftGlow(gx + 1, 59, 9, "rgba(255, 214, 120, 0.24)");
    }

    // 6. Cozy Carved Bench for Two with Plaid Blanket, Steaming Thermos, Two Cocoa Mugs & Cookie Plate! (x = 192..246)
    px(192, 96, 44, 5, "#593322"); px(192, 103, 44, 4, "#6e402b");
    px(194, 107, 3, 7, "#24171d"); px(231, 107, 3, 7, "#24171d");
    px(202, 96, 22, 11, "#a6243a");
    for (let bx = 204; bx < 222; bx += 4) px(bx, 96, 1, 11, PAL.gold);
    px(202, 100, 22, 1, PAL.gold); px(202, 104, 22, 1, PAL.gold);
    // Small cozy side stool with thermos, two steaming cocoa mugs & gingerbread stars!
    px(236, 104, 14, 3, "#5e361c"); px(238, 107, 2, 5, "#3b2012"); px(246, 107, 2, 5, "#3b2012");
    px(237, 98, 4, 6, "#c9d9eb"); px(237, 97, 4, 2, "#c93448"); // thermos
    px(242, 101, 3, 3, "#e0344c"); px(242, 100, 2, 1, "#ffffff"); // cocoa mug 1
    px(246, 101, 3, 3, "#2a6cb8"); px(246, 100, 2, 1, "#ffffff"); // cocoa mug 2
    px(243 + Math.round(Math.sin(t * 3)), 97, 1, 2, "rgba(255,255,255,0.5)");

    // 7. Ornate Wooden Lantern Stand & Woven Wicker Basket with Domed Paper Sky Lanterns! (x = 288..320)
    const drawSkyLantern = (lx, ly, scaleMode, phase) => {
      const rx = Math.round(lx), ry = Math.round(ly);
      const flk = Math.sin(t * 11 + phase) > 0;
      if (scaleMode === 2) {
        drawSoftGlow(rx, ry, 18, "rgba(255, 196, 96, 0.44)");
        const matL = [
          "..ddddd..", ".drrOrrd.", "drOOyOOrd", "drOyyyOrd", "drOywOOrd",
          "dOyywyOyd", "dOyywwOyd", ".dOwwwOd.", ".dOwwwOd.", "..dwwwd..",
          "..k.f.k..", "..kkkkk..",
        ];
        drawMatrix(matL, rx - 4, ry - 6, {
          d: "#7a2c14", r: "#e8542a", O: "#ff9436", y: "#ffd466",
          w: flk ? "#fff9db" : "#ffecb3", f: "#ffffff", k: "#4a2414",
        });
        px(rx + (flk ? 0 : 1), ry + 7, 1, 1, PAL.gold);
      } else if (scaleMode === 1) {
        drawSoftGlow(rx, ry, 13, "rgba(255, 204, 108, 0.38)");
        const matM = [
          ".ddddd.", "drOOOrd", "dOyyyOd", "dOywyOd", "dOwwwOd", ".dwwwd.", ".k.f.k.", "..kkk..",
        ];
        drawMatrix(matM, rx - 3, ry - 4, {
          d: "#8a3618", r: "#eb6234", O: "#ff9e3b", y: "#ffd966", w: "#fff6cc", f: "#ffffff", k: "#4a2414",
        });
      } else {
        drawSoftGlow(rx, ry, 8, "rgba(255, 214, 120, 0.32)");
        px(rx - 1, ry - 2, 3, 4, "#ff9e3b");
        px(rx, ry - 1, 1, 2, "#fff8d6");
      }
    };

    px(289, 106, 30, 3, "rgba(30, 50, 86, 0.24)");
    px(292, 95, 24, 12, "#4a2814"); px(293, 96, 22, 10, "#8c5429");
    for (let wx = 295; wx < 314; wx += 4) px(wx, 96, 1, 10, "#593418");
    for (let wy = 98; wy <= 104; wy += 3) px(293, wy, 22, 1, "#6b3e1d");
    px(291, 94, 26, 2, "#b5743f");
    drawSkyLantern(297, 89, 1, 0.4);
    drawSkyLantern(305, 87, 2, 1.8);
    drawSkyLantern(312, 90, 1, 3.1);

    for (const l of launchedLanterns) {
      const mode = l.y > 56 ? 2 : (l.y > 26 ? 1 : 0);
      drawSkyLantern(l.x, l.y, mode, l.phase);
    }

    // 8. Fading Snow Footprints behind both players!
    for (const fp of footprints) {
      const a = Math.max(0.1, (fp.life / fp.maxLife) * 0.55);
      px(fp.x - 1, fp.y, 3, 2, `rgba(120, 152, 190, ${a.toFixed(2)})`);
    }

    // 9. Players, Dense 3-Layer Snowfall & [E] Hint
    const sorted = [...players].sort((a, b) => a.y - b.y);
    for (const pl of sorted) drawPlayer(R, pl, t, 0);

    for (const s of snow) {
      if (s.layer === 0) spx(s.x, s.y, 1, 1, "rgba(215, 235, 255, 0.55)");
      else if (s.layer === 1) spx(s.x, s.y, 1, 1, "#ffffff");
      else spx(s.x, s.y, 2, 2, "#ffffff");
    }

    const near = showHint && !scopeOpen ? getNearestSpot(players[activeIdx]) : null;
    if (near && spots[near]) {
      const sp = spots[near];
      const hy = (near === "overlookBench" ? 52 : 66) + Math.floor(Math.sin(t * 5) * 2);
      px(sp.x - 6, hy, 12, 10, PAL.ink); px(sp.x - 5, hy + 1, 10, 8, PAL.gold);
      px(sp.x - 2, hy + 3, 4, 1, PAL.ink); px(sp.x - 2, hy + 5, 3, 1, PAL.ink);
      px(sp.x - 2, hy + 7, 4, 1, PAL.ink); px(sp.x - 2, hy + 3, 1, 5, PAL.ink);
    }

    // 10. Interactive Circular Brass Telescope View Overlay when looking through the telescope!
    if (scopeOpen && ctx) drawScopeOverlay(R, ctx, t);
  }

  return {
    WORLD_W, worldWidth: WORLD_W, clampWalkable, getNearestSpot,
    isBenchSeated, isScopeOpen, toggleScope, isLocked,
    toggleBench, launchSkyLantern, resetActivities, update, draw,
  };
}
