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

    const mx2 = 212, my2 = 109 + sy;
    spx(mx2, my2, 11, 11, PAL.ink);
    spx(mx2 + 1, my2 + 1, 9, 9, PAL.cream);
    spx(mx2 + 1, my2 + 1, 9, 2, PAL.cocoa);
    spx(mx2 + 11, my2 + 3, 2, 5, PAL.ink);
    const stY = Math.floor((t * 10) % 10);
    spx(mx2 + 4, my2 - 2 - stY, 1, 2, "rgba(255,245,220,0.45)");
    spx(mx2 + 7, my2 - 5 - ((stY + 4) % 10), 1, 2, "rgba(255,245,220,0.38)");
  }

  return { update, render };
}
