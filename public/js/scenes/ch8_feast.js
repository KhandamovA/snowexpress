import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";
import { drawBorisStanding, drawImbir, drawYuzu, drawPlyukh } from "../entities/npcs.js";

// Chapter 8 Sub-Location 2: «Праздничный павильон и стол» (Grand timber-beam winter conservatory & lavish feast, 380px!)
export function createCh8FeastScene(getQuest) {
  const WORLD_W = 380;
  const winSnow = Array.from({ length: 42 }, (_, i) => ({
    x: (i * 17) % WORLD_W,
    y: 26 + ((i * 11) % 52),
    spd: 8 + (i % 3) * 4,
  }));

  const spots = {
    exitDoor:   { x: 44,  y: 118, radius: 26 },
    feastTable: { x: 190, y: 118, radius: 64 },
    borisYuzu:  { x: 318, y: 118, radius: 42 },
  };

  function clampWalkable(x, y) {
    return {
      x: Math.max(28, Math.min(WORLD_W - 28, x)),
      y: Math.max(108, Math.min(130, y)),
    };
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

  function update(dt) {
    for (const s of winSnow) {
      s.y += s.spd * dt;
      if (s.y > 78) s.y = 26;
    }
  }

  function draw(R, t, players, cam, activeIdx, showHint) {
    const { px, spx, drawSoftGlow } = R;

    // 1. Cozy Alpine Chalet Conservatory Interior — warm honey-wood walls & timber rafters!
    spx(0, 0, VIEW_W, VIEW_H, "#382119");
    px(0, 0, WORLD_W, 18, "#291712");
    px(0, 18, WORLD_W, 3, "#6b4028");
    // Warm timber wall planks
    px(0, 21, WORLD_W, 83, "#4d2d20");
    for (let py = 26; py < 104; py += 10) px(0, py, WORLD_W, 1, "#3d2218");

    // 2. THREE TALL ARCHED FROSTED-GLASS WINDOWS looking out at the snowy starlit night!
    for (const wx of [92, 174, 256]) {
      px(wx - 2, 26, 54, 56, "#2c1812");
      px(wx, 28, 50, 52, "#102042"); // midnight winter sky outside
      // Aurora ribbon seen through frosted glass
      px(wx + 2, 34, 46, 5, "rgba(100, 236, 194, 0.22)");
      // Falling snow visible outside each window!
      for (const s of winSnow) {
        if (s.x >= wx + 2 && s.x <= wx + 47) px(s.x, s.y, 1, 1, "#e8f2fc");
      }
      // Snowdrifts on window sill & wooden mullions
      px(wx, 75, 50, 5, "#dcebfa");
      px(wx + 24, 28, 2, 52, "#3b2016");
      px(wx, 52, 50, 2, "#3b2016");
      // Evergreen garland + red bow framing top of each window!
      px(wx - 2, 25, 54, 4, "#16523e");
      px(wx + 22, 26, 6, 4, "#d92b44");
      for (let gx = wx + 2; gx < wx + 48; gx += 8) px(gx, 28, 2, 2, PAL.gold);
    }

    // 3. Stone Hearth Fireplace on the right (x = 324..366) crackling with warm fire!
    px(326, 44, 38, 60, "#464d5e");
    px(328, 46, 34, 58, "#5d667a");
    px(324, 42, 42, 4, "#593222"); // wooden mantel
    // Christmas stockings hanging from mantel!
    px(330, 46, 5, 8, "#c93448"); px(330, 46, 5, 2, "#ffffff");
    px(340, 46, 5, 8, "#1e7a56"); px(340, 46, 5, 2, "#ffffff");
    px(350, 46, 5, 8, "#c93448"); px(350, 46, 5, 2, "#ffffff");
    // Crackling hearth fire
    px(334, 76, 22, 28, "#1a1014");
    const flk = Math.sin(t * 14) > 0 ? 1 : 0;
    px(338, 92, 14, 10, "#ff6a24");
    px(340, 86 - flk, 10, 12, "#ffae36");
    px(342, 90, 6, 8, "#fff2b3");
    drawSoftGlow(345, 92, 28, "rgba(255, 168, 70, 0.34)");

    // 4. Warm Parquet Floor & Festive Woven Rug
    px(0, 104, WORLD_W, 40, "#633c28");
    for (let fy = 106; fy < 142; fy += 6) px(0, fy, WORLD_W, 1, "#4f2e1e");
    px(74, 110, 232, 24, "#851e30");
    px(76, 112, 228, 20, "#691625");
    px(78, 113, 224, 1, PAL.gold); px(78, 130, 224, 1, PAL.gold);

    // 5. Arched Exit Door back to «Станция 00:00» (x = 28..60)
    px(28, 52, 32, 52, "#261410");
    px(30, 50, 28, 54, "#3b2018");
    px(32, 54, 24, 48, "#593222");
    px(35, 57, 8, 14, "#16294f"); px(45, 57, 8, 14, "#16294f");
    px(43, 54, 2, 48, "#261410");
    px(40, 82, 2, 3, PAL.gold); px(46, 82, 2, 3, PAL.gold);
    px(39, 43, 10, 6, "#1a5c46"); px(42, 45, 4, 2, "#d92b44");

    // 6. GRAND LAVISH FAIRYTALE BANQUET TABLE (x = 96..278, y = 84..108!)
    px(102, 98, 6, 12, "#3b2016"); px(266, 98, 6, 12, "#3b2016");
    px(96, 84, 182, 16, "#8c1b2e");  // rich crimson banquet cloth
    px(97, 84, 180, 4, "#b82840");   // bright tabletop highlight
    px(106, 85, 162, 14, "#fff2dc"); // cream lace table runner!
    px(108, 86, 158, 12, "#8c1b2e");
    // Scalloped golden embroidered hem
    for (let hx = 98; hx < 276; hx += 6) {
      px(hx, 99, 5, 2, PAL.gold);
      px(hx + 1, 101, 3, 1, "#b82840");
    }

    // Feast Treats across the entire grand table!
    // (a) Gleaming Golden Brass Samovar with curling steam (x = 108)
    px(108, 70, 13, 14, "#b87e24"); px(109, 71, 11, 12, PAL.gold);
    px(111, 72, 3, 9, "#fff3b8"); px(112, 66, 5, 4, PAL.gold);
    px(106, 74, 2, 5, "#b87e24"); px(121, 74, 2, 5, "#b87e24");
    const stY = Math.floor((t * 10) % 9);
    px(114, 62 - stY, 2, 3, "rgba(255,248,235,0.6)");
    px(116, 57 - stY, 2, 2, "rgba(255,248,235,0.35)");

    // (b) 3-Branch Brass Candelabra #1 (x = 132)
    px(132, 74, 2, 10, PAL.gold); px(128, 76, 10, 2, PAL.gold);
    for (const cx of [128, 132, 136]) {
      px(cx, 70, 2, 6, PAL.cream);
      px(cx, 67, 2, 3, Math.sin(t * 14 + cx) > 0 ? PAL.gold : "#ff9436");
    }
    drawSoftGlow(133, 69, 16, "rgba(255, 214, 120, 0.36)");

    // (c) Gingerbread House dusted with sugar icing (x = 148..166)
    px(148, 75, 16, 9, "#a85e2a");
    for (let r = 0; r < 6; r++) px(146 + r, 75 - r, 20 - r * 2, 1, r >= 4 ? "#ffffff" : "#c77438");
    px(146, 74, 20, 2, "#ffffff"); // icing roof eaves
    px(154, 79, 4, 5, "#592b18"); px(150, 77, 3, 3, PAL.gold); px(159, 77, 3, 3, PAL.gold);

    // (d) Grand 3-Tier Frosted New Year's Cake with Berries & Sparkler (x = 176..200)
    px(176, 81, 22, 4, PAL.gold);
    px(178, 75, 18, 6, "#fff5e6"); px(178, 78, 18, 2, "#d97a48");
    px(180, 69, 14, 6, "#fff5e6"); px(180, 72, 14, 1, "#e0344c");
    px(183, 64, 8, 5, "#fff5e6");
    px(184, 64, 2, 2, "#e0344c"); px(188, 64, 2, 2, "#e0344c");
    px(186, 59, 2, 5, PAL.gold);
    drawSoftGlow(187, 59, 10, "rgba(255, 232, 140, 0.42)");

    // (e) Crystal Bowl Piled High with Bright Orange Mandarins (x = 208..228)
    px(208, 80, 18, 5, "#9ec8eb"); px(210, 81, 14, 3, "#d4ecff");
    px(210, 76, 5, 5, "#ff8b24"); px(215, 76, 5, 5, "#ffa336"); px(220, 77, 4, 4, "#ff7b1c");
    px(213, 72, 5, 5, "#ff9929"); px(217, 73, 4, 4, "#ff8520");
    px(215, 71, 3, 2, "#3ba85c"); // mandarin leaves

    // (f) Glazed Cookie Platter, Steaming Cocoa Mugs & Candelabra #2 (x = 234..272)
    px(234, 82, 14, 2, PAL.cream);
    px(236, 79, 4, 3, "#c47434"); px(241, 79, 4, 3, "#d68642"); px(238, 77, 4, 2, "#ffdf80");
    px(250, 78, 5, 6, "#c93448"); px(251, 77, 3, 1, "#ffffff");
    px(257, 78, 5, 6, "#2a6cb8"); px(258, 77, 3, 1, "#ffffff");
    px(266, 74, 2, 10, PAL.gold); px(266, 70, 2, 4, PAL.cream); px(266, 67, 2, 3, PAL.gold);
    drawSoftGlow(267, 68, 12, "rgba(255, 214, 120, 0.36)");

    // 7. Authentic Friends celebrating at the Feast Table!
    drawImbir(R, 124, 112, t, false);
    drawPlyukh(R, 248, 114, t, true);
    drawBorisStanding(R, 304, 116, t, true); // 1-to-1 authentic Boris from the train!
    drawYuzu(R, 336, 114, t, { inBath: false, hasMandarin: true, flip: true });

    // 8. Players & [E] Hint
    const sorted = [...players].sort((a, b) => a.y - b.y);
    for (const pl of sorted) drawPlayer(R, pl, t, 0);

    const near = showHint ? getNearestSpot(players[activeIdx]) : null;
    if (near && spots[near]) {
      const sp = spots[near];
      const hy = 68 + Math.floor(Math.sin(t * 5) * 2);
      px(sp.x - 6, hy, 12, 10, PAL.ink); px(sp.x - 5, hy + 1, 10, 8, PAL.gold);
      px(sp.x - 2, hy + 3, 4, 1, PAL.ink); px(sp.x - 2, hy + 5, 3, 1, PAL.ink);
      px(sp.x - 2, hy + 7, 4, 1, PAL.ink); px(sp.x - 2, hy + 3, 1, 5, PAL.ink);
    }
  }

  return { WORLD_W, worldWidth: WORLD_W, clampWalkable, getNearestSpot, isLocked: () => false, update, draw };
}
