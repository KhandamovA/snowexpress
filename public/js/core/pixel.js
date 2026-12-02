import { VIEW_W, VIEW_H } from "./palette.js";

export function createPixelRenderer(ctx, cam) {
  function px(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x - cam.x), Math.floor(y - (cam.y || 0)), Math.floor(w), Math.floor(h));
  }

  function spx(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  }

  function drawMatrix(mat, wx, wy, map, flipX = false) {
    const ox = Math.floor(wx - cam.x);
    const oy = Math.floor(wy - (cam.y || 0));
    const cols = mat[0].length;
    for (let r = 0; r < mat.length; r++) {
      const row = mat[r];
      for (let c = 0; c < cols; c++) {
        const ch = row[c];
        if (ch === "." || ch === " ") continue;
        const col = map[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(flipX ? ox + (cols - 1 - c) : ox + c, oy + r, 1, 1);
      }
    }
  }

  function snapIntegerScale() {
    const wrap = document.querySelector(".stage-wrap");
    if (!wrap) return;
    const availW = Math.max(VIEW_W, Math.min(1024, window.innerWidth - 20));
    const availH = Math.max(VIEW_H, Math.min(576, window.innerHeight - 20));
    const scale = Math.max(1, Math.min(Math.floor(availW / VIEW_W), Math.floor(availH / VIEW_H)));
    wrap.style.width = (VIEW_W * scale) + "px";
    wrap.style.height = (VIEW_H * scale) + "px";
  }


  function drawLushPine(cx, baseY, tiers, opts = {}) {
    const useScreen = Boolean(opts.screen);
    const darkOnly = Boolean(opts.darkOnly);
    const clipX1 = opts.clipX1 ?? -9999;
    const clipX2 = opts.clipX2 ?? 9999;
    const pineDark = opts.pineDark || "#101f38";
    const pineMid  = opts.pineMid  || "#1c3357";
    const pineFar  = opts.pineFar  || "#2c4a73";
    const snowC    = opts.snowCrisp || "#dce9f7";
    const snowM    = opts.snowMist  || "#88aacf";
    const drawRect = (x, y, w, h, col) => {
      const x1 = Math.max(clipX1, Math.floor(x));
      const x2 = Math.min(clipX2, Math.floor(x + w));
      if (x2 <= x1) return;
      if (useScreen) spx(x1, y, x2 - x1, h, col);
      else px(x1, y, x2 - x1, h, col);
    };

    if (!opts.noTrunk) {
      drawRect(cx - 2, baseY - 4, 4, 5, darkOnly ? "#191018" : "#381d20");
    }
    let y = baseY - (opts.noTrunk ? 0 : 4);
    for (let tIdx = 0; tIdx < tiers; tIdx++) {
      const halfW = (opts.baseHalf || 3) + (tiers - 1 - tIdx) * (opts.stepW || 3);
      const th = tIdx < tiers - 1 ? (opts.tierH || 9) : (opts.tierH || 9) + 1;
      for (let row = 0; row < th; row++) {
        const frac = row / Math.max(1, th - 1);
        const w = Math.max(1, Math.round(1 + frac * halfW));
        const ry = y - th + row;
        if (darkOnly) {
          drawRect(cx - w, ry, w * 2, 1, pineDark);
        } else {
          const col = row >= th - 2 ? pineDark : pineMid;
          drawRect(cx - w, ry, w * 2, 1, col);
          if (row >= 2 && row < th - 2 && w >= 3) {
            drawRect(cx - w + 1, ry, Math.max(2, w - 1), 1, pineFar);
          }
          if (!opts.noSnow) {
            if (row <= 3) {
              drawRect(cx - w, ry, w * 2, 1, row <= 2 ? snowC : snowM);
            } else if (row === 4 && w >= 4) {
              drawRect(cx - w, ry, 2, 1, snowC);
              drawRect(cx + w - 2, ry, 2, 1, snowC);
              drawRect(cx - w + 2, ry, 1, 1, snowM);
              drawRect(cx + w - 3, ry, 1, 1, snowM);
            }
          }
        }
      }
      y -= (th - 3);
    }
    drawRect(cx - 1, y - 1, 2, 2, darkOnly ? pineDark : (opts.noSnow ? pineFar : snowC));
  }


  function drawSoftGlow(cx, cy, r, color, screen = false) {
    const fn = screen ? spx : px;
    const rx = Math.floor(cx), ry = Math.floor(cy), rad = Math.floor(r);
    for (let dy = -rad; dy <= rad; dy++) {
      const span = Math.floor(Math.sqrt(rad * rad - dy * dy));
      fn(rx - span, ry + dy, span * 2 + 1, 1, color);
    }
  }

  return { ctx, px, spx, drawMatrix, drawLushPine, drawSoftGlow, snapIntegerScale };
}
