import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";

export function createMenuBg() {
  const menuStars = Array.from({ length: 65 }, () => ({
    x: 16 + Math.floor(Math.random() * 224), y: 12 + Math.floor(Math.random() * 72),
    phase: Math.random() * 6.28, big: Math.random() > 0.85
  }));
  const menuFarPines = Array.from({ length: 24 }, (_, i) => ({ x: i * 14 + Math.floor(Math.random() * 5), h: 32 + Math.floor(Math.random() * 18) }));
  const menuMidPines = Array.from({ length: 16 }, (_, i) => ({ x: i * 21 + Math.floor(Math.random() * 8), h: 48 + Math.floor(Math.random() * 24) }));
  const menuNearPines = Array.from({ length: 10 }, (_, i) => ({ x: i * 34 + Math.floor(Math.random() * 12), h: 66 + Math.floor(Math.random() * 24) }));
  const menuSnow = Array.from({ length: 70 }, () => ({
    x: 14 + Math.random() * 228, y: 10 + Math.random() * 116,
    vx: -32 - Math.random() * 26, vy: 10 + Math.random() * 12, big: Math.random() > 0.72
  }));

  function update(dt) {
    for (const s of menuSnow) {
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < 12) s.x = 244;
      if (s.y > 126) { s.y = 10; s.x = 14 + Math.random() * 228; }
    }
  }

  function render(R, t) {
    const { spx } = R;
    const sy = Math.sin(t * 2.0) > 0.86 ? 1 : 0;
    spx(14, 10, 228, 36, PAL.skyTop);
    spx(14, 46, 228, 34, PAL.skyMid);
    spx(14, 80, 228, 46, PAL.skyLow);

    for (let x = 14; x < 242; x += 2) {
      spx(x, 45, 1, 1, PAL.skyMid);
      spx(x + 1, 46, 1, 1, PAL.skyTop);
      spx(x, 79, 1, 1, PAL.skyLow);
    }

    for (const st of menuStars) {
      const tw = Math.sin(t * 2.2 + st.phase);
      if (tw > -0.3) {
        spx(st.x, st.y, 1, 1, tw > 0.65 ? PAL.cream : PAL.snowMist);
        if (st.big && tw > 0.7) {
          spx(st.x - 1, st.y, 3, 1, PAL.gold);
          spx(st.x, st.y - 1, 1, 3, PAL.gold);
        }
      }
    }

    const mx = 204, my = 24;
    spx(mx, my, 10, 10, PAL.cream);
    spx(mx + 3, my + 1, 7, 8, PAL.skyTop);
    spx(mx - 1, my + 2, 1, 6, PAL.cream);
    spx(mx + 2, my - 1, 6, 1, PAL.cream);
    spx(mx + 2, my + 10, 6, 1, PAL.cream);

    function drawPineLayer(list, speed, tiers, baseY, opts) {
      const span = 340;
      for (const p of list) {
        const px0 = 12 + (((p.x - Math.floor(t * speed)) % span + span) % span) - 40;
        R.drawLushPine(px0, baseY, tiers, { screen: true, clipX1: 14, clipX2: 242, ...opts });
      }
    }
    drawPineLayer(menuFarPines, 12, 4, 116, { darkOnly: true, pineDark: PAL.pineFar, tierH: 9, stepW: 2 });
    drawPineLayer(menuMidPines, 28, 5, 120, { darkOnly: false, pineMid: PAL.pineMid, pineFar: PAL.pineFar, tierH: 10, stepW: 3 });
    drawPineLayer(menuNearPines, 58, 5, 126, { darkOnly: false, pineMid: PAL.pineDark, pineFar: PAL.pineMid, tierH: 12, stepW: 4 });

    spx(14, 114, 228, 12, PAL.snowCrisp);
    spx(14, 118, 228, 8, PAL.snowMist);
    for (const s of menuSnow) spx(s.x, s.y, s.big ? 2 : 1, s.big ? 2 : 1, PAL.snowCrisp);

    for (let i = 0; i < 4; i++) {
      spx(20 + i * 24, 16 + i * 2, 18, 1, "rgba(255, 245, 220, 0.14)");
      spx(18 + i * 24, 17 + i * 2, 14, 1, "rgba(255, 245, 220, 0.08)");
    }

    spx(0, 0, VIEW_W, 12 + sy, PAL.wood1);
    spx(0, 11 + sy, VIEW_W, 2, PAL.ink);
    spx(0, 122 + sy, VIEW_W, 22, PAL.wood1);
    spx(0, 120 + sy, VIEW_W, 2, PAL.wood3);
    spx(0, 119 + sy, VIEW_W, 1, PAL.ink);
    spx(0, 125 + sy, VIEW_W, 3, PAL.wood2);
    spx(0, 128 + sy, VIEW_W, 1, PAL.ink);
    spx(0, 0, 16, VIEW_H, PAL.wood1);
    spx(16, 12 + sy, 2, 108, PAL.wood2);
    spx(18, 12 + sy, 1, 108, PAL.ink);
    spx(240, 0, 16, VIEW_H, PAL.wood1);
    spx(238, 12 + sy, 2, 108, PAL.wood2);
    spx(237, 12 + sy, 1, 108, PAL.ink);

    for (let y = 12 + sy; y < 118 + sy; y++) {
      const wL = 10 + Math.round(Math.sin(y * 0.1) * 2) - Math.floor((y - 12) * 0.04);
      spx(17, y, Math.max(4, wL), 1, y % 4 === 0 ? PAL.berry0 : PAL.berry1);
      spx(238 - Math.max(4, wL), y, Math.max(4, wL), 1, y % 4 === 0 ? PAL.berry0 : PAL.berry1);
    }
    spx(17, 74 + sy, 9, 2, PAL.gold);
    spx(230, 74 + sy, 9, 2, PAL.gold);

    // Large, cozy hand-shaded train tea glass in an ornate brass podstakannik on the wooden sill!
    const gx = 202, gy = 97 + sy;
    if (R.drawSoftGlow) R.drawSoftGlow(gx + 11, gy + 11, 18, "rgba(255, 210, 120, 0.22)", true);

    // Subtle cast shadow & porcelain saucer on the wooden ledge
    spx(gx - 3, gy + 26, 28, 3, "rgba(18, 10, 14, 0.42)");
    spx(gx - 2, gy + 24, 26, 3, PAL.ink);
    spx(gx - 1, gy + 25, 24, 1, "#d8e4f0");
    spx(gx + 1, gy + 24, 20, 1, "#ffffff");

    // Teaspoon handle peeking out diagonally on the left
    spx(gx + 4, gy - 5, 2, 2, PAL.ink);
    spx(gx + 5, gy - 4, 2, 2, "#d8e4f0");
    spx(gx + 6, gy - 2, 2, 3, "#a8b9cc");
    spx(gx + 7, gy + 1, 1, 2, "#ffffff");

    // Faceted crystal glass body (upper half, x=gx+1..gx+20, y=gy..gy+13)
    spx(gx + 1, gy, 20, 14, PAL.ink);
    spx(gx + 2, gy + 1, 18, 12, "#24344d"); // glass tint
    // Rim highlight (elliptical crystal glass lip)
    spx(gx + 2, gy + 1, 18, 2, "#dcecf8");
    spx(gx + 3, gy + 1, 16, 1, "#ffffff");
    // Glowing hot amber tea inside the glass
    spx(gx + 3, gy + 3, 16, 10, "#9e3d16");
    spx(gx + 3, gy + 3, 16, 4, "#c95b1e");
    spx(gx + 4, gy + 3, 14, 2, "#e88b2e");
    spx(gx + 5, gy + 3, 10, 1, "#ffd978");
    // Floating golden lemon slice near the top right
    spx(gx + 13, gy + 3, 5, 3, "#ffe46b");
    spx(gx + 14, gy + 4, 3, 1, "#fff8c4");
    // Crisp vertical crystal glass facet highlights
    spx(gx + 4, gy + 2, 2, 10, "rgba(255, 250, 235, 0.42)");
    spx(gx + 7, gy + 3, 1, 9, "rgba(255, 250, 235, 0.22)");
    spx(gx + 17, gy + 3, 1, 9, "rgba(255, 224, 150, 0.26)");

    // Ornate curved brass podstakannik handle on the right (x=gx+21..gx+28)
    spx(gx + 21, gy + 11, 6, 2, PAL.ink);
    spx(gx + 26, gy + 12, 3, 9, PAL.ink);
    spx(gx + 21, gy + 20, 6, 2, PAL.ink);
    spx(gx + 21, gy + 12, 5, 1, PAL.gold);
    spx(gx + 26, gy + 13, 2, 7, "#c98f2c");
    spx(gx + 27, gy + 13, 1, 6, PAL.gold);
    spx(gx + 21, gy + 20, 5, 1, "#9c681c");

    // Ornate vintage brass podstakannik holder (lower half, y=gy+11..gy+24)
    spx(gx, gy + 11, 22, 13, PAL.ink);
    spx(gx + 1, gy + 12, 20, 11, "#9c681c"); // antique bronze shadow
    spx(gx + 2, gy + 12, 16, 11, "#c98f2c"); // mid brass
    spx(gx + 3, gy + 12, 6, 11, PAL.gold);   // warm specular left band
    spx(gx + 4, gy + 12, 2, 11, "#fff2b2");  // bright metallic glint
    // Top & bottom engraved brass rim bands
    spx(gx, gy + 11, 22, 2, PAL.ink);
    spx(gx + 1, gy + 11, 20, 1, PAL.gold);
    spx(gx - 1, gy + 22, 24, 3, PAL.ink);
    spx(gx, gy + 23, 22, 1, "#c98f2c");
    spx(gx + 2, gy + 23, 8, 1, PAL.gold);
    // Embossed medallion / winter star filigree in the center of the holder
    spx(gx + 8, gy + 14, 6, 6, "#7a4c12");
    spx(gx + 9, gy + 15, 4, 4, "#9e3d16"); // tea peeking through filigree cutout!
    spx(gx + 10, gy + 15, 2, 4, PAL.gold);
    spx(gx + 9, gy + 16, 4, 2, PAL.gold);
    spx(gx + 10, gy + 16, 2, 2, "#fff5cc");

    // 3 gentle curling animated steam wisps rising from the hot tea
    for (let i = 0; i < 3; i++) {
      const prog = ((t * 0.55 + i * 0.33) % 1);
      const stY = Math.floor(gy - 2 - prog * 16);
      const stX = gx + 6 + i * 5 + Math.round(Math.sin(t * 2.8 + i * 2.1 + prog * 4) * 1.5);
      const a = Math.sin(prog * Math.PI) * 0.55;
      if (a > 0.08) {
        spx(stX, stY, 2, 2, `rgba(255, 248, 230, ${a.toFixed(2)})`);
        spx(stX + 1, stY - 2, 1, 2, `rgba(255, 248, 230, ${(a * 0.65).toFixed(2)})`);
      }
    }
  }

  return { update, render };
}
