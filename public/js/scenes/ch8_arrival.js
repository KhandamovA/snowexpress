import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPixelText } from "../core/pixel_font.js";

// Chapter 8 Opening Cutscene: The Snow Express glides across a snowy arched alpine viaduct
// into the glowing Midnight Station 00:00 under northern lights & falling snow (~9s, click/Space to skip).
export function createCh8ArrivalScene({ audio, onComplete, onDone }) {
  const _cb = onComplete || onDone;
  let active = false;
  let elapsed = 0;
  const DURATION = 9.0;
  let whistlePlayed = false;
  let brakePlayed = false;

  const stars = Array.from({ length: 78 }, (_, i) => ({
    x: (i * 37 + (i % 5) * 19) % VIEW_W,
    y: 4 + ((i * 17) % 52),
    bright: i % 4 === 0,
    phase: i * 0.7,
  }));

  const snowflakes = Array.from({ length: 64 }, (_, i) => ({
    x: (i * 29) % VIEW_W,
    y: (i * 19) % VIEW_H,
    spd: 8 + (i % 3) * 6,
    big: i % 6 === 0,
    phase: i * 0.6,
  }));

  const steamPuffs = [];
  let steamTimer = 0;

  function start() {
    active = true;
    elapsed = 0;
    whistlePlayed = false;
    brakePlayed = false;
    steamPuffs.length = 0;
    steamTimer = 0;
    if (audio && audio.setBgmTrack) audio.setBgmTrack("ch8_arrival");
  }

  function finish() {
    if (!active) return;
    active = false;
    if (_cb) _cb();
  }

  function update(dt) {
    if (!active) return;
    elapsed += dt;
    if (!whistlePlayed && elapsed > 1.0) {
      whistlePlayed = true;
      if (audio) {
        if (audio.playSfxFile) audio.playSfxFile("train_whistle", 0.6);
        if (audio.chime) { audio.chime(440, 0.35); audio.chime(554, 0.35); }
      }
    }
    if (!brakePlayed && elapsed > 5.8) {
      brakePlayed = true;
      if (audio && audio.clockChime) audio.clockChime(1.0);
    }

    const p = Math.min(1, elapsed / 7.4);
    const ease = 1 - Math.pow(1 - p, 2.7);
    const locoFrontX = -18 + ease * 178;

    steamTimer += dt;
    if (steamTimer > 0.11 && elapsed < 7.6) {
      steamTimer = 0;
      steamPuffs.push({
        x: locoFrontX - 11,
        y: 72,
        vx: -11 - Math.random() * 7,
        vy: -5 - Math.random() * 4,
        r: 2 + Math.random() * 2,
        life: 1.0,
      });
    }
    for (let i = steamPuffs.length - 1; i >= 0; i--) {
      const s = steamPuffs[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.r += dt * 2.2;
      s.life -= dt * 0.52;
      if (s.life <= 0) steamPuffs.splice(i, 1);
    }

    if (elapsed >= DURATION) finish();
  }

  // Stepped organic snowy pine tree silhouette
  function drawPine(spx, cx, baseY, h, col, snowCol) {
    const tiers = Math.max(3, Math.floor(h / 5));
    for (let i = 0; i < tiers; i++) {
      const frac = i / Math.max(1, tiers - 1);
      const w = 3 + Math.round(frac * (h * 0.65));
      const y = baseY - h + i * Math.floor(h / tiers);
      spx(cx - Math.floor(w / 2), y, w, Math.ceil(h / tiers) + 1, col);
      if (snowCol && i < tiers - 1) {
        spx(cx - Math.floor(w / 2) + 1, y, Math.max(1, w - 2), 1, snowCol);
      }
    }
  }

  function draw(R, ctx, t) {
    if (!active) return;
    const { spx, drawSoftGlow } = R;

    // 1. Rich multi-band winter midnight sky with gentle gradient
    const skyBands = ["#060b1c", "#0a132c", "#101e40", "#172b54", "#1f3764", "#274372"];
    for (let i = 0; i < skyBands.length; i++) {
      spx(0, i * 16, VIEW_W, 18, skyBands[i]);
    }
    // Dithered sky transitions
    for (let x = 0; x < VIEW_W; x += 2) {
      spx(x, 31, 1, 1, "#101e40");
      spx(x + 1, 47, 1, 1, "#172b54");
      spx(x, 63, 1, 1, "#1f3764");
    }

    // 2. Flowing Northern Lights (layered vertical translucent curtains!)
    for (let x = 0; x < VIEW_W; x += 2) {
      const wave1 = Math.sin(x * 0.032 + t * 0.7) * 6 + Math.cos(x * 0.015 - t * 0.4) * 4;
      const ay = Math.floor(18 + wave1);
      const h = 11 + Math.floor(Math.sin(x * 0.05 + t * 1.1) * 4);
      spx(x, ay, 2, h, "rgba(78, 224, 178, 0.14)");
      spx(x, ay + 2, 2, Math.max(3, h - 5), "rgba(130, 245, 206, 0.18)");
      spx(x, ay - 3, 2, 4, "rgba(155, 118, 255, 0.10)");
    }

    // 3. Twinkling stars & detailed glowing Crescent Moon
    for (const s of stars) {
      const tw = Math.sin(t * 2.4 + s.phase);
      if (tw > -0.25) {
        spx(s.x, s.y, 1, 1, s.bright && tw > 0.55 ? PAL.gold : "#e8f2ff");
        if (s.bright && tw > 0.72) {
          spx(s.x - 1, s.y, 3, 1, "rgba(255,244,210,0.45)");
          spx(s.x, s.y - 1, 1, 3, "rgba(255,244,210,0.45)");
        }
      }
    }
    // Full-ish golden winter moon with subtle craters
    drawSoftGlow(36, 22, 22, "rgba(255, 232, 165, 0.22)", true);
    spx(32, 17, 8, 10, "#fff2c6");
    spx(31, 19, 10, 6, "#fff2c6");
    spx(33, 18, 6, 8, "#ffe296");
    spx(35, 20, 2, 2, "#e8c474");
    spx(33, 23, 2, 1, "#e8c474");

    // 4. Distant snow-capped Alpine peaks (jagged organic silhouettes!)
    const peaks = [
      { cx: 18, w: 58, h: 42 }, { cx: 68, w: 72, h: 52 },
      { cx: 124, w: 66, h: 46 }, { cx: 178, w: 74, h: 50 }, { cx: 236, w: 60, h: 44 },
    ];
    for (const pk of peaks) {
      for (let row = 0; row < pk.h; row++) {
        const w = Math.max(2, Math.round((row / pk.h) * pk.w));
        const y = 96 - pk.h + row;
        spx(pk.cx - Math.floor(w / 2), y, w, 1, "#18294a");
        // Moonlit left snow slope
        const sw = Math.max(1, Math.floor(w * 0.44));
        if (row < pk.h * 0.55) spx(pk.cx - Math.floor(w / 2), y, sw, 1, "#6f8fb8");
        if (row < pk.h * 0.28) spx(pk.cx - Math.floor(w / 2), y, Math.max(1, Math.floor(sw * 0.7)), 1, "#cfe2f7");
      }
    }

    // 5. Deep valley mist & distant glowing fairytale village lights below viaduct
    spx(0, 96, VIEW_W, 48, "#0c172e");
    spx(0, 106, VIEW_W, 38, "#091224");
    // Silhouetted pine forest along the valley floor
    for (let tx = 4; tx < 168; tx += 11) {
      drawPine(spx, tx, 136, 12 + (tx % 9), "#10213d", "#33527d");
    }
    // Tiny warm glowing village cottages tucked in the valley below the arches!
    const cottages = [18, 48, 82, 114, 146];
    for (const cx of cottages) {
      spx(cx, 126, 11, 7, "#182238");
      spx(cx - 1, 124, 13, 3, "#a8c4e0"); // snowy roof
      spx(cx + 2, 128, 2, 3, PAL.gold);
      spx(cx + 6, 128, 2, 2, PAL.lantern);
      drawSoftGlow(cx + 5, 129, 7, "rgba(255, 200, 100, 0.22)", true);
    }

    // 6. Grand Arched Stone Viaduct (x = 0..176, y = 89..144) — curved vaults, masonry, snow & lanterns!
    spx(0, 88, 178, 4, "#dce9f7"); // thick snowdrift along railway deck
    spx(0, 91, 178, 2, "#8ca8cc");
    spx(0, 93, 178, 5, "#465875"); // upper stone cornice
    // Decorative stone corbels & rail parapet
    for (let bx = 2; bx < 176; bx += 6) {
      spx(bx, 93, 4, 2, "#617596");
      spx(bx + 1, 95, 2, 2, "#2f3d56");
    }

    // 5 graceful stone piers with true stepped-semicircle arches!
    const archSpan = 34;
    for (let a = 0; a < 5; a++) {
      const px0 = a * archSpan;
      // Stone pier column
      spx(px0, 98, 9, 46, "#3a4a66");
      spx(px0 + 1, 98, 2, 46, "#55688a"); // moonlit bevel
      spx(px0 + 7, 98, 2, 46, "#253147"); // shadow side
      // Masonry mortar lines on pier
      for (let my = 102; my < 142; my += 6) spx(px0, my, 9, 1, "#2a3750");

      // Stepped arch spandrels between this pier and the next
      const ax0 = px0 + 9;
      const archW = archSpan - 9; // 25px opening
      const r = archW / 2;
      for (let dx = 0; dx < archW; dx++) {
        const nx = (dx + 0.5 - r) / r;
        const archDrop = Math.round((1 - Math.sqrt(Math.max(0, 1 - nx * nx))) * 13);
        spx(ax0 + dx, 98, 1, 3 + archDrop, "#3d4e6b");
        // Highlighted arch voussoir rim
        spx(ax0 + dx, 98 + 3 + archDrop, 1, 2, "#617699");
      }
      // Glistening icicles hanging from the arch crown
      spx(ax0 + 10, 102, 1, 4, "#b8dcff");
      spx(ax0 + 14, 102, 1, 3, "#e4f2ff");
      // Warm wrought-iron lantern post on every pier!
      spx(px0 + 4, 79, 1, 10, "#1c263b");
      spx(px0 + 3, 78, 3, 3, PAL.gold);
      drawSoftGlow(px0 + 4, 79, 9, "rgba(255, 212, 118, 0.28)", true);
    }

    // 7. Midnight Station 00:00 Platform, Ornate Canopy & Carved Clock Tower (x = 172..256)
    // Snowy stone embankment & platform
    spx(172, 91, 84, 53, "#2b3b57");
    spx(172, 89, 84, 7, "#e8f2fc");
    spx(172, 94, 84, 3, "#adc6e3");
    // Festive pine trees behind station
    drawPine(spx, 180, 91, 22, "#134234", "#cbe0f5");
    drawPine(spx, 248, 91, 26, "#10382d", "#cbe0f5");

    // Ornate Station Pavilion with glowing arched windows & snowy gabled roof
    spx(176, 66, 38, 25, "#3e2228");
    spx(177, 67, 36, 23, "#542c33");
    // Snowy pitched roof with icicles
    for (let ry = 0; ry < 9; ry++) {
      spx(174 + ry, 58 + ry, 42 - ry * 2, 2, ry < 3 ? "#e8f2fc" : "#223452");
    }
    spx(174, 65, 42, 2, "#e8f2fc");
    // Glowing warm station archways & garlands
    for (let wx = 180; wx <= 204; wx += 11) {
      spx(wx, 72, 8, 13, PAL.ink);
      spx(wx + 1, 73, 6, 11, "#ffca64");
      spx(wx + 1, 73, 6, 4, "#fff2c2");
      spx(wx + 3, 73, 1, 11, "#542c33");
      spx(wx + 1, 78, 6, 1, "#542c33");
      drawSoftGlow(wx + 4, 78, 10, "rgba(255, 206, 112, 0.28)", true);
    }
    // Glowing red/gold festive garland under station eaves
    for (let gx = 176; gx < 214; gx += 4) {
      spx(gx, 67 + (gx % 8 === 0 ? 1 : 0), 2, 2, gx % 8 === 0 ? PAL.gold : "#ff5a6e");
    }

    // Tall Carved Midnight Clock Tower (x = 216..244)
    spx(216, 42, 28, 49, "#3a2026");
    spx(217, 43, 26, 47, "#522a30");
    // Corner stone quoins
    for (let qy = 45; qy < 88; qy += 5) {
      spx(217, qy, 3, 3, "#6d3b42");
      spx(240, qy, 3, 3, "#6d3b42");
    }
    // Gold trim belt & snowy steep spire roof
    spx(215, 65, 30, 2, PAL.gold);
    for (let ry = 0; ry < 16; ry++) {
      const rw = Math.max(2, 32 - ry * 2);
      spx(230 - Math.floor(rw / 2), 42 - ry, rw, 2, ry % 3 === 0 ? "#243b61" : "#1a2d4d");
      if (ry < 13) spx(230 - Math.floor(rw / 2), 42 - ry, 2, 1, "#dce9f7");
    }
    // Golden star finial at top of spire
    spx(229, 22, 2, 5, PAL.gold);
    spx(227, 24, 6, 1, PAL.cream);
    drawSoftGlow(230, 24, 9, "rgba(255, 232, 140, 0.35)", true);

    // Glowing round-ish Clock Face (23:55!)
    drawSoftGlow(230, 53, 18, "rgba(255, 230, 150, 0.38)", true);
    spx(222, 46, 16, 14, PAL.gold);
    spx(223, 45, 14, 16, PAL.gold);
    spx(223, 47, 14, 12, PAL.cream);
    spx(224, 46, 12, 14, PAL.cream);
    // Clock hour ticks + hands at 23:55
    spx(230, 47, 1, 2, PAL.ink); spx(230, 57, 1, 2, PAL.ink);
    spx(224, 53, 2, 1, PAL.ink); spx(234, 53, 2, 1, PAL.ink);
    spx(229, 49, 1, 5, PAL.ink); // hour hand near 12
    spx(226, 51, 4, 1, "#b8293d"); // minute hand at 55

    // 8. Detailed Snow Express Locomotive + 3 Warm Glowing Passenger Carriages!
    const p = Math.min(1, elapsed / 7.4);
    const ease = 1 - Math.pow(1 - p, 2.7);
    const locoFrontX = Math.floor(-18 + ease * 178);
    const wheelPhase = Math.floor(elapsed * (1 - p) * 26) % 2;

    // Volumetric golden headlight beam sweeping across the viaduct!
    for (let bx = 0; bx < 46; bx++) {
      const spread = 2 + Math.floor(bx * 0.22);
      const alpha = Math.max(0.02, 0.26 - bx * 0.005);
      spx(locoFrontX + 2 + bx, 80 - Math.floor(spread / 2), 1, spread, `rgba(255, 234, 150, ${alpha.toFixed(2)})`);
    }

    // 3 Passenger Carriages behind the locomotive
    for (let c = 1; c <= 3; c++) {
      const cx = locoFrontX - 30 - c * 42;
      // Coupling bar
      spx(cx + 38, 85, 4, 2, PAL.ink);
      // Curved snowy carriage roof
      spx(cx + 1, 72, 36, 2, "#e8f2fc");
      spx(cx, 74, 38, 2, "#243b61");
      // Deep midnight & burgundy carriage body with gold stripe
      spx(cx, 76, 38, 11, "#1e3254");
      spx(cx, 82, 38, 5, "#8f2234");
      spx(cx, 81, 38, 1, PAL.gold);
      // 4 glowing mullioned windows with warm golden light
      for (let w = 0; w < 4; w++) {
        const wx = cx + 4 + w * 8;
        spx(wx, 77, 6, 4, "#ffca5c");
        spx(wx + 1, 77, 4, 2, "#fff3c4");
        spx(wx + 3, 77, 1, 4, "#8f2234");
        drawSoftGlow(wx + 3, 79, 6, "rgba(255, 210, 110, 0.16)", true);
      }
      // Undercarriage & spoked wheels
      spx(cx + 2, 87, 34, 2, "#141c2e");
      for (const wx of [cx + 6, cx + 12, cx + 25, cx + 31]) {
        spx(wx, 87, 4, 4, PAL.ink);
        spx(wx + 1, 88, 2, 2, wheelPhase ? PAL.gold : "#b83044");
      }
    }

    // Detailed Steam Locomotive (front)
    const lx = locoFrontX - 30;
    // Cab (rear of loco)
    spx(lx, 71, 13, 2, "#e8f2fc");
    spx(lx, 73, 13, 14, "#8f2234");
    spx(lx + 2, 75, 8, 5, "#ffd470");
    spx(lx + 3, 75, 6, 2, "#fff5cc");
    // Rounded boiler barrel with brass bands
    spx(lx + 13, 75, 16, 11, "#1a2a47");
    spx(lx + 13, 76, 16, 2, "#2c4673"); // specular sheen
    spx(lx + 17, 75, 1, 11, PAL.gold);
    spx(lx + 23, 75, 1, 11, PAL.gold);
    // Brass steam dome & tall flared smokestack
    spx(lx + 18, 72, 4, 3, PAL.gold);
    spx(lx + 24, 69, 4, 6, "#162238");
    spx(lx + 23, 68, 6, 2, PAL.gold);
    // Red chassis, cowcatcher & bright brass headlamp
    spx(lx + 1, 85, 29, 3, "#a8293d");
    spx(lx + 29, 84, 4, 5, "#6b1826"); // cowcatcher
    spx(lx + 31, 86, 3, 3, PAL.gold);
    spx(lx + 29, 77, 3, 4, PAL.cream); // headlamp
    drawSoftGlow(lx + 31, 79, 10, "rgba(255, 236, 160, 0.55)", true);
    // Driving wheels + animated brass connecting rod
    for (const wx of [lx + 4, lx + 12, lx + 20, lx + 26]) {
      spx(wx, 86, 5, 5, PAL.ink);
      spx(wx + 1, 87, 3, 3, "#c93448");
      spx(wx + 2, 88, 1, 1, PAL.gold);
    }
    spx(lx + 6, 88 + wheelPhase, 18, 1, PAL.cream);

    // Billowing layered steam puffs rising from smokestack
    for (const s of steamPuffs) {
      const rad = Math.max(2, Math.round(s.r));
      const a = Math.max(0, Math.min(0.65, s.life * 0.65));
      spx(Math.floor(s.x - rad), Math.floor(s.y - rad * 0.7), rad * 2, Math.max(2, Math.round(rad * 1.4)), `rgba(225, 238, 255, ${a.toFixed(2)})`);
      spx(Math.floor(s.x - rad * 0.6), Math.floor(s.y - rad * 0.9), Math.max(2, Math.round(rad * 1.2)), Math.max(2, Math.round(rad * 0.8)), `rgba(255, 255, 255, ${(a * 0.7).toFixed(2)})`);
    }

    // 9. Multi-layer gentle falling snow across the entire viaduct
    for (const fl of snowflakes) {
      const fx = Math.floor((fl.x - t * fl.spd * 0.35 + Math.sin(t * 1.5 + fl.phase) * 3 + VIEW_W * 4) % VIEW_W);
      const fy = Math.floor((fl.y + t * fl.spd) % VIEW_H);
      spx(fx, fy, fl.big ? 2 : 1, fl.big ? 2 : 1, fl.big ? "#ffffff" : "rgba(232, 244, 255, 0.85)");
    }

    // 10. Cinema letterbox bars & warm Russian arrival title
    spx(0, 0, VIEW_W, 11, "#050812");
    spx(0, VIEW_H - 13, VIEW_W, 13, "#050812");
    const caption = elapsed < 4.5
      ? "СНЕЖНЫЙ ЭКСПРЕСС ИДЁТ ПО ВИАДУКУ..."
      : "СТАНЦИЯ 00:00! ДО 2027 ГОДА 5 МИНУТ";
    drawPixelText(spx, caption, VIEW_W / 2, VIEW_H - 10, PAL.gold, { scale: 1 });

    // Smooth fade-in and fade-out transitions
    if (elapsed < 0.75) {
      spx(0, 0, VIEW_W, VIEW_H, `rgba(5, 8, 18, ${(1 - elapsed / 0.75).toFixed(2)})`);
    } else if (elapsed > DURATION - 0.85) {
      spx(0, 0, VIEW_W, VIEW_H, `rgba(5, 8, 18, ${((elapsed - (DURATION - 0.85)) / 0.85).toFixed(2)})`);
    }
  }

  return {
    start,
    skip: finish,
    update,
    draw,
    isActive: () => active,
  };
}
