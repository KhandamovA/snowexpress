import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { drawPlayer } from "../entities/player.js";
import { drawTimofey } from "../entities/npcs.js";

export function createPrologueScene() {
  // Twinkling stars across the deep winter sky
  const stars = Array.from({ length: 56 }, (_, i) => ({
    x: 4 + ((i * 37) % (VIEW_W - 8)),
    y: 4 + ((i * 19) % 44),
    phase: i * 0.73,
    big: i % 7 === 0,
  }));

  // Two-layer lush snowy evergreen forest behind the train
  const farPines = [
    { x: 6, tiers: 5 }, { x: 42, tiers: 5 }, { x: 76, tiers: 6 }, { x: 112, tiers: 5 },
    { x: 144, tiers: 6 }, { x: 178, tiers: 5 }, { x: 206, tiers: 6 }, { x: 246, tiers: 5 },
  ];
  const nearPines = [
    { x: 22, tiers: 6 }, { x: 58, tiers: 5 }, { x: 96, tiers: 5 }, { x: 132, tiers: 5 },
    { x: 164, tiers: 5 }, { x: 196, tiers: 6 }, { x: 228, tiers: 6 },
  ];

  // Soft falling snow across the entire location (two depth layers)
  const snow = Array.from({ length: 78 }, (_, i) => ({
    x: Math.random() * VIEW_W,
    y: Math.random() * VIEW_H,
    vx: -5 - Math.random() * 8,
    vy: 11 + Math.random() * 14,
    big: i % 4 === 0,
    phase: Math.random() * 6.28,
  }));

  // Gentle drifting steam puffs above the train roof
  const steam = [];
  let steamAcc = 0;

  // Train state: slides smoothly from offscreen left (-240) to resting position (0)
  // Always draws continuous middle carriages so NO front or tail is ever visible!
  let trainOffset = -340;
  let wheelPhase = 0;
  let trainState = "away"; // "away" | "arriving" | "stopped"
  let doorOpen = false;
  let doorSlide = 0; // 0 = closed, 1 = fully slid open
  let timofeyVisible = false;
  let timofeyLift = false;

  function reset(arrivedAlready = false) {
    trainOffset = arrivedAlready ? 0 : -340;
    wheelPhase = 0;
    trainState = arrivedAlready ? "stopped" : "away";
    doorOpen = arrivedAlready;
    doorSlide = arrivedAlready ? 1 : 0;
    timofeyVisible = arrivedAlready;
    timofeyLift = false;
    steam.length = 0;
  }

  function startTrainArrival() {
    trainOffset = -340;
    trainState = "arriving";
    doorOpen = false;
    doorSlide = 0;
    timofeyVisible = false;
  }

  function isTrainArrived() {
    return trainState === "stopped";
  }

  function openTrainDoor() {
    doorOpen = true;
    timofeyVisible = true;
  }

  function setTimofeyLift(val) {
    timofeyLift = val;
  }

  function clampWalkable(x, y) {
    return {
      x: Math.max(18, Math.min(238, x)),
      y: Math.max(118, Math.min(129, y)),
    };
  }

  function update(dt, t) {
    // Snowfall
    for (const s of snow) {
      s.x += (s.vx + Math.sin(t * 1.4 + s.phase) * 3) * dt;
      s.y += s.vy * dt;
      if (s.x < -3) s.x = VIEW_W + 2;
      if (s.y > VIEW_H + 2) { s.y = -3; s.x = Math.random() * VIEW_W; }
    }

    // Smooth sliding door animation
    if (doorOpen && doorSlide < 1) {
      doorSlide = Math.min(1, doorSlide + dt * 1.45);
    } else if (!doorOpen && doorSlide > 0) {
      doorSlide = Math.max(0, doorSlide - dt * 1.8);
    }

    // Train arrival deceleration + synchronized wheel rotation
    if (trainState === "arriving") {
      const dist = -trainOffset;
      const spd = Math.max(24, dist * 1.35);
      const stepX = spd * dt;
      trainOffset += stepX;
      wheelPhase += stepX * 0.24;
      if (trainOffset >= -0.8) {
        trainOffset = 0;
        trainState = "stopped";
      }
    }

    // Steam puffs above train
    steamAcc += dt;
    if (trainState !== "away" && steamAcc > 0.24) {
      steamAcc = 0;
      steam.push({
        x: 298 + trainOffset + (Math.random() * 6 - 3),
        y: 40,
        vx: -14 - Math.random() * 8,
        vy: -7 - Math.random() * 5,
        r: 4 + Math.floor(Math.random() * 4),
        life: 2.6, maxLife: 2.6,
      });
    }
    for (let i = steam.length - 1; i >= 0; i--) {
      const p = steam[i];
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) steam.splice(i, 1);
    }
  }

  function drawSnowPine(R, cx, baseY, h) {
    const { spx } = R;
    for (let r = 0; r < h; r += 2) {
      const tier = (r % 10) / 10;
      const w = 2 + Math.floor(((r / h) * 0.85 + tier * 0.2) * (h * 0.42)) * 2;
      spx(cx - w / 2, baseY - h + r, w, 2, PAL.pineMid);
      if (r < h - 6 && r % 6 === 0) {
        spx(cx - w / 2 + 1, baseY - h + r, Math.max(2, w - 2), 1, PAL.snowCrisp);
        spx(cx - w / 2 + 2, baseY - h + r + 1, Math.max(1, w - 4), 1, PAL.snowMist);
      }
    }
  }

  const PRO_WHEEL_FRAMES = [
    [
      "..kkkkk..",
      ".kggGggk.",
      "kgd.G.dgk",
      "kgg.G.ggk",
      "kGGGGGGGk",
      "kgg.G.ggk",
      "kgd.G.dgk",
      ".kggGggk.",
      "..kkkkk..",
    ],
    [
      "..kkkkk..",
      ".kggggGk.",
      "kgG..Gdgk",
      "kggGGgggk",
      "kgd.G.dgk",
      "kgggGGggk",
      "kgdG..Ggk",
      ".kGggggk.",
      "..kkkkk..",
    ],
    [
      "..kkkkk..",
      ".kgggggk.",
      "kgG...Ggk",
      "kggG.Gggk",
      "kgd.G.dgk",
      "kggG.Gggk",
      "kgG...Ggk",
      ".kgggggk.",
      "..kkkkk..",
    ],
    [
      "..kkkkk..",
      ".kGggggk.",
      "kgdG..Ggk",
      "kgggGGggk",
      "kgd.G.dgk",
      "kggGGgggk",
      "kgG..Gdgk",
      ".kggggGk.",
      "..kkkkk..",
    ],
  ];
  function getWheelMat() {
    return PRO_WHEEL_FRAMES[((Math.floor(wheelPhase) % 4) + 4) % 4];
  }

  function drawWindow(R, wx, wy) {
    const { spx, drawSoftGlow } = R;
    spx(wx, wy, 20, 18, PAL.ink);
    spx(wx + 1, wy + 1, 18, 16, PAL.amber);
    spx(wx + 2, wy + 2, 16, 13, PAL.gold);
    // Cozy berry curtains
    spx(wx + 1, wy + 1, 3, 12, PAL.berry0);
    spx(wx + 16, wy + 1, 3, 12, PAL.berry0);
    spx(wx + 5, wy + 3, 3, 4, PAL.cream);
    spx(wx + 9, wy + 1, 2, 16, PAL.wood1);
    if (drawSoftGlow) drawSoftGlow(wx + 10, wy + 9, 13, "rgba(255, 217, 120, 0.09)", true);
  }

  function drawCarriageBody(R, cx, w) {
    const { spx, drawMatrix } = R;
    const wMap = { k: PAL.ink, g: PAL.rac0, d: PAL.rac1, G: PAL.gold };
    // Curved snowy roof cornice
    spx(cx - 1, 46, w + 2, 6, PAL.ink);
    spx(cx, 47, w, 4, PAL.snowCrisp);
    spx(cx + 2, 46, Math.max(2, w - 4), 2, "#ffffff");
    spx(cx, 50, w, 1, PAL.snowMist);
    // Snow Express navy/berry/gold livery!
    spx(cx, 52, w, 56, PAL.ink);
    spx(cx + 1, 53, w - 2, 54, PAL.navyCoat1);
    spx(cx + 1, 53, w - 2, 6, PAL.navyCoat0);
    spx(cx + 1, 89, w - 2, 2, PAL.gold);
    spx(cx + 1, 92, w - 2, 14, PAL.berry0);
    spx(cx + 1, 93, w - 2, 12, PAL.berry1);
    // Rounded spoked iron wheels
    for (let wx = cx + 16; wx < cx + w - 16; wx += 34) {
      drawMatrix(getWheelMat(), wx, 105, wMap);
    }
  }

  function drawCoupling(R, cx) {
    const { spx } = R;
    spx(cx, 56, 16, 52, PAL.ink);
    for (let x = cx + 2; x < cx + 14; x += 3) {
      spx(x, 58, 2, 46, PAL.skyTop);
    }
  }

  function drawFrontLocomotive(R, lx, t) {
    const { spx, drawMatrix, drawSoftGlow } = R;
    const wMap = { k: PAL.ink, g: PAL.rac0, d: PAL.rac1, G: PAL.gold };
    // Locomotive cab (lx .. lx+46)
    drawCarriageBody(R, lx, 46);
    drawWindow(R, lx + 13, 64);
    // Festive pine wreath on cab lower panel
    spx(lx + 34, 94, 7, 7, PAL.emerald0);
    spx(lx + 35, 95, 5, 5, PAL.emerald2);
    spx(lx + 36, 96, 3, 3, PAL.berry2);

    // Locomotive boiler nose (lx+44 .. lx+88)
    spx(lx + 44, 62, 44, 46, PAL.ink);
    spx(lx + 45, 63, 42, 44, PAL.navyCoat0);
    spx(lx + 46, 65, 40, 24, PAL.navyCoat1);
    spx(lx + 46, 73, 40, 2, PAL.gold);
    spx(lx + 46, 89, 40, 2, PAL.gold);
    spx(lx + 46, 92, 40, 14, PAL.berry1);
    // Brass smokestack on boiler
    spx(lx + 68, 43, 10, 20, PAL.ink);
    spx(lx + 69, 44, 8, 18, PAL.rac0);
    spx(lx + 66, 41, 14, 4, PAL.ink);
    spx(lx + 67, 42, 12, 2, PAL.gold);
    // Warm headlamp + beam + iron cowcatcher/buffer
    const pulse = 15 + Math.sin(t * 3.6) * 2;
    if (drawSoftGlow) drawSoftGlow(lx + 92, 71, pulse, "rgba(255, 232, 160, 0.26)", true);
    spx(lx + 86, 67, 6, 8, PAL.ink);
    spx(lx + 87, 68, 4, 6, PAL.gold);
    spx(lx + 88, 69, 3, 4, PAL.cream);
    spx(lx + 88, 99, 6, 6, PAL.ink);
    spx(lx + 89, 100, 4, 4, PAL.rac1);
    // Big spoked locomotive drive wheels + orbiting brass connecting rod!
    const wMat = getWheelMat();
    drawMatrix(wMat, lx + 50, 105, wMap);
    drawMatrix(wMat, lx + 72, 105, wMap);
    const rodAng = wheelPhase * (Math.PI / 2);
    const rodDx = Math.round(Math.cos(rodAng) * 2);
    const rodDy = Math.round(Math.sin(rodAng) * 2);
    spx(lx + 54 + rodDx, 109 + rodDy, 23, 2, PAL.ink);
    spx(lx + 55 + rodDx, 109 + rodDy, 21, 1, PAL.gold);
  }

  function drawTrain(R, t) {
    if (trainState === "away") return;
    const { spx } = R;
    const ox = Math.floor(trainOffset);

    const farLeftX = ox - 230;
    const leftX = ox - 102;
    const centerX = ox + 106;
    const rightX = ox + 226;

    // Far-left carriage
    drawCarriageBody(R, farLeftX, 112);
    drawWindow(R, farLeftX + 18, 64);
    drawWindow(R, farLeftX + 48, 64);
    drawWindow(R, farLeftX + 78, 64);
    drawCoupling(R, farLeftX + 112);

    // Left carriage
    drawCarriageBody(R, leftX, 192);
    drawWindow(R, leftX + 22, 64);
    drawWindow(R, leftX + 54, 64);
    drawWindow(R, leftX + 94, 64);
    drawWindow(R, leftX + 124, 64);
    drawWindow(R, leftX + 154, 64);
    drawCoupling(R, leftX + 192);

    // Center carriage (window + sliding vestibule doorway with Timofey!)
    drawCarriageBody(R, centerX, 104);
    drawWindow(R, centerX + 14, 64);

    const doorX = centerX + 48;
    const doorY = 60;
    const doorW = 36;
    const doorH = 48;

    // Brass handrails beside doorway
    spx(doorX - 4, doorY + 14, 2, 24, PAL.gold);
    spx(doorX + doorW + 2, doorY + 14, 2, 24, PAL.gold);

    // Glowing vestibule interior always behind sliding door
    spx(doorX, doorY, doorW, doorH, PAL.ink);
    spx(doorX + 1, doorY + 1, doorW - 2, doorH - 2, PAL.gold);
    spx(doorX + 3, doorY + 3, doorW - 6, doorH - 4, PAL.amber);
    spx(doorX + 5, doorY + 5, doorW - 10, doorH - 8, PAL.cream);
    spx(doorX + 3, doorY + doorH - 4, doorW - 6, 3, PAL.wood3);
    if (timofeyVisible && doorSlide > 0.12) {
      drawTimofey(R, doorX + 8, doorY + 17, t, timofeyLift);
    }
    // Sliding navy/berry/gold carriage door panel
    const visibleW = Math.round((1 - doorSlide) * doorW);
    if (visibleW > 0) {
      const slideX = doorX + (doorW - visibleW);
      spx(slideX, doorY, visibleW, doorH, PAL.ink);
      if (visibleW > 3) {
        spx(slideX + 2, doorY + 2, visibleW - 3, 27, PAL.navyCoat1);
        spx(slideX + 2, doorY + 29, visibleW - 3, 2, PAL.gold);
        spx(slideX + 2, doorY + 31, visibleW - 3, doorH - 33, PAL.berry1);
      }
      const winX = slideX + 6;
      const winW = Math.min(doorW - 12, (slideX + visibleW - 4) - winX);
      if (winW > 2) {
        spx(winX, doorY + 6, winW, 18, PAL.ink);
        spx(winX + 1, doorY + 7, winW - 2, 16, PAL.amber);
        spx(winX + 1, doorY + 13, winW - 2, 9, PAL.gold);
      }
      if (visibleW > 8) spx(slideX + 3, doorY + 27, 3, 2, PAL.gold);
    }

    // Wooden vestibule steps
    spx(doorX - 2, 108, doorW + 4, 10, PAL.ink);
    spx(doorX - 1, 109, doorW + 2, 2, PAL.wood4);
    spx(doorX - 1, 112, doorW + 2, 2, PAL.wood3);
    spx(doorX - 1, 115, doorW + 2, 2, PAL.wood2);

    // Coupling + FRONT LEAD LOCOMOTIVE (visible sweeping across the entire platform during arrival!)
    drawCoupling(R, centerX + 104);
    drawFrontLocomotive(R, rightX, t);
  }

  function drawForegroundPlatform(R, t) {
    const { spx } = R;

    // Platform deck (warm wooden planks across full width)
    spx(0, 116, VIEW_W, 18, PAL.wood2);
    spx(0, 116, VIEW_W, 1, PAL.ink);
    spx(0, 132, VIEW_W, 2, PAL.wood0);
    spx(0, 134, VIEW_W, 1, PAL.ink);
    for (let x = 0; x < VIEW_W; x += 8) {
      spx(x, 117, 1, 15, PAL.wood1);
    }

    // Warm golden light spill from open train doorway onto the platform planks!
    if (doorSlide > 0.05 && trainState === "stopped") {
      spx(146, 117, 50, 15, `rgba(255, 217, 120, ${(0.30 * doorSlide).toFixed(3)})`);
      spx(154, 118, 34, 12, `rgba(255, 245, 220, ${(0.22 * doorSlide).toFixed(3)})`);
    }

    // Snow drifts along the rear & front edges of the wooden platform
    const drifts = [
      [0, 115, 68, 4], [76, 115, 24, 3], [116, 115, 28, 4], [198, 115, 58, 4],
      [0, 127, 28, 3], [122, 127, 20, 2], [220, 127, 36, 3],
    ];
    for (const [dx, dy, dw, dh] of drifts) {
      spx(dx, dy, dw, dh, PAL.snowCrisp);
      spx(dx + 1, dy + dh - 1, dw - 2, 1, PAL.snowMist);
    }

    // Under-platform support posts & snowy ground below
    spx(0, 135, VIEW_W, 9, PAL.snowMist);
    spx(0, 139, VIEW_W, 5, PAL.snowCrisp);
    for (let x = 18; x < VIEW_W; x += 48) {
      spx(x, 134, 7, 10, PAL.ink);
      spx(x + 1, 134, 5, 10, PAL.wood0);
      spx(x + 2, 134, 2, 10, PAL.wood1);
    }

    // Wooden station bench on the left (foreground)
    const bx = 2, by = 97;
    spx(bx, by, 42, 4, PAL.ink);
    spx(bx + 1, by + 1, 40, 2, PAL.wood3);
    spx(bx + 2, by - 1, 22, 2, PAL.snowCrisp); // snow on backrest
    spx(bx, by + 5, 42, 4, PAL.ink);
    spx(bx + 1, by + 6, 40, 2, PAL.wood2);
    spx(bx, by + 10, 44, 5, PAL.ink);
    spx(bx + 1, by + 11, 42, 3, PAL.wood3);
    spx(bx + 24, by + 10, 16, 2, PAL.snowCrisp); // snow patch on seat
    // Bench legs
    spx(bx + 3, by + 15, 3, 6, PAL.ink);
    spx(bx + 38, by + 15, 3, 6, PAL.ink);

    // Vintage iron street lantern (left-center) with warm golden halo
    const lx = 54, ly = 54;
    const flk = Math.sin(t * 3.2) * 0.5 + Math.sin(t * 6.9) * 0.5;
    R.drawSoftGlow(lx + 1, ly + 7, 16 + flk * 2, `rgba(255, 217, 120, ${(0.13 + flk * 0.03).toFixed(3)})`, true);
    R.drawSoftGlow(lx + 1, ly + 7, 8.5 + flk, `rgba(255, 232, 160, ${(0.20 + flk * 0.035).toFixed(3)})`, true);
    // Post
    spx(lx, ly + 13, 3, 51, PAL.ink);
    spx(lx + 1, ly + 14, 1, 49, PAL.skyLow);
    spx(lx - 2, ly + 62, 7, 3, PAL.ink);
    // Lantern head
    spx(lx - 3, ly, 9, 2, PAL.ink);
    spx(lx - 2, ly - 2, 7, 2, PAL.ink);
    spx(lx + 1, ly - 4, 1, 2, PAL.ink);
    spx(lx - 2, ly + 2, 7, 11, PAL.ink);
    spx(lx - 1, ly + 3, 5, 9, PAL.gold);
    spx(lx, ly + 4, 3, 6, PAL.cream);
  }

  function render(R, t, players, soloMode) {
    const { spx } = R;

    // 1. Deep starry night sky
    spx(0, 0, VIEW_W, 28, PAL.skyTop);
    spx(0, 28, VIEW_W, 24, PAL.skyMid);
    spx(0, 52, VIEW_W, 66, PAL.skyLow);
    for (let x = 0; x < VIEW_W; x += 2) {
      spx(x, 27, 1, 1, PAL.skyMid);
      spx(x + 1, 28, 1, 1, PAL.skyTop);
    }

    // 2. Twinkling stars
    for (const st of stars) {
      const tw = Math.sin(t * 2.6 + st.phase);
      if (tw > -0.25) {
        spx(st.x, st.y, 1, 1, tw > 0.6 ? PAL.cream : PAL.snowMist);
        if (st.big && tw > 0.55) {
          spx(st.x - 1, st.y, 3, 1, PAL.gold);
          spx(st.x, st.y - 1, 1, 3, PAL.gold);
        }
      }
    }

    // 3. Two-layer lush snow-covered evergreen forest behind tracks
    for (const p of farPines) {
      R.drawLushPine(p.x, 82, p.tiers, { screen: true, darkOnly: true, tierH: 10, stepW: 3 });
    }
    for (const p of nearPines) {
      R.drawLushPine(p.x, 86, p.tiers, { screen: true, darkOnly: false, tierH: 11, stepW: 3 });
    }

    // 4. Drifting steam puffs behind/above train roof
    for (const p of steam) {
      const a = Math.max(0, (p.life / p.maxLife) * 0.55);
      spx(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2, `rgba(220, 233, 247, ${a.toFixed(2)})`);
    }

    // 5. Continuous middle carriages of the Snow Express (no garlands!)
    drawTrain(R, t);

    // 6. Foreground snowy wooden platform, bench & streetlamp
    drawForegroundPlatform(R, t);

    // 7. Players standing on the foreground platform (sorted by y)
    const list = soloMode ? [players[0]] : [players[0], players[1]].sort((a, b) => a.y - b.y);
    for (const pl of list) {
      drawPlayer(R, pl, t, 0);
    }

    // 8. Soft falling snow over the entire location
    for (const s of snow) {
      spx(s.x, s.y, s.big ? 2 : 1, s.big ? 2 : 1, s.big ? PAL.cream : PAL.snowCrisp);
    }
  }

  // Scripted Prologue Cutscene steps (matching snow_express_scenario.md!)
  function buildCutsceneSteps(soloMode) {
    const boardingTargets = soloMode
      ? [{ idx: 0, x: 170, y: 120, dir: 1, speed: 46, hideOnArrive: true }]
      : [
          { idx: 1, x: 170, y: 120, dir: 1, speed: 48, hideOnArrive: true },
          { idx: 0, x: 168, y: 121, dir: 1, speed: 44, hideOnArrive: true },
        ];

    return [
      { type: "wait", dur: 0.9 },
      { type: "trainArrive" },
      { type: "wait", dur: 0.4 },
      { type: "action", fn: (api) => { api.openTrainDoor(); api.setTimofeyLift(true); } },
      { type: "wait", dur: 0.95 },
      {
        type: "say",
        speaker: "Проводник Тимофей (барсук)",
        pos: "top",
        text: "О... а я всё гляжу, куда же вы запропастились. Заходите, заходите, а то снег прямо в тамбур просится.",
        choices: [
          {
            label: "Мы, кажется, перепутали поезд...",
            reply: "Да кто ж под Новый год поезда путает... Поглядите-ка в карман.",
            nextLabel: "Поглядеть в карман",
          },
          {
            label: "А куда он вообще идёт?",
            reply: "Как куда — к самой Станции 00:00, прямо навстречу полуночи! Не верите? Поглядите-ка в карман.",
            nextLabel: "Поглядеть в карман",
          },
        ],
      },
      { type: "showTicket" },
      {
        type: "say",
        speaker: "Проводник Тимофей (барсук)",
        pos: "top",
        text: "Вот видите. Всё на месте. Проходите в тепло, не стойте на ветру. До полуночи ещё успеем — и какао у Шурика уже поспело.",
      },
      { type: "action", fn: (api) => api.setTimofeyLift(false) },
      { type: "walkTo", targets: boardingTargets },
      { type: "wait", dur: 0.35 },
      { type: "fadeToScene", scene: "dining_car", dur: 1.4, syncForce: true },
    ];
  }

  return {
    name: "prologue",
    worldWidth: VIEW_W,
    reset, update, render, clampWalkable,
    startTrainArrival, isTrainArrived, openTrainDoor, setTimofeyLift,
    buildCutsceneSteps,
  };
}
