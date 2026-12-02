import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";

// Chapter 7 Bonus Sky & SPACE Location: «Полёт на воздушном шаре до самого Космоса»!
// True vertical-scrolling altitude layers (0..2000m, ~18-20s scenic climb):
// Every cloud deck, bird flock, airship, aurora curtain, satellite, space station & starfield
// scrolls vertically downward as skyAlt rises, plus vertical wind/stardust streaks while climbing!
// Clean, crisp retro pixel-art Space at 1580..2000m (dithered nebula, Cassini-division Saturn,
// cratered Moon with terminator shading, spiral galaxy, crisp curved Earth horizon — zero muddy blur!).
export function createCh7BalloonScene() {
  const WORLD_W = VIEW_W;
  const MAX_ALT = 2000;
  let skyAlt = 140;
  let targetAlt = 140;
  let climbSpeed = 0; // current vertical speed m/s (drives vertical airflow streaks!)
  let burnerT = 0;
  let swayT = 0;

  let flightMode = "fly"; // "ascent" | "fly" | "descent"
  let ascentFrac = 1;
  let descentCb = null;

  const ZONES = [
    { min: 0,    name: "Зимний лес" },
    { min: 350,  name: "Море облаков" },
    { min: 750,  name: "Корона сияния" },
    { min: 1150, name: "Стратосфера" },
    { min: 1580, name: "ОТКРЫТЫЙ КОСМОС" },
  ];

  function getZoneIdx(alt) {
    let idx = 0;
    for (let i = 0; i < ZONES.length; i++) if (alt >= ZONES[i].min) idx = i;
    return idx;
  }

  // Two parallax starfields that scroll vertically as you climb!
  const starsFar = Array.from({ length: 110 }, (_, i) => ({
    x: (i * 41 + (i % 7) * 17) % VIEW_W,
    y: (i * 23) % VIEW_H,
    phase: i * 0.61,
    col: i % 6 === 0 ? PAL.gold : (i % 9 === 0 ? "#a8d8ff" : PAL.snowCrisp),
  }));
  const starsNear = Array.from({ length: 75 }, (_, i) => ({
    x: (i * 53 + (i % 5) * 19) % VIEW_W,
    y: (i * 31) % VIEW_H,
    phase: i * 0.83,
    cross: i % 7 === 0,
    spaceOnly: i >= 35,
    col: i % 4 === 0 ? PAL.gold : (i % 5 === 0 ? "#9ce8ff" : (i % 11 === 0 ? "#ffd1eb" : "#ffffff")),
  }));

  // Sculpted volumetric clouds placed at real world altitudes so you visibly fly UP through them!
  const cloudBank = [
    { x: 18,  alt: 260, w: 54, h: 12, vx: -5,  front: false },
    { x: 148, alt: 300, w: 62, h: 14, vx: -4,  front: false },
    { x: 76,  alt: 370, w: 58, h: 13, vx: -7,  front: true  },
    { x: 204, alt: 410, w: 50, h: 12, vx: -6,  front: false },
    { x: 12,  alt: 480, w: 66, h: 14, vx: -8,  front: true  },
    { x: 134, alt: 540, w: 56, h: 13, vx: -5,  front: false },
    { x: 54,  alt: 620, w: 60, h: 12, vx: -7,  front: true  },
    { x: 188, alt: 690, w: 52, h: 11, vx: -6,  front: false },
  ];

  // Vertical airflow / ascent slipstream particles when climbing!
  const windStreaks = Array.from({ length: 24 }, (_, i) => ({
    x: (i * 29 + 7) % VIEW_W,
    y: (i * 19) % VIEW_H,
    len: 3 + (i % 4),
    speed: 38 + (i % 5) * 14,
  }));

  const skyLanterns = Array.from({ length: 8 }, (_, i) => ({
    x: 18 + ((i * 31) % 220), y: 20 + ((i * 19) % 94), vy: -3.2 - (i % 3) * 1.3, phase: i * 0.8, custom: false,
  }));

  // Altitude wonders bound to real world altitudes!
  const owls = [
    { x: -24, alt: 430, vx: 15, flap: 0 },
    { x: -56, alt: 455, vx: 13, flap: 2.1 },
    { x: -84, alt: 415, vx: 16, flap: 4.2 },
  ];
  const neighborBalloon = { x: 214, alt: 520, vx: -2.5 };
  const airship = { x: -34, alt: 630, vx: 8.5 };
  const upHouse = { x: 46, alt: 560, vx: 5.4 };
  const satellite = { x: -20, alt: 1310, vx: 11 };
  const station = { x: 222, alt: 1450, vx: -5.5 };
  const comet = { x: 265, alt: 980, vx: -28, vy: 4 };

  const shootingStars = [];
  let starTimer = 1.6;
  const fx = [];

  const spots = {
    lanternRail: { x: 108, y: 108, radius: 13 },
    burnerCord:  { x: 122, y: 108, radius: 13 },
    skyScope:    { x: 136, y: 108, radius: 13 },
    descentRope: { x: 149, y: 108, radius: 13 },
  };

  function altToY(worldAlt, scale = 0.42) {
    return Math.floor(72 + (skyAlt - worldAlt) * scale);
  }

  function startAscent() {
    flightMode = "ascent";
    ascentFrac = 0;
    skyAlt = 0;
    targetAlt = 140;
    climbSpeed = 35;
    descentCb = null;
    burnerT = 2.4;
    fx.length = 0;
    for (let i = 0; i < 24; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      const sp = 14 + Math.random() * 28;
      fx.push({ x: 128, y: 74, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.6 + Math.random() * 0.5, col: i % 2 === 0 ? PAL.gold : "#ff8c2e" });
    }
  }

  function startDescent(onDone) {
    if (flightMode === "descent") return;
    flightMode = "descent";
    targetAlt = 0;
    descentCb = onDone || null;
  }

  function isCutscene() {
    return flightMode === "ascent" || flightMode === "descent";
  }

  function setAltitudeForTest(alt) {
    flightMode = "fly";
    ascentFrac = 1;
    skyAlt = alt;
    targetAlt = alt;
    climbSpeed = alt < 2000 ? 75 : 0;
  }

  function clampWalkable(x, y) {
    return {
      x: Math.max(105, Math.min(151, x)),
      y: Math.max(106, Math.min(112, y)),
    };
  }

  function getNearestSpot(pl) {
    if (isCutscene()) return null;
    let best = null, bestD = Infinity;
    for (const [k, s] of Object.entries(spots)) {
      const d = Math.hypot(pl.x - s.x, pl.y - s.y);
      if (d < s.radius && d < bestD) { best = k; bestD = d; }
    }
    return best;
  }

  function triggerBurner() {
    const prevZone = getZoneIdx(targetAlt);
    burnerT = 2.3;
    targetAlt = Math.min(MAX_ALT, targetAlt + 200);
    const nextZone = getZoneIdx(targetAlt);
    for (let i = 0; i < 22; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.3;
      const sp = 18 + Math.random() * 32;
      fx.push({ x: 128, y: 73, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45 + Math.random() * 0.4, col: i % 2 === 0 ? PAL.gold : "#ff8c2e" });
    }
    return { alt: Math.round(targetAlt), curAlt: Math.round(skyAlt), zoneIdx: nextZone, zoneName: ZONES[nextZone].name, reachedNewZone: nextZone > prevZone };
  }

  function releaseBasketLantern(px) {
    skyLanterns.push({
      x: px || 96, y: 96, vx: -9, vy: -14, phase: Math.random() * 6, custom: true, trail: [],
    });
    if (skyLanterns.length > 18) skyLanterns.shift();
    spawnSkySparkles(px || 96, 94);
  }

  function triggerMeteorShower() {
    for (let i = 0; i < 7; i++) {
      shootingStars.push({
        x: 100 + i * 24 + Math.random() * 18,
        y: 6 + (i % 3) * 10 + Math.random() * 8,
        vx: -115 - Math.random() * 55,
        vy: 26 + Math.random() * 18,
        life: 0.78 + i * 0.08,
      });
    }
    spawnSkySparkles(136, 86);
  }

  function spawnSkySparkles(x, y) {
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 16 + Math.random() * 34;
      const cols = [PAL.gold, "#9ce8ff", "#ff99cc", PAL.cream];
      fx.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.5 + Math.random() * 0.45, col: cols[i % cols.length] });
    }
  }

  function update(dt) {
    swayT += dt;
    if (burnerT > 0) burnerT = Math.max(0, burnerT - dt);

    const prevAlt = skyAlt;
    if (flightMode === "ascent") {
      ascentFrac = Math.min(1, ascentFrac + dt / 4.2);
      skyAlt = ascentFrac * 140;
      if (ascentFrac < 0.75 && Math.random() < dt * 9) {
        fx.push({
          x: 126 + Math.random() * 4, y: 74,
          vx: (Math.random() - 0.5) * 14, vy: -18 - Math.random() * 14,
          life: 0.35 + Math.random() * 0.25, col: Math.random() > 0.4 ? PAL.gold : "#ff7b29",
        });
      }
      if (ascentFrac >= 1) {
        flightMode = "fly";
        skyAlt = 140;
        targetAlt = 140;
        spawnSkySparkles(128, 66);
      }
    } else if (flightMode === "descent") {
      skyAlt = Math.max(0, skyAlt - Math.max(150, skyAlt * 0.85) * dt);
      ascentFrac = Math.min(1, skyAlt / 140);
      if (skyAlt <= 1) {
        flightMode = "fly";
        ascentFrac = 1;
        skyAlt = 0;
        const cb = descentCb;
        descentCb = null;
        if (cb) cb();
        return;
      }
    } else {
      const diff = targetAlt - skyAlt;
      if (diff > 0.5) {
        skyAlt += Math.min(diff, 100 * dt);
        if (Math.random() < dt * 7) {
          fx.push({
            x: 126 + Math.random() * 4, y: 74,
            vx: (Math.random() - 0.5) * 12, vy: -16 - Math.random() * 12,
            life: 0.3, col: Math.random() > 0.4 ? PAL.gold : "#ff7b29",
          });
        }
      }
    }
    climbSpeed = dt > 0 ? (skyAlt - prevAlt) / dt : 0;

    // Scroll vertical airflow streaks downward proportionally to climbSpeed!
    const vFlow = Math.max(0, climbSpeed) * 0.9;
    if (vFlow > 4) {
      for (const w of windStreaks) {
        w.y += (w.speed * 0.5 + vFlow) * dt;
        if (w.y > VIEW_H + 6) { w.y = -6; w.x = (w.x + 47) % VIEW_W; }
      }
    }

    for (const c of cloudBank) {
      c.x += c.vx * dt;
      if (c.x + c.w < -16) c.x = VIEW_W + 16;
    }
    for (const l of skyLanterns) {
      l.y += (l.vy + Math.max(0, climbSpeed) * 0.25) * dt;
      l.x += Math.sin(swayT * 1.4 + l.phase) * 3.0 * dt;
      if (l.y < -10) { l.y = 136; l.x = 14 + Math.random() * 228; l.vy = -3.2 - Math.random() * 1.4; l.custom = false; }
      if (l.y > VIEW_H + 10) { l.y = -6; l.x = 14 + Math.random() * 228; }
    }
    for (const o of owls) {
      o.x += o.vx * dt; o.flap += dt * 7;
      if (o.x > VIEW_W + 32) o.x = -36;
    }
    neighborBalloon.x += neighborBalloon.vx * dt;
    if (neighborBalloon.x < -30) neighborBalloon.x = VIEW_W + 26;

    airship.x += airship.vx * dt;
    if (airship.x > VIEW_W + 46) airship.x = -46;

    upHouse.x += upHouse.vx * dt;
    if (upHouse.x > VIEW_W + 48) upHouse.x = -48;

    satellite.x += satellite.vx * dt;
    if (satellite.x > VIEW_W + 30) satellite.x = -26;

    station.x += station.vx * dt;
    if (station.x < -40) station.x = VIEW_W + 36;

    comet.x += comet.vx * dt;
    if (comet.x < -45) comet.x = VIEW_W + 45;

    starTimer -= dt;
    if (starTimer <= 0) {
      starTimer = skyAlt > 1100 ? (1.2 + Math.random() * 1.5) : (2.2 + Math.random() * 2.4);
      shootingStars.push({
        x: 130 + Math.random() * 120, y: 4 + Math.random() * 36,
        vx: -115 - Math.random() * 55, vy: 26 + Math.random() * 18, life: 0.72,
      });
    }
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const ss = shootingStars[i];
      ss.x += ss.vx * dt; ss.y += ss.vy * dt; ss.life -= dt;
      if (ss.life <= 0) shootingStars.splice(i, 1);
    }
    for (let i = fx.length - 1; i >= 0; i--) {
      const p = fx[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) fx.splice(i, 1);
    }
  }

  function lerpHex(c1, c2, f) {
    const t = Math.max(0, Math.min(1, f));
    const r1 = parseInt(c1.slice(1, 3), 16), g1 = parseInt(c1.slice(3, 5), 16), b1 = parseInt(c1.slice(5, 7), 16);
    const r2 = parseInt(c2.slice(1, 3), 16), g2 = parseInt(c2.slice(3, 5), 16), b2 = parseInt(c2.slice(5, 7), 16);
    return `rgb(${Math.round(r1 + (r2 - r1) * t)},${Math.round(g1 + (g2 - g1) * t)},${Math.round(b1 + (b2 - b1) * t)})`;
  }

  // Sculpted volumetric pixel cloud with moonlit top highlight & cool twilight belly!
  function drawFluffyCloud(spx, x0, y0, w, h) {
    const cx = Math.floor(x0), cy = Math.floor(y0);
    spx(cx + 8, cy - 4, Math.floor(w * 0.45), 5, "#dcebff");
    spx(cx + Math.floor(w * 0.4), cy - 6, Math.floor(w * 0.36), 7, "#ebf4ff");
    spx(cx + 3, cy, w - 6, h - 3, "#a8c6e8");
    spx(cx, cy + 3, w, h - 4, "#6f92bf");
    spx(cx + 4, cy + h - 3, w - 8, 3, "#496996");
  }

  // Crisp retro-pixel Saturn with Cassini Division & ring shadow across the gas bands!
  function drawCleanSaturn(spx, cx, cy) {
    // Back half of tilted ring
    for (let dx = -25; dx <= 25; dx++) {
      const dy = Math.round(dx * 0.26 - 4);
      if (Math.abs(dx) > 9) {
        spx(cx + dx, cy + dy, 1, 1, "#d9a066");
        if (Math.abs(dx) !== 17 && Math.abs(dx) !== 18) spx(cx + dx, cy + dy + 1, 1, 1, "#f7dc9c"); // Cassini gap!
      }
    }
    // Shaded banded sphere (radius 12) with crisp pixel dithering on shadow limb!
    for (let dy = -12; dy <= 12; dy++) {
      const hw = Math.floor(Math.sqrt(Math.max(0, 144 - dy * dy)));
      let band = "#e8bc79";
      if (dy < -8) band = "#b87946";
      else if (dy >= -5 && dy <= -3) band = "#fae2aa";
      else if (dy >= 1 && dy <= 3) band = "#cf7f55";
      else if (dy > 7) band = "#8f513b";
      for (let dx = -hw; dx < hw; dx++) {
        let col = band;
        // Thin crisp shadow of the ring across the planet's equator
        if (dy === Math.round(dx * 0.26 + 1)) col = "#40262b";
        // Dithered terminator shadow on right side
        else if (dx > hw * 0.55) col = "#2a1b30";
        else if (dx > hw * 0.35 && ((dx + dy) & 1) === 0) col = "#543440";
        spx(cx + dx, cy + dy, 1, 1, col);
      }
    }
    // Front half of tilted ring with Cassini Division!
    for (let dx = -25; dx <= 25; dx++) {
      const dy = Math.round(dx * 0.26 + 3);
      spx(cx + dx, cy + dy, 1, 1, "#fff0bd");
      if (Math.abs(dx) !== 17 && Math.abs(dx) !== 18) spx(cx + dx, cy + dy + 1, 1, 1, "#e89cb5");
      spx(cx + dx, cy + dy + 2, 1, 1, "#b56e87");
    }
  }

  // Crisp detailed Cratered Moon with dithered terminator & rimmed craters!
  function drawCleanMoon(spx, cx, cy) {
    for (let dy = -12; dy <= 12; dy++) {
      const hw = Math.floor(Math.sqrt(Math.max(0, 144 - dy * dy)));
      for (let dx = -hw; dx < hw; dx++) {
        let col = "#e6eef7";
        if (dx > hw * 0.52) col = "#5b6d8a";
        else if (dx > hw * 0.32 && ((dx + dy) & 1) === 0) col = "#8ea3bf";
        else if (dx < -hw * 0.5) col = "#ffffff";
        spx(cx + dx, cy + dy, 1, 1, col);
      }
    }
    // Crisp rimmed lunar craters
    for (const [ox, oy, r] of [[-5, -4, 3], [2, 3, 4], [-3, 6, 2], [4, -5, 2]]) {
      spx(cx + ox - r + 1, cy + oy - r + 1, r * 2 - 1, r * 2 - 1, "#b5c5db");
      spx(cx + ox - r + 2, cy + oy - r + 2, Math.max(1, r * 2 - 3), Math.max(1, r * 2 - 3), "#9cb0cc");
      spx(cx + ox - r + 1, cy + oy + r - 1, r * 2 - 1, 1, "#f2f8ff");
    }
  }

  // Clean dithered diagonal cosmic nebula ribbon (NO muddy alpha circles!)
  function drawDitheredNebula(spx, alpha) {
    if (alpha <= 0.05) return;
    for (let x = 0; x < VIEW_W; x += 2) {
      const centerY = 18 + Math.floor(x * 0.36 + Math.sin(x * 0.035) * 12);
      for (let dy = -22; dy <= 22; dy += 2) {
        const y = centerY + dy;
        if (y < 0 || y > VIEW_H - 18) continue;
        const dist = Math.abs(dy) / 22;
        const hash = ((x * 7 + y * 13) & 7) / 8;
        if (dist + hash * 0.45 < alpha) {
          let col = "#191542";
          if (dist < 0.25) col = (x > 120) ? "#164d63" : "#401e66";
          else if (dist < 0.52) col = (x > 110) ? "#12314f" : "#29164d";
          spx(x, y, 2, 2, col);
        }
      }
    }
  }

  function drawSpiralGalaxy(spx, cx, cy, t) {
    spx(cx - 2, cy - 1, 5, 3, "#fff4d6");
    spx(cx - 1, cy - 2, 3, 5, "#ffe4a8");
    for (let a = 0; a < 22; a++) {
      const ang = a * 0.42 + t * 0.3;
      const r = 2 + a * 0.46;
      const gx = Math.round(cx + Math.cos(ang) * r * 1.45);
      const gy = Math.round(cy + Math.sin(ang) * r * 0.6);
      spx(gx, gy, 1, 1, a % 2 === 0 ? "#c89eff" : "#8be8ff");
      const gx2 = Math.round(cx - Math.cos(ang) * r * 1.45);
      const gy2 = Math.round(cy - Math.sin(ang) * r * 0.6);
      spx(gx2, gy2, 1, 1, a % 2 === 0 ? "#ffb3d9" : PAL.gold);
    }
  }

  // Easter egg: The Flying House with Colorful Balloons from «Вверх» (Up)!
  function drawUpHouse(spx, cx, cy, t) {
    const bob = Math.round(Math.sin(t * 2.2) * 1);
    const y = cy + bob;

    // 1. Strings converging from the balloon cloud down into the chimney
    spx(cx - 5, y - 10, 1, 8, "rgba(235,244,255,0.45)");
    spx(cx - 2, y - 11, 1, 9, "rgba(235,244,255,0.5)");
    spx(cx + 1, y - 11, 1, 9, "rgba(235,244,255,0.5)");
    spx(cx + 4, y - 10, 1, 8, "rgba(235,244,255,0.45)");

    // 2. Dense vibrant balloon canopy (matching reference: red, yellow, blue, green, pink, orange, purple)
    const bCols = ["#ff4d5a", "#ffd93d", "#3da5ff", "#52d15b", "#ff7ac6", "#ff8c38", "#a864ff"];
    const balloons = [
      [-12, -26, 0], [-8, -28, 1], [-4, -29, 2], [0, -29, 3], [4, -29, 4], [8, -28, 5], [11, -26, 6],
      [-14, -22, 2], [-10, -24, 3], [-6, -25, 5], [-2, -25, 0], [2, -25, 1], [6, -25, 2], [10, -24, 4], [13, -22, 3],
      [-12, -18, 4], [-8, -20, 1], [-4, -21, 6], [0, -21, 0], [4, -21, 3], [8, -20, 5], [11, -18, 2],
      [-9, -15, 3], [-5, -16, 2], [-1, -17, 4], [3, -16, 1], [7, -15, 0],
      [-5, -12, 5], [0, -13, 2], [4, -12, 6],
    ];
    for (const [bx, by, ci] of balloons) {
      spx(cx + bx, y + by, 4, 4, bCols[ci]);
      spx(cx + bx + 1, y + by, 1, 1, "#ffffff");
    }

    // 3. Chimney & twin purple-trimmed gabled roofs
    spx(cx + 2, y - 5, 3, 4, "#d9c8e3");
    spx(cx - 8, y - 3, 17, 4, PAL.ink);
    spx(cx - 7, y - 2, 15, 3, "#6c4f99");
    spx(cx - 5, y - 4, 11, 2, "#8c6ec2");
    spx(cx - 3, y - 5, 7, 1, "#a88cd9");
    spx(cx - 6, y - 4, 5, 3, "#9978c9");
    spx(cx - 5, y - 5, 3, 1, "#bfa5eb");

    // 4. Bright yellow house body with purple trim + warm glowing windows
    spx(cx - 7, y + 1, 15, 10, PAL.ink);
    spx(cx - 6, y + 1, 13, 9, "#f5cf36");
    spx(cx + 2, y + 1, 5, 9, "#d9ad26");
    spx(cx - 6, y + 9, 13, 2, "#6c4f99");
    spx(cx - 4, y + 3, 3, 3, "#fff5bd");
    spx(cx + 1, y + 3, 3, 3, "#ffcf5c");
    spx(cx + 5, y + 3, 2, 3, "#78a8d4");

    // 5. Little wooden porch balcony on the left + dangling foundation beam underneath
    spx(cx - 10, y + 6, 5, 3, PAL.ink);
    spx(cx - 9, y + 6, 4, 2, "#a36634");
    spx(cx - 9, y + 5, 1, 2, "#c7854a");
    spx(cx - 7, y + 5, 1, 2, "#c7854a");
    spx(cx - 3, y + 11, 6, 2, "#593520");
    spx(cx - 1, y + 13, 3, 1, "#3d2213");
  }


  function draw(R, t, players, activeIdx, showHint) {
    const { spx, drawSoftGlow, ctx } = R;
    const spaceFrac = Math.max(0, Math.min(1, (skyAlt - 1050) / 680));
    const bobY = Math.round(Math.sin(t * 1.35) * (1.4 + spaceFrac) + (flightMode === "ascent" ? (1 - ascentFrac) * 6 : 0));

    // ===== 1. CRISP ALTITUDE SKY GRADIENT (Winter Sky -> Indigo -> Clean Velvet Space!) =====
    spx(0, 0, VIEW_W, 30, lerpHex("#050a1a", "#03040d", spaceFrac));
    spx(0, 30, VIEW_W, 34, lerpHex("#0a1633", "#050714", spaceFrac));
    spx(0, 64, VIEW_W, 36, lerpHex("#12264f", "#08091c", spaceFrac));
    spx(0, 100, VIEW_W, 44, lerpHex("#1b3766", "#0c0f26", spaceFrac));

    // ===== 2. CLEAN DITHERED COSMIC NEBULA (fades in cleanly above 1250m!) =====
    if (skyAlt > 1250) {
      drawDitheredNebula(spx, Math.min(0.95, (skyAlt - 1250) / 480));
    }

    // ===== 3. VERTICALLY-SCROLLING 2-LAYER STARFIELD (visibly scrolls downward as you climb!) =====
    const starShiftFar = Math.floor(skyAlt * 0.06);
    for (const st of starsFar) {
      const sy = (st.y + starShiftFar) % VIEW_H;
      if (Math.sin(t * 2.4 + st.phase) > -0.55) spx(st.x, sy, 1, 1, st.col);
    }
    const starShiftNear = Math.floor(skyAlt * 0.16);
    for (const st of starsNear) {
      if (st.spaceOnly && skyAlt < 950) continue;
      const sy = (st.y + starShiftNear) % VIEW_H;
      const tw = Math.sin(t * 3.0 + st.phase);
      if (tw < -0.45) continue;
      spx(st.x, sy, 1, 1, st.col);
      if (st.cross && tw > 0.25) {
        spx(st.x - 1, sy, 3, 1, "rgba(255,250,235,0.5)");
        spx(st.x, sy - 1, 1, 3, "rgba(255,250,235,0.5)");
      }
    }

    // ===== 4. VERTICALLY-SCROLLING AURORA CURTAIN (Layer 3: alt ~920m!) =====
    const aurY = altToY(920, 0.22);
    if (aurY > -40 && aurY < VIEW_H + 30 && skyAlt > 420 && skyAlt < 1520) {
      for (let sx = 0; sx < VIEW_W; sx += 2) {
        const y1 = aurY - 26 + Math.floor(Math.sin(sx * 0.025 + t * 0.65) * 8 + Math.cos(sx * 0.015 - t * 0.4) * 4);
        const h1 = 22 + Math.floor(Math.sin(sx * 0.04 - t * 0.85) * 6);
        spx(sx, y1, 2, h1, "rgba(62, 245, 190, 0.24)");
        spx(sx, y1 + 5, 2, Math.max(4, h1 - 5), "rgba(88, 215, 255, 0.18)");
        spx(sx, y1 + 10, 2, Math.max(3, h1 - 10), "rgba(170, 118, 255, 0.16)");
      }
    }

    // ===== 5. CELESTIAL BODIES: CRESCENT MOON (lower sky) -> CRISP SPACE PANORAMA (1500..2000m)! =====
    if (skyAlt < 1460) {
      const mY = Math.max(12, 22 - Math.floor(skyAlt * 0.012));
      drawSoftGlow(36, mY + 2, 18, "rgba(218, 238, 255, 0.14)", true);
      const mRows = ["....xxxxx...", "..xxxxxx....", ".xxxxxx.....", "xxxxx.......", "xxxx........", "xxxx........", "xxxxx.......", ".xxxxxx.....", "..xxxxxx....", "....xxxxx..."];
      for (let r = 0; r < mRows.length; r++) for (let c = 0; c < mRows[r].length; c++) if (mRows[r][c] === "x") spx(30 + c, mY - 3 + r, 1, 1, PAL.cream);
    } else {
      // Smoothly glides down into frame as you breach 1460m -> 2000m!
      const spaceIn = Math.min(1, (skyAlt - 1460) / 420);
      const shiftY = Math.round((1 - spaceIn) * -36);
      drawCleanMoon(spx, 36, 30 + shiftY);
      drawCleanSaturn(spx, 212, 36 + shiftY);
      drawSpiralGalaxy(spx, 42, 82 + shiftY, t);
      // Clean small Mars with shading
      const my = 86 + shiftY;
      spx(214, my, 7, 7, "#c9513c"); spx(215, my - 1, 5, 9, "#c9513c");
      spx(215, my + 1, 3, 2, "#ff9978"); spx(219, my + 2, 2, 4, "#7a2c24");
    }

    // Shooting stars & Teal Comet at alt=980m!
    for (const ss of shootingStars) {
      spx(Math.floor(ss.x), Math.floor(ss.y), 2, 2, PAL.cream);
      spx(Math.floor(ss.x + 3), Math.floor(ss.y - 1), 3, 1, "rgba(255, 244, 200, 0.7)");
      spx(Math.floor(ss.x + 7), Math.floor(ss.y - 2), 4, 1, "rgba(165, 225, 255, 0.35)");
    }
    const comY = altToY(comet.alt, 0.32);
    if (comY > -15 && comY < VIEW_H + 15) {
      const cx0 = Math.floor(comet.x);
      spx(cx0, comY, 3, 3, PAL.cream);
      for (let k = 1; k <= 14; k++) {
        spx(cx0 + k * 2, comY - Math.floor(k * 0.35), 2, Math.max(1, 3 - Math.floor(k / 5)), `rgba(110, 245, 220, ${(0.6 - k * 0.038).toFixed(2)})`);
      }
    }

    // ===== 6. WORLD-ALTITUDE OBJECTS (Visibly pass from top -> level -> below you!) =====
    // Layer 4–5: Clean Curved Blue Earth Horizon rising smoothly at bottom (1150..2000m!)
    if (skyAlt > 1150) {
      const ef = Math.min(1, (skyAlt - 1150) / 520);
      const earthTop = Math.floor(156 - ef * 28);
      for (let ex = 0; ex < VIEW_W; ex += 2) {
        const dx = (ex - 128) / 145;
        const curveY = Math.floor(earthTop + dx * dx * 22);
        if (curveY < VIEW_H) {
          spx(ex, curveY - 2, 2, 2, "#6ce6ff"); // crisp thin atmospheric rim!
          spx(ex, curveY, 2, VIEW_H - curveY, "#144d94");
          if (((ex + Math.floor(t * 2)) % 36) < 12) spx(ex, curveY + 2, 2, 6, "#257d5e");
          if (((ex + Math.floor(t * 3)) % 28) < 6) spx(ex, curveY + 1, 2, 2, "#e8f4ff");
        }
      }
    }

    // Layer 4: Blinking Retro Satellite (alt=1310m) & Space Station (alt=1450m)
    const satY = altToY(satellite.alt, 0.35);
    if (satY > -15 && satY < VIEW_H + 15) {
      const sx0 = Math.floor(satellite.x);
      spx(sx0 - 7, satY, 5, 3, "#3c8ce0"); spx(sx0 + 6, satY, 5, 3, "#3c8ce0");
      spx(sx0 - 2, satY - 1, 8, 5, PAL.ink); spx(sx0 - 1, satY, 6, 3, PAL.gold);
      spx(sx0 + 1, satY - 3, 1, 2, PAL.cream);
      if (Math.sin(t * 8) > 0) spx(sx0 + 1, satY - 4, 2, 2, "#ff4d6d");
    }
    const stY = altToY(station.alt, 0.35);
    if (stY > -15 && stY < VIEW_H + 15) {
      const ix = Math.floor(station.x);
      spx(ix - 12, stY, 24, 2, PAL.cream); spx(ix - 3, stY - 2, 6, 6, "#dce6f2");
      for (const wx of [-11, -7, 6, 10]) { spx(ix + wx, stY - 5, 3, 4, "#d9a441"); spx(ix + wx, stY + 3, 3, 4, "#d9a441"); }
    }

    // Layer 2: Back Cloud Deck + Neighbor Balloon (alt=520m) + Vintage Airship (alt=630m) + Snowy Owls (alt=430m)!
    for (const c of cloudBank) {
      if (c.front) continue;
      const cy = altToY(c.alt, 0.42);
      if (cy > -20 && cy < VIEW_H + 20) drawFluffyCloud(spx, c.x, cy, c.w, c.h);
    }
    const nbY = altToY(neighborBalloon.alt, 0.4);
    if (nbY > -20 && nbY < VIEW_H + 20) {
      const nbx = Math.floor(neighborBalloon.x);
      spx(nbx - 5, nbY - 6, 10, 10, "#ff758f"); spx(nbx - 2, nbY - 6, 4, 10, PAL.gold);
      spx(nbx - 3, nbY + 6, 6, 4, "#8c5b34");
    }
    const upY = altToY(upHouse.alt, 0.4);
    if (upY > -36 && upY < VIEW_H + 24) drawUpHouse(spx, Math.floor(upHouse.x), upY, t);
    const airY = altToY(airship.alt, 0.4);
    if (airY > -20 && airY < VIEW_H + 20) {
      const ax = Math.floor(airship.x);
      spx(ax, airY, 24, 9, "#a3293e"); spx(ax + 3, airY - 2, 18, 13, "#b82e42");
      spx(ax + 2, airY + 3, 20, 2, PAL.gold); spx(ax - 3, airY + 2, 4, 5, "#751b2b");
      spx(ax + 8, airY + 11, 8, 4, "#593520"); spx(ax + 9, airY + 12, 2, 2, PAL.gold); spx(ax + 13, airY + 12, 2, 2, PAL.gold);
    }
    for (const o of owls) {
      const oy = altToY(o.alt, 0.42);
      if (oy > -10 && oy < VIEW_H + 10) {
        const ox = Math.floor(o.x), wu = Math.sin(o.flap) > 0;
        spx(ox, oy, 4, 3, PAL.snowCrisp); spx(ox + 4, oy, 2, 2, PAL.cream); spx(ox + 5, oy + 1, 1, 1, PAL.gold);
        spx(ox - 2, wu ? oy - 2 : oy + 2, 4, 2, PAL.ice0);
      }
    }

    // Layer 1: Snowy Mountain Valley, Forest Theater & Snow Express Below (alt=0m -> scrolls smoothly down!)
    const valleyY = Math.floor(78 + skyAlt * 0.55);
    if (valleyY < VIEW_H + 36) {
      for (let mx = 0; mx < VIEW_W; mx += 4) {
        const mh = Math.floor(14 + Math.sin(mx * 0.045) * 9 + Math.cos(mx * 0.02) * 5);
        spx(mx, valleyY - mh, 4, mh + 22, "#13294d");
        spx(mx, valleyY - mh, 4, 3, "#6d8fb8");
      }
      const forestY = valleyY + 8;
      spx(0, forestY, VIEW_W, 56, "#0b1a30");
      for (let sx = 0; sx < VIEW_W; sx += 5) {
        const h = 8 + ((sx * 7) % 10);
        spx(sx, forestY - h, 4, h + 4, "#0d2238"); spx(sx + 1, forestY - h, 2, 2, "#8db0d9");
      }
      spx(114, forestY - 2, 28, 7, "#6b1828"); spx(116, forestY - 1, 24, 5, PAL.gold);
      const tx = 28 + Math.floor(Math.sin(t * 0.25) * 8);
      spx(tx, forestY + 1, 34, 4, "#1e3a5f");
      for (let wx = tx + 2; wx < tx + 32; wx += 5) spx(wx, forestY + 2, 3, 2, PAL.gold);
    }

    // Drifting Sky Lanterns (custom launched lanterns/boats stay bright & clearly visible at ANY altitude!)
    for (const l of skyLanterns) {
      if (!l.custom && skyAlt >= 1150) continue;
      const lx = Math.floor(l.x), ly = Math.floor(l.y);
      if (l.custom) {
        drawSoftGlow(lx, ly, 12, "rgba(255, 220, 120, 0.36)", true);
        spx(lx - 3, ly - 3, 6, 7, PAL.ink);
        spx(lx - 2, ly - 2, 4, 5, "#ffae34");
        spx(lx - 1, ly - 1, 2, 3, "#fff6cc");
        spx(lx - 1, ly + 4, 2, 2, "#ffd154");
      } else {
        spx(lx - 1, ly - 2, 3, 4, "#ff9e3b");
        spx(lx, ly - 1, 1, 2, PAL.cream);
      }
    }

    // ===== 7. GRAND STRIPED FESTIVE HOT-AIR BALLOON ENVELOPE, BURNER & DETAILED WICKER BASKET! =====
    const bx = 128;
    const by = bobY;
    const flameBoost = burnerT > 0 ? 0.34 : 0.16 + 0.04 * Math.sin(t * 7);
    drawSoftGlow(bx, 68 + by, burnerT > 0 ? 28 : 18, `rgba(255, 185, 78, ${flameBoost.toFixed(2)})`, true);

    for (let dy = -34; dy <= 34; dy++) {
      const frac = dy / 34;
      const halfW = dy < 10
        ? Math.floor(Math.sqrt(Math.max(0, 1 - frac * frac)) * 43)
        : Math.floor(Math.max(12, 41 * (1 - (dy - 10) / 36)));
      const y = 30 + dy + by;
      if (y < 0 || y > VIEW_H) continue;
      spx(bx - halfW - 1, y, halfW * 2 + 2, 1, PAL.ink);
      for (let dx = -halfW; dx < halfW; dx++) {
        const u = (dx + halfW) / Math.max(1, halfW * 2);
        const stripe = Math.floor(u * 8);
        const edgeShade = (u < 0.14 || u > 0.86);
        let col;
        if (stripe % 4 === 0) col = edgeShade ? "#7a1b2b" : "#c43046";
        else if (stripe % 4 === 1) col = edgeShade ? "#b88a28" : "#f5c656";
        else if (stripe % 4 === 2) col = edgeShade ? "#163057" : "#28538c";
        else col = edgeShade ? "#185948" : "#278269";
        spx(bx + dx, y, 1, 1, col);
      }
      if (dy >= 1 && dy <= 5) spx(bx - halfW, y, halfW * 2, 1, dy === 3 ? "#8c1d30" : PAL.gold);
    }
    for (const [sx0, sy0] of [[-24, 18], [0, 14], [24, 18], [-16, 44], [16, 44]]) spx(bx + sx0, sy0 + by, 2, 2, PAL.cream);
    spx(bx - 14, 64 + by, 28, 3, PAL.ink); spx(bx - 13, 65 + by, 26, 1, PAL.gold);

    const fH = burnerT > 0 ? 12 + Math.floor(Math.sin(t * 28) * 3) : 6 + Math.floor(Math.sin(t * 14) * 1.5);
    spx(bx - 4, 75 + by, 8, 3, PAL.ink); spx(bx - 3, 76 + by, 6, 2, PAL.gold);
    spx(bx - 4, 75 - fH + by, 8, fH, "#ff6821");
    spx(bx - 2, 75 - Math.floor(fH * 0.8) + by, 4, Math.floor(fH * 0.8), "#ffd154");
    spx(bx - 1, 75 - Math.floor(fH * 0.45) + by, 2, Math.floor(fH * 0.45), PAL.cream);

    for (const rx of [-22, -12, 12, 22]) spx(bx + rx, 66 + by, 1, 35, "#c79e61");
    spx(bx - 6, 78 + by, 1, 18, PAL.gold); spx(bx - 7, 94 + by, 3, 3, PAL.amber);
    spx(bx + 21, 78 + by, 1, 20, "#e0483e"); spx(bx + 20, 96 + by, 3, 3, PAL.gold);

    spx(bx - 28, 97 + by, 56, 5, PAL.ink); spx(bx - 27, 98 + by, 54, 3, "#8a2235");

    const sorted = [...players].sort((a, b) => a.y - b.y);
    for (const pl of sorted) drawPlayer(R, { ...pl, y: pl.y + by }, t, 0);

    spx(bx - 28, 100 + by, 56, 22, PAL.ink);
    spx(bx - 27, 101 + by, 54, 2, "#a3293e");
    spx(bx - 27, 103 + by, 54, 18, "#8c5b34");
    for (let wy = 105; wy < 120; wy += 3) {
      spx(bx - 27, wy + by, 54, 1, "#5c391f");
      const shift = (wy % 6 === 0) ? 0 : 4;
      for (let wx = -24 + shift; wx <= 22; wx += 8) spx(bx + wx, wy - 2 + by, 4, 2, "#a67042");
    }
    for (const lx of [bx - 28, bx + 26]) {
      spx(lx - 1, 101 + by, 4, 6, PAL.ink); spx(lx, 102 + by, 2, 4, PAL.gold); spx(lx, 103 + by, 2, 2, PAL.cream);
    }
    spx(bx - 22, 95 + by, 4, 6, PAL.ink); spx(bx - 21, 96 + by, 2, 4, "#cf3846"); spx(bx - 21, 95 + by, 2, 1, PAL.gold);
    spx(bx - 21, 92 + by - Math.floor((t * 8) % 5), 1, 2, "rgba(235, 245, 255, 0.55)");
    for (let gx = -22; gx <= 22; gx += 6) spx(bx + gx, 103 + by, 3, 2, gx % 12 === 0 ? PAL.gold : "#48d1a8");
    for (const sx0 of [-25, -14, 12, 22]) { spx(bx + sx0, 117 + by, 4, 5, PAL.ink); spx(bx + sx0 + 1, 118 + by, 2, 3, "#705036"); }

    // Foreground volumetric clouds sweeping past in front of basket as you pierce the cloud deck!
    for (const c of cloudBank) {
      if (!c.front) continue;
      const cy = altToY(c.alt, 0.48);
      if (cy > -20 && cy < VIEW_H + 20) drawFluffyCloud(spx, c.x, cy, c.w, c.h);
    }

    // Crisp vertical slipstream streaks whenever the balloon is actively climbing!
    if (climbSpeed > 8) {
      const col = skyAlt > 1100 ? "rgba(180, 235, 255, 0.45)" : "rgba(220, 238, 255, 0.4)";
      for (const w of windStreaks) spx(Math.floor(w.x), Math.floor(w.y), 1, w.len, col);
    }

    for (const p of fx) spx(Math.floor(p.x), Math.floor(p.y), 2, 2, p.col);

    // Compact Altimeter + tiny rising arrow when climbing!
    if (!isCutscene()) {
      const zName = ZONES[getZoneIdx(skyAlt)].name;
      const arrow = climbSpeed > 5 ? "▲ " : "";
      spx(154, 4, 98, 12, "rgba(8, 12, 24, 0.78)");
      spx(154, 4, 98, 1, PAL.gold); spx(154, 15, 98, 1, PAL.gold);
      if (ctx) {
        ctx.save();
        ctx.font = "8px 'Tiny5', monospace";
        ctx.textAlign = "right";
        ctx.fillStyle = skyAlt >= 1580 ? "#9effdf" : PAL.gold;
        ctx.fillText(`${arrow}${Math.round(skyAlt)}м • ${zName}`, 249, 13);
        ctx.restore();
      }
    }

    if (isCutscene()) {
      const barH = Math.round(12 * (1 - ascentFrac));
      if (barH > 0) {
        spx(0, 0, VIEW_W, barH, "#050814");
        spx(0, VIEW_H - barH, VIEW_W, barH, "#050814");
      }
    }

    const near = showHint ? getNearestSpot(players[activeIdx]) : null;
    if (near && spots[near]) {
      const sp = spots[near];
      const hy = 70 + by + Math.floor(Math.sin(t * 5) * 2);
      spx(sp.x - 6, hy, 12, 10, PAL.ink); spx(sp.x - 5, hy + 1, 10, 8, PAL.gold);
      spx(sp.x - 2, hy + 3, 4, 1, PAL.ink); spx(sp.x - 2, hy + 5, 3, 1, PAL.ink);
      spx(sp.x - 2, hy + 7, 4, 1, PAL.ink); spx(sp.x - 2, hy + 3, 1, 5, PAL.ink);
    }
  }

  return {
    WORLD_W,
    worldWidth: WORLD_W,
    startAscent,
    startDescent,
    isCutscene,
    setAltitudeForTest,
    clampWalkable,
    getNearestSpot,
    triggerBurner,
    releaseBasketLantern,
    triggerMeteorShower,
    spawnSkySparkles,
    update,
    draw,
  };
}
