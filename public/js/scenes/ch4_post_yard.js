import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";
import { drawTimofey, drawShyBunny, drawCrow, drawBullfinch } from "../entities/npcs.js";

export const CH4_WORLD_W = 1520;

const CH4_WHEEL_MAT = [
  "..kkkk..",
  ".kddddk.",
  "kdggggdk",
  "kdgkkggk",
  "kdggggdk",
  ".kddddk.",
  "..kkkk..",
];

export function createCh4PostYardScene(getQuest) {
  const WORLD_W = CH4_WORLD_W;

  const stars = Array.from({ length: 92 }, (_, i) => ({
    x: (i * 47 + 19) % WORLD_W,
    y: 4 + ((i * 29) % 44),
    tw: (i * 1.1) % 6.28,
    col: i % 5 === 0 ? PAL.gold : (i % 4 === 0 ? PAL.ice1 : PAL.cream),
  }));

  // Heavy, lush winter snowfall across the Snowflake Post Station!
  const snow = Array.from({ length: 580 }, (_, i) => ({
    x: (i * 47) % WORLD_W,
    y: (i * 31) % VIEW_H,
    vx: -14 - (i % 6) * 3.2,
    vy: 20 + (i % 5) * 6.5,
    sz: i % 3 === 0 ? 2 : 1,
    ph: (i * 0.6) % 6.28,
    isLetter: Math.random() < 0.03,
  }));

  const footprints = [];
  const particles = [];
  const smoke = [];
  let smokeAcc = 0;

  let mailboxClackT = 0;
  let bullfinchEatT = 0;
  let deerShakeT = 0;
  let crowJumpT = 0;
  const benchSeated = [false, false];
  const sled = { x: 472, dir: 1, rider: -1, puller: -1 };

  const lamps = [
    { x: 215, y: 74, lit: true },
    { x: 375, y: 74, lit: true },
    { x: 520, y: 74, lit: true },
    { x: 715, y: 74, lit: true },
    { x: 850, y: 74, lit: true },
    { x: 1030, y: 74, lit: true },
    { x: 1275, y: 74, lit: true },
    { x: 1465, y: 74, lit: true },
  ];

  // Interactive spots spread nicely across the extended 1520px village!
  // Crow is at x=1150, and the HUGE sculpted Snow Reindeer is BEHIND the crow at x=1395!
  const spots = {
    timofey:    { x: 128,  y: 124, radius: 30 },
    bench:      { x: 334,  y: 124, radius: 24 },
    mailboxes:  { x: 562,  y: 124, radius: 24 },
    doorPost:   { x: 616,  y: 124, radius: 26 },
    friendBox:  { x: 668,  y: 124, radius: 26 },
    birdFeeder: { x: 770,  y: 124, radius: 28 },
    bunny:      { x: 920,  y: 124, radius: 32 },
    crowPost:   { x: 1150, y: 124, radius: 34 },
    deerStatue: { x: 1395, y: 124, radius: 38 },
  };

  function clampWalkable(x, y) {
    return { x: Math.max(22, Math.min(WORLD_W - 22, x)), y: Math.max(117, Math.min(129, y)) };
  }

  function getNearestSpot(p) {
    if (!p) return null;
    let best = null, bestD = Infinity;
    // Check dynamic sled first if nearby!
    const sd = Math.hypot(p.x - sled.x, p.y - 124);
    if (sd < 28) { best = "sled"; bestD = sd; }
    for (const [k, s] of Object.entries(spots)) {
      const d = Math.hypot(p.x - s.x, p.y - s.y);
      if (d < s.radius && d < bestD) { best = k; bestD = d; }
    }
    return best;
  }

  function isSeated(pIdx) { return Boolean(benchSeated[pIdx]); }
  function toggleBenchSit(pIdx, players) {
    benchSeated[pIdx] = !benchSeated[pIdx];
    if (benchSeated[pIdx] && players[pIdx]) {
      players[pIdx].x = pIdx === 0 ? 329 : 339;
      players[pIdx].y = 110;
      players[pIdx].seated = true;
      players[pIdx].moving = false;
    } else if (players[pIdx]) {
      players[pIdx].seated = false;
      players[pIdx].y = 123;
    }
    return benchSeated[pIdx];
  }
  function isSledRider(pIdx) { return sled.rider === pIdx; }
  function isSledPuller(pIdx) { return sled.puller === pIdx; }
  function getSledState() { return { ...sled }; }
  function setSledState(st) {
    if (!st) return;
    if (typeof st.x === "number") sled.x = Math.max(172, Math.min(WORLD_W - 60, st.x));
    if (typeof st.dir === "number") sled.dir = st.dir >= 0 ? 1 : -1;
    if (typeof st.rider === "number") sled.rider = st.rider;
    if (typeof st.puller === "number") sled.puller = st.puller;
  }
  function resetActivities() {
    benchSeated[0] = false; benchSeated[1] = false;
    sled.rider = -1; sled.puller = -1;
  }

  function spawnBurst(x, y, col = PAL.gold, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 14 + Math.random() * 28;
      particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 12,
        life: 0.45 + Math.random() * 0.35, col,
      });
    }
  }

  function clackMailboxes() {
    mailboxClackT = 1.4;
    spawnBurst(562, 102, PAL.gold, 10);
  }

  function feedBullfinches() {
    bullfinchEatT = 2.6;
    spawnBurst(770, 96, PAL.berry2, 10);
  }

  function onSnowballHit(sx, sy, audio) {
    const q = getQuest();
    // 1. Check HUGE Snow Reindeer Statue antlers (x=1395, y=68) -> drops Letter #1!
    if (Math.hypot(sx - 1395, sy - 68) < 28) {
      deerShakeT = 0.9;
      spawnBurst(1395, 68, PAL.snowCrisp, 18);
      if (audio) audio.targetDing(true);
      if (!q.ch4Letter1) return { hit: "deer_letter" };
      return { hit: "deer" };
    }
    // 1b. Check Crow perched on telegraph pole (x=1151, y=63) -> funny hop & feather burst!
    if (Math.hypot(sx - 1151, sy - 61) < 18) {
      crowJumpT = 1.4;
      spawnBurst(1151, 60, PAL.snowCrisp, 12);
      spawnBurst(1151, 58, "#1f2433", 6);
      if (audio) audio.chime(330, 0.14);
      return { hit: "crow" };
    }
    // 2. Check streetlamps
    for (const lp of lamps) {
      if (Math.abs(sx - lp.x) < 13 && sy >= 54 && sy <= 82) {
        spawnBurst(lp.x, lp.y, PAL.gold, 10);
        if (audio) audio.chime(720, 0.14);
        return { hit: "lamp" };
      }
    }
    return null;
  }

  function update(dt, players) {
    if (mailboxClackT > 0) mailboxClackT = Math.max(0, mailboxClackT - dt);
    if (bullfinchEatT > 0) bullfinchEatT = Math.max(0, bullfinchEatT - dt);
    if (deerShakeT > 0) deerShakeT = Math.max(0, deerShakeT - dt);
    if (crowJumpT > 0) crowJumpT = Math.max(0, crowJumpT - dt);

    for (const s of snow) {
      s.ph += dt * 1.4;
      s.x += (s.vx + Math.sin(s.ph) * 4) * dt;
      s.y += s.vy * dt;
      if (s.x < 0) s.x += WORLD_W;
      if (s.y > VIEW_H) { s.y = -4; s.x = Math.random() * WORLD_W; s.isLetter = Math.random() < 0.03; }
    }

    smokeAcc += dt;
    if (smokeAcc > 0.38) {
      smokeAcc = 0;
      // Train smokestack + Post Office chimney + cozy background cottage chimneys!
      for (const [cx, cy] of [[104, 51], [634, 48], [298, 66], [1002, 68]]) {
        smoke.push({ x: cx, y: cy, vx: -5 - Math.random() * 4, vy: -10 - Math.random() * 4, life: 1.8 });
      }
    }
    for (let i = smoke.length - 1; i >= 0; i--) {
      const sm = smoke[i];
      sm.x += sm.vx * dt; sm.y += sm.vy * dt; sm.life -= dt;
      if (sm.life <= 0) smoke.splice(i, 1);
    }

    // Sync sled position with puller & rider!
    if (sled.puller >= 0 && players[sled.puller]) {
      const puller = players[sled.puller];
      const desiredX = Math.max(172, Math.min(WORLD_W - 60, puller.x - puller.dir * 24));
      const diff = desiredX - sled.x;
      if (Math.abs(diff) > 1.5) {
        sled.x += diff * Math.min(1, dt * 8);
        sled.dir = diff >= 0 ? 1 : -1;
        if (Math.random() < dt * 14) {
          particles.push({ x: sled.x - sled.dir * 10, y: 125, vx: -sled.dir * (10 + Math.random() * 14), vy: -10 - Math.random() * 12, life: 0.35, col: PAL.snowCrisp });
        }
      }
    }
    for (let i = 0; i < players.length; i++) {
      if (players[i]) { players[i].seated = Boolean(benchSeated[i]); players[i].onSled = Boolean(sled.rider === i); }
    }
    if (sled.rider >= 0 && players[sled.rider]) {
      players[sled.rider].x = sled.x - sled.dir * 2;
      players[sled.rider].y = 122;
      players[sled.rider].dir = sled.dir;
      players[sled.rider].moving = false;
    }
    for (const pl of players) {
      if (pl.moving && Math.random() < dt * 7.5) {
        footprints.push({ x: Math.floor(pl.x), y: Math.floor(pl.y) + 1, life: 9 });
      }
    }
    for (let i = footprints.length - 1; i >= 0; i--) {
      footprints[i].life -= dt;
      if (footprints[i].life <= 0) footprints.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 45 * dt; pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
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

  function drawTrainOnLeft(R, t) {
    const { px, drawMatrix, drawSoftGlow } = R;
    px(0, 113, 165, 3, "#4c3932");
    for (let x = 4; x < 162; x += 12) px(x, 115, 5, 2, PAL.wood0);

    px(0, 62, 34, 46, PAL.ink);
    px(0, 63, 33, 28, PAL.navyCoat1);
    px(0, 91, 33, 16, PAL.berry1);
    px(0, 90, 33, 2, PAL.gold);
    px(0, 60, 35, 4, PAL.snowCrisp);
    px(8, 70, 18, 15, PAL.ink);
    px(9, 71, 16, 13, PAL.gold);
    px(16, 71, 2, 13, PAL.wood2);

    const vx = 38;
    px(vx, 58, 82, 50, PAL.ink);
    px(vx + 1, 59, 80, 30, PAL.navyCoat1);
    px(vx + 1, 89, 80, 18, PAL.berry1);
    px(vx + 1, 88, 80, 2, PAL.gold);
    px(vx - 1, 56, 84, 4, PAL.snowCrisp);
    px(vx + 64, 49, 7, 9, PAL.ink);
    px(vx + 65, 50, 5, 7, "#3a3e54");
    px(vx + 63, 48, 9, 2, PAL.snowCrisp);

    for (let i = 0; i < 3; i++) {
      const wx = vx + 8 + i * 23;
      px(wx, 67, 17, 16, PAL.ink);
      px(wx + 1, 68, 15, 14, PAL.gold);
      px(wx + 2, 69, 13, 12, PAL.cream);
      px(wx + 1, 68, 4, 10, PAL.berry1);
      px(wx + 12, 68, 4, 10, PAL.berry1);
      px(wx + 8, 68, 1, 14, PAL.wood2);
    }

    const wheelPal = { k: PAL.ink, d: "#33384a", g: PAL.gold };
    for (const wx of [8, 25, vx + 11, vx + 36, vx + 60]) {
      drawMatrix(CH4_WHEEL_MAT, wx, 107, wheelPal);
    }
    drawSoftGlow(vx + 81, 80, 14, "rgba(255, 217, 120, 0.16)");
    px(vx + 80, 77, 4, 6, PAL.ink);
    px(vx + 81, 78, 2, 4, PAL.gold);
  }

  function drawBgCottage(R, x, y, t) {
    const { px, drawSoftGlow } = R;
    // Cozy distant snowy wooden cabin in the background village!
    px(x, y, 42, 24, "#242c44");
    px(x + 1, y + 1, 40, 22, "#4b332d");
    // Pitched snowy roof
    for (let i = 0; i < 12; i++) {
      px(x - 3 + i * 2, y - i, 48 - i * 4, 2, i < 3 ? PAL.snowCrisp : "#b7cde6");
    }
    // Brick chimney
    px(x + 28, y - 13, 6, 10, "#3a2524");
    px(x + 27, y - 14, 8, 2, PAL.snowCrisp);
    // Warm glowing cottage windows
    for (const wx of [x + 7, x + 23]) {
      px(wx, y + 7, 10, 9, PAL.ink);
      px(wx + 1, y + 8, 8, 7, "#ffcf70");
      px(wx + 4, y + 8, 1, 7, "#4b332d");
      px(wx + 1, y + 11, 8, 1, "#4b332d");
      drawSoftGlow(wx + 5, y + 11, 10, "rgba(255, 207, 112, 0.13)");
    }
  }

  function drawVillageTree(R, cx, baseY, t) {
    const { px, drawSoftGlow } = R;
    px(cx - 2, baseY - 6, 5, 7, PAL.wood0);
    const tiers = [
      [26, 8, -6], [22, 8, -14], [18, 8, -22], [12, 7, -29], [6, 5, -35],
    ];
    for (const [w, h, dy] of tiers) {
      px(cx - Math.floor(w / 2), baseY + dy - h, w, h, PAL.emerald0);
      px(cx - Math.floor(w / 2) + 2, baseY + dy - h + 1, w - 4, h - 2, PAL.emerald1);
      px(cx - Math.floor(w / 2) + 1, baseY + dy - h, w - 2, 2, PAL.snowCrisp);
    }
    // Star & twinkling bulbs
    drawSoftGlow(cx, baseY - 41, 10, "rgba(255, 224, 128, 0.22)");
    px(cx - 1, baseY - 42, 3, 3, PAL.gold);
    const bulbs = [[-6, -11], [5, -13], [-4, -20], [4, -22], [-2, -30], [2, -28]];
    bulbs.forEach(([bx, by], i) => {
      if (Math.sin(t * 4 + i * 1.4) > -0.25) {
        px(cx + bx, baseY + by, 2, 2, i % 2 === 0 ? PAL.gold : PAL.berry2);
      }
    });
  }

  function drawPostOfficeCabin(R, t) {
    const { px, drawSoftGlow } = R;
    const bx = 540, by = 58, bw = 148, bh = 58;

    // Warm snowy foundation
    px(bx - 4, by + bh - 2, bw + 8, 4, "#b8cfe6");

    // Timber log walls with warm honey-cedar highlights
    px(bx, by, bw, bh, PAL.ink);
    for (let y = by + 2; y < by + bh - 1; y += 5) {
      px(bx + 1, y, bw - 2, 4, y % 10 === 0 ? "#6a3c28" : "#5a3222");
      px(bx + 1, y, bw - 2, 1, "#824e35");
      px(bx + 1, y + 4, bw - 2, 1, "#3a1e16");
    }
    // Corner log notches
    for (let y = by + 3; y < by + bh - 2; y += 5) {
      px(bx - 3, y, 4, 3, PAL.ink); px(bx - 2, y + 1, 2, 1, "#824e35");
      px(bx + bw - 1, y, 4, 3, PAL.ink); px(bx + bw, y + 1, 2, 1, "#824e35");
    }

    // Brick chimney with snow cap
    px(bx + 88, by - 22, 12, 22, PAL.ink);
    px(bx + 89, by - 21, 10, 20, "#6c453d");
    px(bx + 87, by - 24, 14, 3, PAL.snowCrisp);

    // Pitched snowy roof with warm timber overhang & icicles!
    for (let i = 0; i < 20; i++) {
      const rw = bw + 14 - i * 6;
      const rx = bx - 7 + i * 3;
      if (rw > 10) {
        px(rx, by - i, rw, 2, i < 3 ? PAL.wood1 : (i % 3 === 0 ? PAL.snowMist : PAL.snowCrisp));
      }
    }
    // Icicles along the eaves
    for (let ix = bx - 2; ix < bx + bw + 2; ix += 9) {
      const il = 2 + (ix % 3);
      px(ix, by + 2, 2, il, PAL.ice1);
    }

    // Clean snow-blanketed gabled roof (removed awkward dormer window)

    // Festive triangular bunting flags under eaves
    const flagCols = [PAL.berry2, PAL.gold, PAL.emerald2, PAL.ice1];
    for (let i = 0; i < 15; i++) {
      const fx = bx + 4 + i * 9;
      px(fx, by + 4, 6, 2, flagCols[i % 4]);
      px(fx + 1, by + 6, 4, 2, flagCols[i % 4]);
      px(fx + 2, by + 8, 2, 1, flagCols[i % 4]);
    }

    // Wooden signboard «ПОЧТА СНЕЖИНКА» with golden envelope emblem
    px(bx + 54, by + 10, 44, 13, PAL.ink);
    px(bx + 55, by + 11, 42, 11, PAL.wood3);
    px(bx + 57, by + 13, 12, 7, PAL.cream);
    px(bx + 62, by + 16, 2, 2, PAL.berry2);
    px(bx + 72, by + 14, 22, 2, PAL.gold);
    px(bx + 72, by + 18, 17, 2, PAL.cream);

    // Two warm glowing multi-pane windows on left & right of porch
    for (const wx of [bx + 12, bx + 108]) {
      px(wx, by + 24, 26, 20, PAL.ink);
      px(wx + 1, by + 25, 24, 18, "#ffcf70");
      px(wx + 2, by + 26, 22, 16, "#fff0c2");
      px(wx + 12, by + 25, 2, 18, PAL.wood2);
      px(wx + 1, by + 33, 24, 2, PAL.wood2);
      px(wx - 1, by + 43, 28, 3, PAL.snowCrisp);
      drawSoftGlow(wx + 13, by + 34, 22, "rgba(255, 212, 120, 0.16)");
    }

    // Cozy arched entrance door (x=616) with warm porch lantern & evergreen wreath
    const dx = 602;
    px(dx, by + 24, 28, 34, PAL.ink);
    px(dx + 1, by + 25, 26, 32, "#6c3f28");
    px(dx + 6, by + 29, 16, 13, PAL.ink);
    px(dx + 7, by + 30, 14, 11, PAL.gold);
    px(dx + 13, by + 30, 2, 11, PAL.wood2);
    px(dx + 7, by + 35, 14, 1, PAL.wood2);
    // Wreath + brass handle
    px(dx + 11, by + 44, 6, 6, PAL.emerald1);
    px(dx + 13, by + 48, 2, 2, PAL.berry2);
    px(dx + 22, by + 44, 2, 3, PAL.gold);
    // Porch lantern
    drawSoftGlow(dx + 14, by + 22, 16, "rgba(255, 217, 120, 0.22)");
    px(dx + 12, by + 20, 4, 4, PAL.gold);

    // 4 Colorful clacking mailboxes to the left of door (x=548..576)
    const mbCols = [PAL.berry1, "#2c548a", PAL.emerald1, "#b86b2a"];
    for (let i = 0; i < 4; i++) {
      const mx = 547 + i * 10;
      const clack = mailboxClackT > 0 ? Math.round(Math.abs(Math.sin(t * 22 + i)) * 2) : 0;
      px(mx + 3, 108, 2, 10, PAL.wood1);
      px(mx, 97 - clack, 8, 11, PAL.ink);
      px(mx + 1, 98 - clack, 6, 9, mbCols[i]);
      px(mx + 1, 96 - clack, 6, 2, PAL.snowCrisp);
      px(mx + 2, 101 - clack, 4, 1, PAL.gold);
    }

    // Special Blue-and-Gold Friend Letterbox on the right of the porch (x=668)!
    const fx = 661;
    px(fx + 5, 106, 4, 12, PAL.ink);
    px(fx + 6, 106, 2, 11, PAL.wood3);
    px(fx, 89, 14, 18, PAL.ink);
    px(fx + 1, 90, 12, 16, "#2c4c7a");
    px(fx + 1, 90, 12, 3, "#436ea6");
    px(fx + 1, 88, 12, 2, PAL.snowCrisp);
    px(fx + 1, 93, 12, 1, PAL.gold);
    px(fx + 3, 95, 8, 2, PAL.ink);
    px(fx + 3, 99, 8, 5, PAL.cream);
    px(fx + 6, 101, 2, 2, PAL.berry2);
    // Warm glow inviting players to write a letter to their friend!
    drawSoftGlow(fx + 7, 98, 14, "rgba(130, 198, 255, 0.16)");
  }

  function drawBirdFeederAndBullfinches(R, t) {
    const { px } = R;
    const fx = 770;
    // Wooden post & cozy snowy chalet bird feeder
    px(fx - 2, 92, 4, 28, PAL.ink);
    px(fx - 1, 93, 2, 26, PAL.wood2);
    px(fx - 14, 88, 28, 5, PAL.ink);
    px(fx - 13, 89, 26, 3, PAL.wood3);
    // Little wooden supports
    px(fx - 11, 77, 2, 11, PAL.wood2);
    px(fx + 9, 77, 2, 11, PAL.wood2);
    // Pitched snowy roof on feeder
    for (let i = 0; i < 6; i++) {
      px(fx - 16 + i * 2, 77 - i, 32 - i * 4, 2, i < 2 ? PAL.wood2 : PAL.snowCrisp);
    }
    // Seeds scattered on tray
    px(fx - 8, 88, 16, 1, PAL.gold);

    // Real plump Eurasian Bullfinches (Снегири)!
    const hopL = bullfinchEatT > 0 ? Math.round(Math.abs(Math.sin(t * 14)) * 2) : 0;
    const hopR = bullfinchEatT > 0 ? Math.round(Math.abs(Math.sin(t * 14 + 1.5)) * 2) : 0;
    drawBullfinch(R, fx - 7, 87 - hopL, t, false);
    drawBullfinch(R, fx + 7, 87 - hopR, t + 1.2, true);
    if (bullfinchEatT > 0) {
      drawBullfinch(R, fx, 70 - Math.round(Math.sin(t * 10) * 3), t + 2.4, false);
    }

    // Stacked firewood shed with snowy roof right beside feeder (x=805)
    px(802, 94, 34, 24, PAL.ink);
    px(803, 95, 32, 22, "#3a2117");
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 6; c++) {
        px(805 + c * 5, 99 + r * 6, 4, 4, c % 2 === 0 ? PAL.wood3 : PAL.wood4);
        px(806 + c * 5, 100 + r * 6, 2, 2, "#b58559");
      }
    }
    px(799, 91, 40, 4, PAL.snowCrisp);
  }

  function drawTelegraphAndCrow(R, t, hasLetter3) {
    const { px, drawSoftGlow } = R;
    const p1 = 1075, p2 = 1150;
    for (const tx of [p1, p2]) {
      px(tx - 3, 60, 6, 60, PAL.ink);
      px(tx - 2, 61, 4, 58, PAL.wood2);
      px(tx - 1, 61, 1, 58, PAL.wood3);
      // Crossbar & white ceramic insulators
      px(tx - 12, 66, 24, 4, PAL.ink);
      px(tx - 11, 67, 22, 2, PAL.wood3);
      px(tx - 10, 64, 3, 3, PAL.snowCrisp);
      px(tx + 7, 64, 3, 3, PAL.snowCrisp);
    }
    // Sagging frosted telegraph wires
    for (let x = p1 - 9; x <= p2 + 9; x += 3) {
      const frac = Math.max(0, Math.min(1, (x - p1) / (p2 - p1)));
      const sag = Math.round(Math.sin(frac * Math.PI) * 9);
      px(x, 67 + sag, 3, 1, "#2a314a");
      px(x, 70 + sag, 3, 1, "#3d4a6e");
    }
    if (hasLetter3) {
      drawSoftGlow(p2 - 9, 57, 13, "rgba(255, 220, 120, 0.24)");
    }
    const crowHop = crowJumpT > 0 ? Math.round(Math.abs(Math.sin(crowJumpT * 12)) * 10) : 0;
    drawCrow(R, p2 + 1, 63 - crowHop, t + (crowJumpT > 0 ? crowJumpT * 4 : 0), hasLetter3);
  }

  // HUGE, MAJESTIC SCULPTED SNOW REINDEER STATUE — placed BEHIND the crow at x=1395!
  function drawGiantSnowReindeer(R, t, hasLetter1) {
    const { px, drawSoftGlow } = R;
    const shake = deerShakeT > 0 ? Math.round(Math.sin(t * 42) * 2) : 0;
    const cx = 1395 + shake;

    // Scenic snow pedestal & pine wreath around base
    px(cx - 32, 114, 64, 8, "#b0c7e0");
    px(cx - 28, 112, 56, 6, PAL.snowMist);
    px(cx - 24, 110, 48, 4, PAL.snowCrisp);

    // Sculpted snowy legs (4 sturdy sculpted legs)
    for (const lx of [-18, -9, 6, 15]) {
      px(cx + lx, 96, 7, 17, "#8ea7c4");
      px(cx + lx + 1, 96, 5, 16, PAL.snowMist);
      px(cx + lx + 2, 96, 3, 14, PAL.snowCrisp);
      px(cx + lx, 111, 7, 3, PAL.wood1); // dark snow hooves
    }

    // Big plump sculpted snow reindeer torso
    px(cx - 22, 82, 44, 18, "#8ea7c4");
    px(cx - 21, 83, 42, 16, PAL.snowMist);
    px(cx - 19, 83, 38, 12, PAL.snowCrisp);
    px(cx - 14, 84, 28, 6, "#ffffff");
    // Cute fluffy snow tail on the right
    px(cx + 21, 82, 7, 6, PAL.snowCrisp);
    px(cx + 23, 81, 4, 4, "#ffffff");

    // Proud arched snow neck + cozy knitted red-and-gold scarf!
    px(cx - 21, 68, 14, 18, "#8ea7c4");
    px(cx - 20, 69, 12, 16, PAL.snowCrisp);
    // Knitted red scarf draped around neck with fluttering tails
    px(cx - 22, 80, 17, 5, PAL.ink);
    px(cx - 21, 81, 15, 3, PAL.berry2);
    px(cx - 18, 81, 2, 3, PAL.gold);
    px(cx - 12, 81, 2, 3, PAL.gold);
    px(cx - 8, 84, 5, 10, PAL.berry1);
    px(cx - 7, 91, 3, 2, PAL.gold);

    // Sculpted reindeer head + coal eyes + bright red berry nose!
    px(cx - 29, 62, 19, 13, "#8ea7c4");
    px(cx - 28, 63, 17, 11, PAL.snowCrisp);
    px(cx - 26, 63, 13, 6, "#ffffff");
    // Coal eyes
    px(cx - 23, 66, 2, 2, PAL.ink);
    px(cx - 17, 66, 2, 2, PAL.ink);
    // Glowing red berry nose!
    px(cx - 30, 68, 4, 4, PAL.ink);
    px(cx - 29, 69, 2, 2, PAL.berry2);
    // Cute snow ears
    px(cx - 13, 60, 4, 4, PAL.snowMist);
    px(cx - 12, 61, 2, 2, "#ffffff");

    // MAJESTIC TOWERING BRANCHING ANTLERS (reaching high up to y=42!)
    const antlerCol = PAL.wood2;
    const antlerHi = PAL.wood4;
    // Left antler branch
    px(cx - 21, 46, 3, 17, antlerCol); px(cx - 20, 46, 1, 16, antlerHi);
    px(cx - 28, 49, 8, 3, antlerCol); px(cx - 29, 43, 3, 7, antlerCol);
    px(cx - 25, 54, 5, 2, antlerCol);
    // Right antler branch (holding Letter #1!)
    px(cx - 13, 44, 3, 19, antlerCol); px(cx - 12, 44, 1, 18, antlerHi);
    px(cx - 11, 48, 10, 3, antlerCol); px(cx - 3, 41, 3, 8, antlerCol);
    px(cx - 11, 54, 7, 2, antlerCol); px(cx - 6, 49, 2, 6, antlerHi);
    // Snow dusted on antler tips
    px(cx - 29, 42, 3, 2, PAL.snowCrisp);
    px(cx - 3, 40, 3, 2, PAL.snowCrisp);

    // Letter #1 perched high & shimmering on the giant reindeer's right antler!
    if (hasLetter1) {
      const fl = Math.sin(t * 5) > 0 ? 1 : 0;
      drawSoftGlow(cx - 1, 47 - fl, 16, "rgba(255, 224, 128, 0.28)");
      px(cx - 6, 43 - fl, 11, 8, PAL.ink);
      px(cx - 5, 44 - fl, 9, 6, PAL.cream);
      px(cx - 4, 45 - fl, 7, 1, PAL.wood4);
      px(cx - 2, 46 - fl, 3, 3, PAL.berry2);
    }
  }


  function drawSled(R, players) {
    const { px } = R;
    const sx = Math.floor(sled.x);
    // Curved iron-shod wooden runners
    px(sx - 13, 125, 26, 2, PAL.ink);
    px(sx - 12, 126, 24, 1, "#8ca3bd");
    // Curved front tips of runners
    if (sled.dir >= 0) {
      px(sx + 12, 122, 3, 4, PAL.ink);
      px(sx + 13, 123, 1, 2, "#8ca3bd");
    } else {
      px(sx - 15, 122, 3, 4, PAL.ink);
      px(sx - 14, 123, 1, 2, "#8ca3bd");
    }
    // Struts & warm red-painted wooden sled deck + backrest
    px(sx - 8, 122, 2, 4, PAL.wood1);
    px(sx + 6, 122, 2, 4, PAL.wood1);
    px(sx - 11, 120, 22, 3, PAL.ink);
    px(sx - 10, 121, 20, 2, PAL.berry1);
    px(sx - 10, 120, 20, 1, PAL.gold);
    // Cute curved wooden backrest on the back side
    const bx = sled.dir >= 0 ? (sx - 11) : (sx + 8);
    px(bx, 114, 3, 7, PAL.ink);
    px(bx + 1, 115, 1, 5, PAL.wood3);

    // Draw taut pull rope if someone is pulling the sled!
    if (sled.puller >= 0 && players[sled.puller]) {
      const puller = players[sled.puller];
      const rx0 = sled.dir >= 0 ? (sx + 13) : (sx - 13);
      const ry0 = 123;
      const rx1 = Math.floor(puller.x);
      const ry1 = Math.floor(puller.y) - 10;
      const steps = 10;
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const rx = rx0 + (rx1 - rx0) * f;
        const ry = ry0 + (ry1 - ry0) * f + Math.sin(f * Math.PI) * 3;
        px(rx, ry, 2, 1, PAL.gold);
      }
    }
  }

  function draw(R, t, players, cam, activeIdx, snowballs, snowAim, showHints = true) {
    const { px, drawSoftGlow } = R;
    const q = getQuest();

    // 1. Rich twilight-to-midnight winter sky with soft gradient bands
    px(0, 0, WORLD_W, 30, PAL.skyTop);
    px(0, 30, WORLD_W, 24, "#132240");
    px(0, 54, WORLD_W, 24, "#1a3056");
    px(0, 78, WORLD_W, 28, "#223d68");

    // Shimmering stars & crescent moon
    for (const st of stars) {
      if (Math.sin(t * 2.4 + st.tw) > -0.35) px(st.x, st.y, 1, 1, st.col);
    }
    const moonX = 950;
    drawSoftGlow(moonX, 22, 24, "rgba(255, 244, 214, 0.12)");
    R.drawMatrix([
      "...cccc..",
      ".ccc.....",
      "ccc......",
      "cc.......",
      "cc.......",
      "cc.......",
      "ccc......",
      ".ccc.....",
      "...cccc..",
    ], moonX - 5, 16, { c: PAL.cream });

    // Distant rolling snowy hills
    for (let x = 0; x < WORLD_W; x += 8) {
      const hh = Math.round(Math.sin(x * 0.009) * 8 + Math.cos(x * 0.021) * 4);
      px(x, 82 + hh, 9, 28 - hh, "#1c3358");
    }

    // Background pine forest silhouette + snow-dusted mid pines
    for (let x = 8; x < WORLD_W; x += 24) {
      const h = 24 + ((x * 7) % 18);
      for (let r = 0; r < h; r += 3) {
        const w = Math.max(2, Math.floor((r / h) * 18));
        px(x - Math.floor(w / 2), 104 - h + r, w, 3, "#142744");
      }
    }
    for (let x = 30; x < WORLD_W; x += 56) {
      const h = 22 + ((x * 11) % 10);
      for (let r = 0; r < h; r += 3) {
        const w = Math.max(2, Math.floor((r / h) * 20));
        px(x - Math.floor(w / 2), 106 - h + r, w, 3, "#1f3c5c");
        if (r % 6 === 0 && w >= 6) px(x - Math.floor(w / 2) + 1, 106 - h + r, w - 2, 1, PAL.snowMist);
      }
    }

    // Cozy background village cottages with glowing windows & chimney smoke!
    drawBgCottage(R, 270, 80, t);
    drawBgCottage(R, 974, 82, t);
    drawBgCottage(R, 1250, 82, t);

    // 2. Snowy village ground with curved snowbanks & cozy lane
    px(0, 105, WORLD_W, 4, "#b2cae2");
    px(0, 109, WORLD_W, 35, PAL.snowMist);
    px(0, 114, WORLD_W, 24, PAL.snowCrisp);
    // Soft snowdrifts along foreground & back edge
    for (let x = 18; x < WORLD_W; x += 68) {
      px(x, 112, 26, 2, "#ffffff");
      px(x + 28, 134, 24, 4, "#b9d0e8");
    }

    // Rustic snow-capped wooden picket fence along the village road!
    for (let x = 180; x < 515; x += 14) {
      px(x, 101, 3, 12, PAL.wood1);
      px(x, 100, 3, 2, PAL.snowCrisp);
    }
    px(178, 105, 340, 2, PAL.wood2);
    for (let x = 845; x < 1055; x += 14) {
      px(x, 101, 3, 12, PAL.wood1);
      px(x, 100, 3, 2, PAL.snowCrisp);
    }
    px(843, 105, 215, 2, PAL.wood2);

    // Outdoor decorated village Christmas tree (x=445) & wooden signpost (x=250) & cozy snowy bench (x=335)!
    drawVillageTree(R, 445, 113, t);
    // Wooden signpost pointing to Post Office & Reindeer
    px(250, 91, 3, 23, PAL.ink);
    px(251, 92, 1, 21, PAL.wood3);
    px(244, 94, 16, 5, PAL.ink); px(245, 95, 14, 3, PAL.wood4);
    px(246, 101, 14, 4, PAL.ink); px(247, 102, 12, 2, PAL.wood3);
    // Snowy wooden bench at x=330
    px(322, 104, 24, 4, PAL.ink); px(323, 105, 22, 2, PAL.wood3);
    px(323, 103, 22, 2, PAL.snowCrisp);
    px(325, 108, 3, 6, PAL.wood1); px(340, 108, 3, 6, PAL.wood1);

    // 3. Overhead village festoon garland with glowing lanterns & colorful flags!
    for (let x = 122; x < 852; x += 16) {
      const sag = Math.round(Math.sin((x - 122) * 0.022) * 6);
      px(x, 62 + sag, 16, 1, PAL.ink);
      const fc = [PAL.berry2, PAL.gold, PAL.emerald2, PAL.ice1][(Math.floor(x / 16)) % 4];
      px(x + 4, 63 + sag, 4, 3, fc);
      px(x + 5, 66 + sag, 2, 1, fc);
      if (Math.floor(x / 16) % 2 === 0) {
        drawSoftGlow(x + 6, 65 + sag, 6, "rgba(255, 220, 130, 0.14)");
      }
    }

    // 4. Key landmarks across the extended 1520px village
    drawTrainOnLeft(R, t);
    drawPostOfficeCabin(R, t);
    drawBirdFeederAndBullfinches(R, t);
    drawShyBunny(R, 920, 100, t, !q.ch4Letter2);
    drawTelegraphAndCrow(R, t, !q.ch4Letter3);
    drawGiantSnowReindeer(R, t, !q.ch4Letter1);

    // Vintage warm streetlamps
    for (const lp of lamps) {
      px(lp.x - 1, lp.y + 8, 3, 41, PAL.ink);
      px(lp.x, lp.y + 9, 1, 39, "#32384c");
      px(lp.x - 3, lp.y + 46, 7, 3, PAL.ink);
      px(lp.x - 4, lp.y, 9, 9, PAL.ink);
      px(lp.x - 3, lp.y + 1, 7, 7, PAL.gold);
      px(lp.x - 2, lp.y + 2, 5, 5, PAL.cream);
      px(lp.x - 5, lp.y - 2, 11, 2, PAL.snowCrisp);
      drawSoftGlow(lp.x, lp.y + 4, 24, "rgba(255, 217, 120, 0.18)");
    }

    // 5. Footprints, Timofey & Players
    for (const fp of footprints) {
      px(fp.x, fp.y, 3, 1, "rgba(130, 158, 194, 0.52)");
    }
    drawTimofey(R, 128, 102, t, false);

    drawSled(R, players);
    const drawList = [...players].filter((p) => !p.hidden).sort((a, b) => a.y - b.y);
    for (const pl of drawList) drawPlayer(R, pl, t, 0);

    // 6. Snowball aim arc & flying snowballs
    if (snowAim && snowAim.holding) {
      for (let i = 1; i <= 7; i++) {
        const dtA = i * 0.085;
        const ax = snowAim.x + snowAim.vx * dtA;
        const ay = snowAim.y + snowAim.vy * dtA + 0.5 * 170 * dtA * dtA;
        px(ax, ay, 2, 2, "rgba(255, 240, 190, 0.85)");
      }
    }
    for (const sb of snowballs) {
      px(sb.x - 2, sb.y - 2, 5, 5, PAL.ink);
      px(sb.x - 1, sb.y - 1, 3, 3, PAL.snowCrisp);
    }

    // 7. Chimney smoke, sparkles & heavy gentle snowfall
    for (const sm of smoke) {
      const a = Math.max(0, Math.min(0.42, sm.life * 0.24));
      px(sm.x, sm.y, 4, 4, `rgba(220, 232, 248, ${a.toFixed(2)})`);
    }
    for (const pt of particles) px(pt.x, pt.y, 2, 2, pt.col);
    for (const s of snow) {
      if (s.isLetter) {
        const lx = Math.floor(s.x), ly = Math.floor(s.y);
        px(lx, ly, 6, 4, PAL.ink);
        px(lx + 1, ly + 1, 4, 2, PAL.cream);
        px(lx + 2, ly + 1, 2, 1, PAL.berry2);
      } else {
        px(s.x, s.y, s.sz, s.sz, s.sz > 1 ? PAL.snowCrisp : PAL.snowMist);
      }
    }

    // 8. Crisp [E] interaction hints above EVERY spot!
    if (showHints && players[activeIdx] && !players[activeIdx].hidden) {
      const near = getNearestSpot(players[activeIdx]);
      if (near === "sled") {
        drawInteractHint(R, sled.x, 66, t);
      } else if (near && spots[near]) {
        const hy = {
          timofey: 82,
          bench: 54,
          mailboxes: 80,
          doorPost: 66,
          friendBox: 72,
          birdFeeder: 60,
          bunny: 82,
          crowPost: 42,
          deerStatue: 28,
        }[near] || 76;
        drawInteractHint(R, spots[near].x, hy, t);
      }
    }
  }

  return {
    worldWidth: WORLD_W,
    clampWalkable,
    getNearestSpot,
    spawnBurst,
    clackMailboxes,
    feedBullfinches,
    onSnowballHit,
    getNpcHitboxes: () => [{ key: 'timofey', x: 128, y: 108, r: 14 }, { key: 'bunny', x: 920, y: 112, r: 13 }],
    isSeated,
    toggleBenchSit,
    isSledRider,
    isSledPuller,
    getSledState,
    setSledState,
    resetActivities,
    update,
    draw,
  };
}
