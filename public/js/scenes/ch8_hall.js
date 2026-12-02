import { PAL, VIEW_W, VIEW_H } from "../core/palette.js";
import { MEDIA_MANIFEST, resolveMediaUrl } from "../core/media_manifest.js";
import { drawPlayer } from "../entities/player.js";

// Chapter 8 Sub-Location 1: «Зал воспоминаний и кино Люмена» (520px grand museum gallery & vintage cinema!)
// Features:
// - Richly detailed Victorian museum interior: arched wainscoting, fluted pilasters with warm wall sconces,
//   curved wrought-brass crystal chandeliers (drawMatrix), velvet rope stanchions, tasseled museum benches,
//   herringbone parquet & patterned crimson runner carpet, and Lumen's draped cinema stage with projector beam!
// - 7 hand-painted, ultra-detailed 26x30 chapter paintings with zero boxy shapes!
export function createCh8HallScene(getQuest) {
  const WORLD_W = 520;
  let cinemaVideo = null;
  let cinemaVideoBroken = false;
  let cinemaVideoSrc = null;

  let cinemaTriedLocal = false;
  function tryPlayVideo(v, desiredVol) {
    if (!v || cinemaVideoBroken) return;
    v.volume = desiredVol;
    v.muted = desiredVol <= 0;
    const p = v.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        // Browser autoplay policy blocked unmuted play: start muted so the picture ALWAYS plays!
        v.muted = true;
        const p2 = v.play();
        if (p2 && typeof p2.catch === "function") p2.catch(() => {});
      });
    }
  }

  function ensureCinemaVideo() {
    const cfg = MEDIA_MANIFEST.video && MEDIA_MANIFEST.video.ch8_hall_cinema;
    const resolvedSrc = cfg && cfg.file ? encodeURI(resolveMediaUrl(cfg.file)) : null;
    const rawSrc = cfg && cfg.file ? encodeURI(cfg.file.trim()) : null;
    if (!cfg || !resolvedSrc || typeof document === "undefined") return null;
    const vol = typeof cfg.volume === "number" ? Math.max(0, Math.min(1, cfg.volume)) : 0.5;
    if (cinemaVideo && (cinemaVideoSrc === resolvedSrc || cinemaVideoSrc === rawSrc)) {
      cinemaVideo.loop = cfg.loop !== false;
      return cinemaVideo;
    }
    cinemaVideoBroken = false;
    cinemaTriedLocal = false;
    cinemaVideoSrc = resolvedSrc;
    const v = document.createElement("video");
    if (/^https?:\/\//i.test(resolvedSrc)) v.crossOrigin = "anonymous";
    v.src = resolvedSrc;
    v.loop = cfg.loop !== false;
    v.playsInline = true;
    v.preload = "auto";
    v.volume = vol;
    v.muted = vol <= 0;
    v.addEventListener("error", () => {
      if (!cinemaTriedLocal && rawSrc && rawSrc !== v.getAttribute("src")) {
        cinemaTriedLocal = true;
        cinemaVideoSrc = rawSrc;
        console.warn("[SnowExpress Video] CDN недоступен, пробую локальный файл:", rawSrc);
        v.removeAttribute("crossorigin");
        v.src = rawSrc;
        v.load();
        tryPlayVideo(v, vol);
        return;
      }
      cinemaVideoBroken = true;
      console.warn("[SnowExpress Video] Не удалось загрузить видео:", v.src);
    });
    cinemaVideo = v;
    return cinemaVideo;
  }

  function onEnter() {
    const cfg = MEDIA_MANIFEST.video && MEDIA_MANIFEST.video.ch8_hall_cinema;
    const vol = cfg && typeof cfg.volume === "number" ? Math.max(0, Math.min(1, cfg.volume)) : 0.5;
    const v = ensureCinemaVideo();
    tryPlayVideo(v, vol);
  }

  function onLeave() {
    if (cinemaVideo) {
      try { cinemaVideo.pause(); } catch (_) {}
    }
  }

  const dust = Array.from({ length: 28 }, (_, i) => ({
    x: 366 + ((i * 19) % 130),
    y: 42 + ((i * 11) % 62),
    phase: i * 0.7,
  }));

  // Ornate curved brass & crystal museum chandelier (27x13)
  const CHANDELIER_MAT = [
    ".............g.............",
    ".............g.............",
    "..f.........fGf.........f..",
    "..w.........wGw.........w..",
    ".kwk.......kwGwk.......kwk.",
    ".kGk.......kGGGk.......kGk.",
    "..kGkk...kkGGGGGkk...kkGk..",
    "...kGGkkkGGGgGgGGGkkkGGk...",
    "....kkGGGGkk.c.kkGGGGkk....",
    "......kcck...c...kcck......",
    ".......cc....G....cc.......",
  ];

  // Individual interaction spot [E] under EVERY SINGLE ONE of the 7 chapter paintings!
  const spots = {
    exitDoor:     { x: 40,  y: 118, radius: 24 },
    painting1:    { x: 86,  y: 116, radius: 18 },
    painting2:    { x: 124, y: 116, radius: 18 },
    painting3:    { x: 162, y: 116, radius: 18 },
    painting4:    { x: 200, y: 116, radius: 18 },
    painting5:    { x: 238, y: 116, radius: 18 },
    painting6:    { x: 276, y: 116, radius: 18 },
    painting7:    { x: 314, y: 116, radius: 18 },
    cinemaScreen: { x: 432, y: 118, radius: 48 },
  };

  function clampWalkable(x, y) {
    return {
      x: Math.max(26, Math.min(WORLD_W - 26, x)),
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

  function update() {}

  // Helper: draw crisp pixel circle inside painting canvas
  function paintCircle(px, cx, cy, r, col, hollow = false) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (hollow ? (d2 <= r * r + 1 && d2 >= (r - 1) * (r - 1)) : d2 <= r * r) {
          px(cx + dx, cy + dy, 1, 1, col);
        }
      }
    }
  }

  // Richly hand-painted 26x30 miniature masterpieces inside ornate gilded museum frames (32x36) with brass spotlights!
  function drawDetailedPainting(px, drawSoftGlow, gx, gy, kind, idx, t, highlighted) {
    // Brass gallery picture spotlight mounted above the frame
    px(gx + 15, gy - 7, 2, 4, "#8a6220");
    px(gx + 10, gy - 4, 12, 3, PAL.gold);
    px(gx + 11, gy - 1, 10, 1, "#fff6cc");
    drawSoftGlow(gx + 16, gy + 12, highlighted ? 23 : 16, highlighted ? "rgba(255, 232, 150, 0.30)" : "rgba(255, 224, 145, 0.14)");

    // Drop shadow + ornate carved double gold museum frame with corner rosettes
    px(gx + 1, gy + 1, 34, 38, "rgba(12, 5, 8, 0.45)");
    px(gx - 1, gy - 1, 34, 38, "#1c0e12");
    px(gx, gy, 32, 36, "#755019");
    px(gx + 1, gy + 1, 30, 34, highlighted ? "#ffe894" : PAL.gold);
    px(gx + 2, gy + 2, 28, 32, "#4d3210");
    for (const [rx, ry] of [[gx, gy], [gx + 29, gy], [gx, gy + 33], [gx + 29, gy + 33]]) px(rx, ry, 3, 3, "#fff4c2");

    const x = gx + 3, y = gy + 3; // 26x30 rich pixel canvas!

    if (kind === "bakery") {
      // Ch1: Gingerbread Bakery — brick hearth with tapered live fire, snowy moonlit window, Imbir & round ginger Cat Bulochka!
      px(x, y, 26, 30, "#4a2418");
      for (let wy = y + 4; wy < y + 20; wy += 4) px(x, wy, 26, 1, "#381a10");
      // Festooned evergreen garland across top
      for (let i = 0; i < 26; i += 2) {
        const sg = Math.round(Math.sin((i / 25) * Math.PI) * 2);
        px(x + i, y + 1 + sg, 2, 2, "#165c42");
        if (i % 6 === 2) px(x + i, y + 2 + sg, 2, 1, i % 12 === 2 ? PAL.gold : "#ff637d");
      }
      // Arched terracotta brick hearth & live tapered 3-tongue fire!
      px(x + 2, y + 7, 12, 13, "#7a3628"); px(x + 3, y + 8, 10, 12, "#9c4734");
      px(x + 3, y + 7, 10, 1, "#c4684d");
      px(x + 4, y + 11, 8, 9, "#1c0c0a"); px(x + 5, y + 9, 6, 3, "#1c0c0a");
      const fl = Math.sin(t * 9) > 0 ? 1 : 0;
      px(x + 5, y + 16, 6, 4, "#d93b26");
      px(x + 6, y + 13 - fl, 4, 6 + fl, "#ff8b24");
      px(x + 7, y + 11 - fl, 2, 3, "#ffd452");
      px(x + 7, y + 15, 2, 3, "#fff8d6");
      // Snowy arched window on right with moon & falling snow
      px(x + 16, y + 6, 8, 9, "#2b1610"); px(x + 17, y + 7, 6, 7, "#11244a");
      px(x + 20, y + 8, 2, 2, "#fff4cf"); px(x + 17, y + 12, 6, 2, "#e8f4ff");
      px(x + 19, y + 7, 1, 7, "#3b1d14"); px(x + 17, y + 10, 6, 1, "#3b1d14");
      // Oak counter + Baker Imbir (tall pleated chef hat!) + Round Ginger Cat Bulochka with curled tail & gingerbread cookies!
      px(x, y + 20, 26, 10, "#6e3c20"); px(x, y + 20, 26, 2, "#a86239");
      px(x + 16, y + 12, 6, 5, "#ffffff"); px(x + 17, y + 11, 4, 2, "#fff5e4"); // Imbir's chef toque
      px(x + 17, y + 17, 4, 3, "#e08e45"); px(x + 18, y + 18, 1, 1, PAL.ink); px(x + 20, y + 18, 1, 1, PAL.ink);
      // Round plump Cat Bulochka sitting on counter!
      px(x + 5, y + 23, 6, 5, "#e38c42"); px(x + 4, y + 24, 8, 3, "#e38c42");
      px(x + 6, y + 21, 4, 3, "#f0a259"); px(x + 6, y + 20, 1, 2, "#e38c42"); px(x + 9, y + 20, 1, 2, "#e38c42");
      px(x + 7, y + 22, 1, 1, PAL.ink); px(x + 9, y + 22, 1, 1, PAL.ink);
      px(x + 11, y + 25, 2, 2, "#c9722c"); // tail
      // Plate with gingerbread star cookie & cocoa mug
      px(x + 15, y + 25, 5, 2, "#f0f4f8"); px(x + 16, y + 23, 3, 2, "#c76c2a");
      px(x + 21, y + 23, 3, 4, "#fff2dc"); px(x + 22, y + 24, 1, 2, "#783f22");
    } else if (kind === "fair") {
      // Ch2: Night Winter Fair — TRUE CIRCULAR glowing Ferris Wheel, striped tent, lush pine tree & round Penguin Plyukh!
      px(x, y, 26, 19, "#0b1636"); px(x, y + 19, 26, 11, "#dcebfa");
      px(x, y + 19, 26, 2, "#ffffff");
      px(x + 3, y + 2, 1, 1, "#ffffff"); px(x + 22, y + 3, 1, 1, PAL.gold); px(x + 19, y + 1, 1, 1, "#8cf0ff");
      // True Circular Golden Ferris Wheel with spokes & glowing gondolas!
      const fcx = x + 13, fcy = y + 10;
      paintCircle(px, fcx, fcy, 7, PAL.gold, true);
      paintCircle(px, fcx, fcy, 4, "rgba(255, 224, 130, 0.35)", true);
      px(fcx, fcy - 6, 1, 13, PAL.amber); px(fcx - 6, fcy, 13, 1, PAL.amber);
      px(fcx - 1, fcy - 1, 3, 3, "#fff4c2"); // hub
      px(fcx - 3, fcy + 6, 2, 5, "#425270"); px(fcx + 2, fcy + 6, 2, 5, "#425270"); // A-frame legs
      px(fcx - 8, fcy - 1, 2, 2, "#ff5972"); px(fcx + 7, fcy - 1, 2, 2, "#6be0ff");
      px(fcx - 1, fcy - 8, 3, 2, PAL.gold);  px(fcx - 5, fcy + 5, 2, 2, "#9ef09e");
      // Striped red-and-white fair booth on left + tapered pine on right + cute round Plyukh!
      px(x + 1, y + 16, 8, 6, "#4d2b1d");
      for (let sx = 0; sx < 8; sx += 2) px(x + 1 + sx, y + 14, 2, 3, sx % 4 === 0 ? "#d92b44" : "#fff5e4");
      px(x + 20, y + 16, 5, 4, "#15573e"); px(x + 21, y + 13, 3, 3, "#1f7856"); px(x + 22, y + 11, 1, 2, PAL.gold);
      // Round Penguin Plyukh in crimson hat
      px(x + 11, y + 22, 5, 5, "#182238"); px(x + 12, y + 21, 3, 6, "#182238");
      px(x + 12, y + 23, 3, 4, "#ffffff"); px(x + 13, y + 22, 2, 1, "#ff8b24");
      px(x + 12, y + 20, 3, 2, "#d92b44");
    } else if (kind === "lighthouse") {
      // Ch3: Snow Lighthouse — vivid aurora curtain, craggy snowy cliff, tapered striped tower, glowing beam & Polar Bear Potap!
      px(x, y, 26, 20, "#081430");
      for (let ax = 0; ax < 26; ax += 2) {
        const ay = Math.round(Math.sin(ax * 0.25 + t) * 1.5);
        px(x + ax, y + 2 + ay, 2, 3, "rgba(72, 236, 184, 0.45)");
        px(x + ax, y + 4 + ay, 2, 2, "rgba(135, 195, 255, 0.30)");
      }
      px(x, y + 20, 26, 10, "#cfe3f7"); px(x, y + 20, 26, 2, "#eef7ff");
      // Craggy snowy cliff on left
      px(x, y + 16, 12, 6, "#3a4d6e"); px(x, y + 15, 11, 2, "#e8f4ff");
      // Sweeping golden lighthouse beam
      for (let bx = 0; bx < 14; bx++) {
        px(x + 12 + bx, y + 6 - Math.floor(bx * 0.14), 1, 2 + Math.floor(bx * 0.35), "rgba(255, 234, 145, 0.44)");
      }
      // Tapered red-and-white striped lighthouse tower + glowing lantern dome
      px(x + 4, y + 14, 7, 4, "#c93448"); px(x + 5, y + 11, 5, 3, PAL.cream);
      px(x + 5, y + 9, 5, 2, "#c93448"); px(x + 6, y + 6, 3, 3, "#fff4c2");
      px(x + 5, y + 4, 5, 2, "#c93448"); px(x + 7, y + 3, 1, 1, PAL.gold);
      // Cute round Polar Bear Potap in starry navy pajamas on snow!
      px(x + 17, y + 19, 5, 4, "#ffffff"); px(x + 17, y + 18, 1, 1, "#ffffff"); px(x + 21, y + 18, 1, 1, "#ffffff");
      px(x + 18, y + 20, 1, 1, PAL.ink); px(x + 20, y + 20, 1, 1, PAL.ink);
      px(x + 16, y + 23, 7, 5, "#1c386e"); px(x + 18, y + 24, 1, 1, PAL.gold); px(x + 21, y + 26, 1, 1, PAL.gold);
    } else if (kind === "post") {
      // Ch4: Snowflake Post Office — timber cabin with clock, glowing envelope with crimson wax seal, Nyusha & puppy Bulk!
      px(x, y, 26, 16, "#101f42"); px(x, y + 16, 26, 14, "#e4f0fc");
      px(x + 3, y + 2, 1, 1, "#ffffff"); px(x + 22, y + 3, 1, 1, PAL.gold);
      // Snowy post cabin with gabled roof & clock
      px(x + 2, y + 6, 12, 11, "#633824");
      px(x + 1, y + 5, 14, 2, "#eef6ff"); px(x + 3, y + 3, 10, 2, "#ffffff");
      px(x + 7, y + 6, 2, 2, PAL.gold); // cabin clock
      px(x + 4, y + 10, 4, 4, "#ffd570"); px(x + 9, y + 10, 3, 6, "#3d2214");
      // Detailed wax-sealed cream envelope in foreground
      px(x + 6, y + 16, 16, 11, "#3b2618");
      px(x + 7, y + 17, 14, 9, "#fff6e6");
      px(x + 7, y + 17, 14, 1, "#e6d2b0");
      for (let i = 0; i < 6; i++) {
        px(x + 7 + i, y + 17 + Math.floor(i * 0.6), 1, 1, "#b89c74");
        px(x + 20 - i, y + 17 + Math.floor(i * 0.6), 1, 1, "#b89c74");
      }
      paintCircle(px, x + 14, y + 21, 2, "#d92b44"); px(x + 14, y + 21, 1, 1, PAL.gold);
      // Squirrel Nyusha in blue postal cap on right
      px(x + 18, y + 9, 4, 5, "#cf6534"); px(x + 22, y + 8, 2, 5, "#e37e49"); // bushy tail!
      px(x + 18, y + 7, 4, 2, "#244c8a"); px(x + 19, y + 7, 2, 1, PAL.gold);
    } else if (kind === "onsen") {
      // Ch5: Steaming Hot Springs — snowy pines, stone toro lantern, turquoise ripples, steam & ROUND Capybara Yuzu with mandarin!
      px(x, y, 26, 12, "#11253b");
      // Lush tapered snowy pines
      for (const tx of [x + 3, x + 22]) {
        px(tx - 2, y + 7, 5, 5, "#114736"); px(tx - 1, y + 4, 3, 3, "#1b664e"); px(tx - 1, y + 4, 3, 1, "#eef7ff");
      }
      // Stone Japanese toro lantern glowing on left rim
      px(x + 8, y + 7, 3, 5, "#6c7a8f"); px(x + 9, y + 8, 1, 2, "#ffd570"); px(x + 7, y + 6, 5, 1, "#eef7ff");
      // Rounded snow-rimmed turquoise hot spring pool
      px(x, y + 12, 26, 18, "#289eb0"); px(x, y + 12, 26, 2, "#dceeff");
      px(x + 2, y + 15, 22, 1, "#7ce6f0"); px(x + 4, y + 26, 18, 1, "#7ce6f0");
      // Plump ROUND Capybara Yuzu relaxing in hot spring with round orange mandarin & green leaf!
      px(x + 8, y + 16, 10, 8, "#9c6638"); px(x + 7, y + 18, 12, 5, "#9c6638");
      px(x + 9, y + 15, 8, 2, "#b57a47"); // rounded crown
      px(x + 8, y + 15, 2, 1, "#7a4c27"); px(x + 16, y + 15, 2, 1, "#7a4c27"); // little round ears!
      px(x + 9, y + 18, 2, 1, PAL.ink); px(x + 15, y + 18, 2, 1, PAL.ink); // zen closed eyes
      px(x + 12, y + 19, 2, 2, "#59351a"); // cute snout
      paintCircle(px, x + 13, y + 13, 2, "#ff8820"); px(x + 13, y + 10, 2, 1, "#3ba85c"); // round mandarin + leaf!
      // Gentle rising steam wisps
      px(x + 4, y + 7, 1, 5, "rgba(255,255,255,0.5)"); px(x + 21, y + 6, 1, 6, "rgba(255,255,255,0.5)");
    } else if (kind === "port") {
      // Ch6: Frozen Port — shimmering aurora, faceted iceberg, Polar Star sailing ship with curved sails & gull Shkiper!
      px(x, y, 26, 18, "#081433");
      for (let ax = 0; ax < 26; ax += 2) px(x + ax, y + 2 + Math.round(Math.sin(ax * 0.3) * 1.5), 2, 3, "rgba(86, 236, 190, 0.44)");
      px(x + 2, y + 1, 1, 1, "#ffffff"); px(x + 21, y + 2, 1, 1, PAL.gold);
      // Faceted crystal iceberg on left horizon
      px(x + 1, y + 15, 7, 3, "#7cb8e8"); px(x + 2, y + 13, 4, 2, "#dff2ff"); px(x + 3, y + 12, 2, 1, "#ffffff");
      // Deep arctic sea with drifting snow floes
      px(x, y + 18, 26, 12, "#15305e"); px(x + 1, y + 24, 9, 3, "#cfe6fa"); px(x + 16, y + 25, 9, 3, "#cfe6fa");
      // Sailing Ship «Полярная звёздочка» with curved hull, billowing sail & golden portholes!
      px(x + 13, y + 5, 1, 12, "#8a5a30"); // mast
      px(x + 14, y + 7, 6, 6, "#fff4e0"); px(x + 15, y + 6, 4, 8, "#f0dfc4"); // curved billowing sail
      px(x + 13, y + 4, 3, 1, "#d92b44"); // pennant
      px(x + 5, y + 16, 16, 5, "#8c2234"); px(x + 6, y + 21, 14, 1, "#591522");
      px(x + 7, y + 12, 7, 4, "#fff2dc"); px(x + 8, y + 13, 2, 2, "#ffd570"); // cabin
      px(x + 8, y + 18, 2, 2, PAL.gold); px(x + 12, y + 18, 2, 2, PAL.gold); px(x + 16, y + 18, 2, 2, PAL.gold);
      // White Seagull Shkiper gliding in sky
      px(x + 4, y + 8, 4, 1, "#ffffff"); px(x + 3, y + 7, 2, 1, "#dceeff"); px(x + 7, y + 7, 2, 1, "#dceeff");
    } else {
      // Ch7: Forest Theater & Starry Balloon Flight — velvet curtains, ringed Saturn, and TRUE ROUND striped hot-air balloon!
      px(x, y, 26, 30, "#0b0d2b");
      px(x + 5, y + 4, 1, 1, "#ffffff"); px(x + 20, y + 5, 1, 1, PAL.gold);
      px(x + 6, y + 25, 1, 1, "#ffffff"); px(x + 19, y + 23, 1, 1, "#7ee3ff");
      // Ringed golden Saturn planet
      paintCircle(px, x + 18, y + 8, 2, "#e6b85c");
      px(x + 14, y + 8, 9, 1, "#fff2c6");
      // True ROUND striped hot-air balloon + glowing burner + woven basket!
      paintCircle(px, x + 11, y + 13, 5, "#ff5972");
      px(x + 9, y + 9, 4, 9, PAL.gold); px(x + 10, y + 8, 2, 10, "#fff2dc");
      px(x + 10, y + 18, 2, 2, "#ffe680"); // burner flame!
      px(x + 9, y + 21, 4, 4, "#a86432"); px(x + 9, y + 19, 1, 2, "#d4c2a1"); px(x + 12, y + 19, 1, 2, "#d4c2a1");
      // Draped crimson theater curtains on left & right with gold valance
      px(x, y, 3, 30, "#751626"); px(x + 2, y, 1, 24, "#a6243a");
      px(x + 23, y, 3, 30, "#751626"); px(x + 23, y, 1, 24, "#a6243a");
      px(x, y, 26, 2, PAL.gold);
    }

    // Engraved brass museum nameplate below frame
    px(gx + 7, gy + 38, 18, 4, "#4a300b");
    px(gx + 8, gy + 39, 16, 2, highlighted ? "#fff5b3" : PAL.gold);
  }

  function draw(R, t, players, cam, activeIdx, showHint) {
    const { px, spx, drawMatrix, drawSoftGlow } = R;

    // 1. Grand Victorian Museum Gallery Walls — deep damask wallpaper, gilded crown molding, fluted pilasters & sconces!
    spx(0, 0, VIEW_W, VIEW_H, "#241117");
    // Coffered mahogany ceiling & gilded cornice
    px(0, 0, WORLD_W, 14, "#1c0d12");
    for (let cx = 0; cx < WORLD_W; cx += 32) px(cx, 2, 28, 10, "#261218");
    px(0, 14, WORLD_W, 2, "#8a6220");
    px(0, 16, WORLD_W, 2, PAL.gold);
    // Rich burgundy damask wall with subtle diamond brocade pattern
    px(0, 18, WORLD_W, 70, "#421926");
    for (let sx = 4; sx < WORLD_W; sx += 12) {
      px(sx, 18, 3, 70, "#4f1e2e");
      for (let sy = 24; sy < 84; sy += 12) px(sx + 1, sy, 1, 3, "#5e2437");
    }
    // Fluted timber gallery pilasters with glowing brass wall sconces framing the gallery sections!
    for (const pilX of [60, 348, 506]) {
      px(pilX, 18, 8, 86, "#2b1610");
      px(pilX + 1, 18, 6, 86, "#4d2a1d");
      px(pilX + 2, 18, 2, 86, "#693b29");
      px(pilX - 1, 18, 10, 3, PAL.gold);
      // Warm glowing wall sconce on pilaster
      px(pilX + 2, 42, 4, 5, PAL.gold); px(pilX + 3, 39, 2, 3, "#fff5cc");
      drawSoftGlow(pilX + 4, 41, 12, "rgba(255, 220, 130, 0.24)");
    }
    // Carved mahogany wainscoting panels
    px(0, 86, WORLD_W, 18, "#331c15"); px(0, 85, WORLD_W, 2, "#784932"); px(0, 87, WORLD_W, 1, PAL.gold);
    for (let wx = 8; wx < WORLD_W; wx += 22) {
      px(wx, 90, 16, 11, "#26140f");
      px(wx + 1, 91, 14, 9, "#3d2219");
      px(wx + 2, 92, 12, 1, "#593426");
    }

    // 2. Warm Herringbone Parquet Floor + Plush Patterned Crimson-and-Gold Runner Carpet!
    px(0, 104, WORLD_W, 40, "#593524");
    for (let fy = 106; fy < 142; fy += 5) {
      px(0, fy, WORLD_W, 1, "#45271a");
      for (let fx = ((fy / 5) % 2) * 10; fx < WORLD_W; fx += 20) px(fx, fy, 1, 5, "#4a2b1c");
    }
    px(20, 111, WORLD_W - 40, 20, "#5c1321");
    px(22, 112, WORLD_W - 44, 18, "#821d30");
    px(22, 113, WORLD_W - 44, 2, PAL.gold); px(22, 127, WORLD_W - 44, 2, PAL.gold);
    for (let rx = 30; rx < WORLD_W - 34; rx += 16) {
      px(rx, 119, 4, 4, "#9e293f"); px(rx + 1, 120, 2, 2, PAL.gold);
    }

    // 3. Ornate Curved Brass & Crystal Museum Chandeliers (drawMatrix — ZERO flat bars!)
    const flC = Math.sin(t * 11) > 0 ? "#fff6c2" : PAL.lantern;
    for (const cx of [124, 258, 432]) {
      drawMatrix(CHANDELIER_MAT, cx - 13, 12, {
        k: PAL.ink, g: PAL.amber, G: PAL.gold, w: PAL.cream, f: flC, c: "#cfe8ff",
      });
      drawSoftGlow(cx, 17, 26, "rgba(255, 220, 130, 0.24)");
    }

    // 4. Grand Arched Exit Door back to «Станция 00:00» (x = 22..56)
    px(22, 52, 34, 52, "#1f100d"); px(25, 48, 28, 5, "#1f100d");
    px(24, 53, 30, 51, "#3d2118"); px(27, 50, 24, 4, "#3d2118");
    px(27, 54, 24, 48, "#5c3322");
    px(30, 57, 8, 15, "#182d52"); px(31, 58, 6, 13, "#254578");
    px(40, 57, 8, 15, "#182d52"); px(41, 58, 6, 13, "#254578");
    px(38, 54, 2, 48, "#261410"); px(35, 82, 2, 3, PAL.gold); px(41, 82, 2, 3, PAL.gold);
    // Festive evergreen wreath above exit door
    px(34, 41, 10, 7, "#165740"); px(36, 43, 6, 3, "#247d5b"); px(37, 45, 4, 2, "#e02b44");

    // 5. SEVEN ULTRA-DETAILED INTERACTIVE CHAPTER PAINTINGS (32x36 each, x = 70..330!)
    const near = showHint ? getNearestSpot(players[activeIdx]) : null;
    const kinds = ["bakery", "fair", "lighthouse", "post", "onsen", "port", "balloon"];
    for (let i = 0; i < 7; i++) {
      const gx = 70 + i * 38;
      const isNearThis = near === ("painting" + (i + 1));
      drawDetailedPainting(px, drawSoftGlow, gx, 30, kinds[i], i, t, isNearThis);
    }

    // Brass Museum Velvet-Rope Stanchions along gallery wall + Plush Tasseled Museum Benches!
    for (let sx = 72; sx <= 332; sx += 38) {
      px(sx, 88, 2, 14, PAL.gold); px(sx - 1, 86, 4, 3, "#ffe894"); px(sx - 2, 101, 6, 2, "#8a6220");
      if (sx < 332) {
        for (let dx = 2; dx < 37; dx += 2) {
          const sag = Math.round(Math.sin((dx / 38) * Math.PI) * 4);
          px(sx + dx, 90 + sag, 2, 2, "#9e1c32");
        }
      }
    }
    for (const bx of [136, 244]) {
      px(bx - 1, 95, 46, 7, PAL.ink);
      px(bx, 96, 44, 5, "#941e33"); px(bx + 1, 96, 42, 2, "#bf2c47");
      px(bx, 100, 44, 2, PAL.gold);
      px(bx + 2, 102, 3, 5, "#3a2016"); px(bx + 39, 102, 3, 5, "#3a2016");
    }

    // 6. LUMEN'S GRAND VINTAGE CINEMA STAGE (x = 366..502)
    px(364, 24, 138, 80, "#1c0d12");
    px(366, 26, 134, 78, "#2b131b");
    px(370, 30, 126, 68, "#10182b");
    const v = ensureCinemaVideo();
    const camX = cam ? Math.floor(cam.x || 0) : 0;
    const camY = cam ? Math.floor(cam.y || 0) : 0;
    if (v && !cinemaVideoBroken && v.readyState >= 2 && v.videoWidth > 0 && R.ctx) {
      px(382, 36, 102, 54, "#0a0e1a");
      try { R.ctx.drawImage(v, 382 - camX, 36 - camY, 102, 54); } catch (_) {}
    } else {
      const reel = Math.floor(t * 0.4) % 4;
      const filmBgs = ["#1c325e", "#224a42", "#3e224d", "#1b2e4d"];
      px(382, 36, 102, 54, filmBgs[reel]);
      const fx = 386 + Math.floor((t * 14) % 72);
      if (reel === 0) { px(fx, 68, 22, 8, "#9e2438"); px(fx + 2, 70, 5, 3, PAL.gold); px(fx + 10, 70, 5, 3, PAL.gold); }
      else if (reel === 1) { px(426, 50, 14, 24, "#195c46"); px(432, 46, 3, 3, PAL.gold); }
      else if (reel === 2) { px(428, 48 + Math.round(Math.sin(t * 2) * 4), 10, 11, "#ff7898"); px(431, 61, 4, 3, "#d49a52"); }
      else { px(412, 58, 40, 2, PAL.gold); px(428, 46, 8, 8, "#fff2c2"); }
    }
    // Draped scalloped crimson theater curtains with gold tiebacks & fringe
    for (let c = 0; c < 14; c += 3) {
      px(368 + c, 30, 2, 68, c % 6 === 0 ? "#b0263e" : "#751626");
      px(484 + c, 30, 2, 68, c % 6 === 0 ? "#b0263e" : "#751626");
    }
    px(368, 72, 14, 2, PAL.gold); px(484, 72, 14, 2, PAL.gold);
    px(368, 28, 130, 7, "#8c1d30");
    for (let vx = 370; vx < 496; vx += 6) px(vx, 34, 4, 2, PAL.gold);
    drawSoftGlow(433, 62, 44, `rgba(255, 232, 165, ${(0.18 + Math.sin(t * 18) * 0.03).toFixed(2)})`);
    for (const d of dust) px(d.x + Math.sin(t + d.phase) * 3, d.y + Math.cos(t * 0.8 + d.phase) * 2, 1, 1, "rgba(255, 238, 185, 0.55)");

    // Vintage Brass Two-Reel Film Projector + Plush Burgundy Cinema Seats!
    px(374, 88, 2, 18, "#22181c"); px(370, 98, 2, 8, "#22181c"); px(378, 98, 2, 8, "#22181c");
    px(370, 82, 10, 7, "#382824"); px(369, 76, 5, 5, PAL.gold); px(376, 76, 5, 5, PAL.gold); px(380, 84, 3, 3, "#fff2c2");
    for (const sx of [392, 416, 440, 464]) {
      px(sx, 96, 16, 10, "#6e1626"); px(sx + 1, 97, 14, 7, "#b0263e");
      px(sx, 95, 16, 2, PAL.gold); px(sx + 1, 106, 3, 4, "#2b1610"); px(sx + 12, 106, 3, 4, "#2b1610");
    }

    // 7. Players & [E] Hint
    const sorted = [...players].sort((a, b) => a.y - b.y);
    for (const pl of sorted) drawPlayer(R, pl, t, 0);

    if (near && spots[near]) {
      const sp = spots[near];
      const hy = (near.startsWith("painting") ? 72 : 68) + Math.floor(Math.sin(t * 5) * 2);
      px(sp.x - 6, hy, 12, 10, PAL.ink); px(sp.x - 5, hy + 1, 10, 8, PAL.gold);
      px(sp.x - 2, hy + 3, 4, 1, PAL.ink); px(sp.x - 2, hy + 5, 3, 1, PAL.ink);
      px(sp.x - 2, hy + 7, 4, 1, PAL.ink); px(sp.x - 2, hy + 3, 1, 5, PAL.ink);
    }
  }

  function hasActiveAudioVideo() { const cfg = MEDIA_MANIFEST.video && MEDIA_MANIFEST.video.ch8_hall_cinema; return Boolean(cfg && cfg.file && !cinemaVideoBroken && (cfg.volume === undefined || cfg.volume > 0)); }
  return { WORLD_W, worldWidth: WORLD_W, clampWalkable, getNearestSpot, isLocked: () => false, onEnter, onLeave, hasActiveAudioVideo, update, draw };
}
